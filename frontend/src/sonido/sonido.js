import acierto from "../assets/sonidos/acierto.wav";
import corazon from "../assets/sonidos/corazon.wav";
import fin from "../assets/sonidos/fin.wav";
import sinVidas from "../assets/sonidos/sin-vidas.wav";
import ficha from "../assets/sonidos/ficha.wav";
import musicaDeFondo from "../assets/sonidos/musica.mp3";

// El único lugar que toca sonidos (sección 3.16 de la guía). Usa la Web Audio API del navegador:
// cada sonido se descarga una sola vez, queda listo en memoria y suena al instante, y el volumen se
// controla también en iPhone (con <audio> no se puede).
//
// Regla de los navegadores: una página no puede sonar hasta que la persona la toque o use el
// teclado. Por eso el contexto de audio se crea, y los sonidos se descargan, con el primer toque
// (así tampoco se demora la primera carga de la app). Si algo falla (un navegador sin Web Audio,
// un archivo que no llega), el juego sigue igual, en silencio.

const ARCHIVOS = { acierto, corazon, fin, sinVidas, ficha, musica: musicaDeFondo };
// Los efectos vienen todos con el mismo volumen máximo; la ficha va más bajita y la música, por
// debajo de todo (0,8 sobre el MP3 original es lo que Michel oyó en el boceto)
const VOLUMEN = { acierto: 1, corazon: 1, fin: 1, sinVidas: 1, ficha: 0.5, musica: 0.8 };
const CLAVE_SILENCIO = "juego-ingles.silencio"; // "si" = silenciado; cualquier otra cosa, con sonido
const TOQUES = ["pointerdown", "keydown", "click", "touchend"];

let preparado = false;
let contexto = null;
const sonidos = {}; // nombre -> sonido ya descargado y listo para tocar
let quiereMusica = false; // lo que pide la pantalla actual (MusicaDeFondo)
let musicaSonando = null; // { fuente, volumen, apagando } mientras suena (o se está apagando)
let silenciado = leerSilencio();
const avisos = new Set(); // los BotonSonido que hay que redibujar al cambiar el silencio

function leerSilencio() {
  try {
    return localStorage.getItem(CLAVE_SILENCIO) === "si";
  } catch {
    return false;
  }
}

// Se llama una vez al abrir la app: queda esperando el primer toque
export function prepararSonido() {
  if (preparado) return;
  preparado = true;
  esperarToque();
  document.addEventListener("visibilitychange", alCambiarVisibilidad);
}

function esperarToque() {
  // addEventListener no repite la misma función, así que se puede llamar varias veces
  for (const t of TOQUES) window.addEventListener(t, despertar, { capture: true, passive: true });
}

// Al cambiar de pestaña o de app, el sonido se pausa (no sigue el piano de fondo ni gasta batería)
// y al volver se reanuda. Si el navegador no deja reanudarlo sin un toque, el siguiente toque lo hace.
function alCambiarVisibilidad() {
  if (!contexto) return;
  if (document.hidden) {
    contexto.suspend().catch(() => {});
  } else {
    contexto.resume().catch(() => {});
    esperarToque();
  }
}

// En cada toque hasta que el sonido quede en marcha (en celular, el primer pointerdown todavía no
// cuenta como permiso; el touchend o el click siguiente sí)
function despertar() {
  try {
    if (!contexto) {
      contexto = new AudioContext();
      // En iPhone el sonido se suspende o se interrumpe al bloquear la pantalla o con una llamada:
      // se vuelve a esperar un toque para despertarlo
      contexto.onstatechange = () => {
        if (contexto.state !== "running" && !document.hidden) esperarToque();
      };
      descargarTodo();
    }
    if (contexto.state === "running") return dejarDeEsperar();
    contexto.resume().then(() => { if (contexto.state === "running") dejarDeEsperar(); }, () => {});
  } catch {
    dejarDeEsperar(); // sin Web Audio: el juego sigue sin sonido
  }
}

function dejarDeEsperar() {
  for (const t of TOQUES) window.removeEventListener(t, despertar, { capture: true });
}

