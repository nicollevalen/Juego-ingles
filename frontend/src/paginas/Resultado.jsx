// Provisional para poder terminar una lección. Pendiente: sección 3.9 de la guía (lun 14):
// la mascota, el confeti, "¡Nivel superado!", el nivel desbloqueado e "Intentar de nuevo".
import { useNavigate } from "react-router";

export default function Resultado({ final, vidas }) {
  const navegar = useNavigate();
  return (
    <main className="mx-auto max-w-md p-6 text-center">
      <h1 className="text-2xl font-bold">
        {vidas === 0 ? "¡Casi! Te quedaste sin vidas" : "¡Lección completa!"}
      </h1>
      <p className="mt-2">Aciertos: {final.aciertos} · <strong>+{final.xpGanado} XP</strong></p>
      <button type="button" onClick={() => navegar("/")}
        className="mt-6 w-full rounded-xl border-2 border-slate-300 py-3 font-bold">
        Volver al mapa
      </button>
    </main>
  );
}
