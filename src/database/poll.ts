import "dotenv/config";
import { Pool } from 'pg';

const database = process.env.DB_NAME;
const user = process.env.DB_USER;
const password = process.env.DB_PASSWORD;

if (!database || !user || !password) {
  throw new Error("Configure DB_NAME, DB_USER e DB_PASSWORD no arquivo .env");
}

export const bancoDados = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: database,
  user: user,
  password: password,
  max: 10, // máximo de conexões no pool
});