const { spawn } = require('child_process');
const path = require('path');
const { Vehicle, Shipment } = require('../models');

/**
 * Route Optimizer Service
 * Integrates with Python OR-Tools VRP solver to optimize delivery routes
 */
class RouteOptimizerService {
    constructor() {
        this.pythonPath = process.env.PYTHON_PATH || 'python';
        this.vrpSolverPath = path.join(__dirname, '../python/vrp_solver.py');
        this.depotLat = parseFloat(process.env.DEPOT_LAT || '40.7128');
        this.depotLng = parseFloat(process.env.DEPOT_LNG || '-74.0060');
    }

    /**
     * Main entry point for route optimization
     * @param {Object} options - Optimization options
     * @returns {Promise<Object>} Optimized routes with loading manifests
     */
    async optimizeRoutes(options = {}) {
        try {
            console.log('🚀 Starting route optimization...');

            // Prepare VRP input data
            const vrpInput = await this.prepareVRPInput(options);

            if (vrpInput.shipments.length === 0) {
                return {
                    success: false,
                    message: 'No unassigned shipments to optimize',
                    routes: [],
                    totalDistance: 0
                };
            }

            if (vrpInput.vehicles.length === 0) {
                return {
                    success: false,
                    message: 'No available vehicles',
                    routes: [],
                    totalDistance: 0
                };
            }

            console.log(`📦 Processing ${vrpInput.shipments.length} shipments with ${vrpInput.vehicles.length} vehicles`);

            // Execute Python VRP solver
            const solution = await this.executePythonSolver(vrpInput);

            // Process and return solution
            return this.processVRPOutput(solution);

        } catch (error) {
            console.error('❌ Route optimization failed:', error);
            throw error;
        }
    }

    /**
     * Prepare VRP input data from database
     * @param {Object} options - Filter options
     * @returns {Promise<Object>} VRP input data
     */
    async prepareVRPInput(options = {}) {
        // Fetch unassigned shipments (status = 'pending')
        const shipments = await Shipment.findAll({
            where: {
                status: 'pending',
                latitude: { [require('sequelize').Op.ne]: null },
                longitude: { [require('sequelize').Op.ne]: null }
            }
        });

        // Fetch available vehicles (isActive = true)
        const vehicles = await Vehicle.findAll({
            where: { isActive: true }
        });

        // Transform to VRP format
        const vrpInput = {
            depot: {
                lat: this.depotLat,
                lng: this.depotLng
            },
            vehicles: vehicles.map(v => ({
                id: v.id,
                maxVolume: parseFloat(v.maxVolume),
                maxWeight: parseFloat(v.maxWeight)
            })),
            shipments: shipments.map(s => ({
                id: s.id,
                lat: parseFloat(s.latitude),
                lng: parseFloat(s.longitude),
                volume: parseFloat(s.volume),
                weight: parseFloat(s.weight),
                address: s.customerAddress,
                shopifyOrderId: s.shopifyOrderId
            }))
        };

        return vrpInput;
    }

    /**
     * Execute Python VRP solver via child process
     * @param {Object} vrpInput - VRP input data
     * @returns {Promise<Object>} VRP solution
     */
    executePythonSolver(vrpInput) {
        return new Promise((resolve, reject) => {
            const pythonProcess = spawn(this.pythonPath, [this.vrpSolverPath]);

            let outputData = '';
            let errorData = '';

            // Send input data to Python process
            pythonProcess.stdin.write(JSON.stringify(vrpInput));
            pythonProcess.stdin.end();

            // Collect output
            pythonProcess.stdout.on('data', (data) => {
                outputData += data.toString();
            });

            pythonProcess.stderr.on('data', (data) => {
                errorData += data.toString();
            });

            // Handle process completion
            pythonProcess.on('close', (code) => {
                if (code !== 0) {
                    console.error('Python solver error:', errorData);
                    reject(new Error(`VRP solver failed with code ${code}: ${errorData}`));
                } else {
                    try {
                        const result = JSON.parse(outputData);
                        if (result.error) {
                            reject(new Error(`VRP solver error: ${result.error}`));
                        } else {
                            resolve(result);
                        }
                    } catch (parseError) {
                        console.error('Failed to parse Python output:', outputData);
                        reject(new Error(`Failed to parse VRP solution: ${parseError.message}`));
                    }
                }
            });

            pythonProcess.on('error', (error) => {
                reject(new Error(`Failed to start Python process: ${error.message}`));
            });
        });
    }

    /**
     * Process VRP output and format for API response
     * @param {Object} solution - Raw VRP solution
     * @returns {Object} Formatted solution
     */
    processVRPOutput(solution) {
        console.log(`✅ Optimization complete: ${solution.routes.length} routes, ${solution.totalDistance.toFixed(2)} km total`);

        // Log route details
        solution.routes.forEach((route, index) => {
            console.log(`  Route ${index + 1} (Vehicle ${route.vehicleId}):`);
            console.log(`    - Distance: ${route.totalDistance} km`);
            console.log(`    - Stops: ${route.deliverySequence.length}`);
            console.log(`    - Volume: ${route.totalVolume}/${route.totalWeight} (used/capacity)`);
            console.log(`    - Delivery order: [${route.deliverySequence.join(', ')}]`);
            console.log(`    - Loading order (LIFO): [${route.loadingManifest.join(', ')}]`);
        });

        if (solution.unassignedShipments.length > 0) {
            console.warn(`⚠️  ${solution.unassignedShipments.length} shipments could not be assigned`);
        }

        return {
            success: true,
            routes: solution.routes,
            totalDistance: solution.totalDistance,
            unassignedShipments: solution.unassignedShipments,
            optimizedAt: new Date().toISOString()
        };
    }

    /**
     * Optimize routes with mock data (for testing)
     * @param {Array} mockShipments - Mock shipment data
     * @param {Array} mockVehicles - Mock vehicle data
     * @returns {Promise<Object>} Optimized routes
     */
    async optimizeWithMockData(mockShipments, mockVehicles) {
        const vrpInput = {
            depot: {
                lat: this.depotLat,
                lng: this.depotLng
            },
            vehicles: mockVehicles,
            shipments: mockShipments
        };

        const solution = await this.executePythonSolver(vrpInput);
        return this.processVRPOutput(solution);
    }
}

module.exports = new RouteOptimizerService();
