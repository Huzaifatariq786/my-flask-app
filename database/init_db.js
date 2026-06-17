const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

async function initDB() {
    console.log('--- Database Initialization ---');
    console.log('Host:', process.env.DB_HOST || 'localhost');
    console.log('User:', process.env.DB_USER || 'developer');
    console.log('Database:', process.env.DB_NAME || 'inventory_db');

    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || '',
        });

        console.log('Connected to MySQL server.');
        const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
        const queries = schema.split(';').filter(query => query.trim() !== '');

        for (let query of queries) {
            await connection.query(query);
        }

        console.log('SUCCESS: Database and tables initialized successfully.');
    } catch (err) {
        console.error('ERROR: Database initialization failed.');
        if (err.code === 'ECONNREFUSED') {
            console.error('Could not connect to MySQL. Please ensure MySQL is running and your credentials in backend/.env are correct.');
        } else {
            console.error(err.message);
        }
    } finally {
        if (connection) await connection.end();
    }
}

initDB();
