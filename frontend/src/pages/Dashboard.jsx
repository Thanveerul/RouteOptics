import { useState, useEffect } from 'react';
import { locationAPI } from '../services/locationApi';

function Dashboard() {
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(null);

    // Fetch active driver locations
    const fetchLocations = async () => {
        try {
            setLoading(true);
            const response = await locationAPI.getActiveLocations();
            setLocations(response.data.locations || []);
            setLastUpdate(new Date());
            setError(null);
        } catch (err) {
            console.error('Error fetching locations:', err);
            setError('Failed to load driver locations');
        } finally {
            setLoading(false);
        }
    };

    // Initial fetch
    useEffect(() => {
        fetchLocations();

        // Auto-refresh every 30 seconds
        const interval = setInterval(fetchLocations, 30000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>📊 Dispatcher Dashboard</h2>
                <button onClick={fetchLocations} className="btn btn-primary">
                    🔄 Refresh
                </button>
            </div>

            {lastUpdate && (
                <div className="info-banner">
                    Last updated: {lastUpdate.toLocaleTimeString()}
                </div>
            )}

            {error && (
                <div className="alert alert-error">
                    {error}
                </div>
            )}

            <div className="dashboard-grid">
                {/* Active Drivers Section */}
                <div className="dashboard-card">
                    <h3>🚚 Active Drivers</h3>
                    {loading ? (
                        <div className="loading">Loading driver locations...</div>
                    ) : locations.length === 0 ? (
                        <div className="empty-state">
                            <p>No active drivers with location data</p>
                            <p className="hint">Drivers will appear here once they start sending GPS updates</p>
                        </div>
                    ) : (
                        <div className="driver-list">
                            {locations.map((location) => (
                                <div key={location.driverId} className="driver-card">
                                    <div className="driver-header">
                                        <span className="driver-name">👤 {location.driverName}</span>
                                        <span className="driver-status active">● Online</span>
                                    </div>
                                    <div className="driver-details">
                                        <div className="detail-row">
                                            <span className="label">📍 Location:</span>
                                            <span className="value">
                                                {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                                            </span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="label">🕐 Last Update:</span>
                                            <span className="value">{location.lastUpdate}</span>
                                        </div>
                                        {location.speed !== null && (
                                            <div className="detail-row">
                                                <span className="label">🚗 Speed:</span>
                                                <span className="value">{location.speed.toFixed(1)} km/h</span>
                                            </div>
                                        )}
                                        {location.accuracy !== null && (
                                            <div className="detail-row">
                                                <span className="label">📡 Accuracy:</span>
                                                <span className="value">±{location.accuracy.toFixed(1)}m</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Future Features Placeholder */}
                <div className="dashboard-card">
                    <h3>🗺️ Map View</h3>
                    <div className="dashboard-placeholder">
                        <p>Interactive map coming soon...</p>
                        <p className="hint">This will display:</p>
                        <ul>
                            <li>Real-time driver positions</li>
                            <li>Delivery routes</li>
                            <li>Customer locations</li>
                            <li>Traffic conditions</li>
                        </ul>
                    </div>
                </div>

                <div className="dashboard-card">
                    <h3>📦 Today's Deliveries</h3>
                    <div className="dashboard-placeholder">
                        <p>Delivery overview coming soon...</p>
                        <p className="hint">This will show:</p>
                        <ul>
                            <li>Pending deliveries</li>
                            <li>In-progress deliveries</li>
                            <li>Completed deliveries</li>
                            <li>Performance metrics</li>
                        </ul>
                    </div>
                </div>

                <div className="dashboard-card">
                    <h3>⚡ Quick Actions</h3>
                    <div className="dashboard-placeholder">
                        <p>Quick actions coming soon...</p>
                        <p className="hint">Available actions:</p>
                        <ul>
                            <li>Optimize today's routes</li>
                            <li>Assign unassigned orders</li>
                            <li>Send notifications to drivers</li>
                            <li>Generate reports</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
