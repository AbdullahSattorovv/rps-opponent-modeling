// Usage: node benchmarks/replay.js session.json [...]  (files exported from the game)
const fs = require('node:fs');
const { payoff } = require('../agent.js');

let total = 0;
let n = 0;
for (const file of process.argv.slice(2)) {
  for (const [human, ai] of JSON.parse(fs.readFileSync(file, 'utf8')).rounds) {
    total += payoff(ai, human);
    n += 1;
  }
}
console.log(n ? `rounds: ${n}, AI mean score: ${(total / n).toFixed(3)}` : 'No rounds found.');
