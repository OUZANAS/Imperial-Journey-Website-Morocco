import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { isDatabaseReady } from "../src/config/db.js";

test("La sonde envoie un ping à la base connectée", async () => {
  const connection = {
    readyState: mongoose.STATES.connected,
    db: {
      async command(command, options) {
        assert.deepEqual(command, { ping: 1 });
        assert.ok(options.signal instanceof AbortSignal);
        return { ok: 1 };
      },
    },
  };
  assert.equal(await isDatabaseReady(connection), true);
});

test("Une connexion ouverte ne suffit pas si le ping échoue", async () => {
  const connection = {
    readyState: mongoose.STATES.connected,
    db: {
      async command() {
        throw new Error("MongoDB indisponible");
      },
    },
  };
  assert.equal(await isDatabaseReady(connection), false);
});