function descargarTodo() {
  for (const [nombre, url] of Object.entries(ARCHIVOS)) {
    fetch(url, { priority: "low" })
      .then((r) => {
        if (!r.ok) throw new Error(`${nombre}: ${r.status}`);
        return r.arrayBuffer();
      })
      .then((datos) => contexto.decodeAudioData(datos))
      .then((sonido) => {
        sonidos[nombre] = sonido;
        if (nombre === "musica") empezarMusica(); // por si la pantalla ya la estaba pidiendo
      })
      .catch(() => {}); // ese sonido queda mudo
  }
}

// Efectos: "acierto", "corazon", "fin", "sinVidas" o "ficha"
export function tocar(efecto) {
  if (silenciado || !contexto || contexto.state !== "running" || !sonidos[efecto]) return;
  try {
    const fuente = contexto.createBufferSource();
    fuente.buffer = sonidos[efecto];
    const volumen = contexto.createGain();
    volumen.gain.value = VOLUMEN[efecto];
    fuente.connect(volumen).connect(contexto.destination);
    fuente.start();
  } catch {
    /* sin sonido */
  }
}

// La pide MusicaDeFondo según la pantalla: entra subiendo en 1,5 s y sale bajando en 1 s
export function musica(prender) {
  quiereMusica = prender;
  if (prender) empezarMusica();
  else pararMusica(1);
}

function empezarMusica() {
  if (!quiereMusica || silenciado || !contexto || !sonidos.musica) return;
  if (musicaSonando) {
    // Si se estaba apagando (la persona volvió enseguida), la misma música vuelve a subir: nunca
    // suenan dos pianos a la vez
    if (musicaSonando.apagando) subirVolumen(musicaSonando);
    return;
  }
  try {
    const fuente = contexto.createBufferSource();
    fuente.buffer = sonidos.musica;
    fuente.loop = true; // se repite sin cortes
    const volumen = contexto.createGain();
    volumen.gain.value = 0;
    fuente.connect(volumen).connect(contexto.destination);
    fuente.start();
    musicaSonando = { fuente, volumen, apagando: null };
    llevarVolumen(musicaSonando, VOLUMEN.musica, 1.5);
  } catch {
    /* sin música */
  }
}

// Lleva el volumen de la música desde donde esté hasta `destino`, en `segundos`
function llevarVolumen({ volumen }, destino, segundos) {
  const ahora = contexto.currentTime;
  volumen.gain.cancelScheduledValues(ahora);
  volumen.gain.setValueAtTime(volumen.gain.value, ahora);
  volumen.gain.linearRampToValueAtTime(destino, ahora + segundos);
}

function subirVolumen(m) {
  clearTimeout(m.apagando);
  m.apagando = null;
  try {
    llevarVolumen(m, VOLUMEN.musica, 1.5);
  } catch {
    /* sin música */
  }
}

// Baja la música y la detiene al terminar de bajar. Se detiene con un reloj que se puede
// cancelar: si la persona vuelve antes al mapa, la misma música vuelve a subir (empezarMusica)
function pararMusica(segundos) {
  const m = musicaSonando;
  if (!m || m.apagando) return;
  try {
    llevarVolumen(m, 0, segundos);
  } catch {
    /* ya estaba parada */
  }
  m.apagando = setTimeout(() => {
    if (musicaSonando === m) musicaSonando = null;
    try {
      m.fuente.stop();
    } catch {
      /* ya estaba parada */
    }
  }, segundos * 1000);
}

// El botón 🔊/🔇: apaga y prende todo (música y efectos) y lo recuerda en el navegador
export const estaSilenciado = () => silenciado;

export function cambiarSilencio() {
  silenciado = !silenciado;
  try {
    if (silenciado) localStorage.setItem(CLAVE_SILENCIO, "si");
    else localStorage.removeItem(CLAVE_SILENCIO);
  } catch {
    /* sin localStorage: vale solo mientras la página esté abierta */
  }
  if (silenciado) pararMusica(0.3);
  else empezarMusica();
  avisos.forEach((aviso) => aviso());
}

// Para useSyncExternalStore: el botón se redibuja cuando cambia el silencio
export function suscribir(aviso) {
  avisos.add(aviso);
  return () => avisos.delete(aviso);
}
