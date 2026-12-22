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
let musicaSonando = null; // { fuente, volumen } mientras suena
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
  for (const t of TOQUES) window.addEventListener(t, despertar, { capture: true, passive: true });
}

// En cada toque hasta que el sonido quede en marcha (en celular, el primer pointerdown todavía no
// cuenta como permiso; el touchend o el click siguiente sí)
function despertar() {
  try {
    if (!contexto) {
      contexto = new AudioContext();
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
  if (!quiereMusica || silenciado || !contexto || !sonidos.musica || musicaSonando) return;
  try {
    const fuente = contexto.createBufferSource();
    fuente.buffer = sonidos.musica;
    fuente.loop = true; // se repite sin cortes
    const volumen = contexto.createGain();
    const ahora = contexto.currentTime;
    volumen.gain.setValueAtTime(0, ahora);
    volumen.gain.linearRampToValueAtTime(VOLUMEN.musica, ahora + 1.5);
    fuente.connect(volumen).connect(contexto.destination);
    fuente.start();
    musicaSonando = { fuente, volumen };
  } catch {
    /* sin música */
  }
}

function pararMusica(segundos) {
  if (!musicaSonando) return;
  const { fuente, volumen } = musicaSonando;
  musicaSonando = null;
  try {
    const ahora = contexto.currentTime;
    volumen.gain.cancelScheduledValues(ahora);
    volumen.gain.setValueAtTime(volumen.gain.value, ahora);
    volumen.gain.linearRampToValueAtTime(0, ahora + segundos);
    fuente.stop(ahora + segundos);
  } catch {
    /* ya estaba parada */
  }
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
