import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const SRC = new URL("../src/", import.meta.url);
const pages = readdirSync(SRC, { recursive: true }).filter((f) => /\.(njk|js|md)$/.test(f));

test("aucune promesse d'assurance au nom de SECOTO", () => {
  for (const f of pages) {
    assert.doesNotMatch(readFileSync(new URL(f, SRC), "utf8"), /marchandises transportées|assurance[^.]{0,80}vérifiée par SECOTO/, f);
  }
});
