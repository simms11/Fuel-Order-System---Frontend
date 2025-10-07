import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/orders';

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

export const getAllOrders = async (airport) => {
    try {
        const params = airport ? { airport } : {};
        const response = await apiClient.get('', { params });
        return response.data;
    } catch (error) {
        console.error('Error fetching orders:', error);
        throw error;
    }
};

export const createOrder = async (orderData) => {
    try {
        const response = await apiClient.post('', orderData);
        return response.data;
    } catch (error) {
        console.error('Error creating order:', error);

        if (error.response && error.response.status === 400) {
            const validationErrors = error.response.data.fieldErrors;
            if (validationErrors) {
                throw new Error(JSON.stringify(validationErrors));
            }
        }

        throw error;
    }
};

export const updateOrderStatus = async (orderId, newStatus) => {
    try {
        const statusData = { status: newStatus };
        const response = await apiClient.put(`/${orderId}/status`, statusData);
        return response.data;
    } catch (error) {
        console.error('Error updating order status:', error);

        if (error.response && error.response.status === 400) {
            const errorMessage = error.response.data.message;
            throw new Error(errorMessage);
        }

        throw error;
    }
};

export const getOrderById = async (orderId) => {
    try {
        const response = await apiClient.get(`/${orderId}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching order:', error);

        if (error.response && error.response.status === 404) {
            throw new Error('Order not found');
        }

        throw error;
    }
};