const { Vehicle, Driver } = require('../models');

async function seedNeonData() {
    console.log('🌱 Seeding Neon database with test data...\n');

    try {
        // Create 3 vehicles
        console.log('Creating vehicles...');
        const vehicles = await Vehicle.bulkCreate([
            {
                licensePlate: 'NYC-001',
                maxVolume: 15.0,
                maxWeight: 1000,
                isActive: true
            },
            {
                licensePlate: 'NYC-002',
                maxVolume: 20.0,
                maxWeight: 1500,
                isActive: true
            },
            {
                licensePlate: 'NYC-003',
                maxVolume: 12.0,
                maxWeight: 800,
                isActive: true
            }
        ]);
        console.log(`✅ Created ${vehicles.length} vehicles`);
        vehicles.forEach((v, i) => {
            console.log(`   ${i + 1}. ${v.licensePlate} - ${v.maxVolume}m³, ${v.maxWeight}kg`);
        });

        // Create 3 drivers
        console.log('\nCreating drivers...');
        const drivers = await Driver.bulkCreate([
            {
                name: 'John Smith',
                contact: '+1-555-0101',
                isActive: true
            },
            {
                name: 'Sarah Johnson',
                contact: '+1-555-0102',
                isActive: true
            },
            {
                name: 'Mike Davis',
                contact: '+1-555-0103',
                isActive: true
            }
        ]);
        console.log(`✅ Created ${drivers.length} drivers`);
        drivers.forEach((d, i) => {
            console.log(`   ${i + 1}. ${d.name} - ${d.contact}`);
        });

        console.log('\n🎉 Neon database seeded successfully!');
        console.log('\nNext steps:');
        console.log('1. Verify data in Neon dashboard');
        console.log('2. Run Shopify integration test');
        console.log('3. Run VRP optimization test');

        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error seeding data:', error.message);
        console.error(error);
        process.exit(1);
    }
}

// Run seeding
seedNeonData();
