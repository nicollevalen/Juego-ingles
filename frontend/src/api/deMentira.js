// SERVIDOR DE MENTIRA, solo hasta el viernes 18 (sección 3.12 de la guía).
// Imita, con las mismas reglas que el backend (docs/api.md), lo que usan las pantallas:
// - el juego: GET /progreso, POST /lecciones y POST /lecciones/:id/respuestas;
// - el panel: GET, POST, PUT y DELETE de /niveles, GET /niveles/:id, GET /niveles/:id/ejercicios
//   y POST, PUT y DELETE de /ejercicios.
// Usa los 75 ejercicios reales de datos/ejercicios.csv (copiados en ejerciciosDeMentira.json).
// Todo vive en memoria: al recargar la página vuelve al inicio.
// Al conectar la API (jue 17 y vie 18) cada pantalla llama a api() y se borran este archivo y
// ejerciciosDeMentira.json.
import EJERCICIOS from "./ejerciciosDeMentira.json";

const XP_POR_ACIERTO = 10;
const NIVELES = [
  { id: 1, nombre: "Saludos y presentaciones", descripcion: "", orden: 1, metaXp: 150 },
  { id: 2, nombre: "Números", descripcion: "", orden: 2, metaXp: 150 },
  { id: 3, nombre: "Colores", descripcion: "", orden: 3, metaXp: 150 },
  { id: 4, nombre: "Familia", descripcion: "", orden: 4, metaXp: 150 },
  { id: 5, nombre: "Verbo to be", descripcion: "", orden: 5, metaXp: 150 },
];
const xpPorNivel = { 1: 170, 2: 90 }; // como el dibujo del mapa en la idea: 260 XP en total
const lecciones = new Map();
let siguienteLeccion = 1;
let siguienteNivel = 6;
let siguienteEjercicio = Math.max(...EJERCICIOS.map((e) => e.id)) + 1;

const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

// Mismo error que lanza api() en cliente.js
function fallar(estado, mensaje, detalles = []) {
  const error = new Error(mensaje);
  error.estado = estado;
  error.detalles = detalles;
  throw error;
}

const contarEjercicios = (nivelId) => EJERCICIOS.filter((e) => e.nivelId === nivelId).length;
const porOrden = () => [...NIVELES].sort((a, b) => a.orden - b.orden);

function barajar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

const normalizarFrase = (texto) =>
  String(texto).toLowerCase().replace(/[.,?!¿¡]/g, "").replace(/\s+/g, " ").trim();
const palabras = (frase) => frase.replace(/[.,?!¿¡]/g, "").split(/\s+/).filter(Boolean);

// El primer nivel siempre está abierto; cada nivel se abre cuando el anterior queda superado.
function nivelesDelEstudiante() {
  let anteriorSuperado = true;
  return porOrden()
    .map((n) => ({ ...n, totalEjercicios: contarEjercicios(n.id) }))
    .filter((n) => n.totalEjercicios > 0)
    .map((n) => {
      const xp = xpPorNivel[n.id] || 0;
      let estado = "bloqueado";
      if (anteriorSuperado) estado = xp >= n.metaXp ? "superado" : "abierto";
      anteriorSuperado = estado === "superado";
      return { ...n, xp, estado };
    });
}

// Lo que ve el estudiante: sin la respuesta correcta, con opciones y fichas desordenadas
function paraEstudiante(e) {
  if (e.tipo === "escoger") {
    return { id: e.id, tipo: e.tipo, enunciado: e.enunciado, opciones: barajar(e.opciones) };
  }
  return {
    id: e.id, tipo: e.tipo, enunciado: e.enunciado,
    fichas: barajar([...palabras(e.fraseCorrecta), ...e.relleno]),
  };
}

// GET /api/progreso
export async function progreso() {
  await esperar(300);
  const niveles = nivelesDelEstudiante();
  return { xpTotal: niveles.reduce((suma, n) => suma + n.xp, 0), niveles };
}

// POST /api/lecciones
export async function empezarLeccion(nivelId) {
  await esperar(300);
  const nivel = nivelesDelEstudiante().find((n) => n.id === nivelId);
  if (!nivel) fallar(404, "Nivel no encontrado");
  if (nivel.estado === "bloqueado") fallar(403, "Supera el nivel anterior para desbloquearlo");

  const elegidos = barajar(EJERCICIOS.filter((e) => e.nivelId === nivelId)).slice(0, 10);
  const leccion = { id: siguienteLeccion++, nivelId, ejercicios: elegidos, indice: 0, vidas: 3, aciertos: 0, terminada: false };
  lecciones.set(leccion.id, leccion);
  return { leccionId: leccion.id, vidas: leccion.vidas, ejercicios: elegidos.map(paraEstudiante) };
}

