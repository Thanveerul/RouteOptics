const Driver = require('../models/Driver');

/**
 * Driver login (for mobile app)
 */
exports.login = async (req, res) => {
    try {
        const { driverId, pin } = req.body;

        if (!driverId) {
            return res.status(400).json({ error: 'Driver ID is required' });
        }

        // Find driver
        const driver = await Driver.findByPk(driverId);

        if (!driver) {
            return res.status(401).json({ error: 'Invalid driver ID' });
        }

        if (!driver.isActive) {
            return res.status(403).json({ error: 'Driver account is inactive' });
        }

        // For MVP, we're not implementing password/PIN validation
        // In production, add password hashing and validation here

        res.json({
            success: true,
            driver: {
                id: driver.id,
                name: driver.name,
                isActive: driver.isActive,
                contact: driver.contact
            },
            message: 'Login successful'
        });

    } catch (error) {
        console.error('Driver login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
};

// Get all drivers
exports.getAllDrivers = async (req, res) => {
    try {
        const drivers = await Driver.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json(drivers);
    } catch (error) {
        console.error('Error fetching drivers:', error);
        res.status(500).json({ error: 'Failed to fetch drivers' });
    }
};

// Get single driver by ID
exports.getDriverById = async (req, res) => {
    try {
        const driver = await Driver.findByPk(req.params.id);
        if (!driver) {
            return res.status(404).json({ error: 'Driver not found' });
        }
        res.json(driver);
    } catch (error) {
        console.error('Error fetching driver:', error);
        res.status(500).json({ error: 'Failed to fetch driver' });
    }
};

// Create new driver
exports.createDriver = async (req, res) => {
    try {
        const { name, contact, isActive } = req.body;

        // Validation
        if (!name || !contact) {
            return res.status(400).json({
                error: 'Missing required fields: name, contact'
            });
        }

        const driver = await Driver.create({
            name,
            contact,
            isActive: isActive !== undefined ? isActive : true
        });

        res.status(201).json(driver);
    } catch (error) {
        console.error('Error creating driver:', error);
        res.status(500).json({ error: 'Failed to create driver' });
    }
};

// Update driver
exports.updateDriver = async (req, res) => {
    try {
        const driver = await Driver.findByPk(req.params.id);
        if (!driver) {
            return res.status(404).json({ error: 'Driver not found' });
        }

        const { name, contact, isActive } = req.body;

        await driver.update({
            name: name || driver.name,
            contact: contact || driver.contact,
            isActive: isActive !== undefined ? isActive : driver.isActive
        });

        res.json(driver);
    } catch (error) {
        console.error('Error updating driver:', error);
        res.status(500).json({ error: 'Failed to update driver' });
    }
};

// Delete driver
exports.deleteDriver = async (req, res) => {
    try {
        const driver = await Driver.findByPk(req.params.id);
        if (!driver) {
            return res.status(404).json({ error: 'Driver not found' });
        }

        await driver.destroy();
        res.json({ message: 'Driver deleted successfully' });
    } catch (error) {
        console.error('Error deleting driver:', error);
        res.status(500).json({ error: 'Failed to delete driver' });
    }
};
