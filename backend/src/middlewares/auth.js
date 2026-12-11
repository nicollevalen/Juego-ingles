const jwt = require("jsonwebtoken");
const { ErrorApi } = require("./errores");

function requiereSesion(req, res, next) {
    const [tipo, token] = (req.headers.authorization || "").split(" ");
    if (tipo !== "Bearer" || !token) return next(new ErrorApi(401, "Debes iniciar sesión"));
    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRETO);
        next();
    } catch {
        next(new ErrorApi(401, "Tu sesión venció, vuelve a iniciar sesión"));
    }
}

function requiereRol(rol) {
    return (req, res, next) => req.usuario && req.usuario.rol === rol ? next() : next(new ErrorApi(403, "No tienes permiso"));
}

module.exports = { requiereSesion, requiereRol };