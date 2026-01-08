const router = require("express").Router();
const pool = require("../db");

router.post("/", async (req, res) => {
  try {
    const { first_name, last_name } = req.body;
    const newEmployee = await pool.query(
      "INSERT INTO employees (first_name, last_name) VALUES($1, $2) RETURNING *",
      [first_name, last_name]
    );
    res.json(newEmployee.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

router.get("/", async (req, res) => {
  try {
    const allEmployees = await pool.query("SELECT * FROM employees");
    res.json(allEmployees.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

module.exports = router;