// POST /api/lecciones/:id/respuestas
export async function responder(leccionId, { ejercicioId, respuesta }) {
  await esperar(200);
  const leccion = lecciones.get(leccionId);
  if (!leccion) fallar(404, "Lección no encontrada");
  if (leccion.terminada) fallar(400, "Esta lección ya terminó");
  const e = leccion.ejercicios[leccion.indice];
  if (e.id !== ejercicioId) fallar(400, "Ese no es el ejercicio que toca responder");

  let correcta, respuestaCorrecta;
  if (e.tipo === "escoger") {
    respuestaCorrecta = e.opciones[e.correcta - 1];
    correcta = respuesta === respuestaCorrecta;
  } else {
    respuestaCorrecta = e.fraseCorrecta;
    const armada = Array.isArray(respuesta) ? respuesta.join(" ") : String(respuesta);
    correcta = normalizarFrase(armada) === normalizarFrase(respuestaCorrecta);
  }

  leccion.vidas -= correcta ? 0 : 1;
  leccion.aciertos += correcta ? 1 : 0;
  leccion.indice += 1;
  leccion.terminada = leccion.vidas === 0 || leccion.indice >= leccion.ejercicios.length;
  const final = leccion.terminada ? cerrarLeccion(leccion) : null;
  return { correcta, respuestaCorrecta, vidas: leccion.vidas, terminada: leccion.terminada, final };
}

// XP solo si terminó con vidas; dice si superó el nivel y cuál se abrió
function cerrarLeccion(leccion) {
  const xpGanado = leccion.vidas > 0 ? leccion.aciertos * XP_POR_ACIERTO : 0;
  const antes = nivelesDelEstudiante();
  xpPorNivel[leccion.nivelId] = (xpPorNivel[leccion.nivelId] || 0) + xpGanado;
  const despues = nivelesDelEstudiante();
  const estadoAntes = (id) => antes.find((n) => n.id === id)?.estado;
  const esteNivel = despues.find((n) => n.id === leccion.nivelId);
  const nuevo = despues.find((n) => n.estado === "abierto" && estadoAntes(n.id) === "bloqueado");
  return {
    aciertos: leccion.aciertos,
    xpGanado,
    nivelSuperado: estadoAntes(leccion.nivelId) !== "superado" && esteNivel.estado === "superado",
    nivelDesbloqueado: nuevo ? nuevo.nombre : null,
  };
}

// ===== Panel del administrador: niveles =====

// Las reglas del esquema "nivel" del backend; si algo falla, 400 con detalles por campo
function validarNivel(datos) {
  const detalles = [];
  const nombre = typeof datos.nombre === "string" ? datos.nombre.trim() : "";
  const descripcion = typeof datos.descripcion === "string" ? datos.descripcion.trim() : "";
  if (!nombre) detalles.push({ campo: "nombre", mensaje: "El nombre es obligatorio" });
  if (nombre.length > 60) detalles.push({ campo: "nombre", mensaje: "Máximo 60 caracteres" });
  if (descripcion.length > 200) detalles.push({ campo: "descripcion", mensaje: "Máximo 200 caracteres" });
  if (!Number.isInteger(datos.orden) || datos.orden <= 0) {
    detalles.push({ campo: "orden", mensaje: "El orden debe ser mayor que 0" });
  }
  if (!Number.isInteger(datos.metaXp) || datos.metaXp <= 0) {
    detalles.push({ campo: "metaXp", mensaje: "La meta de XP debe ser mayor que 0" });
  }
  if (detalles.length > 0) fallar(400, "Datos inválidos", detalles);
  return { nombre, descripcion, orden: datos.orden, metaXp: datos.metaXp };
}

function buscarNivel(id) {
  const nivel = NIVELES.find((n) => n.id === id);
  if (!nivel) fallar(404, "Nivel no encontrado");
  return nivel;
}

// El orden es único en la base (UNIQUE): repetirlo da 409, como en el backend
function revisarOrden(orden, id) {
  if (NIVELES.some((n) => n.orden === orden && n.id !== id)) fallar(409, "Ya existe un registro con ese valor");
}

// GET /api/niveles (como administrador: todos, con totalEjercicios, ordenados por "orden")
export async function nivelesAdmin() {
  await esperar(300);
  return porOrden().map((n) => ({ ...n, totalEjercicios: contarEjercicios(n.id) }));
}

// POST /api/niveles
export async function crearNivel(datos) {
  await esperar(200);
  const d = validarNivel(datos);
  revisarOrden(d.orden);
  const nivel = { id: siguienteNivel++, ...d };
  NIVELES.push(nivel);
  return { ...nivel };
}

// PUT /api/niveles/:id
export async function editarNivel(id, datos) {
  await esperar(200);
  const d = validarNivel(datos);
  const nivel = buscarNivel(id);
  revisarOrden(d.orden, id);
  Object.assign(nivel, d);
  return { ...nivel };
}

