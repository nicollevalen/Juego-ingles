const express = require("express");
const { consulta } = require("../db");
const esquemas = require("../validaciones/esquemas");
const { ErrorApi } = require("../middlewares/errores");
const { requiereSesion, requiereRol } = require("../middlewares/auth");
const { ejercicioAApi } = require("./niveles");

const router = express.Router();
const soloAdmin = [requiereSesion, requiereRol("administrador")];

async function buscarEjercicio(id) {
    const { rows } = await consulta(`SELECT * FROM ejercicios WHERE id = $1`, [id]);
    if (!rows[0]) throw new ErrorApi(404, "Ejercicio no encontrado");
    return rows[0];
}

router.get("/:id", soloAdmin, async (req, res) => {
    res.json(ejercicioAApi(await buscarEjercicio(esquemas.id.parse(req.params.id))));
});

router.post("/", soloAdmin, async (req, res) => {
    const e = esquemas.validarEjercicio(req.body);
    const { rows } = await consulta(
        `INSERT INTO ejercicios (nivel_id, tipo, enunciado, opciones, correcta, frase_correcta, relleno)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [e.nivelId, e.tipo, e.enunciado, e.opciones || null, e.correcta || null,
         e.fraseCorrecta || null, e.relleno || []]
    );
    res.status(201).json(ejercicioAApi(rows[0]));
});

router.put("/:id", soloAdmin, async (req, res) => {
    const id = esquemas.id.parse(req.params.id);
    const e = esquemas.validarEjercicio(req.body);
    const { rows } = await consulta(
        `UPDATE ejercicios SET nivel_id = $1, tipo = $2, enunciado = $3, opciones = $4, correcta = $5, frase_correcta = $6, relleno = $7
         WHERE id = $8 RETURNING *`,
        [e.nivelId, e.tipo, e.enunciado, e.opciones || null, e.correcta || null,
         e.fraseCorrecta || null, e.relleno || [], id]
    );
    if (!rows[0]) throw new ErrorApi(404, "Ejercicio no encontrado");
    res.json(ejercicioAApi(rows[0]));
});

router.delete("/:id", soloAdmin, async (req, res) => {
    const id = esquemas.id.parse(req.params.id);
    await buscarEjercicio(id);
    await consulta("DELETE FROM ejercicios WHERE id = $1", [id]);
    res.json({ mensaje: "Ejercicio borrado" });
});

module.exports = router;