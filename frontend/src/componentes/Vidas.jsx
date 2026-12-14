// Los 3 corazones de la lección. El que se pierde cambia a ♡ y hace la animación de corazón roto
// (animate-corazon-roto, en index.css, sección 3.10).
export default function Vidas({ cantidad }) {
  return (
    <div role="img" aria-label={`${cantidad} ${cantidad === 1 ? "vida" : "vidas"}`}
      className="flex shrink-0 gap-1 text-2xl text-red-500">
      {[0, 1, 2].map((i) => (
        <span key={`${i}-${i < cantidad}`} className={i < cantidad ? "" : "animate-corazon-roto"}>
          {i < cantidad ? "♥" : "♡"}
        </span>
      ))}
    </div>
  );
}
