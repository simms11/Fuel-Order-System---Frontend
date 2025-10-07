import { useState } from 'react';
import { createOrder } from '../services/orderService';

const OrderForm = ({ onOrderCreated }) => {
    const [tailNumber, setTailNumber] = useState('');
    const [airportIcaoCode, setAirportIcaoCode] = useState('');
    const [requestedFuelVolume, setRequestedFuelVolume] = useState('');
    const [deliveryTimeWindow, setDeliveryTimeWindow] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            const orderData = {
                tailNumber,
                airportIcaoCode,
                requestedFuelVolume: parseFloat(requestedFuelVolume),
                deliveryTimeWindow,
            };

            const createdOrder = await createOrder(orderData);

            console.log('Order created:', createdOrder);

            setSuccess(true);

            // Clear form
            setTailNumber('');
            setAirportIcaoCode('');
            setRequestedFuelVolume('');
            setDeliveryTimeWindow('');

            // Notify parent component to refresh order list
            if (onOrderCreated) {
                onOrderCreated(createdOrder);
            }

            // Hide success message after 3 seconds
            setTimeout(() => {
                setSuccess(false);
            }, 3000);

        } catch (err) {
            console.error('Error creating order:', err);

            // Try to parse validation errors from backend
            try {
                const validationErrors = JSON.parse(err.message);

                // Convert error object to readable string
                const errorMessages = Object.entries(validationErrors)
                    .map(([field, message]) => `${field}: ${message}`)
                    .join(', ');

                setError(errorMessages);
            } catch {
                setError(err.message || 'Failed to create order. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="order-form-container">
            <h2>Submit Fuel Order</h2>

            {success && (
                <div className="alert alert-success">
                    ✓ Order created successfully! Status: PENDING
                </div>
            )}

            {error && (
                <div className="alert alert-error">
                    ✗ {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="order-form">

                {/* Tail Number */}
                <div className="form-group">
                    <label htmlFor="tailNumber">
                        Tail Number <span className="required">*</span>
                    </label>
                    <input
                        type="text"
                        id="tailNumber"
                        name="tailNumber"
                        value={tailNumber}
                        onChange={(e) => setTailNumber(e.target.value)}
                        placeholder="e.g., N12345"
                        required
                    />
                </div>

                {/* Airport ICAO Code */}
                <div className="form-group">
                    <label htmlFor="airportIcaoCode">
                        Airport ICAO Code <span className="required">*</span>
                    </label>
                    <input
                        type="text"
                        id="airportIcaoCode"
                        name="airportIcaoCode"
                        value={airportIcaoCode}
                        onChange={(e) => setAirportIcaoCode(e.target.value)}
                        placeholder="e.g., EGLL"
                        maxLength="4"
                        pattern="[A-Z]{4}"
                        title="Must be exactly 4 uppercase letters"
                        required
                    />
                    <small className="form-hint">4 uppercase letters (e.g., EGLL, KJFK)</small>
                </div>

                {/* Requested Fuel Volume */}
                <div className="form-group">
                    <label htmlFor="requestedFuelVolume">
                        Requested Fuel Volume (Liters) <span className="required">*</span>
                    </label>
                    <input
                        type="number"
                        id="requestedFuelVolume"
                        name="requestedFuelVolume"
                        value={requestedFuelVolume}
                        onChange={(e) => setRequestedFuelVolume(e.target.value)}
                        placeholder="e.g., 5000"
                        min="1"
                        step="0.1"
                        required
                    />
                </div>

                {/* Delivery Time Window */}
                <div className="form-group">
                    <label htmlFor="deliveryTimeWindow">
                        Delivery Time Window <span className="required">*</span>
                    </label>
                    <input
                        type="text"
                        id="deliveryTimeWindow"
                        name="deliveryTimeWindow"
                        value={deliveryTimeWindow}
                        onChange={(e) => setDeliveryTimeWindow(e.target.value)}
                        placeholder="e.g., 2025-10-05 14:00 - 16:00"
                        required
                    />
                    <small className="form-hint">Format: YYYY-MM-DD HH:MM - HH:MM</small>
                </div>

                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                >
                    {loading ? 'Submitting...' : 'Submit Order'}
                </button>
            </form>
        </div>
    );
};

export default OrderForm;