# API del juego de inglés

Acuerdo entre el **frontend** (Michel) y el **backend** (Nicoll). Brayan arma con él las pruebas
de Postman y Stephanie lo usa en el informe.

> **Estado: borrador del miércoles 9 de diciembre**, escrito desde el frontend con los nombres
> que usan las pantallas. **Nicoll:** compáralo con tu código y une los nombres. Si un campo se
> llama distinto, decide cuál queda, corrígelo aquí y avisa en el grupo. Desde que lo aprueben
> los dos, **ningún nombre cambia sin pasar por este archivo**. Versión final, con un ejemplo de
> cada respuesta: domingo 20.

## Reglas generales

- Todas las rutas empiezan por `/api`. En local: `http://localhost:3000/api`.
- Se envía y se recibe JSON. Los campos van en español y en camelCase: `metaXp`, `nivelId`,
  `fraseCorrecta`.
- **Sesión:** después de registrarse o iniciar sesión, el frontend guarda el `token` y lo manda
  en cada petición con la cabecera `Authorization: Bearer <token>`. El token dura 8 horas.
- **Roles:** `"estudiante"` o `"administrador"`. El registro siempre crea un estudiante.
- **Errores:** siempre con el mismo formato. El frontend muestra el texto de `error` tal cual,
  así que debe estar escrito para el usuario.

```text
{ "error": "Correo o contraseña incorrectos" }

400 de validación:
{ "error": "Datos inválidos",
  "detalles": [ { "campo": "correo", "mensaje": "Correo no válido" } ] }
```

| Código | Cuándo | Qué hace el frontend |
|---|---|---|
| 200 | Salió bien | Sigue |
| 201 | Se creó algo (cuenta, nivel, ejercicio, lección) | Sigue |
| 400 | Datos inválidos | Muestra `error` |
| 401 | Sin sesión, sesión vencida o clave incorrecta | Si había token, cierra la sesión y lleva a `/ingresar`. En el inicio de sesión, muestra `error` |
| 403 | El rol no tiene permiso, o el nivel está bloqueado | Muestra `error` |
| 404 | No existe | Muestra `error` |
| 409 | Choca con algo que ya existe (correo repetido, nivel con ejercicios, respuesta enviada dos veces) | Muestra `error` |
| 500 | Falla del servidor | Muestra `error` ("Algo salió mal, intenta de nuevo") |

## Los 16 endpoints

| Método | Ruta | Quién | Para qué | Respuestas |
|---|---|---|---|---|
| POST | `/api/auth/registro` | Cualquiera | Crear cuenta de estudiante | 201, 400, 409 |
| POST | `/api/auth/login` | Cualquiera | Iniciar sesión | 200, 400, 401 |
| GET | `/api/auth/yo` | Con sesión | Usuario actual | 200, 401 |
| GET | `/api/niveles` | Con sesión | Estudiante: niveles con `xp` y `estado`. Administrador: todos | 200, 401 |
| GET | `/api/niveles/:id` | Administrador | Ver un nivel | 200, 400, 401, 403, 404 |
| POST | `/api/niveles` | Administrador | Crear nivel | 201, 400, 401, 403, 409 |
| PUT | `/api/niveles/:id` | Administrador | Editar nivel | 200, 400, 401, 403, 404, 409 |
| DELETE | `/api/niveles/:id` | Administrador | Borrar nivel sin ejercicios | 200, 401, 403, 404, 409 |
| GET | `/api/niveles/:id/ejercicios` | Administrador | Ejercicios del nivel | 200, 401, 403, 404 |
| GET | `/api/ejercicios/:id` | Administrador | Ver un ejercicio | 200, 401, 403, 404 |
| POST | `/api/ejercicios` | Administrador | Crear ejercicio | 201, 400, 401, 403 |
| PUT | `/api/ejercicios/:id` | Administrador | Editar o mover ejercicio | 200, 400, 401, 403, 404 |
| DELETE | `/api/ejercicios/:id` | Administrador | Borrar ejercicio | 200, 401, 403, 404 |
| POST | `/api/lecciones` | Estudiante | Empezar lección | 201, 400, 401, 403, 404 |
| POST | `/api/lecciones/:id/respuestas` | Estudiante | Responder un ejercicio | 200, 400, 401, 403, 404, 409 |
| GET | `/api/progreso` | Estudiante | XP total y niveles | 200, 401, 403 |

Además, `GET /api/salud` responde `{ "ok": true }` para revisar que el backend está vivo. No
pide sesión y no cuenta entre los 16.

## Los objetos

