// Campo de formulario con su etiqueta y su error. Lo usan Registro, Ingresar y el panel.
export default function Campo({ etiqueta, tipo = "text", valor, onChange, error, autoComplete }) {
  return (
    <label className="block">
      <span className="mb-1 block font-medium">{etiqueta}</span>
      <input type={tipo} value={valor} onChange={onChange} autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        className={`w-full rounded-lg border-2 p-3 ${error ? "border-red-500" : "border-slate-300"}`} />
      {error && <span className="mt-1 block text-sm text-red-600">{error}</span>}
    </label>
  );
}
