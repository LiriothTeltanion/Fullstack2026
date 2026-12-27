// The worker owns a disposable database. Terminating it cancels even a slow query.
import { PGlite } from "./runtime/pg/index.js";
const db = new PGlite();
self.onmessage = async ({ data }) => {
  try {
    if (data.seed) await db.exec(data.seed);
    const batches = await db.exec(data.sql, { rowMode: "array" });
    const tables = batches
      .filter(b => b.fields?.length)
      .map(b => ({
        fields: b.fields.map(f => f.name),
        length: b.rows.length,
        rows: b.rows.slice(0, 150),
      }));
    self.postMessage({ tables, statements: batches.length });
  } catch (error) {
    self.postMessage({ error: error.message, detail: error.detail, position: error.position });
  }
};
