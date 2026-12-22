import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { api } from "../api/cliente";
import { useSesion } from "../sesion/Sesion";
import Campo from "../componentes/Campo";
import FondoPalabras from "../componentes/FondoPalabras";

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Las mismas reglas del backend (docs/api.md, "Validaciones")
function validar(f) {
  const e = {};
  const nombre = f.nombre.trim();
  if (nombre.length < 2) e.nombre = "Escribe tu nombre";
  else if (nombre.length > 80) e.nombre = "Máximo 80 caracteres";
  if (!CORREO_VALIDO.test(f.correo.trim())) e.correo = "Escribe un correo válido";
  if (f.clave.length < 8) e.clave = "Mínimo 8 caracteres";
  else if (f.clave.length > 72) e.clave = "Máximo 72 caracteres";
  if (f.confirmar !== f.clave) e.confirmar = "Las contraseñas no coinciden";
  return e;
}

export default function Registro() {
  const [form, setForm] = useState({ nombre: "", correo: "", clave: "", confirmar: "" });
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviando, setEnviando] = useState(false);
  const { entrar } = useSesion();
  const navegar = useNavigate();

  const cambiar = (campo) => (ev) => setForm({ ...form, [campo]: ev.target.value });

  async function enviar(ev) {
    ev.preventDefault();
    const e = validar(form);
    setErrores(e);
    if (Object.keys(e).length > 0) return; // no se envía si hay errores
    setEnviando(true);
    setErrorGeneral("");
    try {
      const cuerpo = { nombre: form.nombre.trim(), correo: form.correo.trim(), clave: form.clave };
      entrar(await api("/auth/registro", { metodo: "POST", cuerpo }));
      navegar("/"); // el registro siempre crea un estudiante
    } catch (err) {
      setErrorGeneral(err.message); // ej.: "Ese correo ya está registrado"
    } finally {
      setEnviando(false);
    }
  }

  return (
    <FondoPalabras saludo={<>Hi! 👋<br />¡Vamos a aprender juntos!</>}>
      <h1 className="mb-6 text-2xl font-bold">Crea tu cuenta</h1>
      <form onSubmit={enviar} noValidate className="space-y-4">
        <Campo etiqueta="Nombre" valor={form.nombre} onChange={cambiar("nombre")} error={errores.nombre} autoComplete="name" />
        <Campo etiqueta="Correo" tipo="email" valor={form.correo} onChange={cambiar("correo")} error={errores.correo} autoComplete="email" />
        <Campo etiqueta="Contraseña" tipo="password" valor={form.clave} onChange={cambiar("clave")} error={errores.clave} autoComplete="new-password" />
        <Campo etiqueta="Confirmar contraseña" tipo="password" valor={form.confirmar} onChange={cambiar("confirmar")} error={errores.confirmar} autoComplete="new-password" />
        {errorGeneral && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{errorGeneral}</p>}
        <button disabled={enviando} className="w-full rounded-xl bg-green-600 py-3 font-bold text-white disabled:opacity-50">
          {enviando ? "Creando…" : "Crear cuenta"}
        </button>
      </form>
      <p className="mt-4 text-center">¿Ya tienes cuenta? <Link to="/ingresar" className="inline-block py-2.5 text-green-700 underline">Ingresa</Link></p>
    </FondoPalabras>
  );
}
