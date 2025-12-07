function VehicleTable({ vehicles, onDelete, onEdit }) {
    if (!vehicles || vehicles.length === 0) {
        return (
            <div className="empty-state">
                <p>No vehicles found. Create your first vehicle to get started!</p>
            </div>
        );
    }

    return (
        <div className="table-container">
            <table className="data-table">
                <thead>
                    <tr>
                        <th>License Plate</th>
                        <th>Max Volume (m³)</th>
                        <th>Max Weight (kg)</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {vehicles.map((vehicle) => (
                        <tr key={vehicle.id}>
                            <td className="license-plate">{vehicle.licensePlate}</td>
                            <td>{parseFloat(vehicle.maxVolume).toFixed(2)}</td>
                            <td>{parseFloat(vehicle.maxWeight).toFixed(2)}</td>
                            <td>
                                <span className={`status-badge ${vehicle.isActive ? 'active' : 'inactive'}`}>
                                    {vehicle.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </td>
                            <td className="actions">
                                <button
                                    onClick={() => onEdit(vehicle)}
                                    className="btn btn-small btn-edit"
                                    title="Edit vehicle"
                                >
                                    ✏️ Edit
                                </button>
                                <button
                                    onClick={() => onDelete(vehicle.id)}
                                    className="btn btn-small btn-delete"
                                    title="Delete vehicle"
                                >
                                    🗑️ Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default VehicleTable;
