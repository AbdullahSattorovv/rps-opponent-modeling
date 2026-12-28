const assert = require('node:assert/strict');
const test = require('node:test');
const { createAgent, payoff, bestResponse } = require('../agent.js');

test('payoff and best response follow the rules', () => {
  assert.deepEqual([payoff(0, 2), payoff(0, 1), payoff(1, 1)], [1, -1, 0]);
  assert.equal(bestResponse([0.8, 0.1, 0.1]), 1);
});

test('policy is a probability distribution', () => {
  const { policy } = createAgent().act();
  assert.ok(Math.abs(policy.reduce((a, b) => a + b) - 1) < 1e-9);
});

test('learns to beat a constant opponent', () => {
  const agent = createAgent({ random: () => 0.5 });
  for (let i = 0; i < 30; i++) { agent.act(); agent.observe(0); }
  assert.equal(agent.act().move, 1);
});

test('rejects invalid moves', () => {
  assert.throws(() => createAgent().observe(3), RangeError);
});

test('guard moves a losing agent toward uniform play', () => {
  const lose = (guard) => {
    const agent = createAgent({ guard, random: () => 0.5 });
    for (let i = 0; i < 40; i++) agent.observe((agent.act().move + 1) % 3);
    return Math.max(...agent.act().policy);
  };
  assert.ok(lose(2) < lose(0));
});
