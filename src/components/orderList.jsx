import { useState, useEffect } from 'react';
import { getAllOrders, updateOrderStatus } from '../services/orderService';

function OrderList({ refreshTrigger }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [airportFilter, setAirportFilter] = useState('');

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                setLoading(true);
                setError(null);

                let filterValue = null;

                // Only fetch when exactly 4 letters OR empty
                if (airportFilter === '' || airportFilter.length === 4) {
                    const icaoPattern = /^[A-Z]{4}$/;
                    if (airportFilter === '' || icaoPattern.test(airportFilter)) {
                        filterValue = airportFilter === '' ? null : airportFilter;
                        const data = await getAllOrders(filterValue);
                        setOrders(data);
                    }
                } else {
                    // Don't fetch while user is still typing
                    setLoading(false);
                    return;
                }
            } catch (err) {
                console.error('Error fetching orders:', err);
                setError('Failed to load orders. Click "Retry" to try again.');
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [refreshTrigger, airportFilter]);

    const handleRetry = async () => {
        try {
            setLoading(true);
            setError(null);

            let filterValue = null;

            if (airportFilter !== '') {
                const icaoPattern = /^[A-Z]{4}$/;
                if (icaoPattern.test(airportFilter)) {
                    filterValue = airportFilter;
                }
            }

            const data = await getAllOrders(filterValue);
            setOrders(data);
        } catch (err) {
            console.error('Error fetching orders:', err);
            setError('Failed to load orders. Click "Retry" to try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (orderId, currentStatus) => {
        let nextStatus = null;
        if (currentStatus === 'PENDING') {
            nextStatus = 'CONFIRMED';
        } else if (currentStatus === 'CONFIRMED') {
            nextStatus = 'COMPLETED';
        }

        if (nextStatus === null) {
            alert('Order is already completed');
            return;
        }

        try {
            await updateOrderStatus(orderId, nextStatus);

            let filterValue = null;
            const icaoPattern = /^[A-Z]{4}$/;
            if (airportFilter !== '' && icaoPattern.test(airportFilter)) {
                filterValue = airportFilter;
            }
            const data = await getAllOrders(filterValue);
            setOrders(data);
        } catch (err) {
            alert(err.message || 'Failed to update status');
        }
    };

    const getStatusButtonText = (status) => {
        if (status === 'PENDING') {
            return 'Mark as CONFIRMED';
        } else if (status === 'CONFIRMED') {
            return 'Mark as COMPLETED';
        } else {
            return 'Completed';
        }
    };

    const handleFilterChange = (e) => {
        const value = e.target.value;
        const cleaned = value.replace(/[^a-zA-Z]/g, '').toUpperCase();
        setAirportFilter(cleaned);
    };

    const clearFilter = () => {
        setAirportFilter('');
    };

    if (loading && airportFilter.length !== 1 && airportFilter.length !== 2 && airportFilter.length !== 3) {
        return <div className="loading">Loading orders...</div>;
    }

    if (error) {
        return (
            <div>
                <h2>Fuel Orders</h2>
                <div className="alert alert-error">
                    {error}
                </div>
                <button className="btn btn-primary" onClick={handleRetry}>
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="order-list-container">
            <h2>Fuel Orders</h2>

            <div className="filter-section">
                <label htmlFor="airportFilter">Filter by Airport: </label>
                <input
                    type="text"
                    id="airportFilter"
                    value={airportFilter}
                    onChange={handleFilterChange}
                    placeholder="e.g., EGLL"
                    maxLength="4"
                    autoComplete="off"
                />
                {airportFilter !== '' && (
                    <button
                        className="btn btn-secondary"
                        onClick={clearFilter}
                    >
                        Clear Filter
                    </button>
                )}
                {airportFilter.length > 0 && airportFilter.length < 4 && (
                    <small style={{ marginLeft: '10px', color: '#666' }}>
                        Type {4 - airportFilter.length} more letter{4 - airportFilter.length > 1 ? 's' : ''}...
                    </small>
                )}
            </div>

            {orders.length === 0 ? (
                <p className="no-orders">No orders found</p>
            ) : (
                <table className="orders-table">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Tail Number</th>
                        <th>Airport</th>
                        <th>Volume (L)</th>
                        <th>Delivery Window</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {orders.map(function(order) {
                        let statusClass = 'status-badge ';
                        if (order.status === 'PENDING') {
                            statusClass += 'status-pending';
                        } else if (order.status === 'CONFIRMED') {
                            statusClass += 'status-confirmed';
                        } else if (order.status === 'COMPLETED') {
                            statusClass += 'status-completed';
                        }

                        const isCompleted = order.status === 'COMPLETED';
                        const createdDate = new Date(order.createdAt);
                        const formattedDate = createdDate.toLocaleString();

                        return (
                            <tr key={order.id}>
                                <td>{order.id}</td>
                                <td>{order.tailNumber}</td>
                                <td>{order.airportIcaoCode}</td>
                                <td>{order.requestedFuelVolume}</td>
                                <td>{order.deliveryTimeWindow}</td>
                                <td>
                                    <span className={statusClass}>
                                        {order.status}
                                    </span>
                                </td>
                                <td>{formattedDate}</td>
                                <td>
                                    <button
                                        className="btn btn-small"
                                        onClick={() => handleStatusUpdate(order.id, order.status)}
                                        disabled={isCompleted}
                                    >
                                        {getStatusButtonText(order.status)}
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default OrderList;