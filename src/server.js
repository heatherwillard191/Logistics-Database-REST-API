import express from 'express';
import pool from './db.js';
import routes from './routes.js';

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/api/v1', routes);


app.get('/', (req, res) => {
    res.json({
        message: 'Logistics REST API is running'
    });
});

app.get('/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');

        res.json({
            status: 'ok',
            database: 'connected'
        });
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            status: 'error',
            database: 'disconnected'
        });
    }
});

app.listen(PORT, '127.0.0.1', () => {
    console.log(`Server running on port ${PORT}`);
});



