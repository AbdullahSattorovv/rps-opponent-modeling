const NAMES = ['rock', 'paper', 'scissors'];
const $ = (s) => document.querySelector(s);
const LEVELS = { full: {}, frequency: { contexts: ['Move frequency'] }, random: { epsilon: 1 } };
const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let agent, next, rounds, score, leads, timer, busy;

// Each finger: base x, base y, length, width, then [angle, extension] for rock, paper, scissors.
const FINGERS = [
  [95, 52, 82, 22, [0, 0.12], [-8, 1], [-13, 1]], // index
  [100, 76, 88, 22, [0, 0.14], [0, 1], [9, 1]], // middle
  [98, 100, 80, 22, [0, 0.12], [8, 1], [0, 0.1]], // ring
  [92, 121, 62, 20, [0, 0.1], [17, 1], [0, 0.08]], // little
  [62, 48, 58, 24, [38, 0.45], [-46, 1], [48, 0.7]], // thumb
];

for (const id of ['#hand-you', '#hand-ai']) {
  $(id).innerHTML = '<path d="M5 88H62" stroke-width="54"/><path d="M62 62L88 60L90 112L62 114Z" stroke-width="28" stroke-linejoin="round"/>' +
    FINGERS.map(([x, y, len, w], i) =>
      `<path class="finger" id="${id.slice(1)}-${i}" d="M0 0H${len}" stroke-width="${w}" transform="translate(${x} ${y})"/>`).join('');
}

function pose(who, move) {
  FINGERS.forEach(([x, y, len, , ...poses], i) => {
    const [angle, extension] = poses[move];
    const finger = $(`#hand-${who}-${i}`);
    // Shorten the path instead of scaling it, so the rounded tip keeps its shape.
    finger.style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg)`;
    const path = `M0 0H${Math.round(len * extension)}`;
    finger.setAttribute('d', path);
    finger.style.d = `path("${path}")`; // animates where CSS `d` is supported
  });
}

function render(prediction) {
  $('#wins').textContent = score.wins;
  $('#losses').textContent = score.losses;
  NAMES.forEach((name, i) => {
    $(`#p-${name}`).value = prediction ? prediction[i] : 0;
    $(`#v-${name}`).textContent = prediction ? `${Math.round(prediction[i] * 100)}%` : '';
  });
  const recent = leads.slice(-60);
  const scale = Math.max(5, ...recent.map(Math.abs));
  $('#lead').setAttribute('points', recent.map((v, i) =>
    `${(i * 600) / Math.max(1, recent.length - 1)},${60 - (v / scale) * 55}`).join(' '));
  $('#summary').textContent = rounds.length
    ? `${rounds.length} rounds, ${score.ties} ties. Above the dashed line means you lead.`
    : 'Play a round to start the chart.';
}

function reset() {
  clearTimeout(timer);
  busy = false;
  $('.arena').classList.remove('shaking');
  agent = RPSAgent.createAgent(LEVELS[$('#level').value] || {});
  next = agent.act();
  rounds = [];
  leads = [0];
  score = { wins: 0, losses: 0, ties: 0 };
  pose('you', 0);
  pose('ai', 0);
  $('#result').textContent = 'Your move';
  $('#round').textContent = 'The AI has already chosen.';
  $('#insight').textContent = '';
  render();
}

function play(move) {
  if (busy) return;
  busy = true;
  const used = next;
  pose('you', 0);
  pose('ai', 0);
  $('#result').textContent = '…';
  $('#round').textContent = '';
  $('.arena').classList.add('shaking');
  timer = setTimeout(() => {
    $('.arena').classList.remove('shaking');
    pose('you', move);
    pose('ai', used.move);
    const result = RPSAgent.payoff(move, used.move);
    score[result > 0 ? 'wins' : result < 0 ? 'losses' : 'ties'] += 1;
    rounds.push([move, used.move]);
    leads.push(score.wins - score.losses);
    $('#result').textContent = result > 0 ? 'You win' : result < 0 ? 'AI wins' : 'Tie';
    $('#round').textContent = `${NAMES[move]} against ${NAMES[used.move]}`;
    $('#insight').textContent = $('#level').value === 'random'
      ? 'The random baseline plays without using this prediction.'
      : `Leading model: ${used.leader}, shift ${used.shift}.`;
    render(used.prediction);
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
