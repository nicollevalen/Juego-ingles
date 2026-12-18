process.env.JWT_SECRETO = "secreto-de-prueba";
jest.mock("../src/db", () => ({ consulta: jest.fn(), pool: {} }));

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const { consulta } = require("../src/db");

const tokenEstudiante = jwt.sign({ id: 5, nombre: "Ana", rol: "estudiante" }, "secreto-de-prueba");

beforeEach(() => consulta.mockReset());

test("sin sesión responde 401", async () => {
  const r = await request(app).get("/api/niveles");
  expect(r.status).toBe(401);
});

test("un estudiante no puede crear niveles: 403", async () => {
  const r = await request(app)
    .post("/api/niveles")
    .set("Authorization", `Bearer ${tokenEstudiante}`)
    .send({ nombre: "Comida", orden: 9, metaXp: 150 });
  expect(r.status).toBe(403);
});

test("registro con correo repetido responde 409 y no crea la cuenta", async () => {
  consulta.mockResolvedValueOnce({ rowCount: 1, rows: [{}] });
  const r = await request(app)
    .post("/api/auth/registro")
    .send({ nombre: "Ana", correo: "ana@correo.com", clave: "12345678" });
  expect(r.status).toBe(409);
  expect(consulta).toHaveBeenCalledTimes(1); // nunca llegó al INSERT
});
