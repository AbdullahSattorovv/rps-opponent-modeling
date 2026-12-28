const NAMES = ['rock', 'paper', 'scissors'];
const $ = (s) => document.querySelector(s);
const LEVELS = { full: {}, frequency: { contexts: ['Move frequency'] }, random: { epsilon: 1 } };
const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const hands = { you: RPSHands.createHand($('#hand-you')), ai: RPSHands.createHand($('#hand-ai')) };
let agent, next, rounds, log, score, results, leads, timer, busy;

function render(prediction) {
  $('#wins').textContent = score.wins;
  $('#losses').textContent = score.losses;
  NAMES.forEach((name, i) => {
    $(`#p-${name}`).value = prediction ? prediction[i] : 0;
    $(`#v-${name}`).textContent = prediction ? `${Math.round(prediction[i] * 100)}%` : '';
  });
  $('#ties').textContent = score.ties;
  $('#streak').textContent = RPSStats.streak(results);
  const read = RPSStats.readRate(log);
  $('#read').textContent = read === null ? '–' : `${Math.round(read * 100)}%`;
  $('#history').innerHTML = results.slice(-12).map((r) => {
    const [cls, letter, word] = r > 0 ? ['w', 'W', 'Win'] : r < 0 ? ['l', 'L', 'Loss'] : ['t', 'T', 'Tie'];
    return `<li class="${cls}" title="${word}">${letter}</li>`;
  }).join('');
  const recent = leads.slice(-60);
  const scale = Math.max(5, ...recent.map(Math.abs));
  $('#lead').setAttribute('points', recent.map((v, i) =>
    `${(i * 600) / Math.max(1, recent.length - 1)},${60 - (v / scale) * 55}`).join(' '));
  $('#summary').textContent = leads.length > 1
    ? `${leads.length - 1} rounds this match. Above the dashed line means you lead.`
    : 'Play a round to start the chart.';
}

function renderModels(models) {
  $('#models').innerHTML = models.map(({ name, weight }) =>
    `<label class="bar wide">${name} <meter max="1" value="${weight}"></meter><span>${Math.round(weight * 100)}%</span></label>`).join('');
}

// Clears the scoreboard but keeps what the AI has learned about you.
function newMatch() {
  clearTimeout(timer);
  busy = false;
  $('.arena').className = 'arena';
  score = { wins: 0, losses: 0, ties: 0 };
  results = [];
  leads = [0];
  hands.you.pose(0);
  hands.ai.pose(0);
  $('#result').textContent = 'Your move';
  $('#round').textContent = 'The AI has already chosen.';
  render(log.at(-1)?.prediction);
}

function reset() {
  agent = RPSAgent.createAgent(LEVELS[$('#level').value] || {});
  next = agent.act();
  rounds = [];
  log = [];
  $('#insight').textContent = '';
  renderModels(next.models);
  newMatch();
}

function play(move) {
  if (busy) return;
  const target = Number($('#target').value);
  if (RPSStats.matchWinner(score, target)) newMatch();
  busy = true;
  const used = next;
  hands.you.pose(0);
  hands.ai.pose(0);
  $('#result').textContent = '…';
  $('#round').textContent = '';
  $('.arena').className = 'arena shaking';
  timer = setTimeout(() => {
    hands.you.pose(move);
    hands.ai.pose(used.move);
    const result = RPSAgent.payoff(move, used.move);
    score[result > 0 ? 'wins' : result < 0 ? 'losses' : 'ties'] += 1;
    results.push(result);
    rounds.push([move, used.move]);
    log.push({ move, prediction: used.prediction });
    leads.push(score.wins - score.losses);
    $('.arena').className = `arena ${result > 0 ? 'you-won' : result < 0 ? 'ai-won' : 'tied'}`;
    const winner = RPSStats.matchWinner(score, target);
    $('#result').textContent = winner ? (winner === 'you' ? 'You take the match' : 'AI takes the match')
      : result > 0 ? 'You win' : result < 0 ? 'AI wins' : 'Tie';
    $('#round').textContent = winner ? 'Play again for a rematch. The AI remembers you.'
      : `${NAMES[move]} against ${NAMES[used.move]}`;
    $('#insight').textContent = $('#level').value === 'random'
      ? 'The random baseline plays without using these models.'
      : `Leading expert: ${used.leader}, shift ${used.shift}.`;
    render(used.prediction);
    renderModels(used.models);
    agent.observe(move);
    next = agent.act();
    busy = false;
  }, still ? 0 : 900);
}

$('.moves').addEventListener('click', (event) => {
  const button = event.target.closest('[data-move]');
  if (button) play(NAMES.indexOf(button.dataset.move));
});
$('#level').addEventListener('change', reset);
$('#target').addEventListener('change', newMatch);
$('#reset').addEventListener('click', reset);
// Data leaves the page only as a file the player chooses to download.
$('#export').addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(
    [JSON.stringify({ opponent: $('#level').value, rounds })], { type: 'application/json' }));
  link.download = 'rps-session.json';
  link.click();
  URL.revokeObjectURL(link.href);
});
document.addEventListener('keydown', (event) => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('select')) return;
  const move = ['r', 'p', 's'].indexOf(event.key.toLowerCase());
  if (move >= 0) play(move);
});
reset();
