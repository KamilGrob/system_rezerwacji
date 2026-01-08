const express = require("express");
const cors = require("cors");
const pool = require("./db");
require("dotenv").config();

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

app.get("/", (req, res) => {
  res.send("API Systemu Rezerwacji działa!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Serwer nasłuchuje na porcie ${PORT}`);
});