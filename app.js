// Spotify Twin Finder — V1
// Profiles are stored in localStorage only. Matching is done in the browser
// against the example twins below, plus any profile saved on this device.

const EXAMPLE_TWINS = [
  {
    name: "Perth twin",
    city: "Perth",
    country: "Australia",
    age: 24,
    sign: "Libra",
    listenTime: "Afternoon",
    joined: "July 2016",
    genre: "Alternative R&B",
    artists: ["Dahi", "John Martyn", "Frank Ocean", "SZA", "Daniel Caesar", "Steve Lacy", "Kali Uchis", "James Blake", "Sampha", "FKA twigs"],
    note: "The twin from the Spotify screenshot."
  },
  {
    name: "London twin",
    city: "London",
    country: "United Kingdom",
    age: 29,
    sign: "Scorpio",
    listenTime: "Evening",
    joined: "March 2018",
    genre: "Indie",
    artists: ["John Martyn", "Nick Drake", "Bon Iver", "The National", "Fleet Foxes", "Sufjan Stevens", "Frank Ocean", "Radiohead"],
    note: "Late-night folk and indie, with a John Martyn overlap."
  },
  {
    name: "Manchester twin",
    city: "Manchester",
    country: "United Kingdom",
    age: 26,
    sign: "Gemini",
    listenTime: "Afternoon",
    joined: "November 2019",
    genre: "Alternative R&B",
    artists: ["SZA", "Daniel Caesar", "Steve Lacy", "Dahi", "Tyler, the Creator", "Kali Uchis", "Frank Ocean", "Brent Faiyaz"],
    note: "Same genre, same afternoon habit."
  },
  {
    name: "Bristol twin",
    city: "Bristol",
    country: "United Kingdom",
    age: 31,
    sign: "Libra",
    listenTime: "Morning",
    joined: "January 2015",
    genre: "Jazz",
    artists: ["John Martyn", "Chet Baker", "Miles Davis", "Kamasi Washington", "Ezra Collective", "Nubya Garcia", "Frank Ocean"],
    note: "Same star sign, very different mornings."
  }
];

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "twin-finder-profile-v1";

function starSign(month, day) {
  // Start day of each sign, in month order.
  const table = [
    [1, 20, "Aquarius"], [2, 19, "Pisces"], [3, 21, "Aries"], [4, 20, "Taurus"],
    [5, 21, "Gemini"], [6, 21, "Cancer"], [7, 23, "Leo"], [8, 23, "Virgo"],
    [9, 23, "Libra"], [10, 23, "Scorpio"], [11, 22, "Sagittarius"], [12, 22, "Capricorn"]
  ];
  for (const [m, startDay, sign] of table) {
    if (month === m && day >= startDay) return sign;
    if (month === m + 1 && day < table[m % 12][1]) return sign;
  }
  return "Capricorn";
}

