import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { listen, request } from "./loopback.mjs";

function cookies(response) {
  return response.headers
    .getSetCookie()
    .map(item => item.split(";", 1)[0])
    .join("; ");
}

export async function session({ lesson, value, step }) {
  step("creating a private in-memory SQLite database");
  process.env.AUTH_DB_FILE = ":memory:";
  process.env.JWT_SECRET = randomBytes(32).toString("hex");
  const app = (await lesson("app.js")).default;
  const { database } = await lesson("models/database.js");
  const base = (await listen(app)) + "/api/auth/";
  const status = {};
  async function call(operation, route, expected, body, cookie) {
    step("checking " + operation + " with the authentication API");
    const response = await request(base + route, expected, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", ...(cookie ? { cookie } : {}) },
      body: JSON.stringify(body),
    });
    status[operation] = response.status;
    return response;
  }
  try {
    const account = { username: value, password: randomBytes(18).toString("hex") };
    const registered = await (
      await call("registration", "register", 201, {
        ...account,
        email: "example@example.invalid",
      })
    ).json();
    await call("confirmation", "confirm-email", 200, {
      token: registered.developmentConfirmation.token,
    });
    const login = cookies(await call("login", "login", 200, account));
    const me = await (await call("profile", "me", 200, undefined, login)).json();
    assert.equal(me.user.username, value.toLowerCase());
    const renewed = cookies(await call("refresh", "refresh", 200, {}, login));
    assert.ok(renewed && renewed !== login);
    await call("logout", "logout", 200, {}, renewed);
    // Sending the same cookie again checks server-side revocation as well.
    await call("profileAfterLogout", "me", 401, undefined, renewed);
    return {
      username: me.user.username,
      confirmed: me.user.emailVerified,
      refreshed: renewed !== login,
      httpStatus: status,
      explanation:
        "The profile returned 200 while signed in. After logout the same session was denied with 401.",
    };
  } finally {
    database.close();
  }
}
