import normal from "../assets/mascota/normal.png";
import saluda from "../assets/mascota/saluda.png";
import feliz from "../assets/mascota/feliz.png";
import triste from "../assets/mascota/triste.png";
import muy_triste from "../assets/mascota/muy_triste.png";
import celebra from "../assets/mascota/celebra.png";

// El único lugar que sabe cómo se ve la mascota. Si después se cambia a una mascota animada
// (Lottie o Rive), solo se cambia este archivo. Las animaciones (animate-xxx) se definen en
// index.css el lunes 14 (sección 3.10 de la guía).
const IMAGENES = { normal, saluda, feliz, triste, muy_triste, celebra };
const ANIMACION = {
  normal: "animate-respirar",
  saluda: "animate-balanceo",
  feliz: "animate-salto",
  triste: "animate-temblor",
  muy_triste: "animate-encoger",
  celebra: "animate-celebrar",
};

export default function Mascota({ estado = "normal", tamano = 140 }) {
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
