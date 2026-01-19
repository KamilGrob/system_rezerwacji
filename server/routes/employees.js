const router = require("express").Router();
const pool = require("../db");
const authorize = require("../middleware/authorization");
const checkRole = require("../middleware/checkRole");
const bcrypt = require("bcrypt");

const DEFAULT_PASSWORD = "Start123!"; 

router.post("/", authorize, checkRole(['ADMIN']), async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { first_name, last_name, email, role, schedule } = req.body;

    await client.query('BEGIN');

    const userCheck = await client.query("SELECT * FROM users WHERE email = $1", [email]);
    if (userCheck.rows.length > 0) {
      throw new Error("Użytkownik z tym adresem email już istnieje.");
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, salt);
    
    const assignedRole = role === 'ADMIN' ? 'ADMIN' : 'EMPLOYEE';

    const newUser = await client.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING user_id",
      [`${first_name} ${last_name}`, email, hashedPassword, assignedRole]
    );
    const userId = newUser.rows[0].user_id;

    const newEmployee = await client.query(
      "INSERT INTO employees (first_name, last_name, user_id) VALUES ($1, $2, $3) RETURNING id",
      [first_name, last_name, userId]
    );
    const employeeId = newEmployee.rows[0].id;

    if (schedule && schedule.length > 0) {
        for (const slot of schedule) {
            await client.query(
                "INSERT INTO schedules (employee_id, day_of_week, start_time, end_time) VALUES ($1, $2, $3, $4)",
                [employeeId, slot.day_of_week, slot.start_time, slot.end_time]
            );
        }
    }

    await client.query('COMMIT');
    
    res.json({ message: "Pracownik dodany pomyślnie", employeeId });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err.message);
    res.status(500).send(err.message || "Błąd serwera");
  } finally {
    client.release();
  }
});

router.get("/", authorize, async (req, res) => {
  try {
    const allEmployees = await pool.query("SELECT * FROM employees");
    res.json(allEmployees.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

module.exports = router;