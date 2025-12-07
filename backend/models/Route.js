const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Route = sequelize.define('Route', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    vehicleId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'vehicle_id'
    },
    totalDistance: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        field: 'total_distance'
    },
    totalVolume: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        field: 'total_volume'
    },
    totalWeight: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        field: 'total_weight'
    },
    routeDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: 'route_date'
    },
    status: {
        type: DataTypes.ENUM('planned', 'in_progress', 'completed', 'cancelled'),
        defaultValue: 'planned'
    },
    routeData: {
        type: DataTypes.JSON,
        allowNull: true,
        field: 'route_data',
        comment: 'Full route details including delivery sequence and loading manifest'
    }
}, {
    tableName: 'Routes',
    timestamps: true
});

module.exports = Route;