Así se llaman los campos en todas las respuestas. Si uno cambia, cambia aquí.

**Usuario**

```text
{ id, nombre, correo, rol }        rol: "estudiante" | "administrador"
```

**Nivel**

```text
Administrador: { id, nombre, descripcion, orden, metaXp, totalEjercicios }
Estudiante:    { id, nombre, descripcion, orden, metaXp, totalEjercicios, xp, estado }
               estado: "superado" | "abierto" | "bloqueado"
```

- `metaXp`: el XP que hay que juntar en ese nivel para superarlo.
- `xp`: el XP que el estudiante lleva en ese nivel (0 si nunca lo ha jugado).
- El primer nivel siempre está abierto. Cada nivel se abre cuando el anterior queda superado.
- Al estudiante no le llegan los niveles sin ejercicios. Al administrador sí, con
  `totalEjercicios: 0`.

**Ejercicio** (como lo ve el administrador, con la respuesta)

```text
{ id, nivelId, tipo, enunciado, opciones, correcta, fraseCorrecta, relleno }
  tipo "escoger": opciones = 4 textos, correcta = 1 a 4, fraseCorrecta = null, relleno = []
  tipo "armar":   opciones = null, correcta = null, fraseCorrecta = "I have a dog",
                  relleno = 0 a 2 palabras de más
```

**Ejercicio en una lección** (como lo ve el estudiante, **sin** la respuesta)

```text
"escoger": { id, tipo, enunciado, opciones }   las 4 opciones vienen desordenadas
"armar":   { id, tipo, enunciado, fichas }     las palabras de la frase + el relleno, desordenadas
```

## Qué envía y qué responde cada uno

### Sesión

```text
POST /api/auth/registro
  envía:    { "nombre": "Ana Prueba", "correo": "ana@prueba.com", "clave": "Clave1234" }
  responde: 201 { "usuario": { "id": 2, "nombre": "Ana Prueba", "correo": "ana@prueba.com",
                               "rol": "estudiante" }, "token": "eyJhbGciOi..." }
  409:      { "error": "Ese correo ya está registrado" }

POST /api/auth/login
  envía:    { "correo": "ana@prueba.com", "clave": "Clave1234" }
  responde: 200 { "usuario": { id, nombre, correo, rol }, "token": "eyJhbGciOi..." }
  401:      { "error": "Correo o contraseña incorrectos" }   (no dice cuál de los dos falló)

GET /api/auth/yo
  responde: 200 { "usuario": { id, nombre, rol } }   (sale del token: no trae el correo)
```

### Niveles (administrador, salvo `GET /api/niveles`)

```text
GET    /api/niveles                 responde: 200 [ Nivel, ... ]   ordenados por "orden"
GET    /api/niveles/:id             responde: 200 { id, nombre, descripcion, orden, metaXp }
POST   /api/niveles                 envía:    { "nombre": "Saludos", "descripcion": "Hola y adiós",
                                                "orden": 1, "metaXp": 100 }
                                    responde: 201 { id, nombre, descripcion, orden, metaXp }
PUT    /api/niveles/:id             envía y responde lo mismo que POST (200)
DELETE /api/niveles/:id             responde: 200 { "mensaje": "Nivel borrado" }
                                    409:      { "error": "Primero borra o mueve los ejercicios de este nivel" }
GET    /api/niveles/:id/ejercicios  responde: 200 [ Ejercicio, ... ]
```

### Ejercicios (solo administrador)

```text
GET    /api/ejercicios/:id   responde: 200 Ejercicio
POST   /api/ejercicios       envía (escoger): { "nivelId": 1, "tipo": "escoger",
                                                "enunciado": "¿Cómo se dice \"perro\"?",
                                                "opciones": ["dog", "cat", "duck", "frog"],
                                                "correcta": 1 }
                             envía (armar):   { "nivelId": 1, "tipo": "armar",
                                                "enunciado": "Yo tengo un perro",
                                                "fraseCorrecta": "I have a dog",
                                                "relleno": ["has"] }
                             responde: 201 Ejercicio
PUT    /api/ejercicios/:id   envía lo mismo que POST. Si cambia "nivelId", el ejercicio se
                             mueve a ese nivel. responde: 200 Ejercicio
DELETE /api/ejercicios/:id   responde: 200 { "mensaje": "Ejercicio borrado" }
```

### Lección y progreso (solo estudiante)

