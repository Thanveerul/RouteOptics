const express = require('express');
const router = express.Router();
const shipmentController = require('../controllers/shipmentController');

// Shipment management
router.get('/', shipmentController.getAllShipments);
router.get('/unassigned', shipmentController.getUnassigned);
router.get('/:id', shipmentController.getShipmentById);
router.post('/assign', shipmentController.assignToRoute);

module.exports = router;
