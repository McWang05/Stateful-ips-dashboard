import express, { Request, Response } from 'express';
import { Pool } from 'pg';
import cors from 'cors';
const app = express();
const PORT = 3000;
app.use(cors());
app.use(express.json());
const pool = new Pool ({
user: 'ids_admin',
host: '127.0.0.1',
database: 'ids_logs',
password: 'supersecure123',
port: 5432,
});
app.get('/api/alerts', async (req: Request, res: Response) => {
try{
const result = await pool.query('SELECT * FROM alerts ORDER BY timestamp DESC;');
res.status(200).json(result.rows);
} catch (error) {
console.error('Database Error:', error);
res.status(500).json({ error: 'Failed to fetch alerts from the database' });
}
});
app.listen(PORT, () => {
console.log('[+] IDS Backend API is running at http://localhost:${PORT}');
});
