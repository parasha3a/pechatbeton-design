import { test } from "node:test";
import assert from "node:assert/strict";
import { canonicalOrigin, indexingAllowed } from "../lib/site-config.ts";

test("canonical remains a public production origin, with a safe default", () => {
  assert.equal(canonicalOrigin(), "https://pechatbeton.ru");
  assert.equal(canonicalOrigin("https://pechatbeton.ru/"), "https://pechatbeton.ru");
  for (const value of ["http://pechatbeton.ru", "https://localhost", "https://127.0.0.1", "https://[::1]", "https://foo.local", "https://pechatbeton.ru:3100", "https://pechatbeton.ru/blog", "https://pechatbeton.ru?test=1", "https://pechatbeton.ru#home", "https://user:pass@pechatbeton.ru", "https://preview.vercel.app", "https://preview.netlify.app"]) {
    assert.throws(() => canonicalOrigin(value), undefined, value);
  }
});

test("preview protection overrides accidentally copied production config", () => {
  assert.equal(indexingAllowed({}), true);
  assert.equal(indexingAllowed({ SITE_INDEXING: "enabled", VERCEL_ENV: "production" }), true);
  assert.equal(indexingAllowed({ SITE_INDEXING: "disabled" }), false);
  assert.equal(indexingAllowed({ SITE_INDEXING: "enabled", VERCEL_ENV: "preview" }), false);
  assert.equal(indexingAllowed({ SITE_INDEXING: "enabled", CONTEXT: "deploy-preview" }), false);
  assert.throws(() => indexingAllowed({ SITE_INDEXING: "disable" }));
});
