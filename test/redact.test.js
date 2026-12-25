import { test } from "node:test";
import assert from "node:assert/strict";
import { redact } from "../src/redact.js";

test("redacts AWS access key IDs", () => {
  const { content, count } = redact("key=AKIAIOSFODNN7EXAMPLE");
  assert.ok(!content.includes("AKIAIOSFODNN7EXAMPLE"));
  assert.ok(count >= 1);
});

test("redacts GitHub tokens", () => {
  const { content } = redact("token ghp_abcdefghijklmnopqrstuvwxyz0123456789");
  assert.ok(!content.includes("ghp_abcdefghijklmnopqrstuvwxyz0123456789"));
});

test("keeps the key name and quotes when redacting assigned secrets", () => {
  const { content } = redact('password = "hunter2hunter2"');
  assert.equal(content, 'password = "[REDACTED]"');
});

test("redacts private key blocks", () => {
  const key = "-----BEGIN RSA PRIVATE KEY-----\nMIIEpAIBAAKCAQEA\n-----END RSA PRIVATE KEY-----";
  const { content } = redact(key);
  assert.ok(!content.includes("MIIEpAIBAAKCAQEA"));
});

test("leaves ordinary code unchanged", () => {
  const code = "const total = items.length + 1;";
  assert.equal(redact(code).content, code);
});