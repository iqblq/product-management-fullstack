const mysql = require('mysql2');

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'toko_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

db.getConnection((err, conn) => {
    if (err) {
        console.error('Database connection error:', err.message);
    } else {
        console.log('Connected to the database pool.');
        conn.release();
    }
});

module.exports = db;