import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router";
import Mascota from "../componentes/Mascota";
import Vidas from "../componentes/Vidas";
import BarraProgreso from "../componentes/BarraProgreso";
import BotonSonido from "../componentes/BotonSonido";
import Resultado from "./Resultado";
import { api } from "../api/cliente";
import { tocar } from "../sonido/sonido";

// POST /api/lecciones y POST /api/lecciones/:id/respuestas (docs/api.md)
const empezarLeccion = (nivelId) => api("/lecciones", { metodo: "POST", cuerpo: { nivelId } });
const responder = (leccionId, cuerpo) => api(`/lecciones/${leccionId}/respuestas`, { metodo: "POST", cuerpo });

export default function Leccion() {
  const { nivelId } = useParams();
  const navegar = useNavigate();
  const [leccion, setLeccion] = useState(null);   // { leccionId, vidas, ejercicios }
  const [indice, setIndice] = useState(0);
  const [vidas, setVidas] = useState(3);
  const [eleccion, setEleccion] = useState(null); // "escoger": texto de la opción
  const [armada, setArmada] = useState([]);       // "armar": posiciones de las fichas tocadas
  const [revision, setRevision] = useState(null); // lo que respondió el servidor
  const [enviando, setEnviando] = useState(false);
  const [final, setFinal] = useState(null);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);      // sube con "Intentar de nuevo"
  const pedida = useRef(-1);                      // el intento que ya se pidió

  // Pide una lección nueva al abrir la pantalla y cada vez que sube `intento`
  useEffect(() => {
    if (pedida.current === intento) return; // en desarrollo React ejecuta esto dos veces
    pedida.current = intento;
    empezarLeccion(Number(nivelId))
      .then((d) => { setLeccion(d); setVidas(d.vidas); })
      .catch((e) => setError(e.message));
  }, [nivelId, intento]);

  // "Intentar de nuevo": todo vuelve al inicio y se pide otra lección, sin recargar la página
  function reintentar() {
    setLeccion(null);
    setIndice(0);
    setEleccion(null);
    setArmada([]);
    setRevision(null);
    setFinal(null);
    setIntento(intento + 1);
  }

  if (error) {
    return (
      <main className="mx-auto max-w-md p-6 text-center">
        <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>
        <button type="button" onClick={() => navegar("/")} className="underline">Volver al mapa</button>
      </main>
    );
  }
  if (!leccion) return <p className="p-6 text-center">Cargando…</p>;
  if (final) {
    return <Resultado final={final} vidas={vidas} total={leccion.ejercicios.length} alReintentar={reintentar} />;
  }

  const total = leccion.ejercicios.length;
  const ejercicio = leccion.ejercicios[indice];
  const esEscoger = ejercicio.tipo === "escoger";
  const listo = esEscoger ? eleccion !== null : armada.length > 0;

  let estadoMascota = "normal";
  if (revision) estadoMascota = revision.correcta ? "feliz" : revision.vidas === 0 ? "muy_triste" : "triste";

  async function comprobar() {
    const respuesta = esEscoger ? eleccion : armada.map((i) => ejercicio.fichas[i]);
    setEnviando(true);
    try {
      const r = await responder(leccion.leccionId, { ejercicioId: ejercicio.id, respuesta });
      setRevision(r);
      tocar(r.correcta ? "acierto" : "corazon");
      setVidas(r.vidas);
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  }

  function continuar() {
    if (revision.terminada) {
      tocar(revision.vidas === 0 ? "sinVidas" : "fin");
      setFinal(revision.final);
      return;
    }
    setIndice(indice + 1);
    setEleccion(null);
    setArmada([]);
    setRevision(null);
  }

  function salir() {
    if (window.confirm("Si sales ahora no ganarás XP de esta lección. ¿Salir?")) navegar("/");
  }

  // Al comprobar: la correcta en verde con ✓ y la escogida, si falló, en rojo con ✗ (idea, sección 6)
  function estiloOpcion(op) {
    if (revision) {
      if (op === revision.respuestaCorrecta) return "border-green-600 bg-green-100 text-green-800";
      if (op === eleccion) return "border-red-500 bg-red-100 text-red-800";
      return "border-slate-200 text-slate-400";
    }
    return eleccion === op ? "border-sky-500 bg-sky-50" : "border-slate-200 hover:bg-slate-50";
  }
  function marca(op) {
    if (!revision) return null;
    if (op === revision.respuestaCorrecta) return " ✓";
    if (op === eleccion) return " ✗";
    return null;
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col p-4">
      <header className="flex items-center gap-3">
        <button type="button" onClick={salir} aria-label="Salir de la lección" className="text-2xl text-slate-500">✕</button>
        <BarraProgreso valor={indice + (revision ? 1 : 0)} maximo={total} />
        <Vidas cantidad={vidas} />
        <BotonSonido />
      </header>
      <p className="mt-1 mb-4 text-right text-slate-500">Pregunta {indice + 1}/{total}</p>

      <section key={indice} className={revision && !revision.correcta ? "animate-temblor" : ""}>
        <div className="mb-6 flex items-center gap-3">
          <Mascota estado={estadoMascota} tamano={96} />
          <h1 className="text-xl font-bold">
            {esEscoger ? ejercicio.enunciado : `Traduce: "${ejercicio.enunciado}"`}
          </h1>
        </div>

        {esEscoger ? (
          <div className="grid grid-cols-2 gap-3">
            {ejercicio.opciones.map((op) => (
              <button type="button" key={op} disabled={!!revision} aria-pressed={eleccion === op}
                onClick={() => { tocar("ficha"); setEleccion(op); }}
                className={`rounded-xl border-2 p-4 text-lg font-medium ${estiloOpcion(op)}`}>
                {op}<span aria-hidden="true">{marca(op)}</span>
              </button>
            ))}
          </div>
        ) : (
          <>
            <div aria-label="Tu respuesta"
              className={`mb-4 flex min-h-14 flex-wrap gap-2 border-b-2 pb-2 ${
                revision ? (revision.correcta ? "border-green-600" : "border-red-500") : "border-slate-300"}`}>
              {armada.map((i, pos) => (
                <button type="button" key={i} disabled={!!revision} className="ficha"
                  onClick={() => { tocar("ficha"); setArmada(armada.filter((_, p) => p !== pos)); }}>
                  {ejercicio.fichas[i]}
                </button>
              ))}
            </div>
            <div aria-label="Fichas disponibles" className="flex flex-wrap gap-2">
              {ejercicio.fichas.map((f, i) => (armada.includes(i) ? null : (
                <button type="button" key={i} disabled={!!revision} className="ficha"
                  onClick={() => { tocar("ficha"); setArmada([...armada, i]); }}>
                  {f}
                </button>
              )))}
            </div>
          </>
        )}
      </section>

      <footer className="mt-auto pt-6">
        {revision && (
          <p role="status" className={`mb-3 rounded-xl p-3 font-bold ${revision.correcta ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
            {revision.correcta ? "✓ ¡Correcto!" : `✗ La respuesta era: ${revision.respuestaCorrecta}`}
          </p>
        )}
        {revision ? (
          <button type="button" onClick={continuar} className="w-full rounded-xl bg-green-600 py-3 font-bold text-white">
            Continuar
          </button>
        ) : (
          <button type="button" onClick={comprobar} disabled={!listo || enviando}
            className="w-full rounded-xl bg-green-600 py-3 font-bold text-white disabled:opacity-40">
            {enviando ? "Comprobando…" : "Comprobar"}
          </button>
        )}
      </footer>
    </main>
  );
}
