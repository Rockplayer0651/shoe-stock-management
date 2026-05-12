const API_URL = 'http://localhost:5001/api';

console.log('API module loaded');

async function getDashboardSummary() {
    try {
        const response = await fetch(`${API_URL}/dashboard/summary`);
        const result = await response.json();
        return result.success ? result.data : null;
    } catch (error) {
        console.error('Error:', error);
        return null;
    }
}

async function getAllShoes() {
    try {
        const response = await fetch(`${API_URL}/shoes`);
        const result = await response.json();
        return result.success ? result.data : [];
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
}

async function createShoe(data) {
    try {
        const response = await fetch(`${API_URL}/shoes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        return result.success;
    } catch (error) {
        console.error('Error:', error);
        return false;
    }
}

async function getAllOrders() {
    try {
        const response = await fetch(`${API_URL}/orders`);
        const result = await response.json();
        return result.success ? result.data : [];
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
}

async function createOrder(data) {
    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        return result.success;
    } catch (error) {
        console.error('Error:', error);
        return false;
    }
}

async function getLowStockItems() {
    try {
        const response = await fetch(`${API_URL}/dashboard/low-stock`);
        const result = await response.json();
        return result.success ? result.data : [];
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
}

async function getProductionLogs() {
    try {
        const response = await fetch(`${API_URL}/production`);
        const result = await response.json();
        return result.success ? result.data : [];
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
}

async function logProduction(data) {
    try {
        console.log('Logging production with data:', data);
        const response = await fetch(`${API_URL}/production`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Backend error:', response.status, errorText);
            return false;
        }
        
        const result = await response.json();
        return result.success;
    } catch (error) {
        console.error('Error logging production:', error);
        return false;
    }
}

async function getInventoryTransactions() {
    try {
        const response = await fetch(`${API_URL}/inventory/transactions`);
        const result = await response.json();
        return result.success ? result.data : [];
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
}

async function addInventoryTransaction(data) {
    try {
        console.log('Adding inventory transaction with data:', data);
        const response = await fetch(`${API_URL}/inventory/transactions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Backend error:', response.status, errorText);
            return false;
        }
        
        const result = await response.json();
        return result.success;
    } catch (error) {
        console.error('Error adding transaction:', error);
        return false;
    }
}

function showAlert(message, type = 'success') {
    const alertHTML = `<div class="alert alert-${type}">${message}</div>`;
    let container = document.getElementById('alertContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'alertContainer';
        container.style.position = 'fixed';
        container.style.top = '20px';
        container.style.right = '20px';
        container.style.zIndex = '2000';
        document.body.appendChild(container);
    }
    container.insertAdjacentHTML('beforeend', alertHTML);
    setTimeout(() => {
        const alerts = container.querySelectorAll('.alert');
        if (alerts.length > 0) alerts[0].remove();
    }, 3000);
}