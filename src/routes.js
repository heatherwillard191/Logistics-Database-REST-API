import express from 'express';
import pool from './db.js';
import { randomUUID } from 'node:crypto';

const router = express.Router();

router.get('/customers', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM customers ORDER BY customer_id'
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: 'Unable to retrieve customers'
        });
    }
});

router.get('/products', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM products ORDER BY product_id'
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: 'Unable to retrieve products'
        });
    }
});

router.get('/warehouses', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM warehouses ORDER BY warehouse_id'
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: 'Unable to retrieve warehouses'
        });
    }
});

router.get('/carriers', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM carriers ORDER BY carrier_id'
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: 'Unable to retrieve carriers'
        });
    }
});  

router.get('/inventory', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                w.code AS warehouse,
                p.sku,
                p.name AS product,
                i.quantity
            FROM inventory i
            JOIN warehouses w USING (warehouse_id)
            JOIN products p USING (product_id)
            ORDER BY w.code, p.sku
        `);

        res.json(result.rows);
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: 'Unable to retrieve inventory'
        });
    }
});

router.get('/shipments', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM shipment_summary ORDER BY shipment_id'
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: 'Unable to retrieve shipments'
        });
    }
});
router.get('/shipments/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
            return res.status(400).json({
                error: 'Invalid shipment ID'
            });
        }

        const result = await pool.query(
            'SELECT * FROM shipment_summary WHERE shipment_id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Shipment not found'
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: 'Unable to retrieve shipment'
        });
    }
});
router.get('/tracking/:trackingNumber', async (req, res) => {
    try {
        const trackingNumber = req.params.trackingNumber.toUpperCase();

        const shipment = await pool.query(
            `SELECT shipment_id, tracking_number, status
             FROM shipments
             WHERE tracking_number = $1`,
            [trackingNumber]
        );

        if (shipment.rows.length === 0) {
            return res.status(404).json({
                error: 'Tracking number not found'
            });
        }

        const record = shipment.rows[0];

        const events = await pool.query(
            `SELECT status, location, event_at
             FROM tracking_events
             WHERE shipment_id = $1
             ORDER BY event_at, event_id`,
            [record.shipment_id]
        );

        res.json({
            tracking_number: record.tracking_number,
            status: record.status,
            events: events.rows
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: 'Unable to retrieve tracking information'
        });
    }
});
router.post('/shipments', async (req, res) => {

    const {
        customer_id,
        warehouse_id,
        carrier_id,
        destination,
        items
    } = req.body || {};

    const validId = value =>
        Number.isInteger(value) &&
        value > 0 &&
        value <= 2147483647;

    if (
        !validId(customer_id) ||
        !validId(warehouse_id) ||
        !validId(carrier_id) ||
        typeof destination !== 'string' ||
        !destination.trim() ||
        destination.length > 500 ||
        !Array.isArray(items) ||
        items.length === 0 ||
        items.length > 100
    ) {
        return res.status(400).json({
            error: 'Invalid or missing shipment information'
        });
    }

    if (items.some(item =>
        !item ||
        !validId(item.product_id) ||
        !validId(item.quantity)
    )) {
        return res.status(400).json({
            error: 'Invalid shipment items'
        });
    }

    if (new Set(items.map(item => item.product_id)).size !== items.length) {
        return res.status(400).json({
            error: 'Duplicate products are not allowed'
        });
    }

    let client;

    try {
        client = await pool.connect();

        await client.query('BEGIN');

        const trackingNumber = 'LGT-' + randomUUID().toUpperCase();

        const shipment = await client.query(
            `INSERT INTO shipments
            (tracking_number, customer_id, warehouse_id,
             carrier_id, destination)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                trackingNumber,
                customer_id,
                warehouse_id,
                carrier_id,
                destination.trim()
            ]
        );

        const shipmentId = shipment.rows[0].shipment_id;

        for (const item of items) {
            await client.query(
                `INSERT INTO shipment_items
                (shipment_id, product_id, quantity)
                VALUES ($1, $2, $3)`,
                [shipmentId, item.product_id, item.quantity]
            );
        }

        await client.query(
            `INSERT INTO tracking_events
            (shipment_id, status, notes)
            VALUES ($1, 'pending', 'Shipment created')`,
            [shipmentId]
        );

        await client.query('COMMIT');

        res.status(201).json({
            message: 'Shipment created successfully',
            shipment: shipment.rows[0],
            items
        });

    } catch (error) {

        if (client) {
            await client.query('ROLLBACK').catch(console.error);
        }

        console.error(error.message);

        if (error.code === '23503') {
            return res.status(422).json({
                error: 'Referenced record does not exist'
            });
        }

        res.status(500).json({
            error: 'Unable to create shipment'
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});
router.patch('/shipments/:id/status', async (req, res) => {

    const shipmentId = Number(req.params.id);
    const { status, location, notes } = req.body || {};

    const transitions = {
        pending: ['packed', 'cancelled'],
        packed: ['in_transit', 'cancelled'],
        in_transit: ['delivered'],
        delivered: [],
        cancelled: []
    };

    if (
        !Number.isInteger(shipmentId) ||
        shipmentId < 1 ||
        shipmentId > 2147483647
    ) {
        return res.status(400).json({
            error: 'Invalid shipment ID'
        });
    }

    if (
        typeof status !== 'string' ||
        !Object.hasOwn(transitions, status)
    ) {
        return res.status(400).json({
            error: 'Invalid shipment status'
        });
    }

    if (
        (location != null &&
            (typeof location !== 'string' || location.length > 250)) ||
        (notes != null &&
            (typeof notes !== 'string' || notes.length > 1000))
    ) {
        return res.status(400).json({
            error: 'Invalid tracking information'
        });
    }

    let client;

    try {
        client = await pool.connect();

        await client.query('BEGIN');

        const current = await client.query(
            `SELECT status FROM shipments
             WHERE shipment_id = $1
             FOR UPDATE`,
            [shipmentId]
        );

        if (current.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(404).json({
                error: 'Shipment not found'
            });
        }

        const currentStatus = current.rows[0].status;

        if (!transitions[currentStatus].includes(status)) {
            await client.query('ROLLBACK');

            return res.status(409).json({
                error: `Cannot change status from ${currentStatus} to ${status}`
            });
        }

        const updated = await client.query(
            `UPDATE shipments
             SET status = $1,
                 updated_at = NOW()
             WHERE shipment_id = $2
             RETURNING *`,
            [status, shipmentId]
        );

        await client.query(
            `INSERT INTO tracking_events
             (shipment_id, status, location, notes)
             VALUES ($1, $2, $3, $4)`,
            [shipmentId, status, location || null, notes || null]
        );

        await client.query('COMMIT');

        res.json({
            message: 'Shipment status updated successfully',
            shipment: updated.rows[0]
        });

    } catch (error) {

        if (client) {
            await client.query('ROLLBACK').catch(console.error);
        }

        console.error(error.message);

        res.status(500).json({
            error: 'Unable to update shipment'
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});
export default router;

