/**
 * Shopify API Client
 * Wrapper for Shopify Admin API calls with authentication and error handling
 */

const axios = require('axios');

class ShopifyApiClient {
    constructor() {
        this.storeUrl = process.env.SHOPIFY_STORE_URL;
        this.accessToken = process.env.SHOPIFY_ACCESS_TOKEN;
        this.apiVersion = process.env.SHOPIFY_API_VERSION || '2024-01';
        this.useMock = process.env.SHOPIFY_USE_MOCK === 'true' || !this.accessToken;

        if (this.useMock) {
            console.log('⚠️  Shopify API Client running in MOCK mode');
        }
    }

    /**
     * Get base URL for Shopify API
     */
    getBaseUrl() {
        return `https://${this.storeUrl}/admin/api/${this.apiVersion}`;
    }

    /**
     * Make authenticated request to Shopify API
     */
    async request(method, endpoint, data = null) {
        if (this.useMock) {
            return this.mockRequest(method, endpoint, data);
        }

        try {
            const config = {
                method,
                url: `${this.getBaseUrl()}${endpoint}`,
                headers: {
                    'X-Shopify-Access-Token': this.accessToken,
                    'Content-Type': 'application/json'
                }
            };

            if (data) {
                config.data = data;
            }

            const response = await axios(config);
            return response.data;

        } catch (error) {
            console.error('Shopify API Error:', error.response?.data || error.message);
            throw new Error(`Shopify API request failed: ${error.message}`);
        }
    }

    /**
     * Mock Shopify API responses for testing
     */
    async mockRequest(method, endpoint, data) {
        console.log(`📦 Mock Shopify API: ${method} ${endpoint}`);

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 100));

        if (endpoint.includes('/orders.json')) {
            return require('../mocks/shopify-orders.json');
        }

        if (endpoint.includes('/fulfillments.json')) {
            return {
                fulfillment: {
                    id: Math.floor(Math.random() * 1000000),
                    order_id: data?.fulfillment?.order_id,
                    status: 'success',
                    created_at: new Date().toISOString()
                }
            };
        }

        return { success: true };
    }

    /**
     * Get orders from Shopify
     * @param {Object} filters - Query filters
     * @returns {Promise<Array>} Array of orders
     */
    async getOrders(filters = {}) {
        const params = new URLSearchParams();

        if (filters.status) params.append('status', filters.status);
        if (filters.created_at_min) params.append('created_at_min', filters.created_at_min);
        if (filters.created_at_max) params.append('created_at_max', filters.created_at_max);
        if (filters.limit) params.append('limit', filters.limit);

        const queryString = params.toString();
        const endpoint = `/orders.json${queryString ? '?' + queryString : ''}`;

        const response = await this.request('GET', endpoint);
        return response.orders || [];
    }

    /**
     * Create fulfillment for an order
     * @param {Object} fulfillmentData - Fulfillment details
     * @returns {Promise<Object>} Created fulfillment
     */
    async createFulfillment(fulfillmentData) {
        const { order_id, line_items, tracking_number, notify_customer } = fulfillmentData;

        const endpoint = `/orders/${order_id}/fulfillments.json`;
        const data = {
            fulfillment: {
                line_items: line_items || [],
                tracking_number: tracking_number || '',
                notify_customer: notify_customer !== false
            }
        };

        const response = await this.request('POST', endpoint, data);
        return response.fulfillment;
    }

    /**
     * Update fulfillment status
     * @param {number} orderId - Order ID
     * @param {number} fulfillmentId - Fulfillment ID
     * @param {string} status - New status
     * @returns {Promise<Object>} Updated fulfillment
     */
    async updateFulfillment(orderId, fulfillmentId, status) {
        const endpoint = `/orders/${orderId}/fulfillments/${fulfillmentId}.json`;
        const data = {
            fulfillment: {
                status: status
            }
        };

        const response = await this.request('PUT', endpoint, data);
        return response.fulfillment;
    }
}

module.exports = new ShopifyApiClient();
