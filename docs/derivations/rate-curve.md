# How the pitch rate curve is built

This file records how I got from "what does the pitch stick do?" to the formula in `applyRateCurve`, in the order I discovered it. Wrong attempts are kept on purpose: each one creates the question that the next step answers. Lessons should follow the same order.

Related decision: [C6 in DECISIONS.md](../../DECISIONS.md)

---

## Symbols

| Symbol | Meaning | In code |
|---|---|---|
| `x` | Stick position, −1 to 1, 0 at center | `stick` |
| `R` | Turn rate at full stick | `maxRate` |
| `S` | Slope of the curve at center | `centerSensitivity` |
| `e` | Shape of the middle, 0 to 1. Not Euler's number | `expo` |

Examples use deg/s because they are easy to read. The engine uses rad/s; the conversion is in `defaultParams` (A5).

---

## 1. What does the stick control?

**First guess:** the stick sets the angle, linearly, with 90° at each end.

I checked it against the Betaflight docs and in a simulator:

| Mode | The stick sets | When released |
|---|---|---|
| Angle | The tilt angle, up to a limit | Levels itself |
| Horizon | A mix: like Angle near center, like Acro near the ends | Levels itself |
| Acro (default) | The **turn rate**, with no angle limit | Keeps its angle |

So in Acro, center does not mean "level". It means "not turning".

> **Ask the reader:** you tilt the nose and let go of the stick. What does the drone do?

## 2. What do I want from the curve?

- Center gives exactly 0. Otherwise the drone turns with no hands on the stick, so there is no constant term.
- Pulling is the mirror image of pushing: `f(−x) = −f(x)`.
- Soft near center, fast near the ends.

There is no `mid` setting like in the throttle curve. Hover throttle is different for every drone, but "not turning" is always at center.

**First tries:**

- `x³ / R`: wrong direction. A bigger rate makes the drone slower.
- `x²`: gives a positive result for both directions, so it breaks the mirror rule. (`x·|x|` would fix it, as in the drag formula.)

## 3. Racing x, x² and x³

**Value:** between 0 and 1, `x` is always the largest and `x³` the smallest. They meet at 1.

| x | x | x² | x³ |
|---|---|---|---|
| 0.1 | 0.1 | 0.01 | 0.001 |
| 0.5 | 0.5 | 0.25 | 0.125 |
| 1 | 1 | 1 | 1 |

**Slope:** what the pilot feels. The slopes are `1`, `2x` and `3x²`, and the order changes three times:

| Range | Fastest | Middle | Slowest |
|---|---|---|---|
| 0 to 0.5 | x | x² | x³ |
| 0.5 to 0.577 | x² | x | x³ |
| 0.577 to 0.667 | x² | x³ | x |
| 0.667 to 1 | x³ | x² | x |

`x³` starts last and finishes fastest. That is the "soft center, fast end" shape.

> **Ask the reader:** at which stick position does x³ start to grow faster than x?

## 4. One setting is not enough

**Try:** the same `R` in front of every term. Making the end faster also makes the center harder.

**What I had missed:** at `x = 0` the slopes of `x²` and `x³` are 0, but the slope of `x` is 1. The coefficient of `x` alone decides how the center feels.

**Try:** `x / R`, so a bigger rate softens the center. With R = 700, a 10% stick gives 0.00014 deg/s. That is not soft, it is dead. It also ties the center to the end.

A racer and a freestyle pilot can want the same maximum rate with a different center. So there must be two settings: `S` for the center, `R` for the end. `x` and `x³` are enough, and both keep the mirror rule.

## 5. Making the end land on R

**Try:** `f(x) = R·x³ + S·x`. With S = 100 and R = 700, full stick gives 800.

The `x` term already brings 100, so `x³` must bring 600:

```
ratio = what I want / what I have = (R − S) / R
R · (R − S) / R = R − S

f(x) = S·x + (R − S)·x³
```

`S` is a slope, not a speed, like a price per kilo. S = 100 does not mean 100 deg/s at center; it means about 10 deg/s at 10% stick.

> **Ask the reader:** set S = R. What shape is the curve?

## 6. How large can S be?

With S = 1400 and R = 700 the curve goes up and comes back down:

| x | 0.5 | 0.8 | 0.9 | 1 |
|---|---|---|---|---|
| f(x) | 612.5 | 761.6 | 749.7 | 700 |

The pilot pushes further and the drone turns slower. The reason is `R − S = −700`: the `x³` term now pulls down, and it wins near the end.

The peak is where the slope is 0. It must not be inside the stick range:

```
f'(x) = S + 3(R − S)·x²
f'(1) ≥ 0    =>    3R − 2S ≥ 0    =>    S ≤ 1.5·R
```

- If the two coefficients have the same sign, the slope is never 0, so there is no peak at all.
- If they have opposite signs, there is one peak and one dip, mirrored around 0.

S = 1.5·R is not the best curve. It is the edge of the broken ones: completely flat at full stick.

## 7. Same center, same end, different middle

Two pilots both want S = 100 and R = 700. At half stick one is happy with 125, the other wants 80. Two settings cannot do that.

At half stick `100·x` gives 50 and `600·x³` gives 75. I may not touch the center (100) or the end (600). I need a term that is still 600 at full stick but smaller at half stick, so something that starts even later than `x³`. `x⁴` breaks the mirror rule, so it is `x⁵`.

The two terms **share** the 600:

| | x = 0.5 | x = 1 |
|---|---|---|
| All in x³ | 75 | 600 |
| All in x⁵ | 18.75 | 600 |
| Needed | 30 | 600 |

One number between 0 and 1 sets the share: `e` for `x⁵`, `1 − e` for `x³`. A larger `e` softens the middle, the same direction as throttle expo. The second pilot needs e = 0.8:

```
120 · 0.125 + 480 · 0.03125 = 15 + 15 = 30        50 + 30 = 80
```

Each new odd power would give one more setting (x⁷, x⁹, ...). Three are enough: center, end, middle.

## 8. The limit again, simpler

With `x⁵` the old limit no longer holds, and the exact one depends on `e`. The way out is the "same sign" idea from step 6:

```
f'(x) = S + 3(1 − e)(R − S)·x² + 5e(R − S)·x⁴
```

`x²` and `x⁴` are never negative. If no coefficient is negative either, the slope cannot be negative. That needs only:

```
S ≤ R    and    0 ≤ e ≤ 1
```

It is stricter than necessary, but it is one line and it is always true.

## 9. Result

```
f(x) = S·x + (R − S)·[(1 − e)·x³ + e·x⁵]
```

| x (S = 100, R = 700) | e = 0 | e = 0.8 |
|---|---|---|
| 0 | 0 | 0 |
| 0.5 | 125 | 80 |
| 1 | 700 | 700 |
| −0.5 | −125 | −80 |

**Compared with Betaflight Actual Rates** (`src/main/fc/rc.c`), looked up after finding the formula:

- Same structure: a center slope plus a shared `R − S`.
- Different powers: `x·|x|` and `x⁵·|x|` instead of `x³` and `x⁵`. With S = 70, R = 670 and no expo, half stick gives 185 deg/s there and 110 here.
- Same limit, written as `MAX(0, R − S)`. It does not report an error; the curve becomes a straight line that ends at `S`. This engine throws instead.

## Next question

The stick now gives a turn **rate**. `State` holds an **angle**. What connects them?
