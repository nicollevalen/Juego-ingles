const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { noEncontrado, manejarErrores } = require("./middlewares/errores");

const app = express();

app.use(helmet());
app.use(cors({origin: process.env.CORS_ORIGEN ? process.env.CORS_ORIGEN.split(",") : [] }));
app.use(express.json({ limit: "100kb"}));

app.get("/api/salud", (req, res) => res.json({ ok: true}));
//app.use("/api/auth", require("./rutas/auth"));
//app.use("/api/niveles", require("./rutas/niveles"));
//app.use("/api/ejercicios", require("./rutas/ejercicios"));
//app.use("/api/lecciones", require("./rutas/lecciones"));
//app.use("/api/progreso", require("./rutas/progreso"));

app.use(noEncontrado);
app.use(manejarErrores);

module.exports = app;