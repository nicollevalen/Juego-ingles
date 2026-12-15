import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useSesion } from "../../sesion/Sesion";
import Campo from "../../componentes/Campo";
// Hasta el viernes 18: los niveles del servidor de mentira (src/api/deMentira.js).
// Viernes 18: cambiar esta línea por estas cuatro (e importar { api } de "../../api/cliente"):
//   const pedirNiveles = () => api("/niveles");
//   const crearNivel = (datos) => api("/niveles", { metodo: "POST", cuerpo: datos });
//   const editarNivel = (id, datos) => api(`/niveles/${id}`, { metodo: "PUT", cuerpo: datos });
//   const borrarNivel = (id) => api(`/niveles/${id}`, { metodo: "DELETE" });
import { nivelesAdmin as pedirNiveles, crearNivel, editarNivel, borrarNivel } from "../../api/deMentira";

// Las mismas reglas del backend (docs/api.md) y, además, que el orden no lo use otro nivel
function validar(f, niveles, id) {
  const e = {};
  const nombre = f.nombre.trim();
  if (!nombre) e.nombre = "El nombre es obligatorio";
  else if (nombre.length > 60) e.nombre = "Máximo 60 caracteres";
  if (f.descripcion.trim().length > 200) e.descripcion = "Máximo 200 caracteres";
  const orden = Number(f.orden);
  if (!f.orden || !Number.isInteger(orden) || orden <= 0) e.orden = "Escribe un número entero mayor que 0";
  else if (niveles.some((n) => n.orden === orden && n.id !== id)) e.orden = `Ya hay un nivel con el orden ${orden}`;
  const meta = Number(f.metaXp);
  if (!f.metaXp || !Number.isInteger(meta) || meta <= 0) e.metaXp = "Escribe un número entero mayor que 0";
  return e;
}

const plural = (n, palabra) => `${n} ${palabra}${n === 1 ? "" : "s"}`;

