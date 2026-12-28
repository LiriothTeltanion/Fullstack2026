import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFile, stat, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { crc32, deflateSync } from "node:zlib";
import express from "express";
import { host, listen, request } from "./loopback.mjs";

// Generate a small, valid RGB image. The user controls its name only.
function samplePng() {
  function integer(value) {
    const bytes = Buffer.alloc(4);
    bytes.writeUInt32BE(value);
    return bytes;
  }
  function chunk(name, bytes) {
    const body = Buffer.concat([Buffer.from(name), bytes]);
    return Buffer.concat([integer(bytes.length), body, integer(crc32(body))]);
  }
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", Buffer.from([0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0])),
    chunk("IDAT", deflateSync(Buffer.from([0, 32, 174, 167]))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// Minimal S3 REST fixture. The SDK sends real HTTP requests. A fixed path
// inside a fresh directory stores the bytes independently of the user's key.
// No cloud account or signature verification is part of this local fixture.
function localBucket(directory) {
  const app = express();
  const file = join(directory, "sample.png");
  let key;
  app.use(express.raw({ type: "image/png", limit: "2kb" }));
  app.use(async (req, res) => {
    const path = req.path;
    if (
      req.method === "GET" &&
      /^\/course-bucket\/?$/.test(path) &&
      req.query["list-type"] === "2" &&
      req.query.prefix === "uploads/"
    ) {
      const entry = key
        ? "<Contents><Key>" + key + "</Key><Size>" + (await stat(file)).size + "</Size></Contents>"
        : "";
      return res
        .type("application/xml")
        .send(
          '<ListBucketResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/">' +
            "<Name>course-bucket</Name><IsTruncated>false</IsTruncated>" +
            entry +
            "</ListBucketResult>"
        );
    }
    const match = /^\/course-bucket\/(uploads\/\d+-[a-z0-9-]+\.png)$/.exec(path);
    if (!match) return res.sendStatus(404);
    if (req.method === "PUT" && !key) {
      await writeFile(file, req.body, { flag: "wx" });
      key = match[1];
      return res.status(200).end();
    }
    if (key !== match[1]) return res.sendStatus(404);
    if (req.method === "GET") return res.type("image/png").send(await readFile(file));
    if (req.method === "DELETE") {
      await unlink(file);
      key = null;
      return res.status(204).end();
    }
    res.sendStatus(405);
  });
  app.use((_error, _req, res, _next) => res.sendStatus(500));
  return app;
}

export async function storage({ lesson, directory, value, step }) {
  step("starting the temporary S3 endpoint");
  const endpoint = await listen(localBucket(directory));
  const target = new URL(endpoint);
  Object.assign(process.env, {
    S3_BUCKET: "course-bucket",
    AWS_REGION: "us-east-1",
    AWS_ENDPOINT_URL_S3: endpoint,
    AWS_EC2_METADATA_DISABLED: "true",
    AWS_MAX_ATTEMPTS: "1",
    AWS_SHARED_CREDENTIALS_FILE: join(directory, "empty-credentials"),
    AWS_CONFIG_FILE: join(directory, "empty-config"),
    AWS_ACCESS_KEY_ID: randomBytes(12).toString("hex"),
    AWS_SECRET_ACCESS_KEY: randomBytes(24).toString("hex"),
  });
  const { s3 } = await lesson("config/s3.js");
  // Fail closed before the SDK opens a connection, including on SDK updates.
  s3.middlewareStack.add(
    next => async args => {
      const req = args.request;
      if (req.protocol !== "http:" || req.hostname !== host || String(req.port) !== target.port) {
        throw new Error("Expected the local bucket.");
      }
      return next(args);
    },
    { step: "finalizeRequest", name: "loopbackOnly", priority: "high" }
  );

  try {
    const app = express();
    app.use("/api/files", (await lesson("routes/files.js")).default);
    app.use((_error, _req, res, _next) => res.sendStatus(500));
    const base = (await listen(app)) + "/api/files";
    step("uploading a generated PNG through Multer and the AWS SDK");
    const png = samplePng();
    const form = new FormData();
    form.set("file", new Blob([png], { type: "image/png" }), value);
    const upload = await (await request(base, 201, { method: "POST", body: form })).json();
    assert.equal(upload.size, png.length);
    assert.deepEqual(await readFile(join(directory, "sample.png")), png);
    step("listing the uploaded object");
    const files = await (await request(base, 200)).json();
    assert.equal(files.length, 1);
    assert.equal(files[0].key, upload.key);
    assert.equal(files[0].size, png.length);
    step("downloading and comparing the original bytes");
    const query = "?key=" + encodeURIComponent(upload.key);
    const signed = new URL((await (await request(base + "/url" + query, 200)).json()).url);
    assert.equal(signed.origin, endpoint);
    assert.ok(signed.searchParams.has("X-Amz-Signature"));
    const lifetime = Number(signed.searchParams.get("X-Amz-Expires"));
    assert.equal(lifetime, 300);
    const bytes = Buffer.from(await (await request(signed, 200)).arrayBuffer());
    assert.deepEqual(bytes, png);
    step("removing the object and rechecking the bucket");
    await request(base + query, 204, { method: "DELETE" });
    const after = await (await request(base, 200)).json();
    assert.deepEqual(after, []);
    return {
      filename: value,
      key: upload.key,
      bytes: bytes.length,
      uploaded: files.length,
      signedLinkSeconds: lifetime,
      identicalDownload: png.equals(bytes),
      remaining: after.length,
      explanation:
        "The course API sanitized the name. The SDK wrote and listed a local file, then removed it after a byte-for-byte check.",
    };
  } finally {
    s3.destroy();
  }
}
