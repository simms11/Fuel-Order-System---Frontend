import React, { useState } from 'react';
import OrderForm from './components/orderForm';
import OrderList from './components/orderList';
import './App.css';

const App = () => {
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const handleOrderCreated = () => {
        setRefreshTrigger(prev => prev + 1);
    };

    return (
        <div className="App">
            <header className="app-header">
                <h1>Aircraft Fuel Order System</h1>
            </header>

            <main className="app-main">
                <section className="section">
                    <OrderForm onOrderCreated={handleOrderCreated} />
                </section>

                <section className="section">
                    <OrderList refreshTrigger={refreshTrigger} />
                </section>
            </main>
        </div>
    );
};

export default App;