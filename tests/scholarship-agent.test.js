import test from "node:test";
import assert from "node:assert/strict";
import { reviewScholarship, screenScholarships } from "../src/lib/agents/scholarship-review.js";

const candidate = {
  title: "Global AI Award", provider: "Example University",
  official_url: "https://example.edu/scholarships/ai",
  deadline: "2027-05-01", funding_details: "Tuition", application_fee: 0,
};

test("valid candidates remain unpublished pending human review", () => {
  const result = reviewScholarship(candidate, [], new Date("2026-12-19T00:00:00Z"));
  assert.equal(result.status, "needs_review");
  assert.equal(result.publishable, false);
  assert.ok(result.warnings.includes("Human verification required"));
});

test("expired opportunities are rejected", () => {
  assert.equal(reviewScholarship({ ...candidate, deadline: "2025-01-01" }, [], new Date("2026-12-19")).status, "rejected");
});

test("duplicates by normalized official URL are rejected", () => {
  const other = { ...candidate, official_url: "https://www.example.edu/scholarships/ai/" };
  assert.equal(reviewScholarship(candidate, [other], new Date("2026-12-19")).status, "rejected");
});

test("duplicate candidates within the same batch are rejected", () => {
  const results = screenScholarships([candidate, candidate], [], new Date("2026-12-19"));
  assert.deepEqual(results.map((item) => item.status), ["needs_review", "rejected"]);
});

test("missing sources are rejected", () => {
  assert.equal(reviewScholarship({ ...candidate, official_url: "" }, [], new Date("2026-12-19")).status, "rejected");
});
