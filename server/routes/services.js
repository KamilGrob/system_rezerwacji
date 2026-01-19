const router = require("express").Router();
const pool = require("../db");
const authorize = require("../middleware/authorization");
const checkRole = require("../middleware/checkRole");

router.post("/", authorize, checkRole(['ADMIN']), async (req, res) => {
  try {
    const { name, duration, price } = req.body;
    const newService = await pool.query(
      "INSERT INTO services (name, duration, price) VALUES($1, $2, $3) RETURNING *",
      [name, duration, price]
    );
    res.json(newService.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

router.get("/", authorize, async (req, res) => {
  try {
    const allServices = await pool.query("SELECT * FROM services");
    res.json(allServices.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

router.put("/:id", authorize, checkRole(['ADMIN']), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, duration, price } = req.body;

    const updateService = await pool.query(
      "UPDATE services SET name = $1, duration = $2, price = $3 WHERE id = $4 RETURNING *",
      [name, duration, price, id]
    );

    if (updateService.rows.length === 0) {
      return res.status(404).json("Nie znaleziono usługi o podanym ID");
    }

    res.json(updateService.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

router.delete("/:id", authorize, checkRole(['ADMIN']), async (req, res) => {
  try {
    const { id } = req.params;
    const deleteService = await pool.query(
      "DELETE FROM services WHERE id = $1 RETURNING *",
      [id]
    );

    if (deleteService.rows.length === 0) {
      return res.status(404).json("Nie znaleziono usługi o podanym ID");
    }

    res.json("Usługa została usunięta");
  } catch (err) {
    console.error(err.message);
    if (err.code === '23503') {
        return res.status(400).json("Nie można usunąć usługi, ponieważ istnieją powiązane z nią rezerwacje.");
    }
    res.status(500).send("Błąd serwera");
  }
});

module.exports = router;