const { ZodError } = require("zod");

class ErrorApi extends Error {
    constructor(estado, mensaje) {
        super(mensaje);
        this.estado = estado;
    }
}

function noEncontrado(req, res) {
    res.status(404).json({ error: "Ruta no encontrada" });
}

// eslint-disable-next-line no-unused-vars
function manejarErrores(err, req, res, next) {
    if (err instanceof ZodError) {
        return res.status(400).json({
            error: "Datos inválidos",
            detalles: err.issues.map((i) => ({ campo: i.path.join("."), mensaje: i.message })),
        });
    }

    if (err instanceof ErrorApi) return res.status(err.estado).json({ error: err.message });

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "El cuerpo no es un JSON valido" });
    }

    if (err.code === "23505") return res.status(409).json({ error: "Ya existe un registro con esos datos" });
    if (err.code === "23503") return res.status(400).json({ error: "El registro relacionado no existe" });

    console.error(err);
    res.status(500).json({ error: "Algo salió mal, intenta de nuevo" });
}

module.exports = { ErrorApi, noEncontrado, manejarErrores};