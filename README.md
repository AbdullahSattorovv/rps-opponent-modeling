# RPS Opponent Modeling

Rock, Paper, Scissors against an AI that learns your habits online, in the browser, with no dependencies.

**[Play it](https://abdullahsattorovv.github.io/rps-opponent-modeling/)**

## Method
- **Predictors:** five context models with exponentially decayed, smoothed counts over your moves and past rounds.
- **Second-guessing:** each prediction is also shifted by one and two moves, giving 15 experts.
- **Selection:** experts are weighted by the exponential of their discounted payoff. Their best responses are mixed with 5% uniform play.
- **No peeking:** the AI commits to a move before it sees yours.

## Results
Mean score per round (win = 1, tie = 0, loss = -1), 100 seeds × 300 rounds, ± 95% confidence interval.

| Opponent | Uniform | Frequency only | Ensemble |
|---|---|---|---|
| Uniform random | 0.006 ± 0.009 | 0.006 ± 0.010 | 0.001 ± 0.008 |
| Biased (50% rock) | 0.006 ± 0.009 | 0.106 ± 0.013 | 0.092 ± 0.012 |
| Cycle with 10% noise | -0.004 ± 0.010 | 0.286 ± 0.017 | 0.736 ± 0.008 |
| Win-stay, lose-shift | 0.009 ± 0.009 | 0.182 ± 0.020 | 0.777 ± 0.006 |
| Beats agent's last move | 0.002 ± 0.009 | -0.069 ± 0.015 | 0.770 ± 0.007 |
| Switches every 100 rounds | -0.001 ± 0.009 | 0.307 ± 0.012 | 0.630 ± 0.010 |

## Limitations
- The opponents are synthetic. These results do not show how well it does against people.
- Frequency-only is slightly ahead on the simple biased opponent.
- Uniform random play cannot be beaten on average. This agent has no strong guarantee against an adversary who knows its algorithm.
- Hyperparameters were set by hand and not tuned on separate held-out opponents.

## Run
Open `index.html`. `npm test` runs the tests and `npm run benchmark` reproduces the table (Node 20+).
