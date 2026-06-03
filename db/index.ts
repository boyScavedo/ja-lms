import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Defer the throw to query time so pages can catch it gracefully.
// When DATABASE_URL is set (prod/after setup), this works normally.
const sql = neon(process.env.DATABASE_URL ?? "postgres://placeholder:placeholder@localhost/placeholder");
export const db = drizzle(sql, { schema });
