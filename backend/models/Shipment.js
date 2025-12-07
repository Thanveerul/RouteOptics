const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Shipment = sequelize.define('Shipment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    shopifyOrderId: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: 'shopify_order_id'
    },
    customerAddress: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: 'customer_address'
    },
    weight: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    volume: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('pending', 'assigned', 'in_transit', 'delivered'),
        defaultValue: 'pending'
    },
    latitude: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true,
        field: 'latitude'
    },
    longitude: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true,
        field: 'longitude'
    },
    assignedVehicleId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'assigned_vehicle_id'
    },
    assignedRouteOrder: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'assigned_route_order'
    }
}, {
    tableName: 'Shipments',
    timestamps: true
});

module.exports = Shipment;
