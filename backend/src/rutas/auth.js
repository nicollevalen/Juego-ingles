const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { consulta } = require("../db");
const esquemas = require("../validaciones/esquemas");
const { ErrorApi } = require("../middlewares/errores");
const { requiereSesion } = require("../middlewares/auth");

const router = express.Router();

function crearToken(u) {
    return jwt.sign({ id: u.id, nombre: u.nombre, rol: u.rol }, process.env.JWT_SECRETO, {
        expiresIn: "8h",

    });
}

router.post("/registro", async (req, res) => {
    const datos = esquemas.registro.parse(req.body);
    const existe = await consulta("SELECT 1 FROM usuarios WHERE correo = $1", [datos.correo]);
    if (existe.rowCount > 0) throw new ErrorApi(409, "Ese correo ya está registrado");

    const claveHash = await bcrypt.hash(datos.clave, 10);
    const { rows } = await consulta(
        'INSERT INTO usuarios (nombre, correo, clave_hash) VALUES ($1, $2, $3) RETURNING id, nombre, correo, rol',
        [datos.nombre, datos.correo, claveHash]
    );
    res.status(201).json({ usuario: rows[0], token: crearToken(rows[0]) });
});

router.post("/login", async (req, res) => {
    const datos = esquemas.login.parse(req.body);
    const { rows } = await consulta("SELECT * FROM usuarios WHERE correo = $1", [datos.correo]);
    const u = rows[0];
    const claveOk = u && (await bcrypt.compare(datos.clave, u.clave_hash));
    if (!claveOk) throw new ErrorApi(401, "Correo o contraseña incorrectos");

    const usuario = { id: u.id, nombre: u.nombre, correo: u.correo, rol: u.rol };
    res.json({ usuario, token: crearToken(usuario) });

});

router.get("/yo", requiereSesion, (req, res) => res.json({ usuario: req.usuario }));

module.exports = router;