```text
POST /api/lecciones
  envía:    { "nivelId": 1 }
  responde: 201 { "leccionId": 7, "vidas": 3, "ejercicios": [ Ejercicio en una lección, ... ] }
  403:      { "error": "Supera el nivel anterior para desbloquearlo" }

POST /api/lecciones/7/respuestas
  envía (escoger): { "ejercicioId": 3, "respuesta": "Hello" }
  envía (armar):   { "ejercicioId": 12, "respuesta": ["Nice", "to", "meet", "you"] }
  responde: 200 { "correcta": true, "respuestaCorrecta": "Nice to meet you", "vidas": 3,
                  "terminada": false, "final": null }
  al terminar, "final" trae: { "aciertos": 9, "xpGanado": 90, "nivelSuperado": false,
                               "nivelDesbloqueado": null }
  400:      { "error": "Ese no es el ejercicio que toca responder" }
  409:      { "error": "Esa respuesta ya fue enviada" }

GET /api/progreso
  responde: 200 { "xpTotal": 230, "niveles": [ Nivel del estudiante, ... ] }
```

Reglas de la lección (las decide el servidor; el frontend solo las muestra):

- Una lección trae **10 ejercicios** al azar del nivel, o todos si el nivel tiene menos.
- Empieza con **3 vidas**. Cada error quita una. Con 0 vidas, la lección termina.
- En "escoger", `respuesta` es el **texto** de la opción escogida (`"Hello"`), no su número.
  El número (`correcta`, de 1 a 4) solo existe del lado del administrador.
- En "armar", `respuesta` es la lista de fichas en el orden en que el estudiante las puso. No
  importan mayúsculas, signos ni espacios de más.
- Los ejercicios se responden **en orden**, uno por uno.
- **10 XP por acierto**, y solo si la lección termina con al menos una vida. Si se queda sin
  vidas, gana 0 XP.
- `nivelDesbloqueado` trae el **nombre** del nivel que se acaba de abrir, o `null`.

## Validaciones (las mismas a los dos lados)

El frontend valida antes de enviar, para avisar rápido. El backend vuelve a validar, porque es
el que manda.

| Campo | Regla | Mensaje |
|---|---|---|
| `nombre` (registro) | 2 a 80 caracteres | "Escribe tu nombre" |
| `correo` | Formato de correo. Se guarda en minúsculas | "Correo no válido" |
| `clave` (registro) | 8 a 72 caracteres | "La contraseña debe tener al menos 8 caracteres" |
| `clave` (login) | No vacía | "Escribe tu contraseña" |
| `nombre` (nivel) | 1 a 60 caracteres | "El nombre es obligatorio" |
| `descripcion` (nivel) | Hasta 200 caracteres. Opcional | |
| `orden`, `metaXp` | Entero mayor que 0 | "El orden debe ser mayor que 0" / "La meta de XP debe ser mayor que 0" |
| `opciones` | Exactamente 4, sin vacías ni repetidas | "Deben ser exactamente 4 opciones" / "Las opciones no pueden repetirse" |
| `correcta` | Entero de 1 a 4 | |
| `fraseCorrecta` | Al menos 2 palabras | "La frase debe tener al menos 2 palabras" |
| `relleno` | Máximo 2 palabras | "Máximo 2 palabras de relleno" |

## Qué pantalla usa cada endpoint

| Pantalla | Endpoints |
|---|---|
| Registro (`/registro`) | `POST /auth/registro` |
| Iniciar sesión (`/ingresar`) | `POST /auth/login` |
| Mapa (`/`) | `GET /progreso`, que ya trae `xpTotal` y los niveles con su estado |
| Lección (`/leccion/:nivelId`) | `POST /lecciones`, `POST /lecciones/:id/respuestas` |
| Resultado | Lo que trae `final` en la última respuesta. No pide nada más |
| Panel: niveles (`/admin`) | `GET`, `POST`, `PUT`, `DELETE` de `/niveles` |
| Panel: ejercicios (`/admin/niveles/:id`) | `GET /niveles/:id`, `GET /niveles/:id/ejercicios`, `POST`, `PUT`, `DELETE` de `/ejercicios` |

## Para revisar juntos (Nicoll)

- [ ] Los nombres de los campos de la sección "Los objetos" son los de tu código.
- [ ] `GET /api/auth/yo` no trae el correo porque sale del token. El frontend hoy no lo usa: la
      sesión queda guardada en el navegador al entrar. ¿Lo dejamos así?
- [ ] El mapa puede pedir solo `GET /api/progreso`, porque ya trae los niveles. `GET /api/niveles`
      se queda para el panel del administrador.
- [ ] El mensaje de `DELETE /api/ejercicios/:id` es "Ejercicio borrado".