function ageFromDob(dob) {
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

function formatJoined(monthValue) {
  if (!monthValue) return "—";
  const [y, m] = monthValue.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

function parseArtists(text) {
  return text.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
}

function normalise(name) {
  return name.trim().toLowerCase();
}

function scoreMatch(me, twin) {
  const shared = me.artists.filter((a) => twin.artists.some((b) => normalise(a) === normalise(b)));
  let score = 0;
  const parts = [];
  const artistPoints = Math.min(shared.length * 5, 50);
  score += artistPoints;
  parts.push(`${shared.length} shared top artist${shared.length === 1 ? "" : "s"} · +${artistPoints}`);
  if (me.genre && normalise(me.genre) === normalise(twin.genre)) {
    score += 25;
    parts.push(`Same top genre (${twin.genre}) · +25`);
  }
  if (me.listenTime && me.listenTime === twin.listenTime) {
    score += 10;
    parts.push(`Both listen in the ${twin.listenTime.toLowerCase()} · +10`);
  }
  if (typeof me.age === "number" && typeof twin.age === "number") {
    const diff = Math.abs(me.age - twin.age);
    if (diff <= 2) { score += 10; parts.push(`Close in age (${twin.age}) · +10`); }
    else if (diff <= 5) { score += 5; parts.push(`Close in age (${twin.age}) · +5`); }
  }
  if (me.country && normalise(me.country) === normalise(twin.country)) {
    score += 5;
    parts.push(`Same country · +5`);
  }
  if (me.sign && me.sign === twin.sign) {
    score += 5;
    parts.push(`Same star sign (${twin.sign}) · +5`);
  }
  return { score: Math.min(score, 100), shared, parts };
}

function renderCard(profile) {
  if (!profile) return;
  $("cardLocation").textContent = `${profile.city}, ${profile.country}`;
  $("cardAge").textContent = profile.age ?? "—";
  $("cardSign").textContent = profile.sign ?? "—";
  $("cardListen").textContent = profile.listenTime ?? "—";
  $("cardJoined").textContent = profile.joined ?? "—";
  $("cardGenre").textContent = profile.genre ?? "—";
  if (profile.artists && profile.artists.length) {
    $("cardRange").textContent = `You hop from ${profile.artists[0]} to ${profile.artists[profile.artists.length - 1]} without missing a beat.`;
  }
}

function renderMatches(me) {
  const list = $("matchList");
  list.innerHTML = "";
  const ranked = EXAMPLE_TWINS.map((twin) => {
    if (!me) return { twin, score: null, shared: [], parts: [] };
    return { twin, ...scoreMatch(me, twin) };
  }).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));

  ranked.forEach(({ twin, score, shared, parts }, i) => {
    const el = document.createElement("article");
    el.className = "match-card" + (i === 0 && me ? " top" : "");
    const range = twin.artists.length ? `${twin.artists[0]} → ${twin.artists[twin.artists.length - 1]}` : "";
    el.innerHTML = `
      <div class="match-score">${score === null ? "—" : score}<small> / 100</small></div>
      <h3>${twin.name}</h3>
      <p class="match-line"><strong>${twin.city}, ${twin.country}</strong> · ${twin.age}, ${twin.sign} · listens ${twin.listenTime.toLowerCase()} · joined ${twin.joined}</p>
      <p><span class="pill">${twin.genre}</span></p>
      <p class="muted small">${twin.note}<br />Artist range: ${range}</p>
      ${me ? `
        <p><strong>${shared.length} of your top artists are the same${shared.length ? ": " + shared.join(", ") : "."}</strong></p>
        <ul class="breakdown">${parts.map((p) => `<li>${p}</li>`).join("")}</ul>
      ` : `<p class="muted small">Save your profile to see your score and shared artists with this twin.</p>`}
    `;
    list.appendChild(el);
  });
}

function profileFromForm() {
  const dob = $("dob").value;
  const birth = dob ? new Date(dob) : null;
  return {
    name: $("displayName").value.trim(),
    city: $("city").value.trim(),
    country: $("country").value.trim(),
    dob,
    age: birth ? ageFromDob(dob) : null,
    sign: birth ? starSign(birth.getMonth() + 1, birth.getDate()) : null,
    listenTime: $("listenTime").value,
    joined: formatJoined($("joined").value),
    artists: parseArtists($("topArtists").value),
    genre: $("topGenre").value
  };
}

function fillForm(profile) {
  $("displayName").value = profile.name || "";
  $("city").value = profile.city || "";
  $("country").value = profile.country || "";
  $("dob").value = profile.dob || "";
  $("listenTime").value = profile.listenTime || "";
  $("joined").value = profile.joinedMonth || "";
  $("topArtists").value = (profile.artists || []).join("\n");
  $("topGenre").value = profile.genre || "";
}

$("twinForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const profile = profileFromForm();
  profile.joinedMonth = $("joined").value;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch {}
  renderCard(profile);
  renderMatches(profile);
  document.getElementById("matches").scrollIntoView({ behavior: "smooth" });
});

$("loadExample").addEventListener("click", () => {
  fillForm({
    name: "Antonis",
    city: "Perth",
    country: "Australia",
    dob: "2002-10-05",
    listenTime: "Afternoon",
    joinedMonth: "2016-07",
    artists: ["Dahi", "John Martyn", "Frank Ocean", "SZA", "Daniel Caesar", "Steve Lacy", "Kali Uchis", "James Blake", "Sampha", "FKA twigs"],
    genre: "Alternative R&B"
  });
  $("twinForm").requestSubmit();
});

$("copyCard").addEventListener("click", async () => {
  const saved = loadSaved();
  if (!saved) { $("copyStatus").textContent = "Save your profile first, then copy it."; return; }
  const text = `My audio twin is close to ${saved.city}, ${saved.country}. Age ${saved.age}, ${saved.sign}, usually listens ${saved.listenTime}, joined Spotify ${saved.joined}. Top genre: ${saved.genre}. ${saved.artists.length} top artists, from ${saved.artists[0]} to ${saved.artists[saved.artists.length - 1]}.`;
  try {
    await navigator.clipboard.writeText(text);
    $("copyStatus").textContent = "Copied — paste it anywhere.";
  } catch {
    $("copyStatus").textContent = text;
  }
});

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

const saved = loadSaved();
if (saved) { fillForm(saved); renderCard(saved); }
renderMatches(saved);
