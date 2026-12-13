import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useSesion } from "../sesion/Sesion";
import BarraProgreso from "../componentes/BarraProgreso";
import Mascota from "../componentes/Mascota";

// Hasta el jueves 17: datos de mentira con la forma de GET /api/progreso (docs/api.md),
// los mismos del dibujo del mapa en la idea.
const PROGRESO_DE_MENTIRA = {
  xpTotal: 260,
  niveles: [
    { id: 1, nombre: "Saludos y presentaciones", descripcion: "", orden: 1, metaXp: 150, totalEjercicios: 15, xp: 170, estado: "superado" },
    { id: 2, nombre: "Números", descripcion: "", orden: 2, metaXp: 150, totalEjercicios: 15, xp: 90, estado: "abierto" },
    { id: 3, nombre: "Colores", descripcion: "", orden: 3, metaXp: 150, totalEjercicios: 15, xp: 0, estado: "bloqueado" },
    { id: 4, nombre: "Familia", descripcion: "", orden: 4, metaXp: 150, totalEjercicios: 15, xp: 0, estado: "bloqueado" },
    { id: 5, nombre: "Verbo to be", descripcion: "", orden: 5, metaXp: 150, totalEjercicios: 15, xp: 0, estado: "bloqueado" },
  ],
};

// Jueves 17: cambiar esta línea por  const pedirProgreso = () => api("/progreso");
// (e importar { api } de "../api/cliente").
const pedirProgreso = () => new Promise((listo) => setTimeout(() => listo(PROGRESO_DE_MENTIRA), 300));

const MENSAJE_BLOQUEADO = "Supera el nivel anterior para desbloquearlo";

export default function Mapa() {
  const { usuario, salir } = useSesion();
  const navegar = useNavigate();
  const [progreso, setProgreso] = useState(null);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    let vigente = true; // si la pantalla se cierra antes de que llegue la respuesta, no se usa
    pedirProgreso()
      .then((datos) => vigente && setProgreso(datos))
      .catch((err) => vigente && setError(err.message));
    return () => { vigente = false; };
  }, [intento]);

  // El aviso del candado se borra solo a los 3 segundos
  useEffect(() => {
    if (!aviso) return;
    const reloj = setTimeout(() => setAviso(""), 3000);
    return () => clearTimeout(reloj);
  }, [aviso]);

  function reintentar() {
    setError("");
    setIntento((n) => n + 1);
  }

  function tocar(nivel) {
    if (nivel.estado === "bloqueado") return setAviso(MENSAJE_BLOQUEADO);
    navegar(`/leccion/${nivel.id}`);
  }

  function cerrarSesion() {
    salir();
    navegar("/ingresar");
  }

  const primerNombre = usuario.nombre.split(" ")[0];

  return (
    <main className="mx-auto max-w-md p-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Hola, {primerNombre}</h1>
          {progreso && (
            <p className="mt-1 text-lg font-bold text-amber-500">
              <span aria-hidden="true">⭐</span> {progreso.xpTotal} XP
            </p>
          )}
        </div>
        <button type="button" onClick={cerrarSesion}
          className="rounded-lg border-2 border-slate-300 px-4 py-2 font-medium text-slate-600 hover:bg-slate-100">
          Salir
        </button>
      </header>

      <div className="mt-4 flex justify-center">
        <Mascota estado="saluda" />
      </div>

      <h2 className="mt-4 mb-4 text-lg font-bold text-slate-600">Tus niveles</h2>

      {error ? (
        <div role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">
          <p>{error}</p>
          <button type="button" onClick={reintentar} className="mt-2 font-bold underline">Reintentar</button>
        </div>
      ) : !progreso ? (
        <p className="text-slate-600">Cargando niveles…</p>
      ) : progreso.niveles.length === 0 ? (
        <p className="text-slate-600">Todavía no hay niveles para jugar. Vuelve pronto.</p>
      ) : (
        <ol className="space-y-3">
          {progreso.niveles.map((nivel) => (
            <li key={nivel.id}>
              <TarjetaNivel nivel={nivel} onClick={() => tocar(nivel)} />
            </li>
          ))}
        </ol>
      )}

      {aviso && (
        <p role="status"
          className="fixed inset-x-4 bottom-6 mx-auto max-w-sm rounded-xl bg-slate-800 p-3 text-center text-white shadow-lg">
          <span aria-hidden="true">🔒</span> {aviso}
        </p>
      )}
    </main>
  );
}

const ICONO = { superado: "✅", abierto: "▶️", bloqueado: "🔒" };
const ESTILO = {
  superado: "border-green-200 bg-green-50 hover:bg-green-100",
  abierto: "border-green-600 bg-white hover:bg-green-50",
  bloqueado: "border-slate-200 bg-slate-50 text-slate-400",
};

function TarjetaNivel({ nivel, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-disabled={nivel.estado === "bloqueado" || undefined}
      className={`flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition-colors ${ESTILO[nivel.estado]}`}>
      <span className="text-2xl" aria-hidden="true">{ICONO[nivel.estado]}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{nivel.orden}. {nivel.nombre}</span>
        {nivel.estado === "superado" && (
          <span className="block text-sm text-green-700">Superado · puedes seguir practicando</span>
        )}
        {nivel.estado === "abierto" && (
          <span className="mt-2 flex items-center gap-3">
            <BarraProgreso valor={nivel.xp} maximo={nivel.metaXp} />
            <span className="shrink-0 text-sm text-slate-600">{nivel.xp} / {nivel.metaXp} XP</span>
          </span>
        )}
        {nivel.estado === "bloqueado" && <span className="block text-sm">Bloqueado</span>}
      </span>
    </button>
  );
}
