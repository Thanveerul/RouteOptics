const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Vehicle = sequelize.define('Vehicle', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    licensePlate: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        field: 'license_plate'
    },
    maxVolume: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        field: 'max_volume'
    },
    maxWeight: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        field: 'max_weight'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    }
}, {
    tableName: 'Vehicles',
    timestamps: true
});

module.exports = Vehicle;
