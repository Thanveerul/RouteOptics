/**
 * Shopify Integration Service
 * Handles synchronization between Shopify and internal fulfillment system
 */

const shopifyClient = require('./ShopifyApiClient');
const geocodingService = require('./GeocodingService');
const { Shipment } = require('../models');

class ShopifyIntegrationService {
    /**
     * Pull daily orders from Shopify Fulfillment API
     * @returns {Promise<Object>} Summary of pulled orders
     */
    async pullDailyOrders() {
        try {
            console.log('📦 Pulling daily orders from Shopify...');

            // Get today's date range
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);

            // Query Shopify for unfulfilled orders
            const orders = await shopifyClient.getOrders({
                status: 'any',
                created_at_min: startOfDay.toISOString(),
                limit: 250
            });

            console.log(`   Found ${orders.length} total orders`);

            // Filter for local delivery orders (by tag)
            const localDeliveryTag = process.env.SHOPIFY_LOCAL_DELIVERY_TAG || 'local-delivery';
            const localOrders = orders.filter(order =>
                order.tags && order.tags.includes(localDeliveryTag)
            );

            console.log(`   ${localOrders.length} orders tagged for local delivery`);

            const results = {
                total: orders.length,
                localDelivery: localOrders.length,
                created: 0,
                updated: 0,
                errors: []
            };

            // Process each local delivery order
            for (const order of localOrders) {
                try {
                    await this.processOrder(order);
                    results.created++;
                } catch (error) {
                    console.error(`   Error processing order ${order.id}:`, error.message);
                    results.errors.push({
                        orderId: order.id,
                        error: error.message
                    });
                }
            }

            console.log(`✅ Order sync complete: ${results.created} created, ${results.errors.length} errors`);
            return results;

        } catch (error) {
            console.error('❌ Failed to pull daily orders:', error);
            throw error;
        }
    }

    /**
     * Process a single Shopify order
     * @param {Object} order - Shopify order object
     */
    async processOrder(order) {
        // Format address
        const address = this.formatAddress(order.shipping_address);

        // Geocode address to get coordinates
        const coords = await geocodingService.geocode(address);

        // Calculate weight and volume from line items
        const { weight, volume } = this.calculateDimensions(order.line_items);

        // Create or update shipment
        const [shipment, created] = await Shipment.upsert({
            shopifyOrderId: order.id.toString(),
            customerAddress: address,
            latitude: coords.lat,
            longitude: coords.lng,
            weight: weight,
            volume: volume,
            status: 'pending'
        }, {
            returning: true
        });

        console.log(`   ${created ? 'Created' : 'Updated'} shipment for order #${order.order_number}`);

        return shipment;
    }

    /**
     * Format Shopify shipping address to string
     * @param {Object} shippingAddress - Shopify shipping address object
     * @returns {string} Formatted address
     */
    formatAddress(shippingAddress) {
        const parts = [
            shippingAddress.address1,
            shippingAddress.address2,
            shippingAddress.city,
            shippingAddress.province,
            shippingAddress.zip
        ].filter(Boolean);

        return parts.join(', ');
    }

    /**
     * Calculate weight and volume from line items
     * @param {Array} lineItems - Shopify line items
     * @returns {Object} {weight, volume}
     */
    calculateDimensions(lineItems) {
        // Calculate total weight (grams to kg)
        const totalGrams = lineItems.reduce((sum, item) => {
            return sum + (item.grams * item.quantity);
        }, 0);
        const weight = totalGrams / 1000; // Convert to kg

        // Estimate volume (simplified: 1kg ≈ 0.01 m³)
        // In production, use actual product dimensions
        const volume = weight * 0.01;

        return {
            weight: parseFloat(weight.toFixed(2)),
            volume: parseFloat(volume.toFixed(2))
        };
    }

    /**
     * Push status update to Shopify for an order
     * @param {string} orderId - Shopify order ID
     * @param {string} status - Internal shipment status
     * @returns {Promise<Object>} Shopify fulfillment response
     */
    async pushStatusUpdate(orderId, status) {
        try {
            console.log(`📤 Pushing status update to Shopify: Order ${orderId} → ${status}`);

            // Map internal status to Shopify fulfillment status
            const shopifyStatus = this.mapStatusToShopify(status);

            if (!shopifyStatus) {
                console.log(`   Status '${status}' does not require Shopify update`);
                return null;
            }

            // Get shipment details
            const shipment = await Shipment.findOne({
                where: { shopifyOrderId: orderId }
            });

            if (!shipment) {
                throw new Error(`Shipment not found for Shopify order ${orderId}`);
            }

            // Create or update fulfillment based on status
            let fulfillment;

            if (status === 'delivered') {
                // Create fulfillment with success status
                fulfillment = await shopifyClient.createFulfillment({
                    order_id: orderId,
                    tracking_number: shipment.id.toString(),
                    notify_customer: true
                });

                console.log(`✅ Created fulfillment for order ${orderId}`);
            } else if (status === 'in_transit') {
                // Create fulfillment in transit
                fulfillment = await shopifyClient.createFulfillment({
                    order_id: orderId,
                    tracking_number: shipment.id.toString(),
                    notify_customer: true
                });

                console.log(`✅ Created in-transit fulfillment for order ${orderId}`);
            }

            return fulfillment;

        } catch (error) {
            console.error(`❌ Failed to push status update for order ${orderId}:`, error.message);
            throw error;
        }
    }

    /**
     * Map internal status to Shopify fulfillment action
     * @param {string} internalStatus - Internal shipment status
     * @returns {string|null} Shopify action or null if no action needed
     */
    mapStatusToShopify(internalStatus) {
        const statusMap = {
            'pending': null,
            'assigned': null,
            'in_transit': 'create_fulfillment',
            'delivered': 'create_fulfillment'
        };

        return statusMap[internalStatus] || null;
    }

    /**
     * Check if an address is eligible for local delivery
     * @param {Object} shippingAddress - Shopify shipping address
     * @returns {boolean} True if eligible for local delivery
     */
    isLocalDelivery(shippingAddress) {
        // Example: Check if in specific postal code range or city
        const localZipPrefixes = process.env.LOCAL_ZIP_PREFIXES?.split(',') || ['100', '101'];
        const zipPrefix = shippingAddress.zip?.substring(0, 3);

        return localZipPrefixes.includes(zipPrefix);
    }
}

module.exports = new ShopifyIntegrationService();
