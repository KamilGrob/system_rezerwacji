const router = require("express").Router();
const pool = require("../db");
const authorize = require("../middleware/authorization");
const checkRole = require("../middleware/checkRole");

router.post("/", authorize, checkRole(['CLIENT', 'EMPLOYEE', 'ADMIN']), async (req, res) => {
  try {
    const { client_name, client_email, start_date, employee_id, service_id } = req.body;

    const serviceResult = await pool.query(
      "SELECT duration FROM services WHERE id = $1",
      [service_id]
    );

    if (serviceResult.rows.length === 0) {
      return res.status(404).json("Wybrana usługa nie istnieje.");
    }

    const duration = serviceResult.rows[0].duration;
    
    const collisionQuery = `
      SELECT a.id 
      FROM appointments a
      JOIN services s ON a.service_id = s.id
      WHERE a.employee_id = $1 
      AND a.status != 'CANCELLED'
      AND (
        a.start_date < ($2::timestamp + ($3 || ' minutes')::interval)
        AND 
        (a.start_date + (s.duration || ' minutes')::interval) > $2::timestamp
      )
    `;

    const collisionResult = await pool.query(collisionQuery, [
      employee_id, 
      start_date, 
      duration
    ]);

    if (collisionResult.rows.length > 0) {
      return res.status(409).json("Ten termin jest już zajęty przez inną wizytę.");
    }

    const newAppointment = await pool.query(
      "INSERT INTO appointments (client_name, client_email, start_date, employee_id, service_id) VALUES($1, $2, $3, $4, $5) RETURNING *",
      [client_name, client_email, start_date, employee_id, service_id]
    );

    res.json(newAppointment.rows[0]);

  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

router.get("/", authorize, async (req, res) => {
  try {
    const expandParam = req.query.expand || "";
    const expands = expandParam.split(',').map(s => s.trim());

    let selectClause = "SELECT a.*";
    let joinClause = "";

    if (expands.includes('employee')) {
      selectClause += `, 
        json_build_object(
          'id', e.id, 
          'first_name', e.first_name, 
          'last_name', e.last_name
        ) as employee`;
      
      joinClause += " LEFT JOIN employees e ON a.employee_id = e.id";
    }

    if (expands.includes('service')) {
      selectClause += `, 
        json_build_object(
          'id', s.id, 
          'name', s.name, 
          'price', s.price, 
          'duration', s.duration
        ) as service`;
        
      joinClause += " LEFT JOIN services s ON a.service_id = s.id";
    }

    const query = `
      ${selectClause}
      FROM appointments a
      ${joinClause}
      ORDER BY a.start_date ASC
    `;

    const result = await pool.query(query);
    
    res.json(result.rows);

  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

router.patch("/:id/status", authorize, checkRole(['EMPLOYEE', 'ADMIN']), async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updateAppointment = await pool.query(
      "UPDATE appointments SET status = $1 WHERE id = $2 RETURNING *",
      [status, id]
    );

    if (updateAppointment.rows.length === 0) {
      return res.status(404).json("Nie znaleziono rezerwacji");
    }

    res.json(updateAppointment.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

router.delete("/:id", authorize, checkRole(['EMPLOYEE', 'ADMIN']), async (req, res) => {
  try {
    const { id } = req.params;
    const deleteAppointment = await pool.query(
      "DELETE FROM appointments WHERE id = $1 RETURNING *",
      [id]
    );

    if (deleteAppointment.rows.length === 0) {
      return res.status(404).json("Nie znaleziono rezerwacji");
    }

    res.json("Rezerwacja została usunięta");
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

router.get("/availability", authorize, checkRole(['CLIENT', 'EMPLOYEE', 'ADMIN']), async (req, res) => {
  try {
    const { employee_id, date } = req.query;

    if (!employee_id || !date) {
      return res.status(400).json("Brak wymaganych parametrów (employee_id, date)");
    }

    const query = `
      SELECT start_date, s.duration
      FROM appointments a
      JOIN services s ON a.service_id = s.id
      WHERE employee_id = $1 
      AND DATE(start_date) = $2
      AND status != 'CANCELLED'
    `;

    const result = await pool.query(query, [employee_id, date]);
    
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

module.exports = router;