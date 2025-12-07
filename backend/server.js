require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./models');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const vehicleRoutes = require('./routes/vehicles');
const driverRoutes = require('./routes/drivers');
const routeRoutes = require('./routes/routes');
const locationRoutes = require('./routes/locations');
const shipmentRoutes = require('./routes/shipments');

app.use('/api/vehicles', vehicleRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/shipments', shipmentRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'RouteOptics API is running' });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'RouteOptics Local Fulfillment Manager API',
        version: '1.0.0',
        endpoints: {
            vehicles: '/api/vehicles',
            drivers: '/api/drivers',
            routes: '/api/routes',
            locations: '/api/locations',
            shipments: '/api/shipments',
            health: '/health'
        }
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Database connection and server start
const startServer = async () => {
    try {
        // Test database connection
        await db.sequelize.authenticate();
        console.log('✓ Database connection established successfully.');

        // Sync database models (creates tables if they don't exist)
        await db.sequelize.sync({ alter: true });
        console.log('✓ Database models synchronized.');

        // Start server
        app.listen(PORT, () => {
            console.log(`✓ Server is running on port ${PORT}`);
            console.log(`✓ API available at http://localhost:${PORT}`);
            console.log(`✓ Health check: http://localhost:${PORT}/health`);
        });
    } catch (error) {
        console.error('✗ Unable to start server:', error);
        process.exit(1);
    }
};

startServer();

module.exports = app;