export default function AdminNiveles() {
  const { usuario, salir } = useSesion();
  const navegar = useNavigate();
  const [niveles, setNiveles] = useState(null);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [formulario, setFormulario] = useState(null); // null (cerrado) o { id, datos }
  const [aviso, setAviso] = useState(null);           // { texto, esError }

  useEffect(() => {
    let vigente = true; // si la pantalla se cierra antes de que llegue la respuesta, no se usa
    pedirNiveles()
      .then((datos) => { if (vigente) { setNiveles(datos); setError(""); } })
      .catch((err) => vigente && setError(err.message));
    return () => { vigente = false; };
  }, [intento]);

  // El aviso se borra solo a los 4 segundos
  useEffect(() => {
    if (!aviso) return;
    const reloj = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(reloj);
  }, [aviso]);

  const recargar = () => setIntento((n) => n + 1);

  function agregar() {
    const siguiente = Math.max(0, ...(niveles || []).map((n) => n.orden)) + 1;
    setFormulario({ id: null, datos: { nombre: "", descripcion: "", orden: String(siguiente), metaXp: "150" } });
  }

  function editar(n) {
    setFormulario({
      id: n.id,
      datos: { nombre: n.nombre, descripcion: n.descripcion, orden: String(n.orden), metaXp: String(n.metaXp) },
    });
  }

  // Si la API responde con error, lo muestra el formulario (lanza el error hacia él)
  async function guardar(cuerpo) {
    if (formulario.id) await editarNivel(formulario.id, cuerpo);
    else await crearNivel(cuerpo);
    setAviso({ texto: formulario.id ? "Cambios guardados" : `Nivel "${cuerpo.nombre}" creado` });
    setFormulario(null);
    recargar();
  }

  async function borrar(n) {
    if (!window.confirm(`¿Borrar el nivel "${n.nombre}"?`)) return;
    try {
      await borrarNivel(n.id);
      setAviso({ texto: `Nivel "${n.nombre}" borrado` });
      if (formulario?.id === n.id) setFormulario(null);
      recargar();
    } catch (err) {
      setAviso({ texto: err.message, esError: true }); // 409: "Primero borra o mueve los ejercicios…"
    }
  }

  function cerrarSesion() {
    salir();
    navegar("/ingresar");
  }

  const acciones = (n) => (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => navegar(`/admin/niveles/${n.id}`)} aria-label={`Ver ejercicios de ${n.nombre}`}
        className="rounded-lg bg-green-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-green-700">
        Ver ejercicios
      </button>
      <button type="button" onClick={() => editar(n)} aria-label={`Editar ${n.nombre}`}
        className="rounded-lg border-2 border-slate-300 px-3 py-1 text-sm font-medium hover:bg-slate-100">
        Editar
      </button>
      <button type="button" onClick={() => borrar(n)} aria-label={`Borrar ${n.nombre}`}
        className="rounded-lg border-2 border-red-200 px-3 py-1 text-sm font-medium text-red-700 hover:bg-red-50">
        Borrar
      </button>
    </div>
  );

  return (
    <main className="mx-auto max-w-5xl p-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-700">Panel · Niveles</h1>
          <p className="mt-1 text-slate-600">{usuario.nombre} · administrador</p>
        </div>
        <button type="button" onClick={cerrarSesion}
          className="rounded-lg border-2 border-slate-300 px-4 py-2 font-medium text-slate-600 hover:bg-slate-100">
          Salir
        </button>
      </header>

      <div className="mt-8 mb-4 flex items-center justify-between gap-4">
        <h2 className="text-lg font-bold text-slate-600">Niveles del juego</h2>
        {!formulario && niveles && (
          <button type="button" onClick={agregar}
            className="rounded-xl bg-green-600 px-4 py-2 font-bold text-white hover:bg-green-700">
            + Agregar nivel
          </button>
        )}
      </div>

      {formulario && (
        <FormularioNivel key={formulario.id ?? "nuevo"} inicial={formulario.datos} id={formulario.id}
          niveles={niveles} alGuardar={guardar} alCancelar={() => setFormulario(null)} />
      )}

      {error ? (
        <div role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">
          <p>{error}</p>
          <button type="button" onClick={recargar} className="mt-2 font-bold underline">Reintentar</button>
        </div>
      ) : !niveles ? (
        <p className="text-slate-600">Cargando niveles…</p>
      ) : niveles.length === 0 ? (
        <p className="rounded-lg bg-slate-100 p-4 text-slate-600">Todavía no hay niveles. Agrega el primero.</p>
      ) : (
        <>
          {/* Computador: tabla */}
          <table className="hidden w-full text-left md:table">
            <thead>
              <tr className="border-b-2 border-slate-200 text-sm text-slate-500">
                <th className="py-2 pr-4">Orden</th>
                <th className="py-2 pr-4">Nombre</th>
                <th className="py-2 pr-4">Ejercicios</th>
                <th className="py-2 pr-4">Meta</th>
                <th className="py-2"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {niveles.map((n) => (
                <tr key={n.id} className="border-b border-slate-100 align-top">
                  <td className="py-3 pr-4 font-bold">{n.orden}</td>
                  <td className="py-3 pr-4">
                    <p className="font-medium">{n.nombre}</p>
                    {n.descripcion && <p className="text-sm text-slate-500">{n.descripcion}</p>}
                  </td>
                  <td className="py-3 pr-4">{n.totalEjercicios}</td>
                  <td className="py-3 pr-4 whitespace-nowrap">{n.metaXp} XP</td>
                  <td className="py-3">{acciones(n)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Celular: tarjetas */}
          <ul className="space-y-3 md:hidden">
            {niveles.map((n) => (
              <li key={n.id} className="rounded-xl border-2 border-slate-200 p-4">
                <p className="font-bold">{n.orden}. {n.nombre}</p>
                {n.descripcion && <p className="text-sm text-slate-500">{n.descripcion}</p>}
                <p className="mt-1 text-sm text-slate-600">
                  {plural(n.totalEjercicios, "ejercicio")} · meta {n.metaXp} XP
                </p>
                <div className="mt-3">{acciones(n)}</div>
              </li>
            ))}
          </ul>
        </>
      )}

      {aviso && (
        <p role={aviso.esError ? "alert" : "status"}
          className={`fixed inset-x-4 bottom-6 mx-auto max-w-sm rounded-xl p-3 text-center text-white shadow-lg ${
            aviso.esError ? "bg-red-700" : "bg-slate-800"}`}>
          {aviso.texto}
        </p>
      )}
    </main>
  );
}

// Formulario para agregar o editar un nivel. Valida antes de enviar y muestra junto a cada campo
// los errores que mande la API (400 con detalles).
function FormularioNivel({ inicial, id, niveles, alGuardar, alCancelar }) {
  const [form, setForm] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviando, setEnviando] = useState(false);
  const caja = useRef(null);

  // Al abrirse, el cursor queda en el nombre (y la pantalla baja hasta el formulario)
  useEffect(() => { caja.current.querySelector("input").focus(); }, []);

  const cambiar = (campo) => (ev) => setForm({ ...form, [campo]: ev.target.value });

  async function enviar(ev) {
    ev.preventDefault();
    const e = validar(form, niveles, id);
    setErrores(e);
    setErrorGeneral("");
    if (Object.keys(e).length > 0) return; // no se envía si hay errores
    setEnviando(true);
    try {
      await alGuardar({
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        orden: Number(form.orden),
        metaXp: Number(form.metaXp),
      });
    } catch (err) {
      // 400 con detalles: cada mensaje junto a su campo. Otro error (409…): arriba del botón.
      const porCampo = Object.fromEntries((err.detalles || []).map((d) => [d.campo, d.mensaje]));
      setErrores(porCampo);
      if (Object.keys(porCampo).length === 0) setErrorGeneral(err.message);
      setEnviando(false);
    }
  }

  return (
    <section ref={caja} className="mb-6 rounded-xl border-2 border-green-600 bg-green-50 p-4">
      <h3 className="mb-4 text-lg font-bold">{id ? "Editar nivel" : "Agregar nivel"}</h3>
      <form onSubmit={enviar} noValidate className="grid gap-4 md:grid-cols-2">
        <Campo etiqueta="Nombre" valor={form.nombre} onChange={cambiar("nombre")} error={errores.nombre} />
        <Campo etiqueta="Descripción corta (opcional)" valor={form.descripcion} onChange={cambiar("descripcion")}
          error={errores.descripcion} />
        <Campo etiqueta="Orden en el mapa" tipo="number" valor={form.orden} onChange={cambiar("orden")} error={errores.orden} />
        <Campo etiqueta="Meta de XP para superarlo" tipo="number" valor={form.metaXp} onChange={cambiar("metaXp")}
          error={errores.metaXp} />
        {errorGeneral && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700 md:col-span-2">{errorGeneral}</p>}
        <div className="flex gap-3 md:col-span-2">
          <button disabled={enviando}
            className="rounded-xl bg-green-600 px-6 py-3 font-bold text-white hover:bg-green-700 disabled:opacity-50">
            {enviando ? "Guardando…" : "Guardar"}
          </button>
          <button type="button" onClick={alCancelar}
            className="rounded-xl border-2 border-slate-300 bg-white px-6 py-3 font-bold hover:bg-slate-100">
            Cancelar
          </button>
        </div>
      </form>
    </section>
  );
}
