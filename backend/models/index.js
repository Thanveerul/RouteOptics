const sequelize = require('../config/database');
const Vehicle = require('./Vehicle');
const Driver = require('./Driver');
const Shipment = require('./Shipment');
const Route = require('./Route');
const LocationHistory = require('./LocationHistory');

// Define associations here if needed in the future
// Example: Vehicle.hasMany(Shipment);

const db = {
    sequelize,
    Vehicle,
    Driver,
    Shipment,
    Route,
    LocationHistory
};

module.exports = db;
