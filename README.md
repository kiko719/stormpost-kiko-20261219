# ✉ STORM POST — Mail Through the Canyon

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/kiko719/stormpost-kiko-20261219/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/kiko719/stormpost-kiko-20261219/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

A complete, original flight game for the make.fun
["Make the best flight game" bounty](https://make.fun/bounty/best-flight-game-20261219-1200).
You fly a propeller **mail plane** through a dusk storm canyon: five
parcels, five lantern gates, one fuel tank, and gusts that shove you
toward the rock.

![Through the lantern gate](screenshots/1-play.jpg)

## How to play

- **Throttle burns fuel** (`W`/`S`): full power is fast and thirsty;
  sipping on descents is how the tank lasts 6.4 km.
- **Storm gusts** push you sideways, harder the deeper you go — bank
  into them or meet the canyon wall (below 560 m, rock wins).
- Thread **5 lantern gates** (+300 per parcel), watch the lit panel
  (**ALT / SPD / HDG / FUEL** + throttle bar) and the canyon minimap,
  then land slow and level on the **mail strip**. Fuel left is bonus.

**Controls:** `←`/`→` bank, `↑`/`↓` pitch, `W`/`S` throttle,
mouse-drag steer, `R` restart, `M` sound.

## Run it

Static files, no build step, no network requests:

```sh
cd game && python3 -m http.server 8080   # open http://localhost:8080
```

Screenshot states: `game/index.html?screen=title|play|win|loss`.
Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` writes `out/dossier.json`
via `vendor/makefun-game.ts` (kit copy, unchanged). MIT license.
