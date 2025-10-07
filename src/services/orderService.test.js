import axios from 'axios';

jest.mock('axios');

const mockAxiosInstance = {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn()
};

axios.create.mockReturnValue(mockAxiosInstance);

const orderService = require('./orderService');
const { getAllOrders, createOrder, updateOrderStatus, getOrderById } = orderService;

describe('OrderService', () => {
    const mockOrders = [
        {
            id: 1,
            tailNumber: 'N12345',
            airportIcaoCode: 'EGLL',
            requestedFuelVolume: 5000,
            deliveryTimeWindow: '2025-10-05 14:00 - 16:00',
            status: 'PENDING',
            createdAt: '2025-10-06T10:00:00'
        }
    ];

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getAllOrders', () => {
        test('should fetch all orders when no airport filter', async () => {
            mockAxiosInstance.get.mockResolvedValue({ data: mockOrders });

            const result = await getAllOrders();

            expect(mockAxiosInstance.get).toHaveBeenCalledWith('', { params: {} });
            expect(result).toEqual(mockOrders);
        });

        test('should fetch filtered orders when airport provided', async () => {
            const filteredOrders = [mockOrders[0]];
            mockAxiosInstance.get.mockResolvedValue({ data: filteredOrders });

            const result = await getAllOrders('EGLL');

            expect(mockAxiosInstance.get).toHaveBeenCalledWith('', { params: { airport: 'EGLL' } });
            expect(result).toEqual(filteredOrders);
        });

        test('should throw error on network failure', async () => {
            const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
            const networkError = new Error('Network error');
            mockAxiosInstance.get.mockRejectedValue(networkError);

            await expect(getAllOrders()).rejects.toThrow('Network error');

            consoleErrorSpy.mockRestore();
        });

        test('should throw error on API error response', async () => {
            const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
            const errorResponse = {
                response: { status: 500, data: { message: 'Server error' } }
            };
            mockAxiosInstance.get.mockRejectedValue(errorResponse);

            await expect(getAllOrders()).rejects.toEqual(errorResponse);

            consoleErrorSpy.mockRestore();
        });
    });

    describe('createOrder', () => {
        const mockOrderData = {
            tailNumber: 'N12345',
            airportIcaoCode: 'EGLL',
            requestedFuelVolume: 5000,
            deliveryTimeWindow: '2025-10-05 14:00 - 16:00'
        };

        const mockCreatedOrder = {
            id: 1,
            ...mockOrderData,
            status: 'PENDING',
            createdAt: '2025-10-06T10:00:00'
        };

        test('should create order successfully', async () => {
            mockAxiosInstance.post.mockResolvedValue({ data: mockCreatedOrder });

            const result = await createOrder(mockOrderData);

            expect(mockAxiosInstance.post).toHaveBeenCalledWith('', mockOrderData);
            expect(result).toEqual(mockCreatedOrder);
        });

        test('should parse and throw validation errors from backend', async () => {
            const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
            const validationErrors = {
                fieldErrors: {
                    airportIcaoCode: 'Must be exactly 4 uppercase letters',
                    requestedFuelVolume: 'Must be greater than 0'
                }
            };
            const errorResponse = {
                response: {
                    status: 400,
                    data: validationErrors
                }
            };
            mockAxiosInstance.post.mockRejectedValue(errorResponse);

            await expect(createOrder(mockOrderData)).rejects.toThrow(
                JSON.stringify(validationErrors.fieldErrors)
            );

            consoleErrorSpy.mockRestore();
        });

        test('should throw generic error for non-validation errors', async () => {
            const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
            const genericError = new Error('Server unavailable');
            mockAxiosInstance.post.mockRejectedValue(genericError);

            await expect(createOrder(mockOrderData)).rejects.toThrow('Server unavailable');

            consoleErrorSpy.mockRestore();
        });
    });

    describe('updateOrderStatus', () => {
        const mockStatusData = { status: 'CONFIRMED' };
        const mockUpdatedOrder = {
            id: 1,
            tailNumber: 'N12345',
            status: 'CONFIRMED',
            updatedAt: '2025-10-06T11:00:00'
        };

        test('should update order status successfully', async () => {
            mockAxiosInstance.put.mockResolvedValue({ data: mockUpdatedOrder });

            const result = await updateOrderStatus(1, 'CONFIRMED');

            expect(mockAxiosInstance.put).toHaveBeenCalledWith('/1/status', mockStatusData);
            expect(result).toEqual(mockUpdatedOrder);
        });

        test('should throw business logic errors from backend', async () => {
            const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
            const businessError = {
                response: {
                    status: 400,
                    data: {
                        message: 'Cannot transition from PENDING directly to COMPLETED'
                    }
                }
            };
            mockAxiosInstance.put.mockRejectedValue(businessError);

            await expect(updateOrderStatus(1, 'COMPLETED')).rejects.toThrow(
                'Cannot transition from PENDING directly to COMPLETED'
            );

            consoleErrorSpy.mockRestore();
        });

        test('should throw generic error for non-business logic errors', async () => {
            const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
            const networkError = new Error('Network failure');
            mockAxiosInstance.put.mockRejectedValue(networkError);

            await expect(updateOrderStatus(1, 'CONFIRMED')).rejects.toThrow('Network failure');

            consoleErrorSpy.mockRestore();
        });
    });

    describe('getOrderById', () => {
        test('should fetch order by ID successfully', async () => {
            const mockOrder = { id: 1, tailNumber: 'N12345' };
            mockAxiosInstance.get.mockResolvedValue({ data: mockOrder });

            const result = await getOrderById(1);

            expect(mockAxiosInstance.get).toHaveBeenCalledWith('/1');
            expect(result).toEqual(mockOrder);
        });

        test('should throw "Order not found" for 404 errors', async () => {
            const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
            const notFoundError = {
                response: { status: 404 }
            };
            mockAxiosInstance.get.mockRejectedValue(notFoundError);

            await expect(getOrderById(999)).rejects.toThrow('Order not found');

            consoleErrorSpy.mockRestore();
        });

        test('should throw generic error for other API errors', async () => {
            const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
            const serverError = new Error('Server error');
            mockAxiosInstance.get.mockRejectedValue(serverError);

            await expect(getOrderById(1)).rejects.toThrow('Server error');

            consoleErrorSpy.mockRestore();
        });
    });
});