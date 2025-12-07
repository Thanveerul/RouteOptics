const locationService = require('../services/LocationService');

/**
 * Receive GPS location update from driver
 */
exports.updateLocation = async (req, res) => {
    try {
        const { driver_id, latitude, longitude, timestamp, accuracy, speed, heading } = req.body;

        // Validation
        if (!driver_id || !latitude || !longitude) {
            return res.status(400).json({
                error: 'Missing required fields: driver_id, latitude, longitude'
            });
        }

        // Validate coordinates
        if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
            return res.status(400).json({
                error: 'Invalid coordinates'
            });
        }

        // Store location
        const location = await locationService.storeLocation({
            driverId: driver_id,
            latitude,
            longitude,
            timestamp: timestamp ? new Date(timestamp) : new Date(),
            accuracy,
            speed,
            heading
        });

        res.status(201).json({
            success: true,
            message: 'Location updated successfully',
            location: {
                id: location.id,
                driverId: location.driverId,
                latitude: parseFloat(location.latitude),
                longitude: parseFloat(location.longitude),
                timestamp: location.timestamp
            }
        });

    } catch (error) {
        console.error('Error updating location:', error);

        if (error.message.includes('not found')) {
            return res.status(404).json({ error: error.message });
        }

        res.status(500).json({
            error: 'Failed to update location',
            message: error.message
        });
    }
};

/**
 * Get latest location for a specific driver
 */
exports.getDriverLocation = async (req, res) => {
    try {
        const driverId = parseInt(req.params.id);

        const location = await locationService.getLatestLocation(driverId);

        if (!location) {
            return res.status(404).json({
                error: 'No location data found for this driver'
            });
        }

        res.json({
            driverId: location.driverId,
            latitude: parseFloat(location.latitude),
            longitude: parseFloat(location.longitude),
            timestamp: location.timestamp,
            accuracy: location.accuracy ? parseFloat(location.accuracy) : null,
            speed: location.speed ? parseFloat(location.speed) : null,
            heading: location.heading ? parseFloat(location.heading) : null,
            lastUpdate: locationService.getTimeAgo(location.timestamp)
        });

    } catch (error) {
        console.error('Error fetching driver location:', error);
        res.status(500).json({ error: 'Failed to fetch location' });
    }
};

/**
 * Get latest locations for all active drivers
 */
exports.getActiveLocations = async (req, res) => {
    try {
        const locations = await locationService.getActiveDriverLocations();

        res.json({
            count: locations.length,
            locations: locations
        });

    } catch (error) {
        console.error('Error fetching active locations:', error);
        res.status(500).json({ error: 'Failed to fetch active locations' });
    }
};

/**
 * Get location history for a driver
 */
exports.getLocationHistory = async (req, res) => {
    try {
        const driverId = parseInt(req.params.id);
        const { start_time, end_time } = req.query;

        // Default to last 24 hours if not specified
        const endTime = end_time ? new Date(end_time) : new Date();
        const startTime = start_time ? new Date(start_time) : new Date(endTime - 24 * 60 * 60 * 1000);

        const locations = await locationService.getLocationHistory(driverId, startTime, endTime);

        res.json({
            driverId,
            startTime,
            endTime,
            count: locations.length,
            locations: locations.map(loc => ({
                latitude: parseFloat(loc.latitude),
                longitude: parseFloat(loc.longitude),
                timestamp: loc.timestamp,
                speed: loc.speed ? parseFloat(loc.speed) : null
            }))
        });

    } catch (error) {
        console.error('Error fetching location history:', error);
        res.status(500).json({ error: 'Failed to fetch location history' });
    }
};
