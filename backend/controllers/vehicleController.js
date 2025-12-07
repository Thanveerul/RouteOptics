const Vehicle = require('../models/Vehicle');

// Get all vehicles
exports.getAllVehicles = async (req, res) => {
    try {
        const vehicles = await Vehicle.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json(vehicles);
    } catch (error) {
        console.error('Error fetching vehicles:', error);
        res.status(500).json({ error: 'Failed to fetch vehicles' });
    }
};

// Get single vehicle by ID
exports.getVehicleById = async (req, res) => {
    try {
        const vehicle = await Vehicle.findByPk(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ error: 'Vehicle not found' });
        }
        res.json(vehicle);
    } catch (error) {
        console.error('Error fetching vehicle:', error);
        res.status(500).json({ error: 'Failed to fetch vehicle' });
    }
};

// Create new vehicle
exports.createVehicle = async (req, res) => {
    try {
        const { licensePlate, maxVolume, maxWeight, isActive } = req.body;

        // Validation
        if (!licensePlate || !maxVolume || !maxWeight) {
            return res.status(400).json({
                error: 'Missing required fields: licensePlate, maxVolume, maxWeight'
            });
        }

        const vehicle = await Vehicle.create({
            licensePlate,
            maxVolume,
            maxWeight,
            isActive: isActive !== undefined ? isActive : true
        });

        res.status(201).json(vehicle);
    } catch (error) {
        console.error('Error creating vehicle:', error);
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'License plate already exists' });
        }
        res.status(500).json({ error: 'Failed to create vehicle' });
    }
};

// Update vehicle
exports.updateVehicle = async (req, res) => {
    try {
        const vehicle = await Vehicle.findByPk(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ error: 'Vehicle not found' });
        }

        const { licensePlate, maxVolume, maxWeight, isActive } = req.body;

        await vehicle.update({
            licensePlate: licensePlate || vehicle.licensePlate,
            maxVolume: maxVolume || vehicle.maxVolume,
            maxWeight: maxWeight || vehicle.maxWeight,
            isActive: isActive !== undefined ? isActive : vehicle.isActive
        });

        res.json(vehicle);
    } catch (error) {
        console.error('Error updating vehicle:', error);
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'License plate already exists' });
        }
        res.status(500).json({ error: 'Failed to update vehicle' });
    }
};

// Delete vehicle
exports.deleteVehicle = async (req, res) => {
    try {
        const vehicle = await Vehicle.findByPk(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ error: 'Vehicle not found' });
        }

        await vehicle.destroy();
        res.json({ message: 'Vehicle deleted successfully' });
    } catch (error) {
        console.error('Error deleting vehicle:', error);
        res.status(500).json({ error: 'Failed to delete vehicle' });
    }
};
