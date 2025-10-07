import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import OrderForm from './OrderForm';
import * as orderService from '../services/orderService';

jest.mock('../services/orderService');

describe('OrderForm Component', () => {
    const mockOnOrderCreated = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('renders form with all required fields', () => {
        render(<OrderForm onOrderCreated={mockOnOrderCreated} />);

        expect(screen.getByLabelText(/Tail Number/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Airport ICAO Code/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Requested Fuel Volume/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Delivery Time Window/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Submit Order/i })).toBeInTheDocument();
    });

    test('submits form with valid data', async () => {
        const mockCreatedOrder = {
            id: 1,
            tailNumber: 'N12345',
            airportIcaoCode: 'EGLL',
            requestedFuelVolume: 5000,
            deliveryTimeWindow: '2025-10-05 14:00 - 16:00',
            status: 'PENDING',
            createdAt: '2025-10-06T10:00:00'
        };

        orderService.createOrder.mockResolvedValue(mockCreatedOrder);

        render(<OrderForm onOrderCreated={mockOnOrderCreated} />);

        fireEvent.change(screen.getByLabelText(/Tail Number/i), {
            target: { value: 'N12345' }
        });
        fireEvent.change(screen.getByLabelText(/Airport ICAO Code/i), {
            target: { value: 'EGLL' }
        });
        fireEvent.change(screen.getByLabelText(/Requested Fuel Volume/i), {
            target: { value: '5000' }
        });
        fireEvent.change(screen.getByLabelText(/Delivery Time Window/i), {
            target: { value: '2025-10-05 14:00 - 16:00' }
        });

        fireEvent.click(screen.getByRole('button', { name: /Submit Order/i }));

        await waitFor(() => {
            expect(orderService.createOrder).toHaveBeenCalledWith({
                tailNumber: 'N12345',
                airportIcaoCode: 'EGLL',
                requestedFuelVolume: 5000,
                deliveryTimeWindow: '2025-10-05 14:00 - 16:00'
            });
        });

        await waitFor(() => {
            expect(screen.getByText(/Order created successfully/i)).toBeInTheDocument();
        });

        expect(mockOnOrderCreated).toHaveBeenCalledWith(mockCreatedOrder);
    });

    test('displays validation errors from backend', async () => {
        const validationErrors = {
            airportIcaoCode: 'Must be exactly 4 uppercase letters',
            requestedFuelVolume: 'Must be greater than 0'
        };

        orderService.createOrder.mockRejectedValue(
            new Error(JSON.stringify(validationErrors))
        );

        render(<OrderForm onOrderCreated={mockOnOrderCreated} />);

        fireEvent.change(screen.getByLabelText(/Tail Number/i), {
            target: { value: 'N12345' }
        });
        fireEvent.change(screen.getByLabelText(/Airport ICAO Code/i), {
            target: { value: 'EGL' }
        });
        fireEvent.change(screen.getByLabelText(/Requested Fuel Volume/i), {
            target: { value: '-100' }
        });
        fireEvent.change(screen.getByLabelText(/Delivery Time Window/i), {
            target: { value: '2025-10-05 14:00 - 16:00' }
        });

        fireEvent.click(screen.getByRole('button', { name: /Submit Order/i }));

        await waitFor(() => {
            expect(screen.getByText(/airportIcaoCode: Must be exactly 4 uppercase letters/i)).toBeInTheDocument();
        });
    });

    test('displays generic error message on network failure', async () => {
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
        orderService.createOrder.mockRejectedValue(new Error('Network error'));

        render(<OrderForm onOrderCreated={mockOnOrderCreated} />);

        fireEvent.change(screen.getByLabelText(/Tail Number/i), {
            target: { value: 'N12345' }
        });
        fireEvent.change(screen.getByLabelText(/Airport ICAO Code/i), {
            target: { value: 'EGLL' }
        });
        fireEvent.change(screen.getByLabelText(/Requested Fuel Volume/i), {
            target: { value: '5000' }
        });
        fireEvent.change(screen.getByLabelText(/Delivery Time Window/i), {
            target: { value: '2025-10-05 14:00 - 16:00' }
        });

        fireEvent.click(screen.getByRole('button', { name: /Submit Order/i }));

        await waitFor(() => {
            expect(screen.getByText(/Network error/i)).toBeInTheDocument();
        });

        consoleErrorSpy.mockRestore();
    });

    test('clears form after successful submission', async () => {
        const mockCreatedOrder = {
            id: 1,
            tailNumber: 'N12345',
            airportIcaoCode: 'EGLL',
            requestedFuelVolume: 5000,
            deliveryTimeWindow: '2025-10-05 14:00 - 16:00',
            status: 'PENDING'
        };

        orderService.createOrder.mockResolvedValue(mockCreatedOrder);

        render(<OrderForm onOrderCreated={mockOnOrderCreated} />);

        const tailNumberInput = screen.getByLabelText(/Tail Number/i);
        const airportInput = screen.getByLabelText(/Airport ICAO Code/i);
        const volumeInput = screen.getByLabelText(/Requested Fuel Volume/i);
        const timeWindowInput = screen.getByLabelText(/Delivery Time Window/i);

        fireEvent.change(tailNumberInput, { target: { value: 'N12345' } });
        fireEvent.change(airportInput, { target: { value: 'EGLL' } });
        fireEvent.change(volumeInput, { target: { value: '5000' } });
        fireEvent.change(timeWindowInput, { target: { value: '2025-10-05 14:00 - 16:00' } });

        fireEvent.click(screen.getByRole('button', { name: /Submit Order/i }));

        await waitFor(() => {
            expect(tailNumberInput.value).toBe('');
        });
        expect(airportInput.value).toBe('');
        expect(volumeInput.value).toBe('');
        expect(timeWindowInput.value).toBe('');
    });

    test('disables submit button while loading', async () => {
        orderService.createOrder.mockImplementation(
            () => new Promise(resolve => setTimeout(() => resolve({}), 100))
        );

        render(<OrderForm onOrderCreated={mockOnOrderCreated} />);

        fireEvent.change(screen.getByLabelText(/Tail Number/i), {
            target: { value: 'N12345' }
        });
        fireEvent.change(screen.getByLabelText(/Airport ICAO Code/i), {
            target: { value: 'EGLL' }
        });
        fireEvent.change(screen.getByLabelText(/Requested Fuel Volume/i), {
            target: { value: '5000' }
        });
        fireEvent.change(screen.getByLabelText(/Delivery Time Window/i), {
            target: { value: '2025-10-05 14:00 - 16:00' }
        });

        const submitButton = screen.getByRole('button', { name: /Submit Order/i });
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(screen.getByRole('button', { name: /Submitting.../i })).toBeDisabled();
        });
    });
});