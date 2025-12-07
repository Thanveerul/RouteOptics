const express = require('express');
const router = express.Router();
const routeController = require('../controllers/routeController');

// Route optimization and management
router.post('/optimize', routeController.optimizeRoutes);
router.get('/', routeController.getAllRoutes);
router.get('/:id', routeController.getRouteById);
router.get('/:id/manifest', routeController.getLoadingManifest);

// Mobile app endpoints
router.get('/driver/:driverId/today', routeController.getDriverRoute);
router.put('/shipment/:id/status', routeController.updateShipmentStatus);

module.exports = router;
