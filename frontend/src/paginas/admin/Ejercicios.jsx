import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useSesion } from "../../sesion/Sesion";
import Campo from "../../componentes/Campo";
// Hasta el viernes 18: el servidor de mentira (src/api/deMentira.js).
// Viernes 18: cambiar esta línea por estas seis (e importar { api } de "../../api/cliente"):
//   const nivelAdmin = (id) => api(`/niveles/${id}`);
//   const ejerciciosDelNivel = (id) => api(`/niveles/${id}/ejercicios`);
//   const pedirNiveles = () => api("/niveles");
//   const crearEjercicio = (datos) => api("/ejercicios", { metodo: "POST", cuerpo: datos });
//   const editarEjercicio = (id, datos) => api(`/ejercicios/${id}`, { metodo: "PUT", cuerpo: datos });
//   const borrarEjercicio = (id) => api(`/ejercicios/${id}`, { metodo: "DELETE" });
import {
  nivelAdmin, ejerciciosDelNivel, nivelesAdmin as pedirNiveles,
  crearEjercicio, editarEjercicio, borrarEjercicio,
} from "../../api/deMentira";

const TIPOS = { escoger: "Escoger la respuesta", armar: "Armar la frase" };
const VACIO = { tipo: "escoger", enunciado: "", opciones: ["", "", "", ""], correcta: "1", fraseCorrecta: "", relleno: ["", ""] };

// Las mismas reglas del backend (docs/api.md, "Validaciones"). Las claves de los errores son las
// mismas que usa la API en "detalles": "opciones.2", "relleno.0"…
function validar(f) {
  const e = {};
  if (f.tipo === "escoger") {
    if (!f.enunciado.trim()) e.enunciado = "El enunciado es obligatorio";
    const vistas = [];
    f.opciones.forEach((o, i) => {
      const op = o.trim().toLowerCase();
      if (!op) e[`opciones.${i}`] = "Escribe la opción";
      else if (vistas.includes(op)) e[`opciones.${i}`] = "Esta opción ya está arriba";
      vistas.push(op);
    });
  } else {
    if (!f.enunciado.trim()) e.enunciado = "La frase en español es obligatoria";
    if (f.fraseCorrecta.trim().split(/\s+/).filter(Boolean).length < 2) {
      e.fraseCorrecta = "La frase debe tener al menos 2 palabras";
    }
    f.relleno.forEach((r, i) => {
      if (/\s/.test(r.trim())) e[`relleno.${i}`] = "Escribe una sola palabra";
    });
  }
  return e;
}

// Lo que se envía: solo los campos del tipo escogido (docs/api.md, POST /ejercicios)
function cuerpoDe(f) {
  const base = { nivelId: Number(f.nivelId), tipo: f.tipo, enunciado: f.enunciado.trim() };
  if (f.tipo === "escoger") return { ...base, opciones: f.opciones.map((o) => o.trim()), correcta: Number(f.correcta) };
  return { ...base, fraseCorrecta: f.fraseCorrecta.trim(), relleno: f.relleno.map((r) => r.trim()).filter(Boolean) };
}

const plural = (n, palabra) => `${n} ${palabra}${n === 1 ? "" : "s"}`;

