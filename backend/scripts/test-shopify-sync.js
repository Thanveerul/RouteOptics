/**
 * Test Shopify Synchronization
 * Tests order pulling and status updates with mock data
 */

const shopifyService = require('../services/ShopifyIntegrationService');
const { Shipment } = require('../models');

async function testShopifySync() {
    console.log('═══════════════════════════════════════════════════════');
    console.log('  Shopify Integration Test');
    console.log('═══════════════════════════════════════════════════════\n');

    try {
        // Test 1: Pull Daily Orders
        console.log('📦 Test 1: Pulling daily orders from Shopify...\n');

        const result = await shopifyService.pullDailyOrders();

        console.log('\n📊 Results:');
        console.log(`   Total orders: ${result.total}`);
        console.log(`   Local delivery orders: ${result.localDelivery}`);
        console.log(`   Created shipments: ${result.created}`);
        console.log(`   Errors: ${result.errors.length}`);

        if (result.errors.length > 0) {
            console.log('\n❌ Errors encountered:');
            result.errors.forEach(err => {
                console.log(`   - Order ${err.orderId}: ${err.error}`);
            });
        }

        // Verify shipments were created
        const shipments = await Shipment.findAll({
            where: { status: 'pending' }
        });

        console.log(`\n✅ Verified: ${shipments.length} shipments in database`);

        // Display sample shipment
        if (shipments.length > 0) {
            const sample = shipments[0];
            console.log('\n📦 Sample Shipment:');
            console.log(`   ID: ${sample.id}`);
            console.log(`   Shopify Order: ${sample.shopifyOrderId}`);
            console.log(`   Address: ${sample.customerAddress}`);
            console.log(`   Location: (${sample.latitude}, ${sample.longitude})`);
            console.log(`   Weight: ${sample.weight} kg`);
            console.log(`   Volume: ${sample.volume} m³`);
            console.log(`   Status: ${sample.status}`);
        }

        // Test 2: Push Status Update
        if (shipments.length > 0) {
            console.log('\n📤 Test 2: Pushing status update to Shopify...\n');

            const testShipment = shipments[0];

            try {
                const fulfillment = await shopifyService.pushStatusUpdate(
                    testShipment.shopifyOrderId,
                    'delivered'
                );

                if (fulfillment) {
                    console.log('✅ Status update successful');
                    console.log(`   Fulfillment ID: ${fulfillment.id || 'N/A'}`);
                } else {
                    console.log('ℹ️  No fulfillment created (status doesn\'t require update)');
                }
            } catch (error) {
                console.error('❌ Status update failed:', error.message);
            }
        }

        console.log('\n═══════════════════════════════════════════════════════');
        console.log('  ✅ SHOPIFY INTEGRATION TEST COMPLETE');
        console.log('═══════════════════════════════════════════════════════\n');

        process.exit(0);

    } catch (error) {
        console.error('\n❌ Test failed:', error);
        console.error(error.stack);
        process.exit(1);
    }
}

// Run the test
testShopifySync();
