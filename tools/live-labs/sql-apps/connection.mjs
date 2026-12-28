// The course models import a default Knex instance. The scoped loader redirects
// only that binding here, keeping the router, model and query code unchanged.
let connection;
export function attach(db) {
  connection = db;
}
export { connection as default };
