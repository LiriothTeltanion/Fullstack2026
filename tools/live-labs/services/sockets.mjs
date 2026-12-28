import assert from "node:assert/strict";
import { io } from "socket.io-client";
import { socketOrigin } from "./loopback.mjs";

// Subscribe before sending each event. The server sends an error directly
// to the player who made a blocked move, without advancing the other player.
function receive(socket, ...events) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => finish(new Error("No event arrived.")), 4000);
    const handlers = new Map(events.map(name => [name, data => finish(null, { name, data })]));
    handlers.set("connect_error", error => finish(error));
    for (const [name, handler] of handlers) socket.once(name, handler);
    function finish(error, payload) {
      clearTimeout(timer);
      for (const [name, handler] of handlers) socket.off(name, handler);
      if (error) reject(error);
      else resolve(payload);
    }
  });
}

async function pair(lesson, step, run) {
  step("starting the original Socket.IO server");
  await lesson("server.js");
  const origin = await socketOrigin;
  const clients = [0, 1].map(() =>
    io(origin, {
      transports: ["websocket"],
      autoConnect: false,
      forceNew: true,
      reconnection: false,
    })
  );
  try {
    return await run(clients);
  } finally {
    clients.forEach(client => client.disconnect());
  }
}

export async function chat({ lesson, value, step }) {
  return pair(lesson, step, async ([sender, reader]) => {
    const room = "workshop";
    step("joining two chat clients to one room");
    for (const [client, username] of [
      [sender, "Writer"],
      [reader, "Reader"],
    ]) {
      const joined = receive(client, "room:users");
      client.connect().emit("join", { username, room });
      await joined;
    }
    step("relaying the typing indicator");
    const signal = receive(reader, "chat:typing");
    sender.emit("chat:typing", true);
    const { data: typing } = await signal;
    assert.equal(typing.username, "Writer");
    assert.equal(typing.isTyping, true);
    step("comparing both copies of the message");
    const deliveries = Promise.all([sender, reader].map(client => receive(client, "chat:message")));
    sender.emit("chat:message", value);
    const messages = await deliveries;
    const [{ data: sent }, { data: received }] = messages;
    assert.deepEqual(sent, received);
    assert.equal(received.text, value);
    step("updating the room after the writer leaves");
    const refreshed = receive(reader, "room:users");
    sender.disconnect();
    const { data: remaining } = await refreshed;
    assert.deepEqual(remaining, ["Reader"]);
    return {
      room,
      from: received.username,
      message: received.text,
      typingIndicator: typing.isTyping,
      matchingDeliveries: messages.length,
      membersAfterDisconnect: remaining,
      explanation:
        "The room broadcast reached both clients. Only the reader remained after disconnect.",
    };
  });
}

export async function territory({ lesson, value, step }) {
  return pair(lesson, step, async clients => {
    step("assigning the two game roles");
    const first = receive(clients[0], "game:role");
    clients[0].connect();
    assert.equal((await first).data, 0);
    const opening = Promise.all([
      receive(clients[1], "game:role"),
      ...clients.map(client => receive(client, "game:state")),
    ]);
    clients[1].connect();
    const [role, a, b] = await opening;
    assert.equal(role.data, 1);
    assert.deepEqual(a.data, b.data);
    let board = a.data;
    const moves = [];
    step("checking the board broadcast after each move");
    for (const direction of value.toLowerCase().split(/[ ,]+/)) {
      if (board.over) break;
      const player = board.current;
      const active = clients[player];
      const observer = clients[1 - player];
      // One broadcast per legal move. The second copy can arrive first.
      const other = watchBoard(observer);
      const response = receive(active, "game:state", "game:message");
      active.emit("game:move", direction);
      const { name, data } = await response;
      const accepted = name === "game:state";
      if (accepted) {
        assert.deepEqual(await other.state, data);
        board = data;
      } else other.cancel();
      moves.push({
        player: player === 0 ? "A" : "B",
        direction,
        accepted,
        result: accepted ? board.positions[player] : data,
      });
    }
    const rows = Array.from({ length: board.size }, (_, row) =>
      board.owner
        .slice(row * board.size, (row + 1) * board.size)
        .map(owner => ["A", "B"][owner] ?? ".")
        .join("")
    );
    return {
      moves,
      board: rows,
      score: { A: board.scores[0], B: board.scores[1] },
      turnsLeft: board.turnsLeft,
      explanation:
        "The game server owns the board. A and B mark claimed cells, and a dot marks an open cell.",
    };
  });
}

function watchBoard(socket) {
  let listener;
  const state = new Promise(resolve => {
    listener = resolve;
    socket.once("game:state", listener);
  });
  return { state, cancel: () => socket.off("game:state", listener) };
}
