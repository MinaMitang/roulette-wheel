import assert from "node:assert/strict";
import test from "node:test";

import { getEligibleEntries, getSegmentAngle, getTargetRotation, pickWinner, shuffleEntries } from "../src/lib/wheel.ts";

const entries = [
  { id: "1", label: "Maria", eligible: true },
  { id: "2", label: "Jose", eligible: false },
  { id: "3", label: "Maria", eligible: true },
];

test("only eligible entries can win", () => {
  assert.deepEqual(getEligibleEntries(entries), [entries[0], entries[2]]);
  const excluded = entries.map((entry) => ({ ...entry, eligible: false }));
  assert.equal(pickWinner(excluded), undefined);
  assert.equal(pickWinner([]), undefined);
  assert.equal(pickWinner([entries[0], entries[1]]), entries[0]);
});

test("Fair Spin can draw every entry while keeping eligibility selections", (context) => {
  const unchecked = [entries[1], { id: "4", label: "Ana", eligible: false }];
  const draws = [0, 1];
  context.mock.method(crypto, "getRandomValues", (values) => {
    values[0] = draws.shift();
    return values;
  });

  assert.equal(pickWinner(unchecked, true), unchecked[0]);
  assert.equal(pickWinner(unchecked, true), unchecked[1]);
  assert.equal(pickWinner(unchecked, false), undefined);
  assert.equal(pickWinner([], true), undefined);
});

test("random selection rejects uneven values and keeps duplicate labels distinct", (context) => {
  const pool = [...entries, { id: "4", label: "Ana", eligible: true }];
  const draws = [2 ** 32 - 1, 1, 0];
  const draw = context.mock.method(crypto, "getRandomValues", (values) => {
    values[0] = draws.shift();
    return values;
  });

  assert.equal(pickWinner(pool), entries[2]);
  assert.equal(draw.mock.callCount(), 2);
  assert.equal(pickWinner(pool), entries[0]);
});

test("shuffling changes the order while keeping each entry and its eligibility", (context) => {
  const first = { id: "1", label: "Maria", eligible: true };
  const second = { id: "2", label: "Maria", eligible: false };
  const third = { id: "3", label: "Jose", eligible: true };
  const original = Object.freeze([first, second, third]);
  const draws = [2, 1, 0, 1];
  context.mock.method(crypto, "getRandomValues", (values) => {
    assert.ok(draws.length > 0, "expected the unchanged order to be retried once");
    values[0] = draws.shift();
    return values;
  });

  assert.deepEqual(shuffleEntries(original), [third, second, first]);
  assert.deepEqual(shuffleEntries([first]), [first]);
  assert.deepEqual(shuffleEntries([]), []);
});

test("the selected segment center lands at 12 o'clock across consecutive spins", () => {
  let rotation = 0;

  for (const count of [1, 2, 3, 7, 24, 60]) {
    for (let index = 0; index < count; index++) {
      const target = getTargetRotation(rotation, count, index);
      assert.ok(target - rotation >= 1800 && target - rotation < 2160);

      const center = (index + 0.5) * getSegmentAngle(count);
      const pointerError = Math.abs((target + center) % 360);
      assert.ok(Math.min(pointerError, 360 - pointerError) < 1e-8);
      rotation = target;
    }
  }
});
