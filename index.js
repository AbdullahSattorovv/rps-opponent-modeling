const NAMES = ['rock', 'paper', 'scissors'];
const $ = (s) => document.querySelector(s);
let agent, next, score, rounds;

function reset() {
  agent = RPSAgent.createAgent();
  rounds = [];
  score = { wins: 0, losses: 0, ties: 0 };
  next = agent.act();
  $('#result').textContent = 'Make your move. The AI has already chosen.';
  $('#round').textContent = '';
  $('#insight').textContent = 'No data yet.';
  render();
}

function render(prediction = [1 / 3, 1 / 3, 1 / 3]) {
  $('#score').textContent = `You ${score.wins}  ·  AI ${score.losses}  ·  Ties ${score.ties}`;
  prediction.forEach((p, i) => {
    $(`#p-${NAMES[i]}`).value = p;
    $(`#v-${NAMES[i]}`).textContent = `${Math.round(p * 100)}%`;
  });
}

function play(move) {
  const used = next;
  const result = RPSAgent.payoff(move, used.move);
  score[result > 0 ? 'wins' : result < 0 ? 'losses' : 'ties'] += 1;
  $('#result').textContent = result > 0 ? 'You win.' : result < 0 ? 'AI wins.' : 'Tie.';
  $('#round').textContent = `You chose ${NAMES[move]}; the AI chose ${NAMES[used.move]}.`;
  $('#insight').textContent =
    `Leading model: ${used.leader}, shift ${used.shift} (weight ${Math.round(used.weight * 100)}%).`;
  render(used.prediction);
  rounds.push([move, used.move]);
  agent.observe(move);
  next = agent.act();
}

$('.moves').addEventListener('click', (event) => {
  const button = event.target.closest('[data-move]');
  if (button) play(NAMES.indexOf(button.dataset.move));
});
$('#reset').addEventListener('click', reset);
// Data leaves the page only as a file the player chooses to download.
$('#export').addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify({ rounds })], { type: 'application/json' }));
  link.download = 'rps-session.json';
  link.click();
  URL.revokeObjectURL(link.href);
});
document.addEventListener('keydown', (event) => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  const move = ['r', 'p', 's'].indexOf(event.key.toLowerCase());
  if (move >= 0) play(move);
});
reset();
