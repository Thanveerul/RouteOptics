const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LocationHistory = sequelize.define('LocationHistory', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    driverId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'driver_id',
        references: {
            model: 'Drivers',
            key: 'id'
        }
    },
    latitude: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: false
    },
    longitude: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: false
    },
    timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    accuracy: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        comment: 'GPS accuracy in meters'
    },
    speed: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        comment: 'Speed in km/h'
    },
    heading: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        comment: 'Heading in degrees (0-360)'
    }
}, {
    tableName: 'LocationHistory',
    timestamps: true,
    indexes: [
        {
            fields: ['driver_id', 'timestamp']
        },
        {
            fields: ['timestamp']
        }
    ]
});

module.exports = LocationHistory;
