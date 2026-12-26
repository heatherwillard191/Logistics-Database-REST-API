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

export default router;

