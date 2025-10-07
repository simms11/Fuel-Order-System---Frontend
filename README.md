
# Fuel Order System - Frontend

React application for managing aircraft refueling orders with real-time status tracking and airport-based filtering.

## Tech Stack

- React 19 (functional components + hooks)
- Axios for HTTP client
- Jest + React Testing Library
- Create React App

## Project Structure

| Package | Description |
|---------|-------------|
| `components/` | React components for UI |
| `services/` | API client & error handling |
| `App.css` | Application styling |

## Prerequisites

- Node.js 16+
- npm
- Backend server running ([Backend Repository](https://github.com/simms11/Fuel-Order-System-Backend))

## Setup & Run

```bash
# Install dependencies
npm install

# Start development server
npm start
```

Application runs at `http://localhost:3000`

**Backend Configuration:**
```javascript
// src/services/orderService.js
const API_BASE_URL = 'http://localhost:8080/api/orders';
```

## Testing

```bash
# Run all tests
npm test

# Run specific tests
npm test orderForm.test.js
npm test orderList.test.js
npm test orderService.test.js

# Coverage report
npm test -- --coverage
```

**Test Coverage:**
- Component tests: User interactions and UI behavior
- Service tests: API integration with mocked responses
- 24 tests covering success paths, error handling, and edge cases

## Features

### Order Creation
- Form validation with real-time feedback
- Loading states during submission
- Success/error messaging
- Automatic form reset on success

### Order Management
- Display all orders with status indicators
- Filter by airport ICAO code
- Status progression: PENDING → CONFIRMED → COMPLETED
- Error recovery with retry functionality
- Immutable completed orders

### Validation
- Airport ICAO: 4 uppercase letters
- Fuel volume: positive numbers only
- All fields required
- Client-side input sanitization

## API Integration

Backend: `http://localhost:8080/api/orders`

**Create Order:**
```javascript
POST /api/orders
{
  "tailNumber": "N12345",
  "airportIcaoCode": "EGLL",
  "requestedFuelVolume": 5000.0,
  "deliveryTimeWindow": "2025-10-05 14:00 - 16:00"
}
```

**Get Orders:**
```javascript
GET /api/orders
GET /api/orders?airport=EGLL
```

**Update Status:**
```javascript
PUT /api/orders/{id}/status
{
  "status": "CONFIRMED"
}
```

## Architecture

**OrderForm Component**
- Manages form state with React hooks
- Handles submission and validation
- Displays user feedback

**OrderList Component**
- Fetches and displays orders
- Manages filter state
- Handles status updates
- Provides error recovery

**OrderService Layer**
- Centralized API configuration
- Consistent error handling
- Request/response transformation

## Business Rules

**Status Workflow:**
- Orders progress through: PENDING → CONFIRMED → COMPLETED
- Cannot skip states or move backwards
- Completed orders cannot be modified

**Error Handling:**
- Validation errors show field-specific messages
- Business logic errors provide clear explanations