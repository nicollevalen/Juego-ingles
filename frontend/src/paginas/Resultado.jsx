import { useEffect } from "react";
import { useNavigate } from "react-router";
import confetti from "canvas-confetti";
import Mascota from "../componentes/Mascota";
import Vidas from "../componentes/Vidas";

// Fin de la lección, con las dos variantes de la idea (sección 7, pantalla 5):
// terminó la lección (con vidas) o perdió las 3 vidas.
export default function Resultado({ final, vidas, total, alReintentar }) {
  const navegar = useNavigate();
  const perdio = vidas === 0;

  useEffect(() => {
    if (!final.nivelSuperado) return;
    // disableForReducedMotion: sin confeti si la persona pidió "reducir movimiento"
    confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 }, disableForReducedMotion: true });
    return () => confetti.reset(); // al salir de la pantalla se limpia el confeti
  }, [final.nivelSuperado]);

  if (perdio) {
    return (
      <main className="mx-auto max-w-md p-6 text-center">
        <div className="flex justify-center">
          <Mascota estado="muy_triste" tamano={180} />
        </div>
        <h1 className="mt-4 text-2xl font-bold">¡Casi! Te quedaste sin vidas</h1>
        <p className="mt-2 text-slate-600">No ganaste XP esta vez.</p>
        <button type="button" onClick={alReintentar}
          className="mt-8 w-full rounded-xl bg-green-600 py-3 font-bold text-white hover:bg-green-700">
          Intentar de nuevo
        </button>
        <button type="button" onClick={() => navegar("/")}
          className="mt-3 w-full rounded-xl border-2 border-slate-300 py-3 font-bold hover:bg-slate-50">
          Volver al mapa
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md p-6 text-center">
      <div className="flex justify-center">
        <Mascota estado={final.nivelSuperado ? "celebra" : "feliz"} tamano={180} />
      </div>
      <h1 className="mt-4 text-2xl font-bold">¡Lección completa!</h1>
      <p className="mt-2">Aciertos: {final.aciertos} de {total}</p>
      <p className="mt-1 text-2xl font-bold text-amber-600">+{final.xpGanado} XP</p>
      <div className="mt-3 flex justify-center">
        <Vidas cantidad={vidas} />
      </div>
      {final.nivelSuperado && <p className="mt-4 font-bold text-green-700">✅ ¡Nivel superado!</p>}
      {final.nivelDesbloqueado && <p className="mt-1">🎉 Desbloqueaste: <strong>{final.nivelDesbloqueado}</strong></p>}
      <button type="button" onClick={() => navegar("/")}
        className="mt-8 w-full rounded-xl bg-green-600 py-3 font-bold text-white hover:bg-green-700">
        Continuar
      </button>
    </main>
  );
}
