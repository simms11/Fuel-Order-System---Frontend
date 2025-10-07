import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import OrderList from './OrderList';
import * as orderService from '../services/orderService';

jest.mock('../services/orderService');

describe('OrderList Component', () => {
    const mockOrders = [
        {
            id: 1,
            tailNumber: 'N12345',
            airportIcaoCode: 'EGLL',
            requestedFuelVolume: 5000,
            deliveryTimeWindow: '2025-10-05 14:00 - 16:00',
            status: 'PENDING',
            createdAt: '2025-10-06T10:00:00'
        },
        {
            id: 2,
            tailNumber: 'N67890',
            airportIcaoCode: 'KJFK',
            requestedFuelVolume: 3000,
            deliveryTimeWindow: '2025-10-06 10:00 - 12:00',
            status: 'CONFIRMED',
            createdAt: '2025-10-06T11:00:00'
        }
    ];

    beforeEach(() => {
        orderService.getAllOrders.mockResolvedValue(mockOrders);
        jest.clearAllMocks();
    });

    test('displays all orders on initial load', async () => {
        render(<OrderList refreshTrigger={0} />);

        await waitFor(() => {
            expect(screen.getByText('N12345')).toBeInTheDocument();
        });
        expect(screen.getByText('N67890')).toBeInTheDocument();
    });

    test('filters orders by airport code when 4 letters entered', async () => {
        const egllOrders = [mockOrders[0]];
        orderService.getAllOrders.mockResolvedValue(egllOrders);

        render(<OrderList refreshTrigger={0} />);

        await waitFor(() => {
            expect(screen.getByText('N12345')).toBeInTheDocument();
        });

        const filterInput = screen.getByPlaceholderText(/e.g., EGLL/i);
        fireEvent.change(filterInput, { target: { value: 'EGLL' } });

        await waitFor(() => {
            expect(orderService.getAllOrders).toHaveBeenCalledWith('EGLL');
        });
    });

    test('strips non-letter characters from filter input', async () => {
        render(<OrderList refreshTrigger={0} />);

        await waitFor(() => {
            expect(screen.getByText('N12345')).toBeInTheDocument();
        });

        const filterInput = screen.getByPlaceholderText(/e.g., EGLL/i);
        fireEvent.change(filterInput, { target: { value: 'E123G' } });

        expect(filterInput.value).toBe('EG');
    });

    test('updates order status from PENDING to CONFIRMED', async () => {
        orderService.updateOrderStatus.mockResolvedValue({
            ...mockOrders[0],
            status: 'CONFIRMED'
        });

        render(<OrderList refreshTrigger={0} />);

        await waitFor(() => {
            expect(screen.getByText('N12345')).toBeInTheDocument();
        });

        const confirmButton = screen.getByText(/Mark as CONFIRMED/i);
        fireEvent.click(confirmButton);

        await waitFor(() => {
            expect(orderService.updateOrderStatus).toHaveBeenCalledWith(1, 'CONFIRMED');
        });
    });

    test('displays error message and retry button on fetch failure', async () => {
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
        orderService.getAllOrders.mockRejectedValue(new Error('Network error'));

        render(<OrderList refreshTrigger={0} />);

        await waitFor(() => {
            expect(screen.getByText(/Failed to load orders/i)).toBeInTheDocument();
        });
        expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();

        consoleErrorSpy.mockRestore();
    });

    test('retry button refetches orders', async () => {
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
        orderService.getAllOrders
            .mockRejectedValueOnce(new Error('Network error'))
            .mockResolvedValueOnce(mockOrders);

        render(<OrderList refreshTrigger={0} />);

        await waitFor(() => {
            expect(screen.getByText(/Failed to load orders/i)).toBeInTheDocument();
        });

        const retryButton = screen.getByRole('button', { name: /Retry/i });
        fireEvent.click(retryButton);

        await waitFor(() => {
            expect(screen.getByText('N12345')).toBeInTheDocument();
        });

        consoleErrorSpy.mockRestore();
    });

    test('clear filter button resets filter', async () => {
        render(<OrderList refreshTrigger={0} />);

        await waitFor(() => {
            expect(screen.getByText('N12345')).toBeInTheDocument();
        });

        const filterInput = screen.getByPlaceholderText(/e.g., EGLL/i);
        fireEvent.change(filterInput, { target: { value: 'EGLL' } });

        await waitFor(() => {
            expect(screen.getByText(/Clear Filter/i)).toBeInTheDocument();
        });

        fireEvent.click(screen.getByText(/Clear Filter/i));

        await waitFor(() => {
            const updatedInput = screen.getByPlaceholderText(/e.g., EGLL/i);
            expect(updatedInput.value).toBe('');
        });
    });
});