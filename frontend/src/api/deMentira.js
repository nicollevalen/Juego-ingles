// SERVIDOR DE MENTIRA, solo hasta el jueves 17 (sección 3.12 de la guía).
// Imita GET /progreso, POST /lecciones y POST /lecciones/:id/respuestas de docs/api.md, con las
// mismas reglas que el backend, para probar el juego completo sin backend. Usa los 75 ejercicios
// reales de datos/ejercicios.csv (copiados en ejerciciosDeMentira.json).
// Lo que se gana vive en memoria: al recargar la página todo vuelve al inicio.
// El jueves 17 se borran este archivo y ejerciciosDeMentira.json, y cada pantalla llama a api().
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

const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

// Mismo error que lanza api() en cliente.js
function fallar(estado, mensaje) {
  const error = new Error(mensaje);
  error.estado = estado;
  error.detalles = [];
  throw error;
}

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
  return NIVELES
    .map((n) => ({ ...n, totalEjercicios: EJERCICIOS.filter((e) => e.nivelId === n.id).length }))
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
