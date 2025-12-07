"""
Distance Matrix Calculator
Calculates distances between locations using Haversine formula
"""

import math
from typing import List, Dict


def haversine_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """
    Calculate the great circle distance between two points on Earth
    using the Haversine formula.
    
    Args:
        lat1, lng1: Latitude and longitude of first point (in degrees)
        lat2, lng2: Latitude and longitude of second point (in degrees)
    
    Returns:
        Distance in kilometers
    """
    # Convert decimal degrees to radians
    lat1, lng1, lat2, lng2 = map(math.radians, [lat1, lng1, lat2, lng2])
    
    # Haversine formula
    dlat = lat2 - lat1
    dlng = lng2 - lng1
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlng/2)**2
    c = 2 * math.asin(math.sqrt(a))
    
    # Radius of Earth in kilometers
    r = 6371
    
    return c * r


def create_distance_matrix(locations: List[Dict]) -> List[List[float]]:
    """
    Create a distance matrix for all locations including depot.
    
    Args:
        locations: List of location dicts with 'lat' and 'lng' keys
                  First location should be the depot
    
    Returns:
        2D list representing distance matrix (in kilometers)
    """
    n = len(locations)
    matrix = [[0.0 for _ in range(n)] for _ in range(n)]
    
    for i in range(n):
        for j in range(n):
            if i != j:
                distance = haversine_distance(
                    locations[i]['lat'],
                    locations[i]['lng'],
                    locations[j]['lat'],
                    locations[j]['lng']
                )
                matrix[i][j] = distance
    
    return matrix


def print_distance_matrix(matrix: List[List[float]], locations: List[Dict]) -> None:
    """
    Pretty print the distance matrix for debugging.
    
    Args:
        matrix: Distance matrix
        locations: List of locations with optional 'name' or 'address'
    """
    n = len(matrix)
    
    # Print header
    print("\nDistance Matrix (km):")
    print("     ", end="")
    for i in range(n):
        print(f"{i:6}", end="")
    print()
    
    # Print rows
    for i in range(n):
        print(f"{i:3}: ", end="")
        for j in range(n):
            print(f"{matrix[i][j]:6.2f}", end="")
        
        # Add location info if available
        loc_info = locations[i].get('address', locations[i].get('name', ''))
        if loc_info:
            print(f"  # {loc_info[:30]}", end="")
        print()


if __name__ == "__main__":
    # Test with sample locations
    test_locations = [
        {"lat": 40.7128, "lng": -74.0060, "name": "Depot (NYC)"},
        {"lat": 40.7589, "lng": -73.9851, "name": "Times Square"},
        {"lat": 40.7614, "lng": -73.9776, "name": "Central Park"},
        {"lat": 40.7484, "lng": -73.9857, "name": "Empire State"},
    ]
    
    matrix = create_distance_matrix(test_locations)
    print_distance_matrix(matrix, test_locations)
