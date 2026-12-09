CREATE TABLE IF NOT EXISTS usuarios (
  id          SERIAL PRIMARY KEY,
  nombre      VARCHAR(80)  NOT NULL,
  correo      VARCHAR(120) NOT NULL UNIQUE,
  clave_hash  TEXT         NOT NULL,
  rol         VARCHAR(20)  NOT NULL DEFAULT 'estudiante'
              CHECK (rol IN ('estudiante', 'administrador')),
  creado_en   TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS niveles (
  id          SERIAL PRIMARY KEY,
  nombre      VARCHAR(60)  NOT NULL,
  descripcion VARCHAR(200) NOT NULL DEFAULT '',
  orden       INTEGER      NOT NULL UNIQUE,
  meta_xp     INTEGER      NOT NULL DEFAULT 150 CHECK (meta_xp > 0)
);

CREATE TABLE IF NOT EXISTS ejercicios (
  id             SERIAL PRIMARY KEY,
  nivel_id       INTEGER NOT NULL REFERENCES niveles(id) ON DELETE RESTRICT,
  tipo           VARCHAR(10) NOT NULL CHECK (tipo IN ('escoger', 'armar')),
  enunciado      TEXT NOT NULL,           -- pregunta (escoger) o frase en español (armar)
  opciones       TEXT[],                  -- escoger: las 4 opciones
  correcta       SMALLINT,                -- escoger: 1 a 4
  frase_correcta TEXT,                    -- armar: la frase en inglés
  relleno        TEXT[] NOT NULL DEFAULT '{}'  -- armar: 0 a 2 palabras
);

CREATE TABLE IF NOT EXISTS progreso (
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  nivel_id   INTEGER NOT NULL REFERENCES niveles(id)  ON DELETE CASCADE,
  xp         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (usuario_id, nivel_id)
);

CREATE TABLE IF NOT EXISTS lecciones (
  id            SERIAL PRIMARY KEY,
  usuario_id    INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  nivel_id      INTEGER NOT NULL REFERENCES niveles(id)  ON DELETE CASCADE,
  ejercicio_ids INTEGER[] NOT NULL,       -- los 10 ejercicios de esta lección
  indice        INTEGER NOT NULL DEFAULT 0,   -- cuál toca responder
  vidas         INTEGER NOT NULL DEFAULT 3,
  aciertos      INTEGER NOT NULL DEFAULT 0,
  terminada     BOOLEAN NOT NULL DEFAULT false,
  creada_en     TIMESTAMPTZ NOT NULL DEFAULT now()
);
