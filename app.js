// Spotify Twin Finder — V2, no dummy data
// Profiles are stored in localStorage only. Matching is done in the browser
// against the single example twin below — the one from the Spotify
// screenshot. No other twins are invented.
//
// Example twin, exactly as Spotify showed it:
//   Perth, Australia · Age 24 · Libra · Afternoon · Joined July 2016
//   Top genre: Alternative R&B
//   "You two hop from Dahi to John Martyn without missing a beat.
//    16 of your top artists are the same."
// Only Dahi and John Martyn are named in that screenshot, so only those
// two artists are listed here. Do not invent more.

const EXAMPLE_TWIN = {
  id: "perth-example",
  name: "Perth twin",
  city: "Perth",
  country: "Australia",
  age: 24,
  sign: "Libra",
  listenTime: "Afternoon",
  joined: "July 2016",
  genre: "Alternative R&B",
  artists: ["Dahi", "John Martyn"],
  note: "Example twin — from the Spotify screenshot.",
  spotifyLine: "You two hop from Dahi to John Martyn without missing a beat. 16 of your top artists are the same. And you share Alternative R&B as a top genre."
};

// The only twins to match against, for now.
const TWINS = [EXAMPLE_TWIN];

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "twin-finder-profile-v1";
const TWIN_FOUND_KEY = "twin-finder-twin-found-v1";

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

function isTwinFound(id) {
  try { return localStorage.getItem(TWIN_FOUND_KEY) === id; } catch { return false; }
}

function setTwinFound(id) {
  try {
    if (id) localStorage.setItem(TWIN_FOUND_KEY, id);
    else localStorage.removeItem(TWIN_FOUND_KEY);
  } catch {}
  updateTwinFoundUI();
  renderMatches(loadSaved());
}

function updateTwinFoundUI() {
  const found = isTwinFound(EXAMPLE_TWIN.id);
  $("twinFoundBadge").hidden = !found;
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

function setCardView(view) {
  const isTwin = view === "twin";
  $("myCardView").hidden = isTwin;
  $("twinCardView").hidden = !isTwin;
  $("tabMe").classList.toggle("active", !isTwin);
  $("tabTwin").classList.toggle("active", isTwin);
  $("tabMe").setAttribute("aria-selected", String(!isTwin));
  $("tabTwin").setAttribute("aria-selected", String(isTwin));
}

function getFilters() {
  return {
    sign: $("filterSign").value,
    genre: $("filterGenre").value,
    listenTime: $("filterListen").value,
    country: $("filterCountry").value,
    foundOnly: $("filterFoundOnly").checked
  };
}

function passesFilters(twin, filters) {
  if (filters.sign && twin.sign !== filters.sign) return false;
  if (filters.genre && normalise(twin.genre) !== normalise(filters.genre)) return false;
  if (filters.listenTime && twin.listenTime !== filters.listenTime) return false;
  if (filters.country && normalise(twin.country) !== normalise(filters.country)) return false;
  if (filters.foundOnly && !isTwinFound(twin.id)) return false;
  return true;
}

function renderMatches(me) {
  const list = $("matchList");
  list.innerHTML = "";
  const filters = getFilters();
  const visible = TWINS.filter((twin) => passesFilters(twin, filters));

  if (!visible.length) {
    const el = document.createElement("p");
    el.className = "empty-state";
    el.textContent = "No twins match those filters yet. Try widening them — or, if you’ve found your twin, tag them and filter by ‘twin found’.";
    list.appendChild(el);
    return;
  }

  const ranked = visible.map((twin) => {
    if (!me) return { twin, score: null, shared: [], parts: [] };
    return { twin, ...scoreMatch(me, twin) };
  }).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));

  ranked.forEach(({ twin, score, shared, parts }, i) => {
    const found = isTwinFound(twin.id);
    const el = document.createElement("article");
    el.className = "match-card" + (i === 0 && me ? " top" : "") + (found ? " found" : "");
    const range = twin.artists.length ? `${twin.artists[0]} → ${twin.artists[twin.artists.length - 1]}` : "";
    el.innerHTML = `
      <div class="match-score">${score === null ? "—" : score}<small> / 100</small></div>
      <h3>${twin.name} ${found ? '<span class="badge-found">★ Twin found</span>' : ""}</h3>
      <p class="match-line"><strong>${twin.city}, ${twin.country}</strong> · ${twin.age}, ${twin.sign} · listens ${twin.listenTime.toLowerCase()} · joined ${twin.joined}</p>
      <p><span class="pill">${twin.genre}</span> <span class="pill">${twin.sign}</span></p>
      <p class="muted small">${twin.note}<br />Artist range: ${range}</p>
      <p class="muted small">${twin.spotifyLine}</p>
      ${me ? `
        <p><strong>${shared.length} of your top artists are the same${shared.length ? ": " + shared.join(", ") : "."}</strong></p>
        <ul class="breakdown">${parts.map((p) => `<li>${p}</li>`).join("")}</ul>
      ` : `<p class="muted small">Save your profile to see your score and shared artists with this twin.</p>`}
      <button class="btn ${found ? "ghost" : "primary"}" type="button" data-tag-twin="${twin.id}">${found ? "Remove twin-found tag" : "Tag as twin found"}</button>
    `;
    list.appendChild(el);
  });

  // Twin-found tab connection line
  if (me) {
    const result = scoreMatch(me, EXAMPLE_TWIN);
    $("twinConnection").textContent = `Your match with this twin: ${result.score} / 100 — ${result.shared.length} shared top artist${result.shared.length === 1 ? "" : "s"}${result.shared.length ? ": " + result.shared.join(", ") : ""}.`;
  } else {
    $("twinConnection").textContent = "Save your profile to see how you match this twin.";
  }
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

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

$("twinForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const profile = profileFromForm();
  profile.joinedMonth = $("joined").value;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch {}
  renderCard(profile);
  setCardView("me");
  renderMatches(profile);
  document.getElementById("matches").scrollIntoView({ behavior: "smooth" });
});

$("viewExample").addEventListener("click", () => {
  setCardView("twin");
  document.getElementById("twinCardView").scrollIntoView({ behavior: "smooth", block: "center" });
});

$("tabMe").addEventListener("click", () => setCardView("me"));
$("tabTwin").addEventListener("click", () => setCardView("twin"));

$("matchList").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-tag-twin]");
  if (!btn) return;
  const id = btn.getAttribute("data-tag-twin");
  if (isTwinFound(id)) setTwinFound(null);
  else {
    setTwinFound(id);
    setCardView("twin");
  }
});

["filterSign", "filterGenre", "filterListen", "filterCountry", "filterFoundOnly"].forEach((id) => {
  $(id).addEventListener("change", () => renderMatches(loadSaved()));
});

$("clearFilters").addEventListener("click", () => {
  $("filterSign").value = "";
  $("filterGenre").value = "";
  $("filterListen").value = "";
  $("filterCountry").value = "";
  $("filterFoundOnly").checked = false;
  renderMatches(loadSaved());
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

const saved = loadSaved();
if (saved) { fillForm(saved); renderCard(saved); }
updateTwinFoundUI();
renderMatches(saved);
