/**
 * Test Location Tracking
 * Tests GPS location updates and retrieval
 */

const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api/locations';

// Mock GPS data for testing (simulating driver movement in NYC)
const mockGPSUpdates = [
    {
        driver_id: 1,
        latitude: 40.7589,
        longitude: -73.9851,
        timestamp: new Date().toISOString(),
        accuracy: 5.0,
        speed: 0,
        heading: 0
    },
    {
        driver_id: 1,
        latitude: 40.7614,
        longitude: -73.9776,
        timestamp: new Date(Date.now() + 60000).toISOString(),
        accuracy: 4.5,
        speed: 35.5,
        heading: 45
    },
    {
        driver_id: 2,
        latitude: 40.7484,
        longitude: -73.9857,
        timestamp: new Date().toISOString(),
        accuracy: 6.0,
        speed: 0,
        heading: 0
    }
];

async function testLocationTracking() {
    console.log('═══════════════════════════════════════════════════════');
    console.log('  Location Tracking Test');
    console.log('═══════════════════════════════════════════════════════\n');

    try {
        // Test 1: Send Location Updates
        console.log('📍 Test 1: Sending GPS location updates...\n');

        for (const update of mockGPSUpdates) {
            try {
                const response = await axios.post(`${API_BASE_URL}/driver/location`, update);

                console.log(`✅ Location updated for Driver ${update.driver_id}`);
                console.log(`   Lat: ${update.latitude}, Lng: ${update.longitude}`);
                console.log(`   Response: ${response.data.message}\n`);
            } catch (error) {
                console.error(`❌ Failed to update location for Driver ${update.driver_id}:`,
                    error.response?.data || error.message);
            }

            // Small delay between updates
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        // Test 2: Retrieve Latest Location
        console.log('\n📍 Test 2: Retrieving latest driver locations...\n');

        for (const driverId of [1, 2]) {
            try {
                const response = await axios.get(`${API_BASE_URL}/driver/${driverId}/location`);
                const location = response.data;

                console.log(`Driver ${driverId}:`);
                console.log(`   Location: (${location.latitude}, ${location.longitude})`);
                console.log(`   Last Update: ${location.lastUpdate}`);
                if (location.speed !== null) {
                    console.log(`   Speed: ${location.speed} km/h`);
                }
                if (location.accuracy !== null) {
                    console.log(`   Accuracy: ±${location.accuracy}m`);
                }
                console.log();
            } catch (error) {
                console.error(`❌ Failed to retrieve location for Driver ${driverId}:`,
                    error.response?.data || error.message);
            }
        }

        // Test 3: Get All Active Locations
        console.log('\n📍 Test 3: Retrieving all active driver locations...\n');

        try {
            const response = await axios.get(`${API_BASE_URL}/active`);
            const { count, locations } = response.data;

            console.log(`✅ Found ${count} active drivers with location data\n`);

            locations.forEach((loc, index) => {
                console.log(`${index + 1}. ${loc.driverName} (Driver ${loc.driverId})`);
                console.log(`   Position: (${loc.latitude}, ${loc.longitude})`);
                console.log(`   Last Update: ${loc.lastUpdate}`);
                if (loc.speed !== null) {
                    console.log(`   Speed: ${loc.speed} km/h`);
                }
                console.log();
            });
        } catch (error) {
            console.error('❌ Failed to retrieve active locations:',
                error.response?.data || error.message);
        }

        console.log('═══════════════════════════════════════════════════════');
        console.log('  ✅ LOCATION TRACKING TEST COMPLETE');
        console.log('═══════════════════════════════════════════════════════\n');

        console.log('💡 Tips:');
        console.log('   - Open the dashboard at http://localhost:5173/dashboard');
        console.log('   - You should see the active drivers with their locations');
        console.log('   - The dashboard auto-refreshes every 30 seconds\n');

        process.exit(0);

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

// Check if server is running
async function checkServer() {
    try {
        await axios.get('http://localhost:5000/health');
        return true;
    } catch (error) {
        console.error('❌ Backend server is not running!');
        console.error('   Please start the server with: npm run dev\n');
        return false;
    }
}

// Run the test
(async () => {
    const serverRunning = await checkServer();
    if (serverRunning) {
        await testLocationTracking();
    } else {
        process.exit(1);
    }
})();
