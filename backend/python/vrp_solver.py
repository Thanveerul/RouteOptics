#!/usr/bin/env python3
"""
Vehicle Routing Problem (VRP) Solver using Google OR-Tools
Optimizes delivery routes with capacity constraints and generates LIFO loading manifests
"""

import sys
import json
from typing import Dict, List, Tuple
from ortools.constraint_solver import routing_enums_pb2
from ortools.constraint_solver import pywrapcp
from distance_calculator import create_distance_matrix


def create_data_model(input_data: Dict) -> Dict:
    """
    Create the data model for the VRP solver.
    
    Args:
        input_data: JSON input with depot, vehicles, and shipments
    
    Returns:
        Data dictionary for OR-Tools solver
    """
    data = {}
    
    # Build locations list: [depot, shipment1, shipment2, ...]
    locations = [input_data['depot']]
    locations.extend([
        {'lat': s['lat'], 'lng': s['lng'], 'address': s.get('address', '')}
        for s in input_data['shipments']
    ])
    
    # Create distance matrix
    data['distance_matrix'] = create_distance_matrix(locations)
    
    # Number of vehicles
    data['num_vehicles'] = len(input_data['vehicles'])
    
    # Depot is always index 0
    data['depot'] = 0
    
    # Vehicle capacities (volume and weight)
    data['vehicle_capacities_volume'] = [v['maxVolume'] for v in input_data['vehicles']]
    data['vehicle_capacities_weight'] = [v['maxWeight'] for v in input_data['vehicles']]
    data['vehicle_ids'] = [v['id'] for v in input_data['vehicles']]
    
    # Shipment demands (volume and weight)
    # Index 0 is depot (no demand), then shipments
    data['demands_volume'] = [0] + [s['volume'] for s in input_data['shipments']]
    data['demands_weight'] = [0] + [s['weight'] for s in input_data['shipments']]
    
    # Store shipment details for output
    data['shipments'] = input_data['shipments']
    
    return data


def print_solution(data: Dict, manager, routing, solution) -> Dict:
    """
    Extract and format the solution from OR-Tools solver.
    
    Args:
        data: Data model
        manager: OR-Tools index manager
        routing: Routing model
        solution: Solution object
    
    Returns:
        Formatted solution dictionary
    """
    result = {
        'routes': [],
        'totalDistance': 0,
        'unassignedShipments': []
    }
    
    # Get dimensions for capacity tracking
    volume_dimension = routing.GetDimensionOrDie('Volume')
    weight_dimension = routing.GetDimensionOrDie('Weight')
    
    total_distance = 0
    
    for vehicle_idx in range(data['num_vehicles']):
        index = routing.Start(vehicle_idx)
        route_distance = 0
        route_volume = 0
        route_weight = 0
        delivery_sequence = []
        
        # Build route
        while not routing.IsEnd(index):
            node_index = manager.IndexToNode(index)
            
            # Add to delivery sequence (skip depot)
            if node_index != 0:
                delivery_sequence.append(node_index)
            
            previous_index = index
            index = solution.Value(routing.NextVar(index))
            route_distance += routing.GetArcCostForVehicle(previous_index, index, vehicle_idx)
        
        # Only include routes that have deliveries
        if delivery_sequence:
            # Convert node indices to shipment indices (node 0 is depot, node 1 is shipment 0, etc.)
            shipment_indices = [idx - 1 for idx in delivery_sequence]
            
            # Calculate total volume and weight for this route
            for shipment_idx in shipment_indices:
                route_volume += data['shipments'][shipment_idx]['volume']
                route_weight += data['shipments'][shipment_idx]['weight']
            
            # Generate LIFO loading manifest (reverse of delivery sequence)
            loading_manifest = list(reversed(shipment_indices))
            
            # Get shipment details for the route
            route_shipments = [data['shipments'][idx] for idx in shipment_indices]
            loading_shipments = [data['shipments'][idx] for idx in loading_manifest]
            
            route_info = {
                'vehicleId': data['vehicle_ids'][vehicle_idx],
                'totalDistance': round(route_distance, 2),
                'totalVolume': round(route_volume, 2),
                'totalWeight': round(route_weight, 2),
                'deliverySequence': shipment_indices,
                'loadingManifest': loading_manifest,
                'shipments': route_shipments,
                'loadingOrder': loading_shipments
            }
            
            result['routes'].append(route_info)
            total_distance += route_distance
    
    result['totalDistance'] = round(total_distance, 2)
    
    # Check for unassigned shipments
    for node in range(1, len(data['distance_matrix'])):  # Skip depot (0)
        if solution.Value(routing.NextVar(node)) == node:
            result['unassignedShipments'].append(data['shipments'][node - 1])
    
    return result


