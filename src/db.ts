import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

export const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "bitespeed",
  password: "Akash123",
  port: 5432,
});