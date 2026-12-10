import { useNavigate } from "react-router";
import { useSesion } from "../sesion/Sesion";

// SOLO EN DESARROLLO: entrar sin backend para probar las pantallas con datos de mentira.
// Ingresar.jsx lo muestra solo con `npm run dev`; no queda en la versión compilada.
// Se borra el jueves 17, al conectar con la API real (sección 3.12 de la guía).
export default function SesionDePrueba() {
  const { entrar } = useSesion();
  const navegar = useNavigate();

  function entrarComo(rol) {
    const nombre = rol === "administrador" ? "Admin Prueba" : "Ana Prueba";
    entrar({ usuario: { id: 0, nombre, correo: "prueba@prueba.com", rol }, token: "token-de-prueba" });
    navegar(rol === "administrador" ? "/admin" : "/");
  }

  return (
    <section className="mt-10 rounded-xl border-2 border-dashed border-slate-300 p-4 text-sm">
      <p className="mb-3 font-medium text-slate-600">Solo en desarrollo: entrar sin backend</p>
      <div className="flex gap-2">
        <button type="button" onClick={() => entrarComo("estudiante")}
          className="flex-1 rounded-lg bg-slate-200 py-2 font-medium hover:bg-slate-300">Estudiante</button>
        <button type="button" onClick={() => entrarComo("administrador")}
          className="flex-1 rounded-lg bg-slate-200 py-2 font-medium hover:bg-slate-300">Administrador</button>
      </div>
    </section>
  );
}
