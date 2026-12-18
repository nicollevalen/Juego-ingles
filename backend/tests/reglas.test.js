const { calcularXp, nivelesConEstado, compararFrase } = require("../src/reglas/juego");
const { validarEjercicio } = require("../src/validaciones/esquemas");

describe("calcularXp", () => {
  test("lección terminada con vidas da 10 XP por acierto", () => {
    expect(calcularXp(2, 9)).toBe(90);
  });
  test("lección sin vidas da 0 XP", () => {
    expect(calcularXp(0, 7)).toBe(0);
  });
});

describe("nivelesConEstado", () => {
  const niveles = [
    { id: 1, orden: 1, metaXp: 150, totalEjercicios: 15 },
    { id: 2, orden: 2, metaXp: 150, totalEjercicios: 0 },
    { id: 3, orden: 3, metaXp: 150, totalEjercicios: 15 },
  ];
  test("un nivel superado abre el siguiente y el nivel vacío no bloquea", () => {
    const r = nivelesConEstado(niveles, { 1: 160 });
    expect(r.map((n) => [n.id, n.estado])).toEqual([[1, "superado"], [3, "abierto"]]);
  });
  test("sin XP solo el primero está abierto", () => {
    const r = nivelesConEstado(niveles, {});
    expect(r.map((n) => n.estado)).toEqual(["abierto", "bloqueado"]);
  });
});

describe("compararFrase", () => {
  test("no le importan mayúsculas ni signos", () => {
    expect(compararFrase("how are YOU", "How are you?")).toBe(true);
  });
  test("rechaza las palabras en otro orden", () => {
    expect(compararFrase("are how you", "How are you?")).toBe(false);
  });
});

describe("validarEjercicio", () => {
  test("rechaza opciones repetidas", () => {
    expect(() => validarEjercicio({
      nivelId: 1, tipo: "escoger", enunciado: "¿Cómo se dice rojo?",
      opciones: ["red", "Red", "blue", "green"], correcta: 1,
    })).toThrow();
  });
});
