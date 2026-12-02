# Spotify Twin Finder

Find the person who listens like you — based on the details Spotify gives
you for your audio twin.

## What it is

Spotify Wrapped tells you things like:

> Your audio twin is close to **Perth, Australia**
> Age **24** · Star sign **Libra** · Usually listens **Afternoon** · Joined Spotify **July 2016**
>
> You two hop from **Dahi** to **John Martyn** without missing a beat.
> **16 of your top artists are the same.** And you share **Alternative R&B** as a top genre.

Twin Finder turns those clues into a profile, then matches you with other
people on:

- shared top artists (counts most — up to 50 points)
- same top genre (+25)
- same usual listening time (+10)
- close in age (+5–10)
- same country (+5) and same star sign (+5)

Score is out of 100, with the breakdown shown so you can see *why*
someone is your twin.

## The example twin — no dummy data

There is exactly one twin listed, and it is the one from the Spotify
screenshot above. No other twins are invented.

- Perth, Australia · 24 · Libra · Afternoon · July 2016 · Alternative R&B
- Artists named in the screenshot: Dahi, John Martyn only. The full
  top-artist list was not shown, so no other artists are listed for
  this twin.

## V2 — search, filters, twin found

Static site, no backend. Open `index.html` in a browser, or serve it with
any static host / GitHub Pages.

- Create your twin profile: name, city/country, birthday (age + star sign
  are worked out automatically), usual listening time, when you joined
  Spotify, top artists, top genre.
- Switch between **My profile** and **Twin found** on the twin card.
- Tag a match as **Twin found** — the tag is saved in your browser, shows
  as a badge on the match and on the Twin found card, and can be removed.
- Search with filters: star sign (all 12), top genre, usual listening
  time, country, and “show only twins I’ve tagged as found”.
- See your Spotify-style twin card, copy it, and see your match score
  against the example twin.
- Profiles are saved in your browser only (`localStorage`).

## Next

- Real shared profiles (not just the example twin) — a small backend /
  database, so filters have real people to search.
- Spotify login to pull top artists and genre automatically.
- Messaging / connecting with a match, with privacy controls.
- Location-based matching and distance, not just same country.

## Run locally

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Live: https://ant-mel.github.io/Spotify-twin-finder/

Not affiliated with Spotify. Spotify, Wrapped and Audio Twin are
trademarks of Spotify AB.
