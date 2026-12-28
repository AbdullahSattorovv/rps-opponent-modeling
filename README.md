# RPS Opponent Modeling

Rock, Paper, Scissors against an AI that learns your habits online, in the browser, with no dependencies.

**[Play it](https://abdullahsattorovv.github.io/rps-opponent-modeling/)**

## Features
- Animated hands, endless play or first-to-5 and first-to-10 matches.
- Rematches keep the model's memory; **Forget me** clears it.
- Live view of the predicted move distribution and the weight behind each model.
- **AI read you**: how often the leading expert's top guess matched your move (chance is about 33%).

## Method
- **Predictors:** five context models with exponentially decayed, smoothed counts over your moves and past rounds.
- **Second-guessing:** each prediction is also shifted by one and two moves, giving 15 experts.
- **Selection:** experts are weighted by the exponential of their discounted payoff. Their best responses are mixed with at least 5% uniform play.
- **Guard:** the uniform share grows while the agent's recent payoff is negative.
- **No peeking:** the AI commits to a move before it sees yours.

## Results
Mean score per round (win = 1, tie = 0, loss = -1), 100 seeds × 300 rounds, ± 95% confidence interval.

| Opponent | Uniform | Frequency only | Ensemble |
|---|---|---|---|
| Uniform random | 0.006 ± 0.009 | 0.006 ± 0.009 | 0.000 ± 0.009 |
| Biased (50% rock) | 0.006 ± 0.009 | 0.101 ± 0.013 | 0.087 ± 0.012 |
| Cycle with 10% noise | -0.004 ± 0.010 | 0.286 ± 0.017 | 0.735 ± 0.008 |
| Win-stay, lose-shift | 0.009 ± 0.009 | 0.178 ± 0.021 | 0.775 ± 0.006 |
| Beats agent's last move | 0.002 ± 0.009 | -0.058 ± 0.013 | 0.769 ± 0.007 |
| Switches every 100 rounds | -0.001 ± 0.009 | 0.308 ± 0.012 | 0.624 ± 0.011 |

## Ablations and robustness
Same metric and sample size. Each column except Default changes one thing.

| Opponent | Default | No shifts | No decay | No guard |
|---|---|---|---|---|
| Uniform random (dev) | 0.000 ± 0.009 | -0.001 ± 0.009 | -0.004 ± 0.010 | 0.001 ± 0.008 |
| Biased (50% rock) (dev) | 0.087 ± 0.012 | 0.145 ± 0.012 | 0.187 ± 0.012 | 0.092 ± 0.012 |
| Cycle with 10% noise (dev) | 0.735 ± 0.008 | 0.742 ± 0.008 | 0.744 ± 0.008 | 0.736 ± 0.008 |
| Win-stay, lose-shift (dev) | 0.775 ± 0.006 | 0.779 ± 0.007 | 0.804 ± 0.005 | 0.777 ± 0.006 |
| Beats agent's last move (dev) | 0.769 ± 0.007 | 0.782 ± 0.006 | 0.805 ± 0.006 | 0.770 ± 0.007 |
| Switches every 100 rounds (dev) | 0.624 ± 0.011 | 0.648 ± 0.009 | 0.568 ± 0.011 | 0.630 ± 0.010 |
| Period-5 pattern (held-out) | 0.656 ± 0.012 | 0.662 ± 0.012 | 0.691 ± 0.010 | 0.656 ± 0.011 |
| Repeats agent's last move (held-out) | 0.659 ± 0.007 | 0.672 ± 0.007 | 0.706 ± 0.006 | 0.656 ± 0.007 |
| Win-shift, lose-stay (held-out) | 0.770 ± 0.006 | 0.784 ± 0.007 | 0.805 ± 0.006 | 0.772 ± 0.007 |
| Reacts to own and agent move (held-out) | 0.771 ± 0.006 | 0.778 ± 0.006 | 0.809 ± 0.005 | 0.772 ± 0.006 |
| Policy-aware adversary | -0.209 ± 0.006 | -0.265 ± 0.005 | -0.227 ± 0.005 | -0.376 ± 0.008 |

What this shows:
- **The guard helps against exploitation.** Against an adversary that knows the move probabilities, the loss shrinks from -0.376 to -0.209. It still loses.
- **The full ensemble is not the best everywhere.** Removing the shifts, or the decay, scores higher on most patterned opponents.
- **Those parts have narrower uses.** Decay helps when the opponent switches strategy. Shifts help slightly against the adversary. Whether either helps against people is untested.

## Limitations
- All opponents are synthetic. These results do not show how well the agent does against people.
- The held-out opponents were written by the same author after the initial design. The guard was tried at one value (2) and adopted after seeing all of these results, so they are not a blind test of it.
- Uniform random play cannot be beaten on average, and the agent has no theoretical guarantee against an adversary.

## Evaluate on real play
Use **Export session** in the game, then run `node benchmarks/replay.js rps-session.json`. Nothing is uploaded. Each file records its opponent setting; replay one setting at a time. Get players' consent before collecting their files.

## Run
Open `index.html`. With Node 20+: `npm test`, `npm run benchmark`, `npm run robustness`.
