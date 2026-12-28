// SVG hands drawn from primitives; poses are tweened in JS so every browser animates them.
(function () {
  // Base x, base y, length, width, then [angle, extension] for rock, paper, scissors.
  // Listed back to front; the thumb is drawn last so it folds over the fist.
  const FINGERS = [
    [96, 120, 54, 20, [4, 0.14], [19, 1], [4, 0.14]],   // little
    [100, 101, 70, 22, [2, 0.2], [9, 1], [2, 0.2]],     // ring
    [102, 79, 80, 23, [0, 0.22], [-1, 1], [9, 1]],      // middle
    [98, 56, 74, 23, [-2, 0.2], [-13, 1], [-13, 1]],    // index
    [64, 56, 52, 24, [42, 0.75], [-48, 1], [50, 0.8]],  // thumb
  ];
  const DURATION = 320;
  const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const overshoot = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
  const part = (cls, d, w) =>
    `<path class="edge ${cls}" d="${d}" stroke-width="${w + 6}"/><path class="skin ${cls}" d="${d}" stroke-width="${w}"/>`;

  function createHand(svg) {
    const palm = 'M62 66L96 56L98 118L62 112Z';
    svg.innerHTML = `<g class="hand-body">${part('wrist', 'M4 89H58', 50)}${
      FINGERS.slice(0, 4).map(() => `<g class="finger">${part('', 'M0 0H1', 1)}</g>`).join('')
    }${part('palm', palm, 30)}<g class="finger">${part('', 'M0 0H1', 1)}</g></g>`;
    const fingers = [...svg.querySelectorAll('.finger')];
    let current = FINGERS.map((f) => [...f[4]]);
    let frame;

    function draw() {
      FINGERS.forEach(([x, y, len, w], i) => {
        const [angle, extension] = current[i];
        fingers[i].setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
        const [edge, skin] = fingers[i].children;
        for (const [path, width] of [[edge, w + 6], [skin, w]]) {
          path.setAttribute('d', `M0 0H${Math.max(1, len * extension)}`);
          path.setAttribute('stroke-width', width);
        }
      });
    }

    function pose(move) {
      cancelAnimationFrame(frame);
      const from = current.map((p) => [...p]);
      const to = FINGERS.map((f) => f[4 + move]);
      let start;
      const step = (now) => {
        start ??= now;
        const t = still ? 1 : Math.min(1, (now - start) / DURATION);
        current = from.map((p, i) => p.map((v, k) => v + (to[i][k] - v) * overshoot(t)));
        draw();
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }

    draw();
    return { pose };
  }
  globalThis.RPSHands = { createHand };
})();
