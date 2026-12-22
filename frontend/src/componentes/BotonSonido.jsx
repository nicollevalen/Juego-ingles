import { useSyncExternalStore } from "react";
import { estaSilenciado, cambiarSilencio, suscribir } from "../sonido/sonido";

// Botón para silenciar todo el sonido (música y efectos). Va en la cabecera del inicio de sesión,
// el registro, el mapa y la lección, y el navegador lo recuerda (sonido.js). Para el lector de
// pantalla se llama siempre igual y aria-pressed dice si está silenciado.
export default function BotonSonido() {
  const silenciado = useSyncExternalStore(suscribir, estaSilenciado);
  return (
    <button type="button" onClick={cambiarSilencio} aria-label="Silenciar el sonido" aria-pressed={silenciado}
      className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-xl shadow-md hover:bg-slate-50">
      <span aria-hidden="true">{silenciado ? "🔇" : "🔊"}</span>
    </button>
  );
}
