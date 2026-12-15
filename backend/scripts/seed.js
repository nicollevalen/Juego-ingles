require("dotenv").config({ quiet: true });
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const { parse } = require("csv-parse/sync");
const { pool } = require("../src/db");
const { validarEjercicio } = require("../src/validaciones/esquemas");

async function main() {
    if (!process.env.ADMIN_CORREO || !process.env.ADMIN_CLAVE) {
        throw new Error("Faltan ADMIN_CORREO y ADMIN_CLAVE en las variables de entorno");
    }
    const archivo = process.env.SEED_CSV || path.join(__dirname, "..", "..", "datos", "ejercicios.csv");
    const filas = parse(fs.readFileSync(archivo, "utf8"), {
        columns: true, skip_empty_lines: true, trim: true, bom: true,
    });

    const cliente = await pool.connect();
    try {
        await cliente.query("BEGIN");
        const { rows } = await cliente.query("SELECT COUNT(*)::int AS total FROM niveles");
        if (rows[0].total > 0) {
            console.log("La base ya tiene niveles: no se carga nada.");
            await cliente.query("ROLLBACK");
            return;
        }
        const idPorOrden = {};
        for (const [i, f] of filas.entries()) {
            const orden = Number(f.nivel_orden);
            if (!idPorOrden[orden]) {
                const r = await cliente.query(
                    "INSERT INTO niveles (nombre, orden) VALUES ($1, $2) RETURNING id", [f.nivel_nombre, orden]
                );
                idPorOrden[orden] = r.rows[0].id;
            }
            const datos = f.tipo === "escoger"
                ? { nivelId: idPorOrden[orden], tipo: "escoger", enunciado: f.enunciado, opciones: [f.opcion1, f.opcion2, f.opcion3, f.opcion4], correcta: Number(f.correcta) }
                : { nivelId: idPorOrden[orden], tipo: "armar", enunciado: f.enunciado, fraseCorrecta: f.frase_correcta, relleno: [f.relleno1, f.relleno2].filter(Boolean) };
            let e;
            try {
                e = validarEjercicio(datos);
            } catch (err) {
                throw new Error(`Fila ${i + 2} de CSV está mal: ${err.message}`);
            }
            await cliente.query(
                'INSERT INTO ejercicios (nivel_id, tipo, enunciado, opciones, correcta, frase_correcta, relleno) VALUES ($1, $2, $3, $4, $5, $6, $7)',
                [e.nivelId, e.tipo, e.enunciado, e.opciones || null, e.correcta || null, e.fraseCorrecta || null, e.relleno || []]
            );
        }
        const claveHash = await bcrypt.hash(process.env.ADMIN_CLAVE, 10);
        await cliente.query(
            "INSERT INTO usuarios (nombre, correo, clave_hash, rol) VALUES ('Administrador', $1, $2, 'administrador') ON CONFLICT (correo) DO NOTHING", [process.env.ADMIN_CORREO.toLowerCase(), claveHash]
        );
        await cliente.query("COMMIT");
        console.log(`Listo: ${Object.keys(idPorOrden).length} niveles y ${filas.length} ejercicios.`);
    } catch (err) {
        await cliente.query("ROLLBACK");
        throw err;
    } finally {
        cliente.release();
        await pool.end();
    }
}

main().catch((err) => { console.error(err.message); process.exit(1); });