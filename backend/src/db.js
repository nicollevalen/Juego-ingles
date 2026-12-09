const { Pool } = require("pg");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

module.exports = {
  pool,
  consulta: (texto, valores) => pool.query(texto, valores),
};
