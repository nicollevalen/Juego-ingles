import { useEffect } from "react";
import normal from "../assets/mascota/normal.png";
import saluda from "../assets/mascota/saluda.png";
import feliz from "../assets/mascota/feliz.png";
import triste from "../assets/mascota/triste.png";
import muy_triste from "../assets/mascota/muy_triste.png";
import celebra from "../assets/mascota/celebra.png";

// El único lugar que sabe cómo se ve la mascota. Si después se cambia a una mascota animada
// (Lottie o Rive), solo se cambia este archivo. Las animaciones (animate-xxx) están en
// index.css (sección 3.10 de la guía).
const IMAGENES = { normal, saluda, feliz, triste, muy_triste, celebra };
const ANIMACION = {
  normal: "animate-respirar",
  saluda: "animate-balanceo",
  feliz: "animate-salto",
  triste: "animate-temblor",
  muy_triste: "animate-encoger",
  celebra: "animate-celebrar",
};

// La primera vez que aparece la mascota (en el mapa) se descargan en segundo plano las imágenes
// de todos los estados. Así, en la lección ya están listas: las animaciones al acertar o fallar
// duran menos de un segundo y, si la imagen llega tarde, no se alcanzan a ver. Van con prioridad
// baja para no frenar las llamadas a la API. Se guardan en la lista para que no se descarten.
const precargadas = [];
function precargarEstados() {
  if (precargadas.length > 0) return;
  for (const src of Object.values(IMAGENES)) {
    const imagen = new Image();
    imagen.fetchPriority = "low";
    imagen.src = src;
    precargadas.push(imagen);
  }
}

export default function Mascota({ estado = "normal", tamano = 140 }) {
  useEffect(precargarEstados, []);
  return (
    <img
      key={estado} // al cambiar de estado se vuelve a montar y la animación arranca de nuevo
      src={IMAGENES[estado]}
      alt={`Mascota ${estado.replace("_", " ")}`}
      width={tamano}
      height={tamano}
      className={`origin-bottom select-none ${ANIMACION[estado]}`} // se mueve desde los pies
      draggable="false"
    />
  );
}
