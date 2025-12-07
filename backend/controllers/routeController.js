const RouteOptimizerService = require('../services/RouteOptimizerService');
const shopifyService = require('../services/ShopifyIntegrationService');
const { Route, Shipment, Vehicle } = require('../models');

/**
 * Trigger route optimization
 */
exports.optimizeRoutes = async (req, res) => {
    try {
        console.log('📍 Route optimization requested');

        // Run optimization
        const result = await RouteOptimizerService.optimizeRoutes();

        if (!result.success) {
            return res.status(400).json(result);
        }

        // Save routes to database
        const savedRoutes = [];
        for (const route of result.routes) {
            const savedRoute = await Route.create({
                vehicleId: route.vehicleId,
                totalDistance: route.totalDistance,
                totalVolume: route.totalVolume,
                totalWeight: route.totalWeight,
                routeDate: new Date(),
                status: 'planned',
                routeData: route
            });

            // Update shipments with vehicle assignment
            for (let i = 0; i < route.deliverySequence.length; i++) {
                const shipmentId = route.shipments[i].id;
                await Shipment.update(
                    {
                        status: 'assigned',
                        assignedVehicleId: route.vehicleId,
                        assignedRouteOrder: i + 1
                    },
                    { where: { id: shipmentId } }
                );
            }

            savedRoutes.push(savedRoute);
        }

        res.json({
            success: true,
            message: `Optimized ${result.routes.length} routes`,
            routes: savedRoutes,
            totalDistance: result.totalDistance,
            optimizedAt: result.optimizedAt
        });

    } catch (error) {
        console.error('Error optimizing routes:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to optimize routes',
            message: error.message
        });
    }
};

/**
 * Get all routes
 */
exports.getAllRoutes = async (req, res) => {
    try {
        const routes = await Route.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json(routes);
    } catch (error) {
        console.error('Error fetching routes:', error);
        res.status(500).json({ error: 'Failed to fetch routes' });
    }
};

/**
 * Get single route by ID
 */
exports.getRouteById = async (req, res) => {
    try {
        const route = await Route.findByPk(req.params.id);
        if (!route) {
            return res.status(404).json({ error: 'Route not found' });
        }
        res.json(route);
    } catch (error) {
        console.error('Error fetching route:', error);
        res.status(500).json({ error: 'Failed to fetch route' });
    }
};

/**
 * Get loading manifest for a route
 */
exports.getLoadingManifest = async (req, res) => {
    try {
        const route = await Route.findByPk(req.params.id);
        if (!route) {
            return res.status(404).json({ error: 'Route not found' });
        }

        const manifest = {
            routeId: route.id,
            vehicleId: route.vehicleId,
            routeDate: route.routeDate,
            loadingOrder: route.routeData.loadingOrder || route.routeData.loadingManifest,
            deliverySequence: route.routeData.deliverySequence,
            totalDistance: route.totalDistance,
            instructions: 'Load items in the order shown below (LIFO - Last In, First Out)'
        };

        res.json(manifest);
    } catch (error) {
        console.error('Error fetching manifest:', error);
        res.status(500).json({ error: 'Failed to fetch loading manifest' });
    }
};

/**
 * Get driver's assigned route for today (for mobile app)
 */
exports.getDriverRoute = async (req, res) => {
    try {
        const driverId = parseInt(req.params.driverId);
        const today = new Date().toISOString().split('T')[0];

        console.log(`📱 Fetching route for driver ${driverId} on ${today}`);

        // Find vehicle assigned to driver (assuming 1:1 driver-vehicle for MVP)
        const vehicle = await Vehicle.findOne({
            where: { id: driverId }  // Simplified: vehicle ID = driver ID
        });

        if (!vehicle) {
            return res.status(404).json({
                error: 'No vehicle assigned to this driver'
            });
        }

        // Find today's route for this vehicle
        const route = await Route.findOne({
            where: {
                vehicleId: vehicle.id,
                routeDate: today,
                status: ['planned', 'in_progress']
            },
            order: [['createdAt', 'DESC']]
        });

        if (!route) {
            return res.status(404).json({
                error: 'No route assigned for today',
                message: 'Check with dispatcher for route assignment'
            });
        }

        // Return route with full data
        res.json({
            success: true,
            route: {
                id: route.id,
                vehicleId: route.vehicleId,
                totalDistance: parseFloat(route.totalDistance),
                totalVolume: parseFloat(route.totalVolume),
                totalWeight: parseFloat(route.totalWeight),
                routeDate: route.routeDate,
                status: route.status,
                ...route.routeData  // Includes loadingManifest, deliverySequence, shipments
            }
        });

    } catch (error) {
        console.error('Error fetching driver route:', error);
        res.status(500).json({ error: 'Failed to fetch route' });
    }
};

/**
 * Update shipment status (for mobile app)
 */
exports.updateShipmentStatus = async (req, res) => {
    try {
        const shipmentId = parseInt(req.params.id);
        const { status, driverId, timestamp, notes } = req.body;

        console.log(`📦 Updating shipment ${shipmentId} status to: ${status}`);

        // Validate status
        const validStatuses = ['pending', 'assigned', 'in_transit', 'delivered', 'attempted'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                error: 'Invalid status',
                validStatuses
            });
        }

        // Find shipment
        const shipment = await Shipment.findByPk(shipmentId);
        if (!shipment) {
            return res.status(404).json({ error: 'Shipment not found' });
        }

        // Update shipment
        await shipment.update({
            status,
            updatedAt: timestamp || new Date()
        });

        // Trigger Shopify sync for delivered/attempted statuses
        if (status === 'delivered' || status === 'attempted') {
            try {
                await shopifyService.pushStatusUpdate(
                    shipment.shopifyOrderId,
                    status
                );
                console.log(`✅ Shopify sync triggered for order ${shipment.shopifyOrderId}`);
            } catch (shopifyError) {
                console.error('Shopify sync failed:', shopifyError.message);
                // Don't fail the request if Shopify sync fails
            }
        }

        res.json({
            success: true,
            shipment: {
                id: shipment.id,
                shopifyOrderId: shipment.shopifyOrderId,
                status: shipment.status,
                customerAddress: shipment.customerAddress,
                updatedAt: shipment.updatedAt
            },
            message: `Shipment status updated to ${status}`
        });

    } catch (error) {
        console.error('Error updating shipment status:', error);
        res.status(500).json({ error: 'Failed to update shipment status' });
    }
};

