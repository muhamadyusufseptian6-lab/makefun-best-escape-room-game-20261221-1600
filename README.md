# The Undelivered Room

![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![make.fun rank](https://make.fun/badge/best-escape-room-game-20261221-1600/muhamadyusufseptian6-lab/makefun-best-escape-room-game-20261221-1600/rank.svg)
![make.fun reward](https://make.fun/badge/best-escape-room-game-20261221-1600/muhamadyusufseptian6-lab/makefun-best-escape-room-game-20261221-1600/reward.svg)

**One room, three locks, one last letter.** Midnight in a night sorting
office: the door has locked itself three locks deep, and the only way out
is the chain the room itself teaches you.

## The chain

1. **Search** — the coat by the rain window still has pockets.
2. **Violet ink** — a lamp from the locked desk drawer reveals hidden ink
   on the route poster hanging in plain sight.
3. **Parcel scale** — weigh the SUN, MOON and STAR parcels; heaviest
   speaks first.
4. **Safe keypad** — the poster's two route numbers join into four digits.
5. **Seal dials** — door lock one wants the parcel seals in weight order.
6. **Triple door** — lock two wants the date in the last letter (the day
   nothing was delivered), lock three wants the heavy brass key.

A hint only unlocks after the room has stalled for 30 seconds. Miso the
office cat supervises. Escape is graded S/A/B/C on time, clicks and hints.

## Play

Static files, no build step, no network:

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Mouse clicks everything; keyboard selects inventory (1–5), types keypads,
turns dials (1–3), asks for a hint (H) and restarts (R).

## Layout

- `game/` — the playable escape room (canvas, original art and sound,
  synthesised with WebAudio; no assets, no libraries)
- `game/src/` — config / state / puzzles / render-room / render-ui /
  input / audio / shots / main, one job each
- `screenshots/` — real renders of the game (cover, start, dial panel, dawn)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`

Built for the make.fun bounty
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

---

Join make.fun with my referral: https://make.fun/?ref=515temp1