// DELETE /api/niveles/:id (solo si no tiene ejercicios)
export async function borrarNivel(id) {
  await esperar(200);
  buscarNivel(id);
  if (contarEjercicios(id) > 0) fallar(409, "Primero borra o mueve los ejercicios de este nivel");
  NIVELES.splice(NIVELES.findIndex((n) => n.id === id), 1);
  return { mensaje: "Nivel borrado" };
}

// GET /api/niveles/:id
export async function nivelAdmin(id) {
  await esperar(200);
  return { ...buscarNivel(id) };
}

// ===== Panel del administrador: ejercicios =====

// GET /api/niveles/:id/ejercicios (con la respuesta, ordenados por id)
export async function ejerciciosDelNivel(nivelId) {
  await esperar(300);
  buscarNivel(nivelId);
  return EJERCICIOS.filter((e) => e.nivelId === nivelId).sort((a, b) => a.id - b.id).map((e) => ({ ...e }));
}

const texto = (v) => (typeof v === "string" ? v.trim() : "");

// Las reglas de validarEjercicio() del backend (esquemas.js): "armar" si tipo es "armar",
// si no "escoger". Si algo falla, 400 con detalles por campo ("opciones.2", "relleno.0"…)
function validarEjercicio(datos) {
  const detalles = [];
  const falta = (campo, mensaje) => detalles.push({ campo, mensaje });
  if (!Number.isInteger(datos.nivelId) || datos.nivelId <= 0) falta("nivelId", "Escoge un nivel");
  const enunciado = texto(datos.enunciado);

  if (datos.tipo === "armar") {
    if (!enunciado) falta("enunciado", "La frase en español es obligatoria");
    const fraseCorrecta = texto(datos.fraseCorrecta);
    if (fraseCorrecta.split(/\s+/).filter(Boolean).length < 2) falta("fraseCorrecta", "La frase debe tener al menos 2 palabras");
    const relleno = Array.isArray(datos.relleno) ? datos.relleno.map(texto) : [];
    relleno.forEach((r, i) => { if (!r) falta(`relleno.${i}`, "La palabra de relleno no puede ir vacía"); });
    if (relleno.length > 2) falta("relleno", "Máximo 2 palabras de relleno");
    if (detalles.length > 0) fallar(400, "Datos inválidos", detalles);
    return { nivelId: datos.nivelId, tipo: "armar", enunciado, opciones: null, correcta: null, fraseCorrecta, relleno };
  }

  if (!enunciado) falta("enunciado", "El enunciado es obligatorio");
  const opciones = Array.isArray(datos.opciones) ? datos.opciones.map(texto) : [];
  opciones.forEach((o, i) => { if (!o) falta(`opciones.${i}`, "Ninguna opción puede ir vacía"); });
  if (opciones.length !== 4) falta("opciones", "Deben ser exactamente 4 opciones");
  if (!Number.isInteger(datos.correcta) || datos.correcta < 1 || datos.correcta > 4) {
    falta("correcta", "Escoge cuál es la correcta (1 a 4)");
  }
  if (detalles.length === 0 && new Set(opciones.map((o) => o.toLowerCase())).size !== 4) {
    falta("opciones", "Las opciones no pueden repetirse");
  }
  if (detalles.length > 0) fallar(400, "Datos inválidos", detalles);
  return { nivelId: datos.nivelId, tipo: "escoger", enunciado, opciones, correcta: datos.correcta, fraseCorrecta: null, relleno: [] };
}

// Un nivelId que no existe choca con la llave foránea: 400 sin detalles, como el backend
function revisarNivelDelEjercicio(nivelId) {
  if (!NIVELES.some((n) => n.id === nivelId)) fallar(400, "El registro relacionado no existe");
}

function buscarEjercicio(id) {
  const ejercicio = EJERCICIOS.find((e) => e.id === id);
  if (!ejercicio) fallar(404, "Ejercicio no encontrado");
  return ejercicio;
}

// POST /api/ejercicios
export async function crearEjercicio(datos) {
  await esperar(200);
  const d = validarEjercicio(datos);
  revisarNivelDelEjercicio(d.nivelId);
  const ejercicio = { id: siguienteEjercicio++, ...d };
  EJERCICIOS.push(ejercicio);
  return { ...ejercicio };
}

// PUT /api/ejercicios/:id (si cambia nivelId, el ejercicio se mueve a ese nivel)
export async function editarEjercicio(id, datos) {
  await esperar(200);
  const d = validarEjercicio(datos);
  const ejercicio = buscarEjercicio(id);
  revisarNivelDelEjercicio(d.nivelId);
  Object.assign(ejercicio, d);
  return { ...ejercicio };
}

// DELETE /api/ejercicios/:id
export async function borrarEjercicio(id) {
  await esperar(200);
  buscarEjercicio(id);
  EJERCICIOS.splice(EJERCICIOS.findIndex((e) => e.id === id), 1);
  return { mensaje: "Ejercicio borrado" };
}
