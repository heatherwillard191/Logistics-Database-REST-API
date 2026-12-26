import express from 'express';
import pool from './db.js';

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
export default router;

