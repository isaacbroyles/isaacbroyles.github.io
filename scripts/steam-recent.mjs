// Writes _data/steam.json with the games played on Steam in the last two weeks,
// for the cards on /now/ (_includes/steam-recent.html), and saves their cover
// images to assets/images/steam/. Runs before the build in pages.yml.
//
// STEAM_API_KEY  Steam Web API key (repository secret)
// STEAM_PROFILE  the matching profile: a profile link, custom URL name, or 17-digit ID
//
// Any failure leaves the data file out and exits 0, so the site still builds
// and deploys without the cards. Never log request URLs: they hold the key.
import { mkdir, writeFile } from "node:fs/promises";

const MAX_GAMES = 3;
const MIN_MINUTES = 30;
// App IDs that should never show on the site.
const HIDDEN = [];

const API = process.env.STEAM_API_BASE || "https://api.steampowered.com";
const STORE = process.env.STEAM_STORE_BASE || "https://store.steampowered.com";
const { STEAM_API_KEY: key, STEAM_PROFILE: profile } = process.env;

async function getJson(name, url) {
  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  } catch {
    throw new Error(`${name} could not be reached`);
  }
  if (!res.ok) throw new Error(`${name} answered ${res.status}`);
  return res.json();
}

async function steamId() {
  const name = profile.trim().replace(/\/+$/, "").split("/").pop();
  if (/^\d{17}$/.test(name)) return name;
  const query = new URLSearchParams({ key, vanityurl: name });
  const { response } = await getJson("ResolveVanityURL", `${API}/ISteamUser/ResolveVanityURL/v1/?${query}`);
  if (!response?.steamid) throw new Error("STEAM_PROFILE doesn't match a Steam profile");
  return response.steamid;
}

// The cover is optional: a card without one still renders.
async function saveCover(appid) {
  try {
    const query = new URLSearchParams({ appids: appid, filters: "basic" });
    const details = await getJson("appdetails", `${STORE}/api/appdetails?${query}`);
    const res = await fetch(details[appid].data.header_image, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok || !res.headers.get("content-type")?.startsWith("image/jpeg")) return null;
    await writeFile(`assets/images/steam/${appid}.jpg`, Buffer.from(await res.arrayBuffer()));
    return `/assets/images/steam/${appid}.jpg`;
  } catch {
    return null;
  }
}

try {
  if (!key || !profile) throw new Error("STEAM_API_KEY or STEAM_PROFILE is not set");
  const query = new URLSearchParams({ key, steamid: await steamId(), format: "json" });
  const { response } = await getJson("GetRecentlyPlayedGames", `${API}/IPlayerService/GetRecentlyPlayedGames/v1/?${query}`);
  // Steam sends an empty response when it won't share the list, and total_count: 0 when nothing was played.
  if (response?.total_count === undefined) throw new Error("Steam didn't share the recently played list");

  const recent = (response.games ?? [])
    .filter((g) => g.name && g.playtime_2weeks >= MIN_MINUTES && !HIDDEN.includes(g.appid))
    .sort((a, b) => b.playtime_2weeks - a.playtime_2weeks)
    .slice(0, MAX_GAMES);

  await mkdir("assets/images/steam", { recursive: true });
  const games = [];
  for (const g of recent) {
    games.push({
      name: g.name,
      url: `https://store.steampowered.com/app/${g.appid}/`,
      hours: Math.round(g.playtime_2weeks / 6) / 10,
      image: await saveCover(g.appid),
    });
  }

  const checked = new Date().toLocaleDateString("en-US", { dateStyle: "long", timeZone: "America/Chicago" });
  await writeFile("_data/steam.json", JSON.stringify({ checked, games }, null, 2));
  console.log(`Steam: ${games.length} game(s) written.`);
} catch (err) {
  console.log(`::warning::Steam cards skipped: ${err.message}`);
}
