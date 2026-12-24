# Christmas with Cantor

Can a one-bit controller keep a continuous state in [0, 1]? Try two starting points. At 1/4, a correct sequence of bits produces a periodic orbit. At 1/2, even a perfect actuator cannot wait a whole second before switching.

Open **index.html** in a current browser. Everything runs locally. There are no packages to install, no external scripts and no uploads.

## A short experiment

1. Start with 1/4 and a 5% chance of a bit reversal. Select a command bit to see the time of first exit. The red curve is a forced error.
2. Run 10,000 random trials to compare with the exact six-second safety probability of 73.5091890625%.
3. Set the initial state to 1/2. Select **Compare switching**. The continuously monitored controller changes command before the next clock tick.
4. Raise the confidence requirement from 70% to 74% with the original six-second horizon and 5% risk. The largest nonempty sampled invariant set disappears.
5. Export the active trajectory segments and experiment settings as a CSV file.

## Continuous plant, sampled control

Time is in seconds. Exact state measurements arrive at integer times. The controller sends a bit $u_k$ and the actuator holds $v_k = u_k \oplus E_k$ throughout the following second. The independent Bernoulli errors have probability $p$ between 0 and 1/2. There is no continuous diffusion noise.

$$
\dot x=(\ln 3)(x-v_k),\qquad
x(k+s)=v_k+(x_k-v_k)3^s,\quad 0\le s\le1.
$$

The exact sample map is $x_{k+1}=3x_k-2v_k$. Each segment is monotone, so membership of both endpoints in $Q=[0,1]$ certifies safety everywhere between them. For an unsafe hold the exit time is the infimum of times outside this closed set. The graph ends at that boundary. If the state starts on the boundary and immediately departs, this time is zero.

At most one applied bit can preserve safety. Bit 0 works on $[0,1/3]$, bit 1 on $[2/3,1]$. In the central gap the displayed command delays exit, with a tie broken in favour of 0. Backward reachability gives

$$
K_0=Q,\qquad K_{n+1}=K_n/3\cup(K_n+2)/3,\qquad C=\bigcap_{n\ge0}K_n.
$$

$K_n$ contains $2^n$ intervals of length $3^{-n}$. At clock ticks, $C$ is the maximal controlled-invariant subset of $Q$ under perfect actuation. Continuous paths can pass through gaps between clock ticks. Under ideal continuous sensing, start with bit 0 below or at 1/2 and bit 1 above. Switch to 1 at 3/4 and to 0 at 1/4. The endpoints can be held fixed. This comparison uses error-free event-triggered switching and keeps the full interval safe.

## Stochastic safety and the paper

Y. Gao, K. H. Johansson and L. Xie, [Computing Probabilistic Controlled Invariant Sets](https://doi.org/10.1109/TAC.2020.3018438), *IEEE Transactions on Automatic Control*, 66(7), 3138–3151, July 2021. [Author-hosted paper](https://people.kth.se/~kallej/papers/hybrid_tac21gao.pdf).

The reference treats discrete-time Markov control systems. This teaching example applies its Section II recursion, equation (1), and Section III, Definition 3, to the exact sample map of a separate continuous-time plant. The authors' numerical examples are different. The binary kernel is atomic. The calculation needs no density approximation or state-space grid.

For each start in $K_N$, exactly one applied word can keep the path safe for $N$ seconds. At each step its required bit can be realised with probability at most $1-p$, attained by sending that bit. Consequently

$$
V_N(x)=\mathbf{1}_{K_N}(x) (1-p)^N.
$$

For a positive confidence level $\epsilon$, the set of initial states meeting the threshold for safety in $Q$ is $K_N$ when $\epsilon\le (1-p)^N$ and empty otherwise. A probabilistic controlled invariant set (PCIS) must instead keep each of its own initial states inside itself at every sample with the specified probability. For $N\ge1$, positive confidence implies each point has a successor in the set. Iteration places every such point in $C$. The unique safe successor of a Cantor point is again in $C$. Hence the largest sampled $N$-step PCIS is $C$ when $\epsilon\le(1-p)^N$. Above this threshold no nonempty set qualifies. With any positive independent flip risk, safety for an infinite horizon has probability zero.

## Checks

- Run **node test.cjs** with Node.js. It reads the numerical engine directly from the HTML and checks 4,092 interval endpoints, 39,560 independent Bellman comparisons, all 64 six-bit error histories, threshold equality and continuous crossings.
- Evaluate **verify.wl** in Wolfram Language for an independent symbolic check. The zero residuals verify the ODE, initial value, general sample map and one-second update. The two-step set is $[0,1/9]\cup[2/9,1/3]\cup[2/3,7/9]\cup[8/9,1]$. For a reversed third command from 1/4, the first exit time is $2+\ln(4/3)/\ln(3)$ seconds.
- The browser computes sample membership with integer numerators and denominators. Fine bands are limited by pixel resolution. The simulation uses new random draws each time. CSV times are in seconds, probabilities are fractions and a 1 in the exit column marks a segment ending at first exit.
