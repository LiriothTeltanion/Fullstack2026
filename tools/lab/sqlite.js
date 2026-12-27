// Implement the subset of node:sqlite used by the two course APIs with SQL.js.
import init from "sql.js";
const SQL = await init({ locateFile: file => new URL(file, import.meta.url).href });
export class DatabaseSync {
  db = new SQL.Database();
  exec(sql) {
    return this.db.exec(sql);
  }
  prepare(sql) {
    const db = this.db;
    const query = (...args) => {
      const st = db.prepare(sql);
      try {
        st.bind(args);
        const rows = [];
        while (st.step()) rows.push(st.getAsObject());
        return rows;
      } finally {
        st.free();
      }
    };
    return {
      all: query,
      get: (...args) => query(...args)[0],
      run(...args) {
        db.run(sql, args);
        return {
          changes: db.getRowsModified(),
          lastInsertRowid: db.exec("SELECT last_insert_rowid()")[0].values[0][0],
        };
      },
    };
  }
}
