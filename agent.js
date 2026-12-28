(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RPSAgent = api;
})(globalThis, function () {
  // Moves: 0 rock, 1 paper, 2 scissors. Move (m + 1) % 3 beats m.
  const payoff = (a, b) => [0, 1, -1][(a - b + 3) % 3];
  const argmax = (xs) => xs.indexOf(Math.max(...xs));
  const bestResponse = (p) =>
    argmax([0, 1, 2].map((a) => p.reduce((s, q, b) => s + q * payoff(a, b), 0)));

  // Context functions: what each predictor conditions on.
  const CONTEXTS = {
    'Move frequency': () => '',
    'Your last move': (h) => h.slice(-1).map((r) => r[0]).join(),
    'Your last two moves': (h) => h.slice(-2).map((r) => r[0]).join(),
    'Last round': (h) => h.slice(-1).join(),
    'Last two rounds': (h) => h.slice(-2).join(';'),
  };

  function createAgent({ random = Math.random, decay = 0.9, eta = 1.5,
    epsilon = 0.05, guard = 2, shifts = [0, 1, 2], contexts = Object.keys(CONTEXTS) } = {}) {
    const history = [];
    const tables = contexts.map(() => new Map());
    // Each predictor gets up to 3 "experts": take it literally, or assume the
    // opponent is second-guessing it by one or two steps.
    const experts = contexts.flatMap((name, i) =>
      shifts.map((shift) => ({ name, i, shift, score: 0 })));
    let pending = null;
    let recent = 0; // moving average of the agent's own payoff

    function predict(i) {
      const counts = tables[i].get(CONTEXTS[contexts[i]](history)) || [0, 0, 0];
      const total = counts[0] + counts[1] + counts[2] + 1.5;
      return counts.map((c) => (c + 0.5) / total);
    }

    // Commits to a move using past rounds only.
    function act() {
      const preds = contexts.map((_, i) => predict(i));
      const actions = experts.map((e) =>
        bestResponse([0, 1, 2].map((m) => preds[e.i][(m - e.shift + 3) % 3])));
      const top = Math.max(...experts.map((e) => e.score));
      const raw = experts.map((e) => Math.exp(eta * (e.score - top)));
      const z = raw.reduce((a, b) => a + b);
      const weights = raw.map((w) => w / z);
      // Guard: play closer to uniform while the agent is losing.
      const mix = Math.min(1, epsilon + guard * Math.max(0, -recent));
      const policy = [mix / 3, mix / 3, mix / 3];
      actions.forEach((a, k) => { policy[a] += (1 - mix) * weights[k]; });
      let r = random();
      let move = 0;
      while (move < 2 && r >= policy[move]) r -= policy[move++];
      const lead = argmax(weights);
      const e = experts[lead];
      const prediction = [0, 1, 2].map((m) => preds[e.i][(m - e.shift + 3) % 3]);
      // Total expert weight behind each predictor, for the explanation panel.
      const models = contexts.map((name, i) => ({ name,
        weight: experts.reduce((s, x, k) => s + (x.i === i ? weights[k] : 0), 0) }));
      pending = { move, actions, policy, prediction, models,
        leader: e.name, shift: e.shift, weight: weights[lead] };
      return pending;
    }

    function observe(opponentMove) {
      if (![0, 1, 2].includes(opponentMove)) throw new RangeError('Invalid move');
      if (!pending) act();
      experts.forEach((e, k) => {
        e.score = decay * e.score + payoff(pending.actions[k], opponentMove);
      });
      contexts.forEach((name, i) => {
        const key = CONTEXTS[name](history);
        const counts = (tables[i].get(key) || [0, 0, 0]).map((c) => c * decay);
        counts[opponentMove] += 1;
        tables[i].set(key, counts);
      });
      recent = 0.9 * recent + 0.1 * payoff(pending.move, opponentMove);
      history.push([opponentMove, pending.move]);
      pending = null;
    }

    return { act, observe };
  }

  return { createAgent, payoff, bestResponse };
});
