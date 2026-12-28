require('dotenv').config();
const { Sequelize } = require('sequelize');
const mysql = require('mysql2/promise');
const { DB_HOST = '127.0.0.1', DB_PORT = 3306, DB_USER = 'root', DB_PASSWORD = '', DB_NAME = 'clothing_store', DB_SSL } = process.env;
// MySQL 8 logs in with caching_sha2_password. On the same machine it is safe to let the driver fetch the server's
// public key; for a remote database use TLS instead (set DB_SSL=true in .env).
const isLocal = ['127.0.0.1', 'localhost', '::1'].includes(DB_HOST);
const conn = isLocal ? { allowPublicKeyRetrieval: true } : DB_SSL === 'true' ? { ssl: {} } : {};
const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST, port: +DB_PORT, dialect: 'mysql', logging: false, dialectOptions: conn,
  define: { charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' },
});
// Creates the database if missing, then creates/updates tables.
async function initDb() {
  const c = await mysql.createConnection({ host: DB_HOST, port: +DB_PORT, user: DB_USER, password: DB_PASSWORD, ...conn });
  await c.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await c.end();
  await sequelize.sync({ alter: true });
}
module.exports = { sequelize, initDb };
