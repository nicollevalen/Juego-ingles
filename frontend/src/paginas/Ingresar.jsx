import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { api } from "../api/cliente";
import { useSesion } from "../sesion/Sesion";
import Campo from "../componentes/Campo";
import SesionDePrueba from "../componentes/SesionDePrueba"; // se borra el jueves 17

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validar(f) {
  const e = {};
  if (!CORREO_VALIDO.test(f.correo.trim())) e.correo = "Escribe un correo válido";
  if (f.clave.length === 0) e.clave = "Escribe tu contraseña";
  return e;
}

export default function Ingresar() {
  const [form, setForm] = useState({ correo: "", clave: "" });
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
    if (Object.keys(e).length > 0) return;
    setEnviando(true);
    setErrorGeneral("");
    try {
      const cuerpo = { correo: form.correo.trim(), clave: form.clave };
      const datos = await api("/auth/login", { metodo: "POST", cuerpo });
      entrar(datos);
      navegar(datos.usuario.rol === "administrador" ? "/admin" : "/");
    } catch (err) {
      setErrorGeneral(err.message); // 401: "Correo o contraseña incorrectos"
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-6 text-2xl font-bold">Inicia sesión</h1>
      <form onSubmit={enviar} noValidate className="space-y-4">
        <Campo etiqueta="Correo" tipo="email" valor={form.correo} onChange={cambiar("correo")} error={errores.correo} autoComplete="email" />
        <Campo etiqueta="Contraseña" tipo="password" valor={form.clave} onChange={cambiar("clave")} error={errores.clave} autoComplete="current-password" />
        {errorGeneral && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{errorGeneral}</p>}
        <button disabled={enviando} className="w-full rounded-xl bg-green-600 py-3 font-bold text-white disabled:opacity-50">
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
      <p className="mt-4 text-center">¿No tienes cuenta? <Link to="/registro" className="text-green-700 underline">Créala aquí</Link></p>
      {import.meta.env.DEV && <SesionDePrueba />}
    </main>
  );
}
