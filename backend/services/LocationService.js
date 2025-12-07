/**
 * Location Service
 * Business logic for GPS location tracking
 */

const { LocationHistory, Driver } = require('../models');
const { Op } = require('sequelize');

class LocationService {
    /**
     * Store a location update
     * @param {Object} locationData - GPS location data
     * @returns {Promise<Object>} Created location record
     */
    async storeLocation(locationData) {
        const { driverId, latitude, longitude, timestamp, accuracy, speed, heading } = locationData;

        // Validate driver exists
        const driver = await Driver.findByPk(driverId);
        if (!driver) {
            throw new Error(`Driver with ID ${driverId} not found`);
        }

        // Create location record
        const location = await LocationHistory.create({
            driverId,
            latitude,
            longitude,
            timestamp: timestamp || new Date(),
            accuracy,
            speed,
            heading
        });

        return location;
    }

    /**
     * Get latest location for a specific driver
     * @param {number} driverId - Driver ID
     * @returns {Promise<Object|null>} Latest location or null
     */
    async getLatestLocation(driverId) {
        const location = await LocationHistory.findOne({
            where: { driverId },
            order: [['timestamp', 'DESC']],
            include: [{
                model: Driver,
                attributes: ['id', 'name', 'isActive']
            }]
        });

        return location;
    }

    /**
     * Get latest locations for all active drivers
     * @returns {Promise<Array>} Array of latest locations
     */
    async getActiveDriverLocations() {
        // Get all active drivers
        const activeDrivers = await Driver.findAll({
            where: { isActive: true }
        });

        const locations = [];

        for (const driver of activeDrivers) {
            const location = await this.getLatestLocation(driver.id);
            if (location) {
                locations.push({
                    driverId: driver.id,
                    driverName: driver.name,
                    latitude: parseFloat(location.latitude),
                    longitude: parseFloat(location.longitude),
                    timestamp: location.timestamp,
                    accuracy: location.accuracy ? parseFloat(location.accuracy) : null,
                    speed: location.speed ? parseFloat(location.speed) : null,
                    heading: location.heading ? parseFloat(location.heading) : null,
                    lastUpdate: this.getTimeAgo(location.timestamp)
                });
            }
        }

        return locations;
    }

    /**
     * Get location history for a driver within a time range
     * @param {number} driverId - Driver ID
     * @param {Date} startTime - Start time
     * @param {Date} endTime - End time
     * @returns {Promise<Array>} Array of location records
     */
    async getLocationHistory(driverId, startTime, endTime) {
        const locations = await LocationHistory.findAll({
            where: {
                driverId,
                timestamp: {
                    [Op.between]: [startTime, endTime]
                }
            },
            order: [['timestamp', 'ASC']]
        });

        return locations;
    }

    /**
     * Calculate distance traveled by a driver
     * @param {number} driverId - Driver ID
     * @param {Date} startTime - Start time
     * @param {Date} endTime - End time
     * @returns {Promise<number>} Distance in kilometers
     */
    async calculateDistanceTraveled(driverId, startTime, endTime) {
        const locations = await this.getLocationHistory(driverId, startTime, endTime);

        if (locations.length < 2) {
            return 0;
        }

        let totalDistance = 0;

        for (let i = 1; i < locations.length; i++) {
            const prev = locations[i - 1];
            const curr = locations[i];

            const distance = this.haversineDistance(
                parseFloat(prev.latitude),
                parseFloat(prev.longitude),
                parseFloat(curr.latitude),
                parseFloat(curr.longitude)
            );

            totalDistance += distance;
        }

        return parseFloat(totalDistance.toFixed(2));
    }

    /**
     * Calculate Haversine distance between two points
     * @param {number} lat1 - Latitude of first point
     * @param {number} lng1 - Longitude of first point
     * @param {number} lat2 - Latitude of second point
     * @param {number} lng2 - Longitude of second point
     * @returns {number} Distance in kilometers
     */
    haversineDistance(lat1, lng1, lat2, lng2) {
        const toRadians = (degrees) => degrees * (Math.PI / 180);
        const R = 6371; // Earth's radius in km

        const dLat = toRadians(lat2 - lat1);
        const dLng = toRadians(lng2 - lng1);

        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRadians(lat1)) *
            Math.cos(toRadians(lat2)) *
            Math.sin(dLng / 2) *
            Math.sin(dLng / 2);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    /**
     * Get human-readable time ago string
     * @param {Date} timestamp - Timestamp
     * @returns {string} Time ago string
     */
    getTimeAgo(timestamp) {
        const seconds = Math.floor((new Date() - new Date(timestamp)) / 1000);

        if (seconds < 60) return `${seconds}s ago`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        return `${Math.floor(seconds / 86400)}d ago`;
    }

    /**
     * Clean up old location data (data retention)
     * @param {number} daysToKeep - Number of days to keep
     * @returns {Promise<number>} Number of records deleted
     */
    async cleanupOldLocations(daysToKeep = 30) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

        const deleted = await LocationHistory.destroy({
            where: {
                timestamp: {
                    [Op.lt]: cutoffDate
                }
            }
        });

        console.log(`🗑️  Cleaned up ${deleted} location records older than ${daysToKeep} days`);
        return deleted;
    }
}

module.exports = new LocationService();
