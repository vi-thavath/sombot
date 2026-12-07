import { test } from "node:test";
import assert from "node:assert/strict";
import { sealLetter, openLetter } from "../site/js/crypto.js";

const letter = { occasion: "anniversary", text: "I am sorry about the dishes. Love you." };

test("right answer opens the letter, forgiving case and spaces", async () => {
  const sealed = await sealLetter(letter, "Where did we first meet?", "phnompenh");
  assert.deepEqual(await openLetter(sealed, "  Phnom Penh "), letter);
});

test("wrong answer returns null", async () => {
  const sealed = await sealLetter(letter, "Where did we first meet?", "phnompenh");
  assert.equal(await openLetter(sealed, "siem reap"), null);
});

test("sealed letter contains no plaintext", async () => {
  const sealed = await sealLetter(letter, "Where did we first meet?", "phnompenh");
  const stored = JSON.stringify(sealed);
  for (const word of ["sorry", "dishes", "anniversary"]) {
    assert.ok(!stored.includes(word), `found "${word}" in ${stored}`);
  }
});

test("Khmer answer round-trips", async () => {
  const sealed = await sealLetter(letter, "Our city?", "ភ្នំពេញ");
  assert.deepEqual(await openLetter(sealed, "ភ្នំពេញ"), letter);
});
