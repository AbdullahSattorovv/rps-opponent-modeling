const { createAgent, payoff } = require('../agent.js');

// Seeded PRNG (mulberry32) so every number is reproducible.
const rng = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (r) => Math.floor(r() * 3);

// Each opponent: (own last move, agent last move, round, random) => move.
const OPPONENTS = {
  'Uniform random': (m, a, t, r) => pick(r),
  'Biased (50% rock)': (m, a, t, r) => (r() < 0.5 ? 0 : 1 + Math.floor(r() * 2)),
  'Cycle with 10% noise': (m, a, t, r) => (r() < 0.1 ? pick(r) : t % 3),
  'Win-stay, lose-shift': (m, a, t, r) =>
    (t === 0 || r() < 0.1 ? pick(r) : payoff(m, a) > 0 ? m : (m + 1) % 3),
  'Beats agent\'s last move': (m, a, t, r) => (t === 0 || r() < 0.1 ? pick(r) : (a + 1) % 3),
  'Switches every 100 rounds': (m, a, t, r) =>
    (r() < 0.1 ? pick(r) : [0, t % 3, (a + 1) % 3][Math.floor(t / 100) % 3]),
};
const AGENTS = {
  Uniform: { epsilon: 1 },
  'Frequency only': { contexts: ['Move frequency'] },
  Ensemble: {},
};

module.exports = { rng, pick, OPPONENTS, match, summarize };

function match(options, opponent, seed, rounds = 300) {
  const agent = createAgent({ ...options, random: rng(seed) });
  const r = rng(seed + 100000);
  let mine = 0, theirs = 0, total = 0;
  for (let t = 0; t < rounds; t++) {
    const { move } = agent.act();
    const other = opponent(mine, theirs, t, r);
    total += payoff(move, other);
    agent.observe(other);
    mine = other;
    theirs = move;
  }
  return total / rounds;
}

function summarize(xs) {
  const mean = xs.reduce((a, b) => a + b) / xs.length;
  const variance = xs.reduce((s, x) => s + (x - mean) ** 2, 0) / (xs.length - 1);
  return `${mean.toFixed(3)} ± ${(1.96 * Math.sqrt(variance / xs.length)).toFixed(3)}`;
}

if (require.main === module) {
console.log(`| Opponent | ${Object.keys(AGENTS).join(' | ')} |\n|---|---|---|---|`);
for (const [name, opponent] of Object.entries(OPPONENTS)) {
  const cells = Object.values(AGENTS).map((o) =>
    summarize(Array.from({ length: 100 }, (_, s) => match(o, opponent, s + 1))));
  console.log(`| ${name} | ${cells.join(' | ')} |`);
}
}
