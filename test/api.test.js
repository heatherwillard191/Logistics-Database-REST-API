import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.API_BASE_URL ||
    'http://localhost:3000';

async function request(path, options = {}) {
    const response = await fetch(BASE_URL + path, options);

    return {
        status: response.status,
        data: await response.json()
    };
}

// Test server connection
test('Server is running', async () => {
    const result = await request('/');

    assert.equal(result.status, 200);
});

// Test database connection
test('Database is connected', async () => {
    const result = await request('/health');

    assert.equal(result.status, 200);
    assert.equal(result.data.database, 'connected');
});

// Test reference and reporting endpoints
const endpoints = [
    '/customers',
    '/products',
    '/warehouses',
    '/carriers',
    '/inventory',
    '/shipments',
    '/reports/shipment-status',
    '/reports/low-stock',
    '/reports/carrier-performance',
    '/reports/outstanding-shipments'
];

for (const endpoint of endpoints) {
    test(`GET ${endpoint}`, async () => {
        const result = await request('/api/v1' + endpoint);

        assert.equal(result.status, 200);
        assert.ok(Array.isArray(result.data));
    });
}

// Test individual shipment lookup
test('Retrieve individual shipment', async () => {
    const result = await request('/api/v1/shipments/1');

    assert.equal(result.status, 200);
    assert.equal(result.data.shipment_id, 1);
});

// Test shipment tracking
test('Retrieve shipment tracking history', async () => {
    const result = await request(
        '/api/v1/tracking/LGT-10002'
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.tracking_number, 'LGT-10002');
    assert.ok(Array.isArray(result.data.events));
});

// Test invalid tracking number
test('Invalid tracking number returns 404', async () => {
    const result = await request(
        '/api/v1/tracking/INVALID'
    );

    assert.equal(result.status, 404);
});

// Test incomplete shipment
test('Invalid shipment returns 400', async () => {
    const result = await request('/api/v1/shipments', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
    });

    assert.equal(result.status, 400);
});

// Test negative inventory quantity
test('Negative inventory returns 400', async () => {
    const result = await request('/api/v1/inventory/1/1', {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            quantity: -10
        })
    });

    assert.equal(result.status, 400);
});

// Test invalid shipment status
test('Invalid shipment status returns 400', async () => {
    const result = await request('/api/v1/shipments/1/status', {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            status: 'invalid_status'
        })
    });

    assert.equal(result.status, 400);
});