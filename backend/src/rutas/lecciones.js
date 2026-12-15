const express = require("express");
const { consulta } = require("../db");
const esquemas = require("../validaciones/esquemas");
const { ErrorApi } = require("../middlewares/errores");
const { requiereSesion, requiereRol } = require("../middlewares/auth");
const { nivelesDelEstudiante } = require("../servicios/niveles");
const { barajar, palabras, compararFrase, calcularXp } = require("../reglas/juego");

const router = express.Router();
const soloEstudiante = [requiereSesion, requiereRol("estudiante")];

function paraEstudiante(e) {
    if (e.tipo === "escoger") {
        return { id: e.id, tipo: e.tipo, enunciado: e.enunciado, opciones: barajar(e.opciones) };
    }
    return {
        id: e.id, tipo: e.tipo, enunciado: e.enunciado,
        fichas: barajar([...palabras(e.frase_correcta), ...e.relleno]),
    };
}

function revisarRespuesta(e, respuesta) {
    if (e.tipo === "escoger") {
        const correcta = e.opciones[e.correcta - 1];
        return { correcta: respuesta === correcta, respuestaCorrecta: correcta };
    }
    const armada = Array.isArray(respuesta) ? respuesta.join(" ") : String(respuesta);
    return { correcta: compararFrase(armada, e.frase_correcta), respuestaCorrecta: e.frase_correcta };
}

router.post("/", soloEstudiante, async (req, res) => {
    const nivelId = esquemas.id.parse(req.body && req.body.nivelId);
    const niveles = await nivelesDelEstudiante(req.usuario.id);
    const nivel = niveles.find((n) => n.id === nivelId);
    if (!nivel) throw new ErrorApi(404, "Nivel no encontrado");
    if (nivel.estado === "bloqueado") {
        throw new ErrorApi(403, "Supera el nivel anterior para desbloquearlo");
    }

    const { rows: ejercicios } = await consulta("SELECT * FROM ejercicios WHERE nivel_id = $1", [nivelId]);
    const elegidos = barajar(ejercicios).slice(0, 10);
    const { rows } = await consulta(
        `INSERT INTO lecciones (usuario_id, nivel_id, ejercicio_ids) VALUES ($1, $2, $3)
    RETURNING id, vidas`,
        [req.usuario.id, nivelId, elegidos.map((e) => e.id)]
    );
    res.status(201).json({
        leccionId: rows[0].id, vidas: rows[0].vidas, ejercicios: elegidos.map(paraEstudiante),
    });
});

router.post("/:id/respuestas", soloEstudiante, async (req, res) => {
    const id = esquemas.id.parse(req.params.id);
    const { ejercicioId, respuesta } = esquemas.respuesta.parse(req.body);
    const { rows } = await consulta(
        "SELECT * FROM lecciones WHERE id = $1 AND usuario_id = $2", [id, req.usuario.id]
    );
    const leccion = rows[0];
    if (!leccion) throw new ErrorApi(404, "Lección no encontrada");
    if (leccion.terminada) throw new ErrorApi(400, "Esta lección ya terminó");
    if (leccion.ejercicio_ids[leccion.indice] !== ejercicioId) {
        throw new ErrorApi(400, "Ese no es el ejercicio que toca responder");
    }
    const { rows: ej } = await consulta("SELECT * FROM ejercicios WHERE id = $1", [ejercicioId]);
    if (!ej[0]) throw new ErrorApi(404, "El ejercicio ya no existe");

    const resultado = revisarRespuesta(ej[0], respuesta);
    const vidas = leccion.vidas - (resultado.correcta ? 0 : 1);
    const aciertos = leccion.aciertos + (resultado.correcta ? 1 : 0);
    const indice = leccion.indice + 1;
    const terminada = vidas === 0 || indice >= leccion.ejercicio_ids.length;

    const act = await consulta(
        `UPDATE lecciones SET vidas = $1, aciertos = $2, indice = $3, terminada = $4
    WHERE id = $5 AND indice = $6`,
        [vidas, aciertos, indice, terminada, id, leccion.indice]
    );
    if (act.rowCount === 0) throw new ErrorApi(409, "Esa respuesta ya fue enviada");

    const final = terminada ? await cerrarLeccion(req.usuario.id, leccion.nivel_id, vidas, aciertos) : null;
    res.json({ ...resultado, vidas, terminada, final });
});

async function cerrarLeccion(usuarioId, nivelId, vidas, aciertos) {
    const xpGanado = calcularXp(vidas, aciertos);
    const antes = await nivelesDelEstudiante(usuarioId);
    if (xpGanado > 0) {
        await consulta(
            `INSERT INTO progreso (usuario_id, nivel_id, xp) VALUES ($1, $2, $3)
      ON CONFLICT (usuario_id, nivel_id) DO UPDATE SET xp = progreso.xp + EXCLUDED.xp`,
            [usuarioId, nivelId, xpGanado]
        );
    }
    const despues = await nivelesDelEstudiante(usuarioId);
    const estadoAntes = (nid) => (antes.find((n) => n.id === nid) || {}).estado;
    const esteNivel = despues.find((n) => n.id === nivelId) || {};
    const nuevo = despues.find((n) => n.estado === "abierto" && estadoAntes(n.id) === "bloqueado");
    return {
        aciertos,
        xpGanado,
        nivelSuperado: estadoAntes(nivelId) !== "superado" && esteNivel.estado === "superado",
        nivelDesbloqueado: nuevo ? nuevo.nombre : null,
    };
}

module.exports = router;