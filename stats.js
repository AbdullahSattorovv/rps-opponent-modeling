(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RPSStats = api;
})(globalThis, function () {
  // Share of rounds where the AI's most likely guess was the move you played.
  // Ties between guesses get fractional credit, so an uninformed guess scores 1/3.
  function readRate(rounds) {
    if (!rounds.length) return null;
    const total = rounds.reduce((sum, { move, prediction }) => {
      const top = Math.max(...prediction);
      const tied = prediction.filter((p) => top - p < 1e-9).length;
      return sum + (top - prediction[move] < 1e-9 ? 1 / tied : 0);
    }, 0);
    return total / rounds.length;
  }
  // results: 1 win, 0 tie, -1 loss. Returns the run of wins at the end.
  function streak(results) {
    let n = 0;
    while (n < results.length && results[results.length - 1 - n] === 1) n += 1;
    return n;
  }
  // target 0 means endless play.
  function matchWinner({ wins, losses }, target) {
    if (!target) return null;
    return wins >= target ? 'you' : losses >= target ? 'ai' : null;
  }
  return { readRate, streak, matchWinner };
});
