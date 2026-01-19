const router = require("express").Router();
const pool = require("../db");
const authorize = require("../middleware/authorization");
const checkRole = require("../middleware/checkRole");

router.post("/", authorize, checkRole(['EMPLOYEE', 'ADMIN']), async (req, res) => {
  try {
    const { employee_id, day_of_week, start_time, end_time } = req.body;
    const newSchedule = await pool.query(
      "INSERT INTO schedules (employee_id, day_of_week, start_time, end_time) VALUES($1, $2, $3, $4) RETURNING *",
      [employee_id, day_of_week, start_time, end_time]
    );
    res.json(newSchedule.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

router.get("/:employeeId", authorize, checkRole(['CLIENT', 'EMPLOYEE', 'ADMIN']), async (req, res) => {
  try {
    const { employeeId } = req.params;
    const schedule = await pool.query(
      "SELECT * FROM schedules WHERE employee_id = $1", 
      [employeeId]
    );
    res.json(schedule.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

module.exports = router;