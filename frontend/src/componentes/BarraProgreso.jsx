// Barra de avance (XP del nivel, ejercicios de la lección). Va con <span> y no con <div>
// para poder ponerla dentro de un botón, como en las tarjetas del mapa.
export default function BarraProgreso({ valor, maximo }) {
  const porcentaje = Math.min(100, Math.round((valor / maximo) * 100));
  return (
    <span className="block h-3 w-full overflow-hidden rounded-full bg-slate-200" role="progressbar"
      aria-valuenow={valor} aria-valuemin={0} aria-valuemax={maximo}>
      <span className="block h-full rounded-full bg-amber-400 transition-[width] duration-700"
        style={{ width: `${porcentaje}%` }} />
    </span>
  );
}
