const express = require('express');
const router = express.Router();
const locationController = require('../controllers/locationController');

// Location tracking endpoints
router.post('/driver/location', locationController.updateLocation);
router.get('/driver/:id/location', locationController.getDriverLocation);
router.get('/driver/:id/history', locationController.getLocationHistory);
router.get('/active', locationController.getActiveLocations);

module.exports = router;
