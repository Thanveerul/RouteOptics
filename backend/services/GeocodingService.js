/**
 * Geocoding Service
 * Converts addresses to latitude/longitude coordinates
 */

class GeocodingService {
    constructor() {
        this.provider = process.env.GEOCODING_PROVIDER || 'mock';
        this.googleApiKey = process.env.GOOGLE_MAPS_API_KEY;
        this.cache = new Map(); // Simple in-memory cache
    }

    /**
     * Geocode an address to lat/lng coordinates
     * @param {string} address - Full address string
     * @returns {Promise<Object>} {lat, lng, formatted_address}
     */
    async geocode(address) {
        // Check cache first
        const cacheKey = address.toLowerCase().trim();
        if (this.cache.has(cacheKey)) {
            console.log(`📍 Geocoding cache hit: ${address}`);
            return this.cache.get(cacheKey);
        }

        let result;

        if (this.provider === 'mock') {
            result = await this.mockGeocode(address);
        } else if (this.provider === 'google') {
            result = await this.googleGeocode(address);
        } else {
            throw new Error(`Unknown geocoding provider: ${this.provider}`);
        }

        // Cache the result
        this.cache.set(cacheKey, result);

        return result;
    }

    /**
     * Mock geocoding for testing (generates coordinates in NYC area)
     */
    async mockGeocode(address) {
        console.log(`📍 Mock geocoding: ${address}`);

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 50));

        // Generate random coordinates in NYC area
        // NYC bounds: ~40.70-40.80 lat, -74.02 to -73.95 lng
        const lat = 40.70 + Math.random() * 0.10;
        const lng = -74.02 + Math.random() * 0.07;

        return {
            lat: parseFloat(lat.toFixed(6)),
            lng: parseFloat(lng.toFixed(6)),
            formatted_address: address,
            provider: 'mock'
        };
    }

    /**
     * Google Maps Geocoding API
     */
    async googleGeocode(address) {
        if (!this.googleApiKey) {
            throw new Error('Google Maps API key not configured');
        }

        const axios = require('axios');
        const url = 'https://maps.googleapis.com/maps/api/geocode/json';

        try {
            const response = await axios.get(url, {
                params: {
                    address: address,
                    key: this.googleApiKey
                }
            });

            if (response.data.status !== 'OK' || !response.data.results.length) {
                throw new Error(`Geocoding failed: ${response.data.status}`);
            }

            const result = response.data.results[0];
            const location = result.geometry.location;

            return {
                lat: location.lat,
                lng: location.lng,
                formatted_address: result.formatted_address,
                provider: 'google'
            };

        } catch (error) {
            console.error('Google Geocoding Error:', error.message);
            throw error;
        }
    }

    /**
     * Batch geocode multiple addresses
     * @param {Array<string>} addresses - Array of addresses
     * @returns {Promise<Array>} Array of geocoded results
     */
    async batchGeocode(addresses) {
        const results = [];

        for (const address of addresses) {
            try {
                const result = await this.geocode(address);
                results.push({ address, ...result, success: true });
            } catch (error) {
                console.error(`Failed to geocode ${address}:`, error.message);
                results.push({ address, success: false, error: error.message });
            }

            // Add small delay to respect rate limits
            await new Promise(resolve => setTimeout(resolve, 100));
        }

        return results;
    }

    /**
     * Clear geocoding cache
     */
    clearCache() {
        this.cache.clear();
        console.log('📍 Geocoding cache cleared');
    }
}

module.exports = new GeocodingService();
