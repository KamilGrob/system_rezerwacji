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
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;


    const employees = await pool.query(
      "SELECT * FROM employees ORDER BY id DESC LIMIT $1 OFFSET $2",
      [limit, offset]
    );

    res.json(employees.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

router.delete("/:id", authorize, checkRole(['ADMIN']), async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;

    await client.query('BEGIN');

    const employeeData = await client.query("SELECT user_id FROM employees WHERE id = $1", [id]);
    
    if (employeeData.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json("Pracownik nie istnieje");
    }

    const userId = employeeData.rows[0].user_id;

  
    await client.query("DELETE FROM schedules WHERE employee_id = $1", [id]);

    await client.query("DELETE FROM employees WHERE id = $1", [id]);

    if (userId) {
      await client.query("DELETE FROM users WHERE user_id = $1", [userId]);
    }

    await client.query('COMMIT');
    res.json("Pracownik został usunięty");

  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err.message);
    
    if (err.code === '23503') {
        return res.status(400).json("Nie można usunąć pracownika, który posiada umówione wizyty.");
    }
    
    res.status(500).send("Błąd serwera");
  } finally {
    client.release();
  }
});

router.put("/:id", authorize, checkRole(['ADMIN']), async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { first_name, last_name, schedule } = req.body;

    await client.query('BEGIN');

    const updateEmp = await client.query(
      "UPDATE employees SET first_name = $1, last_name = $2 WHERE id = $3 RETURNING user_id",
      [first_name, last_name, id]
    );

    if (updateEmp.rows.length === 0) {
       throw new Error("Nie znaleziono pracownika");
    }

    const userId = updateEmp.rows[0].user_id;
    if (userId) {
        await client.query(
            "UPDATE users SET name = $1 WHERE user_id = $2",
            [`${first_name} ${last_name}`, userId]
        );
    }

    if (schedule) {
        await client.query("DELETE FROM schedules WHERE employee_id = $1", [id]);

        if (schedule.length > 0) {
             for (const slot of schedule) {
                await client.query(
                    "INSERT INTO schedules (employee_id, day_of_week, start_time, end_time) VALUES ($1, $2, $3, $4)",
                    [id, slot.day_of_week, slot.start_time, slot.end_time]
                );
            }
        }
    }

    await client.query('COMMIT');
    res.json("Dane pracownika zaktualizowane");

  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err.message);
    res.status(500).send(err.message || "Błąd serwera");
  } finally {
    client.release();
  }
});

module.exports = router;