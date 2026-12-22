import Mascota from "./Mascota";
import BotonSonido from "./BotonSonido";

// Fondo de inicio de sesión y registro (sección 3.16 de la guía): palabras de las lecciones que
// flotan despacio detrás de la tarjeta, la mascota que saluda con un globo y el botón del sonido.
// Las palabras son solo adorno: van con aria-hidden (el lector de pantalla no las lee), no reciben
// toques (pointer-events-none) y se quedan quietas si la persona pidió "reducir movimiento"
// (regla global de index.css). Las clases van completas para que Tailwind las encuentre.
const PALABRAS = [
  { texto: "Hello", clase: "text-green-600 text-3xl", top: "2%", left: "5%", giro: "-8deg", retraso: "0s" },
  { texto: "Blue", clase: "text-sky-500 text-2xl", top: "5%", left: "55%", giro: "6deg", retraso: "-2s" },
  { texto: "I am", clase: "text-amber-500 text-xl", top: "12%", left: "30%", giro: "3deg", retraso: "-5s" },
  { texto: "Two", clase: "text-amber-500 text-2xl", top: "18%", left: "82%", giro: "10deg", retraso: "-4s" },
  { texto: "Good morning", clase: "text-red-500 text-xl", top: "30%", left: "3%", giro: "-4deg", retraso: "-1s" },
  { texto: "Green", clase: "text-green-600 text-2xl", top: "48%", left: "85%", giro: "-6deg", retraso: "-3s" },
  { texto: "Sister", clase: "text-sky-500 text-2xl", top: "62%", left: "4%", giro: "5deg", retraso: "-6s" },
  { texto: "Ten", clase: "text-amber-500 text-xl", top: "72%", left: "80%", giro: "-3deg", retraso: "-2.5s" },
  { texto: "Please", clase: "text-sky-500 text-2xl", top: "83%", left: "6%", giro: "-5deg", retraso: "-3.5s" },
  { texto: "Red", clase: "text-red-500 text-2xl", top: "88%", left: "60%", giro: "4deg", retraso: "-1.5s" },
  { texto: "Brother", clase: "text-green-600 text-xl", top: "93%", left: "30%", giro: "-2deg", retraso: "-4.5s" },
  { texto: "Yellow", clase: "text-amber-500 text-xl", top: "95%", left: "75%", giro: "7deg", retraso: "-0.5s" },
];

export default function FondoPalabras({ saludo, children }) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-linear-to-br from-green-50 via-amber-50 to-sky-50">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none opacity-25">
        {PALABRAS.map((p) => (
          <span key={p.texto} className={`absolute font-extrabold whitespace-nowrap animate-flotar ${p.clase}`}
            style={{ top: p.top, left: p.left, rotate: p.giro, animationDelay: p.retraso }}>
            {p.texto}
          </span>
        ))}
      </div>

      <main className="relative mx-auto max-w-sm p-6">
        <div className="flex justify-end">
          <BotonSonido />
        </div>
        <div className="mb-4 flex items-center gap-3">
          <Mascota estado="saluda" tamano={110} />
          <p className="relative rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 font-bold">
            {/* La puntita del globo, hacia la mascota */}
            <span aria-hidden="true"
              className="absolute top-1/2 -left-2 size-3.5 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-slate-200 bg-white" />
            {saludo}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-lg">
          {children}
        </div>
      </main>
    </div>
  );
}
