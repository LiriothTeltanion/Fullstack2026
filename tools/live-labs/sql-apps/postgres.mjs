import { PGlite } from "@electric-sql/pglite";
import knex from "knex";
import Postgres from "knex/lib/dialects/postgres/index.js";

// Keep Knex's real Postgres compiler, bind markers, transactions and response handling.
// The small transport below uses a private WASM database instead of opening a pg socket.
// It implements just the single-statement result shapes used by these exercises.
export async function withPostgres(run) {
  const engine = new PGlite();
  const statements = [];
  class EmbeddedPostgres extends Postgres {
    _driver() {
      return engine;
    }
    async acquireRawConnection() {
      return {
        query({ text, values }, callback) {
          // Only templates are recorded, never the registration secret, hash or bindings.
          statements.push(text);
          engine.query(text, values).then(
            result =>
              callback(null, {
                rows: result.rows,
                rowCount: result.affectedRows ?? result.rows.length,
                command: text.trimStart().split(/\s+/, 1)[0].toUpperCase(),
              }),
            callback
          );
        },
      };
    }
    async destroyRawConnection() {
      // The single physical database is owned by the enclosing function.
    }
  }
  let db;
  try {
    await engine.waitReady;
    db = knex({ client: EmbeddedPostgres, connection: {}, pool: { min: 0, max: 1 } });
    return await run({ db, engine, statements });
  } finally {
    try {
      await db?.destroy();
    } finally {
      await engine.close();
    }
  }
}
