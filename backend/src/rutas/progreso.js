const express = require("express");
const { consulta } = require("../db");
const { requiereSesion, requiereRol } = require("../middlewares/auth");
const { nivelesDelEstudiante } = require("../servicios/niveles");

const router = express.Router();

router.get("/", requiereSesion, requiereRol("estudiante"), async (req, res) => {
  const { rows } = await consulta(
    "SELECT COALESCE(SUM(xp), 0)::int AS total FROM progreso WHERE usuario_id = $1", [req.usuario.id]
  );
  res.json({ xpTotal: rows[0].total, niveles: await nivelesDelEstudiante(req.usuario.id) });
});

module.exports = router;