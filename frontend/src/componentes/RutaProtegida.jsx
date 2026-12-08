import { Navigate } from "react-router";
import { useSesion } from "../sesion/Sesion";

// Sin sesión: al inicio de sesión. Con el rol equivocado: a su pantalla.
// (El backend igual responde 403; esto es solo para no mostrar pantallas que no le tocan.)
export default function RutaProtegida({ rol, children }) {
  const { usuario } = useSesion();
  if (!usuario) return <Navigate to="/ingresar" replace />;
  if (usuario.rol !== rol) {
    return <Navigate to={usuario.rol === "administrador" ? "/admin" : "/"} replace />;
  }
  return children;
}
