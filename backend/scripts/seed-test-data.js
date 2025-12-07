/**
 * Seed Test Data Script
 * Seeds the database with test shipments and vehicles for VRP testing
 */

require('dotenv').config();
const { Vehicle, Shipment, sequelize } = require('../models');

async function seedTestData() {
    try {
        console.log('🌱 Seeding test data...\n');

        // Ensure database is connected
        await sequelize.authenticate();
        console.log('✓ Database connected');

        // Sync models
        await sequelize.sync({ alter: true });
        console.log('✓ Models synchronized\n');

        // Clear existing test data
        await Shipment.destroy({ where: {} });
        await Vehicle.destroy({ where: {} });
        console.log('✓ Cleared existing data\n');

        // Create test vehicles
        const vehicles = await Vehicle.bulkCreate([
            {
                licensePlate: 'VAN-001',
                maxVolume: 100,
                maxWeight: 500,
                isActive: true
            },
            {
                licensePlate: 'TRUCK-002',
                maxVolume: 150,
                maxWeight: 750,
                isActive: true
            }
        ]);
        console.log(`✓ Created ${vehicles.length} test vehicles`);

        // Create test shipments (NYC area)
        const shipments = await Shipment.bulkCreate([
            {
                shopifyOrderId: 'TEST-ORD-001',
                customerAddress: 'Times Square, Manhattan, NY',
                weight: 50,
                volume: 20,
                latitude: 40.7589,
                longitude: -73.9851,
                status: 'pending'
            },
            {
                shopifyOrderId: 'TEST-ORD-002',
                customerAddress: 'Central Park South, NY',
                weight: 30,
                volume: 15,
                latitude: 40.7614,
                longitude: -73.9776,
                status: 'pending'
            },
            {
                shopifyOrderId: 'TEST-ORD-003',
                customerAddress: 'Empire State Building, NY',
                weight: 60,
                volume: 25,
                latitude: 40.7484,
                longitude: -73.9857,
                status: 'pending'
            },
            {
                shopifyOrderId: 'TEST-ORD-004',
                customerAddress: 'World Trade Center, NY',
                weight: 40,
                volume: 18,
                latitude: 40.7061,
                longitude: -74.0087,
                status: 'pending'
            },
            {
                shopifyOrderId: 'TEST-ORD-005',
                customerAddress: 'Broadway Theater District, NY',
                weight: 55,
                volume: 22,
                latitude: 40.7580,
                longitude: -73.9855,
                status: 'pending'
            }
        ]);
        console.log(`✓ Created ${shipments.length} test shipments\n`);

        console.log('═══════════════════════════════════════════════════════');
        console.log('  Test Data Summary');
        console.log('═══════════════════════════════════════════════════════\n');

        console.log('Vehicles:');
        vehicles.forEach(v => {
            console.log(`  - ${v.licensePlate}: ${v.maxVolume} m³, ${v.maxWeight} kg`);
        });

        console.log('\nShipments:');
        shipments.forEach(s => {
            console.log(`  - ${s.shopifyOrderId}: ${s.customerAddress}`);
            console.log(`    Volume: ${s.volume} m³, Weight: ${s.weight} kg`);
            console.log(`    Location: (${s.latitude}, ${s.longitude})`);
        });

        console.log('\n✅ Test data seeded successfully!');
        console.log('\nYou can now test the VRP optimizer with:');
        console.log('  npm run test:vrp');
        console.log('  OR');
        console.log('  POST http://localhost:5000/api/routes/optimize\n');

        process.exit(0);

    } catch (error) {
        console.error('❌ Error seeding test data:', error);
        process.exit(1);
    }
}

seedTestData();
