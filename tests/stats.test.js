const assert = require('node:assert/strict');
const test = require('node:test');
const { readRate, streak, matchWinner } = require('../stats.js');
const { createAgent } = require('../agent.js');

test('read rate gives fractional credit to tied guesses', () => {
  assert.equal(readRate([]), null);
  assert.ok(Math.abs(readRate([{ move: 0, prediction: [1 / 3, 1 / 3, 1 / 3] }]) - 1 / 3) < 1e-9);
  assert.equal(readRate([{ move: 1, prediction: [0.2, 0.6, 0.2] }]), 1);
  assert.equal(readRate([{ move: 0, prediction: [0.2, 0.6, 0.2] }]), 0);
});

test('streak counts only trailing wins', () => {
  assert.equal(streak([1, -1, 1, 1]), 2);
  assert.equal(streak([1, 0]), 0);
});

test('match winner respects the target', () => {
  assert.equal(matchWinner({ wins: 5, losses: 2 }, 5), 'you');
  assert.equal(matchWinner({ wins: 1, losses: 5 }, 5), 'ai');
  assert.equal(matchWinner({ wins: 99, losses: 0 }, 0), null);
});

test('model weights cover every predictor and sum to one', () => {
  const { models } = createAgent().act();
  assert.equal(models.length, 5);
  assert.ok(Math.abs(models.reduce((s, m) => s + m.weight, 0) - 1) < 1e-9);
});
