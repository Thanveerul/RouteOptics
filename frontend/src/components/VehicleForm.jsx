import { useState } from 'react';

function VehicleForm({ onSubmit, onCancel, initialData = null }) {
    const [formData, setFormData] = useState(initialData || {
        licensePlate: '',
        maxVolume: '',
        maxWeight: '',
        isActive: true
    });

    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};

        if (!formData.licensePlate.trim()) {
            newErrors.licensePlate = 'License plate is required';
        }

        if (!formData.maxVolume || formData.maxVolume <= 0) {
            newErrors.maxVolume = 'Max volume must be greater than 0';
        }

        if (!formData.maxWeight || formData.maxWeight <= 0) {
            newErrors.maxWeight = 'Max weight must be greater than 0';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            onSubmit(formData);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    return (
        <form onSubmit={handleSubmit} className="vehicle-form">
            <div className="form-group">
                <label htmlFor="licensePlate">License Plate *</label>
                <input
                    type="text"
                    id="licensePlate"
                    name="licensePlate"
                    value={formData.licensePlate}
                    onChange={handleChange}
                    placeholder="e.g., ABC-123"
                    className={errors.licensePlate ? 'error' : ''}
                />
                {errors.licensePlate && <span className="error-message">{errors.licensePlate}</span>}
            </div>

            <div className="form-group">
                <label htmlFor="maxVolume">Max Volume (m³) *</label>
                <input
                    type="number"
                    id="maxVolume"
                    name="maxVolume"
                    value={formData.maxVolume}
                    onChange={handleChange}
                    placeholder="e.g., 100.5"
                    step="0.01"
                    className={errors.maxVolume ? 'error' : ''}
                />
                {errors.maxVolume && <span className="error-message">{errors.maxVolume}</span>}
            </div>

            <div className="form-group">
                <label htmlFor="maxWeight">Max Weight (kg) *</label>
                <input
                    type="number"
                    id="maxWeight"
                    name="maxWeight"
                    value={formData.maxWeight}
                    onChange={handleChange}
                    placeholder="e.g., 500.0"
                    step="0.01"
                    className={errors.maxWeight ? 'error' : ''}
                />
                {errors.maxWeight && <span className="error-message">{errors.maxWeight}</span>}
            </div>

            <div className="form-group checkbox-group">
                <label>
                    <input
                        type="checkbox"
                        name="isActive"
                        checked={formData.isActive}
                        onChange={handleChange}
                    />
                    <span>Active</span>
                </label>
            </div>

            <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                    {initialData ? 'Update Vehicle' : 'Create Vehicle'}
                </button>
                {onCancel && (
                    <button type="button" onClick={onCancel} className="btn btn-secondary">
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
}

export default VehicleForm;
