![Windrift Deck](assets/banner.svg)

**▶ [Play free](https://games.sensicode99.com/fonlytable/)** · 📱 Mobile ready · [All SensiCode99 games](https://games.sensicode99.com)

# 🌅 Windrift Deck

A host-stand game on a rooftop deck over the beach. Golden hour, string
lights, a live band in the corner — and a full book. Walk-ins climb the
stairs all night, reservations ping in through **Resy**, and you seat
every party at one of your **ten tables** before they give up and walk.

**Play it here: [games.sensicode99.com/fonlytable](https://games.sensicode99.com/fonlytable/)**

> Formerly "FonlyTable" — the name changed, nothing else did. The game's
> stats, leaderboard board and save data still run under the original
> `fonlytable` id, so every score carries over.

## How to play

- **The night:** service runs **5:00 PM → 10:00 PM**. Your score is
  **covers** — total guests seated.
- **At the door:** parties arrive as little people and queue by the host
  stand. Tap a party in the door list to select it, then tap a free table
  that fits. They walk the deck to their table and sit down.
- **Tables:** ten of them — three 2-tops, three 4-tops, two 6-tops and
  two 8-tops. A party only fits a table with capacity ≥ its size.
  **Exact-size tables are perfect fits** and earn a ⭐.
- **Resy bookings:** the book is all Resy. New bookings ping in during
  service ("🔔 Resy: party of 4 — 7:30 PM") — **ADD** them to the book or
  **NO** to decline. Guests will tell you they booked on Resy.
- **Walk-ins** seat the same way, but if they give up waiting they just
  leave — no penalty.
- **The bar:** four stools along the top right of the deck, for
  **parties of 1 only**. Select a solo at the door and tap the bar to
  offer them a stool — but it's a **coin flip**: half the time they sit
  (an exact fit, ⭐ +1 cover), half the time they say *"no thank you"*
  and **walk out on the spot**. Solos only ever arrive as walk-ins, so a
  refusal never costs a strike — you just lose the guest. A seated solo
  stays a little shorter than a table party, and the stool frees itself
  when they leave — **no bussing at the bar**, the bartender wipes it.
  Solos can still take a regular table instead, the safe play.
- **Pause:** the ⏸ button (top right), **P** or **Esc** freezes service
  exactly — clock, patience and dining timers all hold. The game also
  auto-pauses when the tab loses focus.
- **Strikes:** a Resy party that waits too long walks out and costs a
  strike. **Three strikes ends service early.**
- **Bussing:** when a party finishes, its table goes dirty (🍽️ BUS ME).
  Tap it to clear it for the next party.
- When the night ends, a top score can be saved to the global
  leaderboard under your members-club name.

## Controls summary

| Action | Desktop | Mobile |
| --- | --- | --- |
| Select a party | Click its row in the door list | Tap its row |
| Seat the party | Click a free table that fits | Tap a free table |
| Offer a solo the bar | Click the bar (top right) with a party of 1 selected | Tap the bar with a party of 1 selected |
| Bus a dirty table | Click the table | Tap the table |
| Pause / resume | **P** / **Esc**, or the ⏸ button | ⏸ button |
| Accept / decline a Resy booking | Click **ADD** / **NO** | Tap **ADD** / **NO** |
| Start / next service | Click the button, or **Space** | Tap the button |
| Mute / unmute the band | **M** key, or the 🔊 button | 🔊 button |

## The scene

Pure canvas: a sunset gradient over the ocean, the beach below the
railing, wooden deck boards, twinkling string lights, and a three-piece
band on a little stage (singer, guitar, sax — they sway, and the game's
lounge soundtrack is them playing). Every party is a little figure that
walks in, waits, walks to its table, and walks out.

## Tech note

One self-contained `index.html`: vanilla JavaScript and a `<canvas>`
stage, plus a fully synthesized WebAudio lounge soundtrack (80 BPM in
B♭ — Rhodes pad, walking bass, brushed 2 & 4, and a telephone-bell chime
when a Resy booking pings in; mute persists in `localStorage`). Zero
external assets, no build step, no dependencies — works fully offline,
just open the file in a browser. The menu is drawn on the canvas and
stays readable on small screens, and every control is tap-friendly.

The tracker/leaderboard id remains `fonlytable` (display name only
changed to Windrift Deck), so stats and board entries are continuous
with the game's first release.

## License

MIT. Copyright (c) 2026 SensiCode99.

An original game — the Hospitality Series' host-stand entry, built from
real restaurant-door life.
