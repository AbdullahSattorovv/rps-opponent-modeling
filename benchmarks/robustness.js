// Ablations, held-out opponents, and an adversary that knows the agent's policy.
const { createAgent, payoff, bestResponse } = require('../agent.js');
const { rng, pick, OPPONENTS, match, summarize } = require('./run.js');

// Not used while the agent was first designed.
const HELD_OUT = {
  'Period-5 pattern': (m, a, t, r) => (r() < 0.1 ? pick(r) : [0, 0, 1, 2, 1][t % 5]),
  'Repeats agent\'s last move': (m, a, t, r) => (t === 0 || r() < 0.2 ? pick(r) : a),
  'Win-shift, lose-stay': (m, a, t, r) =>
    (t === 0 || r() < 0.1 ? pick(r) : payoff(m, a) < 0 ? m : (m + 2) % 3),
  'Reacts to own and agent move': (m, a, t, r) =>
    (t === 0 || r() < 0.1 ? pick(r) : (m + a) % 3),
};
const VARIANTS = {
  Default: {},
  'No shifts': { shifts: [0] },
  'No decay': { decay: 1 },
  'No guard': { guard: 0 },
};
const seeds = Array.from({ length: 100 }, (_, s) => s + 1);

// Worst case: sees the exact move probabilities, but not the sampled move.
function exploit(options, seed, rounds = 300) {
  const agent = createAgent({ ...options, random: rng(seed) });
  const r = rng(seed + 100000);
  let total = 0;
  for (let t = 0; t < rounds; t++) {
    const { move, policy } = agent.act();
    const other = t === 0 ? pick(r) : bestResponse(policy);
    total += payoff(move, other);
    agent.observe(other);
  }
  return total / rounds;
}

const row = (name, run) => console.log(`| ${name} | ${Object.values(VARIANTS)
  .map((o) => summarize(seeds.map((s) => run(o, s)))).join(' | ')} |`);
console.log(`| Opponent | ${Object.keys(VARIANTS).join(' | ')} |\n|---|---|---|---|---|`);
for (const [set, group] of [['dev', OPPONENTS], ['held-out', HELD_OUT]]) {
  for (const [name, opp] of Object.entries(group)) {
    row(`${name} (${set})`, (o, s) => match(o, opp, s));
  }
}
row('Policy-aware adversary', exploit);
