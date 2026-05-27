import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

(async () => {
    try {
        const res = await pool.query('SELECT NOW()');

        console.log('PostgreSQL Connected Successfully');
        console.log(res.rows);

    } catch (error) {
        console.log('Database connection error:', error.message);
    }
})();

export default pool;