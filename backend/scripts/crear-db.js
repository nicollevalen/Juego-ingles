require("dotenv").config({ quiet: true });
const fs = require("fs");
const path = require("path");
const { pool } = require("../src/db");

const sql = fs.readFileSync(path.join(__dirname, "..", "db", "schema.sql"), "utf8");

pool.query(sql)
  .then(() => { console.log("Tablas creadas"); return pool.end(); })
  .catch((err) => { console.error(err.message); process.exit(1); });
