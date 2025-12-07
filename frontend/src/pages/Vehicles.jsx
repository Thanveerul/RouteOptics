import { useState, useEffect } from 'react';
import { vehicleAPI } from '../services/api';
import VehicleForm from '../components/VehicleForm';
import VehicleTable from '../components/VehicleTable';

function Vehicles() {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');
    const [showForm, setShowForm] = useState(true);
    const [editingVehicle, setEditingVehicle] = useState(null);

    // Fetch vehicles on component mount
    useEffect(() => {
        fetchVehicles();
    }, []);

    const fetchVehicles = async () => {
        try {
            setLoading(true);
            const response = await vehicleAPI.getAll();
            setVehicles(response.data);
            setError(null);
        } catch (err) {
            console.error('Error fetching vehicles:', err);
            setError('Failed to load vehicles. Please check if the backend server is running.');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateVehicle = async (formData) => {
        try {
            const response = await vehicleAPI.create(formData);
            setVehicles(prev => [response.data, ...prev]);
            setSuccessMessage('Vehicle created successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
            // Reset form but keep it visible
            setShowForm(true);
        } catch (err) {
            console.error('Error creating vehicle:', err);
            setError(err.response?.data?.error || 'Failed to create vehicle');
            setTimeout(() => setError(null), 5000);
        }
    };

    const handleUpdateVehicle = async (formData) => {
        try {
            const response = await vehicleAPI.update(editingVehicle.id, formData);
            setVehicles(prev => prev.map(v => v.id === editingVehicle.id ? response.data : v));
            setSuccessMessage('Vehicle updated successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
            setEditingVehicle(null);
            setShowForm(true);
        } catch (err) {
            console.error('Error updating vehicle:', err);
            setError(err.response?.data?.error || 'Failed to update vehicle');
            setTimeout(() => setError(null), 5000);
        }
    };

    const handleDeleteVehicle = async (id) => {
        if (!window.confirm('Are you sure you want to delete this vehicle?')) {
            return;
        }

        try {
            await vehicleAPI.delete(id);
            setVehicles(prev => prev.filter(v => v.id !== id));
            setSuccessMessage('Vehicle deleted successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            console.error('Error deleting vehicle:', err);
            setError(err.response?.data?.error || 'Failed to delete vehicle');
            setTimeout(() => setError(null), 5000);
        }
    };

    const handleEdit = (vehicle) => {
        setEditingVehicle(vehicle);
        setShowForm(true);
    };

    const handleCancelEdit = () => {
        setEditingVehicle(null);
        setShowForm(true);
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>🚚 Vehicle Management</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="btn btn-primary"
                >
                    {showForm ? 'Hide Form' : 'Add New Vehicle'}
                </button>
            </div>

            {successMessage && (
                <div className="alert alert-success">
                    ✓ {successMessage}
                </div>
            )}

            {error && (
                <div className="alert alert-error">
                    ✗ {error}
                </div>
            )}

            {showForm && (
                <div className="form-section">
                    <h3>{editingVehicle ? 'Edit Vehicle' : 'Create New Vehicle'}</h3>
                    <VehicleForm
                        onSubmit={editingVehicle ? handleUpdateVehicle : handleCreateVehicle}
                        onCancel={editingVehicle ? handleCancelEdit : null}
                        initialData={editingVehicle}
                    />
                </div>
            )}

            <div className="table-section">
                <h3>All Vehicles ({vehicles.length})</h3>
                {loading ? (
                    <div className="loading">Loading vehicles...</div>
                ) : (
                    <VehicleTable
                        vehicles={vehicles}
                        onDelete={handleDeleteVehicle}
                        onEdit={handleEdit}
                    />
                )}
            </div>
        </div>
    );
}

export default Vehicles;
