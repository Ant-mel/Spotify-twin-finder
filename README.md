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

## V1

Static site, no backend. Open `index.html` in a browser, or serve it with
any static host / GitHub Pages.

- Create your twin profile: name, city/country, birthday (age + star sign
  are worked out automatically), usual listening time, when you joined
  Spotify, top artists, top genre.
- See your Spotify-style twin card, copy it, and see ranked example matches.
- Profiles are saved in your browser only (`localStorage`).

## Next

- Real shared profiles (not just example twins) — a small backend / database.
- Spotify login to pull top artists and genre automatically.
- Messaging / connecting with a match, with privacy controls.
- Location-based matching and distance, not just same country.

## Run locally

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Not affiliated with Spotify. Spotify, Wrapped and Audio Twin are
trademarks of Spotify AB.
