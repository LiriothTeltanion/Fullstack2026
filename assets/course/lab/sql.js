// Execute the checked-in exercises, using a smaller data set for the DVD store.
export function prepare(key, sql, file, sources, dvd) {
  const lesson = k => sources(k)[0].sql;
  const prerequisites = {
    paging: () => lesson("students"),
    rental: () => lesson("items") + "\n" + dvd,
    payments: () => dvd,
    reviews: () => dvd,
    halloween: () => dvd,
    waitlist: () => dvd,
  };
  const standalone = file.startsWith("required_") && key !== "halloween";
  const seed = standalone ? "" : prerequisites[key]?.() || "";
  // psql continues after these two deliberate constraint failures. Convert each
  // expected error to an observable result while preserving the attempted insert.
  if (key === "actors") {
    const attempt = /INSERT INTO actors [^;]+?VALUES \('[^;]+?;/g;
    sql = sql.replace(attempt, (statement, offset, source) => {
      const missing = statement.includes("NULL, NULL");
      if (!missing && !source.slice(0, offset).includes("ADD CONSTRAINT")) return statement;
      const code = missing ? "not_null_violation" : "check_violation";
      return (
        "DO $$ BEGIN\n" +
        statement +
        "\nEXCEPTION WHEN " +
        code +
        " THEN INSERT INTO rejections VALUES (SQLSTATE, SQLERRM); END $$;\nSELECT * FROM rejections;"
      );
    });
    sql =
      "DROP TABLE IF EXISTS rejections;\nCREATE TEMP TABLE rejections(code text, reason text);\n" +
      sql;
  }
  return { seed, sql };
}
