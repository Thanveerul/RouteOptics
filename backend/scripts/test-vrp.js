/**
 * VRP Solver Test Script
 * Tests the route optimization with mock data (5 shipments, 2 vehicles)
 */

const RouteOptimizerService = require('../services/RouteOptimizerService');

// Mock data: 5 shipments in New York City area
const mockShipments = [
    {
        id: 1,
        lat: 40.7589,
        lng: -73.9851,
        volume: 20,
        weight: 50,
        address: 'Times Square, Manhattan',
        shopifyOrderId: 'ORD-001'
    },
    {
        id: 2,
        lat: 40.7614,
        lng: -73.9776,
        volume: 15,
        weight: 30,
        address: 'Central Park South',
        shopifyOrderId: 'ORD-002'
    },
    {
        id: 3,
        lat: 40.7484,
        lng: -73.9857,
        volume: 25,
        weight: 60,
        address: 'Empire State Building',
        shopifyOrderId: 'ORD-003'
    },
    {
        id: 4,
        lat: 40.7061,
        lng: -74.0087,
        volume: 18,
        weight: 40,
        address: 'World Trade Center',
        shopifyOrderId: 'ORD-004'
    },
    {
        id: 5,
        lat: 40.7580,
        lng: -73.9855,
        volume: 22,
        weight: 55,
        address: 'Broadway Theater District',
        shopifyOrderId: 'ORD-005'
    }
];

// Mock data: 2 vehicles with different capacities
const mockVehicles = [
    {
        id: 1,
        maxVolume: 100,
        maxWeight: 500
    },
    {
        id: 2,
        maxVolume: 150,
        maxWeight: 750
    }
];

async function runTest() {
    console.log('═══════════════════════════════════════════════════════');
    console.log('  RouteOptics VRP Solver Test');
    console.log('═══════════════════════════════════════════════════════\n');

    console.log('📦 Test Data:');
    console.log(`   - Shipments: ${mockShipments.length}`);
    console.log(`   - Vehicles: ${mockVehicles.length}`);
    console.log(`   - Depot: NYC (40.7128, -74.0060)\n`);

    try {
        console.log('🚀 Starting VRP optimization...\n');

        const result = await RouteOptimizerService.optimizeWithMockData(
            mockShipments,
            mockVehicles
        );

        console.log('\n═══════════════════════════════════════════════════════');
        console.log('  OPTIMIZATION RESULTS');
        console.log('═══════════════════════════════════════════════════════\n');

        console.log(`✅ Success: ${result.success}`);
        console.log(`📊 Total Routes: ${result.routes.length}`);
        console.log(`📏 Total Distance: ${result.totalDistance} km\n`);

        // Display each route
        result.routes.forEach((route, index) => {
            console.log(`─────────────────────────────────────────────────────── `);
            console.log(`Route ${index + 1} - Vehicle ${route.vehicleId}`);
            console.log(`───────────────────────────────────────────────────────`);
            console.log(`Distance: ${route.totalDistance} km`);
            console.log(`Stops: ${route.deliverySequence.length}`);
            console.log(`Volume: ${route.totalVolume} m³ (capacity: ${mockVehicles.find(v => v.id === route.vehicleId).maxVolume})`);
            console.log(`Weight: ${route.totalWeight} kg (capacity: ${mockVehicles.find(v => v.id === route.vehicleId).maxWeight})`);
            console.log();

            console.log(`📍 Delivery Sequence (order of stops):`);
            route.deliverySequence.forEach((shipmentIdx, i) => {
                const shipment = mockShipments[shipmentIdx];
                console.log(`   ${i + 1}. Shipment #${shipment.id} - ${shipment.address}`);
            });
            console.log();

            console.log(`📦 Loading Manifest (LIFO - load in this order):`);
            route.loadingManifest.forEach((shipmentIdx, i) => {
                const shipment = mockShipments[shipmentIdx];
                console.log(`   ${i + 1}. Shipment #${shipment.id} - ${shipment.address}`);
                console.log(`      (Volume: ${shipment.volume} m³, Weight: ${shipment.weight} kg)`);
            });
            console.log();
        });

        // Verify LIFO
        console.log('═══════════════════════════════════════════════════════');
        console.log('  VERIFICATION');
        console.log('═══════════════════════════════════════════════════════\n');

        let allTestsPassed = true;

        // Test 1: Check number of routes
        if (result.routes.length === 2) {
            console.log('✅ Test 1 PASSED: Generated 2 routes');
        } else {
            console.log(`❌ Test 1 FAILED: Expected 2 routes, got ${result.routes.length}`);
            allTestsPassed = false;
        }

        // Test 2: Check total distance calculated
        if (result.totalDistance > 0) {
            console.log(`✅ Test 2 PASSED: Total distance calculated (${result.totalDistance} km)`);
        } else {
            console.log('❌ Test 2 FAILED: Total distance not calculated');
            allTestsPassed = false;
        }

        // Test 3: Verify LIFO (loading manifest is reverse of delivery sequence)
        let lifoCorrect = true;
        result.routes.forEach((route, index) => {
            const reversed = [...route.deliverySequence].reverse();
            const matches = JSON.stringify(reversed) === JSON.stringify(route.loadingManifest);
            if (!matches) {
                console.log(`❌ Test 3 FAILED: Route ${index + 1} loading manifest is not LIFO`);
                lifoCorrect = false;
                allTestsPassed = false;
            }
        });
        if (lifoCorrect) {
            console.log('✅ Test 3 PASSED: Loading manifests correctly inverted (LIFO)');
        }

        // Test 4: Check capacity constraints
        let capacityOk = true;
        result.routes.forEach((route, index) => {
            const vehicle = mockVehicles.find(v => v.id === route.vehicleId);
            if (route.totalVolume > vehicle.maxVolume) {
                console.log(`❌ Test 4 FAILED: Route ${index + 1} exceeds volume capacity`);
                capacityOk = false;
                allTestsPassed = false;
            }
            if (route.totalWeight > vehicle.maxWeight) {
                console.log(`❌ Test 4 FAILED: Route ${index + 1} exceeds weight capacity`);
                capacityOk = false;
                allTestsPassed = false;
            }
        });
        if (capacityOk) {
            console.log('✅ Test 4 PASSED: All routes respect capacity constraints');
        }

        console.log('\n═══════════════════════════════════════════════════════');
        if (allTestsPassed) {
            console.log('  ✅ ALL TESTS PASSED!');
        } else {
            console.log('  ❌ SOME TESTS FAILED');
        }
        console.log('═══════════════════════════════════════════════════════\n');

        process.exit(allTestsPassed ? 0 : 1);

    } catch (error) {
        console.error('\n❌ Error running VRP test:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

// Run the test
runTest();
