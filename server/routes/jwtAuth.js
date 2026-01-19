const router = require("express").Router();
const pool = require("../db");
const bcrypt = require("bcrypt");
const jwtGenerator = require("../utils/jwtGenerator");
const authorization = require("../middleware/authorization");

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const user = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    if (user.rows.length > 0) {
      return res.status(401).json("Użytkownik już istnieje!");
    }

    const saltRound = 10;
    const salt = await bcrypt.genSalt(saltRound);
    const bcryptPassword = await bcrypt.hash(password, salt);

    const newUser = await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'CLIENT') RETURNING *",
      [name, email, bcryptPassword]
    );

    const token = jwtGenerator(newUser.rows[0].user_id, newUser.rows[0].role);
    res.json({ token, role: newUser.rows[0].role });

  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    if (user.rows.length === 0) {
      return res.status(401).json("Hasło lub email są nieprawidłowe");
    }

    const validPassword = await bcrypt.compare(password, user.rows[0].password_hash);
    if (!validPassword) {
      return res.status(401).json("Hasło lub email są nieprawidłowe");
    }

    const token = jwtGenerator(user.rows[0].user_id, user.rows[0].role);
    res.json({ token, role: user.rows[0].role });

  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

router.get("/verify", authorization, async (req, res) => {
  try {
    const user = await pool.query("SELECT name, email, role FROM users WHERE user_id = $1", [req.user.id]); 
    res.json(user.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Błąd serwera");
  }
});

module.exports = router;