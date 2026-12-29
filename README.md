# RPS Opponent Modeling

Rock, Paper, Scissors against an AI that learns your habits online. No dependencies.

**[Play](https://abdullahsattorovv.github.io/rps-opponent-modeling/)**

## Method

An ensemble of 15 experts built from five context models, weighted by recent payoff, with a random-play guard against exploitation. The AI commits before seeing your move.

## Results

Mean score per round (win 1, tie 0, loss −1), 100 seeds × 300 rounds:

| Opponent | Frequency only | Ensemble |
|---|---|---|
| Uniform random | 0.006 | 0.000 |
| Noisy cycle | 0.286 | 0.735 |
| Win-stay, lose-shift | 0.178 | 0.775 |
| Switches every 100 rounds | 0.308 | 0.624 |

## Limitations

All opponents are synthetic. A policy-aware adversary still beats the agent, and some simpler variants score higher on patterned opponents.

## Run

Open `index.html`. With Node 20+: `npm test`, `npm run benchmark`, `npm run robustness`.
