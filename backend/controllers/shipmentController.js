const { Shipment, Route } = require('../models');

/**
 * Get all unassigned shipments
 */
exports.getUnassigned = async (req, res) => {
    try {
        const shipments = await Shipment.findAll({
            where: {
                status: 'pending',
                assignedVehicleId: null
            },
            order: [['createdAt', 'DESC']]
        });

        res.json({
            success: true,
            count: shipments.length,
            shipments
        });

    } catch (error) {
        console.error('Error fetching unassigned shipments:', error);
        res.status(500).json({ error: 'Failed to fetch unassigned shipments' });
    }
};

/**
 * Manually assign shipment to route
 */
exports.assignToRoute = async (req, res) => {
    try {
        const { shipmentId, routeId, vehicleId } = req.body;

        if (!shipmentId || !routeId || !vehicleId) {
            return res.status(400).json({
                error: 'Missing required fields: shipmentId, routeId, vehicleId'
            });
        }

        // Find shipment
        const shipment = await Shipment.findByPk(shipmentId);
        if (!shipment) {
            return res.status(404).json({ error: 'Shipment not found' });
        }

        // Find route
        const route = await Route.findByPk(routeId);
        if (!route) {
            return res.status(404).json({ error: 'Route not found' });
        }

        // Update shipment
        await shipment.update({
            status: 'assigned',
            assignedVehicleId: vehicleId,
            assignedRouteOrder: route.routeData.shipments.length + 1
        });

        // Update route data to include new shipment
        const routeData = route.routeData;
        routeData.shipments.push({
            id: shipment.id,
            shopifyOrderId: shipment.shopifyOrderId,
            customerAddress: shipment.customerAddress,
            latitude: parseFloat(shipment.latitude),
            longitude: parseFloat(shipment.longitude),
            weight: parseFloat(shipment.weight),
            volume: parseFloat(shipment.volume)
        });

        // Recalculate totals
        routeData.totalVolume = routeData.shipments.reduce((sum, s) => sum + s.volume, 0);
        routeData.totalWeight = routeData.shipments.reduce((sum, s) => sum + s.weight, 0);

        await route.update({
            routeData,
            totalVolume: routeData.totalVolume,
            totalWeight: routeData.totalWeight
        });

        console.log(`✅ Assigned shipment ${shipmentId} to route ${routeId}`);

        res.json({
            success: true,
            message: 'Shipment assigned successfully',
            shipment,
            route
        });

    } catch (error) {
        console.error('Error assigning shipment:', error);
        res.status(500).json({ error: 'Failed to assign shipment' });
    }
};

/**
 * Get all shipments
 */
exports.getAllShipments = async (req, res) => {
    try {
        const shipments = await Shipment.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json(shipments);
    } catch (error) {
        console.error('Error fetching shipments:', error);
        res.status(500).json({ error: 'Failed to fetch shipments' });
    }
};

/**
 * Get shipment by ID
 */
exports.getShipmentById = async (req, res) => {
    try {
        const shipment = await Shipment.findByPk(req.params.id);
        if (!shipment) {
            return res.status(404).json({ error: 'Shipment not found' });
        }
        res.json(shipment);
    } catch (error) {
        console.error('Error fetching shipment:', error);
        res.status(500).json({ error: 'Failed to fetch shipment' });
    }
};
