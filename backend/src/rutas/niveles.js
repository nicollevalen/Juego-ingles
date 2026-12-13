const express = require("express");
const { consulta } = require("../db");
const esquemas = require("../validaciones/esquemas");
const { ErrorApi } = require("../middlewares/errores");
const { requiereSesion, requiereRol } = require("../middlewares/auth");
const { todosLosNiveles, nivelesDelEstudiante } = require("../servicios/niveles");

const router = express.Router();
const soloAdmin = [requiereSesion, requiereRol("administrador")];
const COLUMNAS = 'id, nombre, descripcion, orden, meta_xp AS "metaXp"';

async function buscarNivel(id) {
    const { rows } = await consulta(`SELECT ${COLUMNAS} FROM niveles WHERE id = $1`, [id]);
    if (!rows[0]) throw new ErrorApi(404, "Nivel no encontrado");
    return rows[0];
}

// GET /api/niveles - listar
// Admin: ve todos. Estudiante: ve con XP y estado
router.get("/", requiereSesion, async (req, res) => {
    if (req.usuario.rol === "administrador") return res.json(await todosLosNiveles());
    res.json(await nivelesDelEstudiante(req.usuario.id));
});

// GET /api/niveles/:id - solo admin
router.get("/:id", soloAdmin, async (req, res) => {
    res.json(await buscarNivel(esquemas.id.parse(req.params.id)));
});

// POST /api/niveles - solo admin
router.post("/", soloAdmin, async (req, res) => {
    const d = esquemas.nivel.parse(req.body);
    const { rows } = await consulta(
        `INSERT INTO niveles (nombre, descripcion, orden, meta_xp) VALUES ($1, $2, $3, $4) RETURNING ${COLUMNAS}`,
        [d.nombre, d.descripcion, d.orden, d.metaXp]
    );
    res.status(201).json(rows[0]);
});

// PUT /api/niveles/:id - solo admin
router.put("/:id", soloAdmin, async (req, res) => {
    const id = esquemas.id.parse(req.params.id);
    const d = esquemas.nivel.parse(req.body);
    const { rows } = await consulta(
        `UPDATE niveles SET nombre = $1, descripcion = $2, orden = $3, meta_xp = $4 WHERE id = $5 RETURNING ${COLUMNAS}`,
        [d.nombre, d.descripcion, d.orden, d.metaXp, id]
    );
    if (!rows[0]) throw new ErrorApi(404, "Nivel no encontrado");
    res.json(rows[0]);
});

// DELETE /api/niveles/:id - solo admin, solo si no tiene ejercicios
router.delete("/:id", soloAdmin, async (req, res) => {
    const id = esquemas.id.parse(req.params.id);
    await buscarNivel(id);
    const { rows } = await consulta(
        "SELECT COUNT(*)::int AS total FROM ejercicios WHERE nivel_id = $1", [id]
    );
    if (rows[0].total > 0) {
        throw new ErrorApi(409, "Primero borra o mueve los ejercicios de este nivel");
    }
    await consulta("DELETE FROM niveles WHERE id = $1", [id]);
    res.json({ mensaje: "Nivel borrado" });
});

// GET /api/niveles/:id/ejercicios - solo admin
router.get("/:id/ejercicios", soloAdmin, async (req, res) => {
    const id = esquemas.id.parse(req.params.id);
    await buscarNivel(id);
    const { rows } = await consulta("SELECT * FROM ejercicios WHERE nivel_id = $1 ORDER BY id", [id]);
    res.json(rows.map(ejercicioAApi));
});

function ejercicioAApi(f) {
    return {
        id: f.id, nivelId: f.nivel_id, tipo: f.tipo, enunciado: f.enunciado,
        opciones: f.opciones, correcta: f.correcta,
        fraseCorrecta: f.frase_correcta, relleno: f.relleno,
    };
}

module.exports = router;
module.exports.ejercicioAApi = ejercicioAApi;