export default function AdminEjercicios() {
  const { id } = useParams();
  const nivelId = Number(id);
  const { usuario, salir } = useSesion();
  const navegar = useNavigate();
  const [datos, setDatos] = useState(null);           // { nivel, ejercicios, niveles }
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [formulario, setFormulario] = useState(null); // null (cerrado) o { id, datos }
  const [aviso, setAviso] = useState(null);           // { texto, esError }

  useEffect(() => {
    let vigente = true; // si la pantalla se cierra antes de que llegue la respuesta, no se usa
    Promise.all([nivelAdmin(nivelId), ejerciciosDelNivel(nivelId), pedirNiveles()])
      .then(([nivel, ejercicios, niveles]) => { if (vigente) { setDatos({ nivel, ejercicios, niveles }); setError(""); } })
      .catch((err) => vigente && setError(err.message)); // 404: "Nivel no encontrado"
    return () => { vigente = false; };
  }, [nivelId, intento]);

  // El aviso se borra solo a los 4 segundos
  useEffect(() => {
    if (!aviso) return;
    const reloj = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(reloj);
  }, [aviso]);

  const recargar = () => setIntento((n) => n + 1);

  function agregar() {
    setFormulario({ id: null, datos: { ...VACIO, opciones: [...VACIO.opciones], relleno: [...VACIO.relleno], nivelId: String(nivelId) } });
  }

  function editar(e) {
    setFormulario({
      id: e.id,
      datos: {
        tipo: e.tipo,
        nivelId: String(e.nivelId),
        enunciado: e.enunciado,
        opciones: e.opciones ? [...e.opciones] : [...VACIO.opciones],
        correcta: String(e.correcta ?? 1),
        fraseCorrecta: e.fraseCorrecta ?? "",
        relleno: [e.relleno[0] ?? "", e.relleno[1] ?? ""],
      },
    });
  }

  // Si la API responde con error, lo muestra el formulario (lanza el error hacia él)
  async function guardar(cuerpo) {
    if (formulario.id) await editarEjercicio(formulario.id, cuerpo);
    else await crearEjercicio(cuerpo);
    const otroNivel = datos.niveles.find((n) => n.id === cuerpo.nivelId && n.id !== nivelId);
    let texto = formulario.id ? "Cambios guardados" : "Ejercicio creado";
    if (otroNivel) texto = `${formulario.id ? "Ejercicio movido" : "Ejercicio creado"} en "${otroNivel.nombre}"`;
    setAviso({ texto });
    setFormulario(null);
    recargar();
  }

  async function borrar(e) {
    if (!window.confirm(`¿Borrar el ejercicio "${e.enunciado}"?`)) return;
    try {
      await borrarEjercicio(e.id);
      setAviso({ texto: "Ejercicio borrado" });
      if (formulario?.id === e.id) setFormulario(null);
      recargar();
    } catch (err) {
      setAviso({ texto: err.message, esError: true });
    }
  }

  function cerrarSesion() {
    salir();
    navegar("/ingresar");
  }

  const nivel = datos?.nivel;
  const ejercicios = datos?.ejercicios;

  return (
    <main className="mx-auto max-w-5xl p-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <button type="button" onClick={() => navegar("/admin")} className="mb-2 font-medium text-green-700 underline">
            ← Volver a los niveles
          </button>
          <h1 className="text-2xl font-bold text-green-700">Panel · Ejercicios</h1>
          <p className="mt-1 text-slate-600">{usuario.nombre} · administrador</p>
        </div>
        <button type="button" onClick={cerrarSesion}
          className="rounded-lg border-2 border-slate-300 px-4 py-2 font-medium text-slate-600 hover:bg-slate-100">
          Salir
        </button>
      </header>

      {error ? (
        <div role="alert" className="mt-8 rounded-lg bg-red-50 p-4 text-red-700">
          <p>{error}</p>
          <button type="button" onClick={recargar} className="mt-2 font-bold underline">Reintentar</button>
        </div>
      ) : !datos ? (
        <p className="mt-8 text-slate-600">Cargando ejercicios…</p>
      ) : (
        <>
          <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-600">
              Nivel {nivel.orden}. {nivel.nombre} · {plural(ejercicios.length, "ejercicio")}
            </h2>
            {!formulario && (
              <button type="button" onClick={agregar}
                className="rounded-xl bg-green-600 px-4 py-2 font-bold text-white hover:bg-green-700">
                + Agregar ejercicio
              </button>
            )}
          </div>

          {formulario && (
            <FormularioEjercicio key={formulario.id ?? "nuevo"} inicial={formulario.datos} id={formulario.id}
              niveles={datos.niveles} alGuardar={guardar} alCancelar={() => setFormulario(null)} />
          )}

          {ejercicios.length === 0 ? (
            <p className="rounded-lg bg-slate-100 p-4 text-slate-600">
              Este nivel todavía no tiene ejercicios. Agrega el primero (sin ejercicios, el nivel no le
              aparece al estudiante).
            </p>
          ) : (
            <ol className="space-y-3">
              {ejercicios.map((e, i) => (
                <li key={e.id} className="rounded-xl border-2 border-slate-200 p-4">
                  <TarjetaEjercicio ejercicio={e} numero={i + 1} />
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => editar(e)} aria-label={`Editar ejercicio ${i + 1}`}
                      className="rounded-lg border-2 border-slate-300 px-3 py-1 text-sm font-medium hover:bg-slate-100">
                      Editar
                    </button>
                    <button type="button" onClick={() => borrar(e)} aria-label={`Borrar ejercicio ${i + 1}`}
                      className="rounded-lg border-2 border-red-200 px-3 py-1 text-sm font-medium text-red-700 hover:bg-red-50">
                      Borrar
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          )}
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

// Cómo se ve un ejercicio en la lista: la correcta en verde con ✓, o la frase y el relleno
function TarjetaEjercicio({ ejercicio: e, numero }) {
  return (
    <>
      <p className="text-sm text-slate-500">{numero}. {TIPOS[e.tipo]}</p>
      <p className="font-bold">{e.tipo === "armar" ? `Traduce: "${e.enunciado}"` : e.enunciado}</p>
      {e.tipo === "escoger" ? (
        <ul className="mt-2 flex flex-wrap gap-2 text-sm">
          {e.opciones.map((o, i) => (
            <li key={i} className={`rounded-lg border-2 px-2 py-1 ${
              i + 1 === e.correcta ? "border-green-600 bg-green-100 font-bold text-green-800" : "border-slate-200"}`}>
              {o}{i + 1 === e.correcta && <span> ✓<span className="sr-only"> (correcta)</span></span>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm">
          <span className="rounded-lg border-2 border-green-600 bg-green-100 px-2 py-1 font-bold text-green-800">
            {e.fraseCorrecta}
          </span>
          {e.relleno.length > 0 && <span className="ml-2 text-slate-600">Relleno: {e.relleno.join(", ")}</span>}
        </p>
      )}
    </>
  );
}

// Lista desplegable con la misma forma que Campo
function Lista({ etiqueta, valor, onChange, error, children }) {
  return (
    <label className="block">
      <span className="mb-1 block font-medium">{etiqueta}</span>
      <select value={valor} onChange={onChange} aria-invalid={error ? true : undefined}
        className={`w-full rounded-lg border-2 bg-white p-3 ${error ? "border-red-500" : "border-slate-300"}`}>
        {children}
      </select>
      {error && <span className="mt-1 block text-sm text-red-600">{error}</span>}
    </label>
  );
}

// Formulario para agregar o editar un ejercicio. Los campos cambian según el tipo; lo escrito en
// el otro tipo se guarda por si la persona se devuelve, pero solo se envía lo del tipo escogido.
function FormularioEjercicio({ inicial, id, niveles, alGuardar, alCancelar }) {
  const [form, setForm] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviando, setEnviando] = useState(false);
  const caja = useRef(null);

  // Al abrirse, la pantalla baja hasta el formulario y el cursor queda en el enunciado
  useEffect(() => { caja.current.querySelector("input[type=text]").focus(); }, []);

  // Al escribir en un campo se le quita su error (y el general de su lista, si había)
  const quitarError = (...claves) => setErrores((e) => {
    const resto = { ...e };
    claves.forEach((c) => delete resto[c]);
    return resto;
  });
  const cambiar = (campo) => (ev) => {
    setForm({ ...form, [campo]: ev.target.value });
    quitarError(campo);
  };
  const cambiarEn = (campo, i) => (ev) => {
    const lista = [...form[campo]];
    lista[i] = ev.target.value;
    setForm({ ...form, [campo]: lista });
    quitarError(`${campo}.${i}`, campo);
  };

  async function enviar(ev) {
    ev.preventDefault();
    const e = validar(form);
    setErrores(e);
    setErrorGeneral("");
    if (Object.keys(e).length > 0) return; // no se envía si hay errores
    setEnviando(true);
    try {
      await alGuardar(cuerpoDe(form));
    } catch (err) {
      // 400 con detalles: cada mensaje junto a su campo. Otro error: arriba del botón.
      const porCampo = Object.fromEntries((err.detalles || []).map((d) => [d.campo, d.mensaje]));
      setErrores(porCampo);
      if (Object.keys(porCampo).length === 0) setErrorGeneral(err.message);
      setEnviando(false);
    }
  }

  const esEscoger = form.tipo === "escoger";

  return (
    <section ref={caja} className="mb-6 rounded-xl border-2 border-green-600 bg-green-50 p-4">
      <h3 className="mb-4 text-lg font-bold">{id ? "Editar ejercicio" : "Agregar ejercicio"}</h3>
      <form onSubmit={enviar} noValidate className="grid gap-4 md:grid-cols-2">
        <fieldset className="md:col-span-2">
          <legend className="mb-1 font-medium">Tipo de ejercicio</legend>
          <div className="flex flex-wrap gap-3">
            {Object.entries(TIPOS).map(([valor, texto]) => (
              <label key={valor} className={`flex cursor-pointer items-center gap-2 rounded-lg border-2 bg-white px-3 py-2 ${
                form.tipo === valor ? "border-green-600" : "border-slate-300"}`}>
                <input type="radio" name="tipo" value={valor} checked={form.tipo === valor}
                  onChange={() => { setForm({ ...form, tipo: valor }); setErrores({}); }} className="accent-green-600" />
                {texto}
              </label>
            ))}
          </div>
        </fieldset>

        <Lista etiqueta="Nivel" valor={form.nivelId} onChange={cambiar("nivelId")} error={errores.nivelId}>
          {niveles.map((n) => <option key={n.id} value={n.id}>{n.orden}. {n.nombre}</option>)}
        </Lista>
        <Campo etiqueta={esEscoger ? "Enunciado (la pregunta)" : "Frase en español"} valor={form.enunciado}
          onChange={cambiar("enunciado")} error={errores.enunciado} />

        {esEscoger ? (
          <>
            {form.opciones.map((o, i) => (
              <Campo key={i} etiqueta={`Opción ${i + 1}`} valor={o} onChange={cambiarEn("opciones", i)}
                error={errores[`opciones.${i}`]} />
            ))}
            <Lista etiqueta="¿Cuál es la correcta?" valor={form.correcta} onChange={cambiar("correcta")} error={errores.correcta}>
              {form.opciones.map((o, i) => (
                <option key={i} value={i + 1}>Opción {i + 1}{o.trim() ? ` (${o.trim()})` : ""}</option>
              ))}
            </Lista>
            {errores.opciones && <p role="alert" className="text-sm text-red-600 md:col-span-2">{errores.opciones}</p>}
          </>
        ) : (
          <>
            <div className="md:col-span-2">
              <Campo etiqueta="Frase correcta en inglés (mínimo 2 palabras)" valor={form.fraseCorrecta}
                onChange={cambiar("fraseCorrecta")} error={errores.fraseCorrecta} />
            </div>
            {form.relleno.map((r, i) => (
              <Campo key={i} etiqueta={`Palabra de relleno ${i + 1} (opcional)`} valor={r}
                onChange={cambiarEn("relleno", i)} error={errores[`relleno.${i}`]} />
            ))}
            {errores.relleno && <p role="alert" className="text-sm text-red-600 md:col-span-2">{errores.relleno}</p>}
            <p className="text-sm text-slate-600 md:col-span-2">
              El estudiante ve las palabras de la frase y las de relleno revueltas, y arma la frase.
            </p>
          </>
        )}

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