def solve_vrp(input_data: Dict) -> Dict:
    """
    Main VRP solver function.
    
    Args:
        input_data: JSON input with depot, vehicles, and shipments
    
    Returns:
        Optimized routes with loading manifests
    """
    # Create data model
    data = create_data_model(input_data)
    
    # Create the routing index manager
    manager = pywrapcp.RoutingIndexManager(
        len(data['distance_matrix']),
        data['num_vehicles'],
        data['depot']
    )
    
    # Create routing model
    routing = pywrapcp.RoutingModel(manager)
    
    # Create distance callback
    def distance_callback(from_index, to_index):
        """Returns the distance between the two nodes."""
        from_node = manager.IndexToNode(from_index)
        to_node = manager.IndexToNode(to_index)
        return int(data['distance_matrix'][from_node][to_node] * 100)  # Scale for integer math
    
    transit_callback_index = routing.RegisterTransitCallback(distance_callback)
    
    # Define cost of each arc
    routing.SetArcCostEvaluatorOfAllVehicles(transit_callback_index)
    
    # Add Volume capacity constraint
    def volume_callback(from_index):
        """Returns the volume demand of the node."""
        from_node = manager.IndexToNode(from_index)
        return data['demands_volume'][from_node]
    
    volume_callback_index = routing.RegisterUnaryTransitCallback(volume_callback)
    routing.AddDimensionWithVehicleCapacity(
        volume_callback_index,
        0,  # null capacity slack
        data['vehicle_capacities_volume'],  # vehicle maximum capacities
        True,  # start cumul to zero
        'Volume'
    )
    
    # Add Weight capacity constraint
    def weight_callback(from_index):
        """Returns the weight demand of the node."""
        from_node = manager.IndexToNode(from_index)
        return data['demands_weight'][from_node]
    
    weight_callback_index = routing.RegisterUnaryTransitCallback(weight_callback)
    routing.AddDimensionWithVehicleCapacity(
        weight_callback_index,
        0,  # null capacity slack
        data['vehicle_capacities_weight'],  # vehicle maximum capacities
        True,  # start cumul to zero
        'Weight'
    )
    
    # Setting first solution heuristic
    search_parameters = pywrapcp.DefaultRoutingSearchParameters()
    search_parameters.first_solution_strategy = (
        routing_enums_pb2.FirstSolutionStrategy.PATH_CHEAPEST_ARC
    )
    search_parameters.local_search_metaheuristic = (
        routing_enums_pb2.LocalSearchMetaheuristic.GUIDED_LOCAL_SEARCH
    )
    search_parameters.time_limit.FromSeconds(30)
    
    # Solve the problem
    solution = routing.SolveWithParameters(search_parameters)
    
    # Return solution
    if solution:
        return print_solution(data, manager, routing, solution)
    else:
        return {
            'error': 'No solution found',
            'routes': [],
            'totalDistance': 0,
            'unassignedShipments': data['shipments']
        }


def main():
    """Main entry point for the VRP solver."""
    try:
        # Read input from stdin or file
        if len(sys.argv) > 1:
            with open(sys.argv[1], 'r') as f:
                input_data = json.load(f)
        else:
            input_data = json.load(sys.stdin)
        
        # Solve VRP
        result = solve_vrp(input_data)
        
        # Output result as JSON
        print(json.dumps(result, indent=2))
        
        return 0
    
    except Exception as e:
        error_result = {
            'error': str(e),
            'routes': [],
            'totalDistance': 0,
            'unassignedShipments': []
        }
        print(json.dumps(error_result, indent=2))
        return 1


if __name__ == '__main__':
    sys.exit(main())
