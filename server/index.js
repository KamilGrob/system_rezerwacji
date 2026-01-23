const express = require("express");
const cors = require("cors");
const pool = require("./db");
const bcrypt = require("bcrypt");
require("dotenv").config();
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS services (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        duration INTEGER NOT NULL,
        price DECIMAL(10, 2) NOT NULL
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS employees (
        id SERIAL PRIMARY KEY,
        first_name VARCHAR(100) NOT NULL,
        user_id INTEGER REFERENCES users(user_id) UNIQUE,
        last_name VARCHAR(100) NOT NULL
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS schedules (
        id SERIAL PRIMARY KEY,
        employee_id INTEGER REFERENCES employees(id),
        day_of_week INTEGER NOT NULL,
        start_time TIME NOT NULL,
        end_time TIME NOT NULL
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id SERIAL PRIMARY KEY,
        client_name VARCHAR(255) NOT NULL,
        client_email VARCHAR(255) NOT NULL,
        start_date TIMESTAMP NOT NULL,
        status VARCHAR(50) DEFAULT 'PENDING',
        employee_id INTEGER REFERENCES employees(id),
        service_id INTEGER REFERENCES services(id)
      );
    `);

    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        user_id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'CLIENT',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );`
    );

    // dodanie użytkownika adamin@admin.com z hasłem admin
    const saltRound = 10;
    const salt = await bcrypt.genSalt(saltRound);
    const adminPasswordHash = await bcrypt.hash('admin', salt);

    await pool.query(`
      INSERT INTO users (name, email, password_hash, role)
      VALUES ('Administrator', 'admin@admin.com', $1, 'ADMIN')
      ON CONFLICT (email) DO NOTHING
    `, [adminPasswordHash]);

    console.log("Tabele w bazie danych są gotowe.");
  } catch (err) {
    console.error("Błąd podczas tworzenia tabel:", err.message);
  }
};

initDb();

app.use("/api/services", require("./routes/services"));
app.use("/api/employees", require("./routes/employees"));
app.use("/api/schedules", require("./routes/schedules"));
app.use("/api/appointments", require("./routes/appointments"));
app.use("/api/auth", require("./routes/jwtAuth"));

app.use(express.static(path.join(__dirname, '../client/out')));

app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, '../client/out', 'index.html'));
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Serwer nasłuchuje na porcie ${PORT}`);
});
