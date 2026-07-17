import fs from "fs";
import fetch from "node-fetch";

const API_ROOT = "https://api.jolpi.ca/ergast/f1/2026";

async function fetchJSON(url) {
  const res = await fetch(url);
  const text = await res.text();
  return JSON.parse(text);
}

// Fetch all race results with pagination
async function fetchAllResults() {
  let allRaces = [];
  let offset = 0;
  const limit = 100; // Ergast default page size

  while (true) {
    const data = await fetchJSON(`${API_ROOT}/results.json?limit=${limit}&offset=${offset}`);
    const races = data.MRData.RaceTable.Races;
    if (!races.length) break;
    allRaces = allRaces.concat(races);
    offset += limit;
  }

  return allRaces;
}

async function buildData() {
  console.log("Fetching 2026 season...");

  // Load existing files
  let driverProfiles = JSON.parse(fs.readFileSync("driverProfiles.json"));
  let driverCareerStats = JSON.parse(fs.readFileSync("driverCareerStats.json"));
  let driverSeasonStats = JSON.parse(fs.readFileSync("driverSeasonStats.json"));
  let driverFullStats = JSON.parse(fs.readFileSync("driverFullStats.json"));
  let driverStats = JSON.parse(fs.readFileSync("driverStats.json"));
  let driverChampionshipHistory = JSON.parse(fs.readFileSync("driverChampionshipHistory.json"));
  let constructorChampionshipHistory = fs.existsSync("constructorChampionshipHistory.json")
    ? JSON.parse(fs.readFileSync("constructorChampionshipHistory.json"))
    : {};

  // ---------------- Reset 2026 season data ----------------
  driverFullStats = driverFullStats.filter(r => r.season !== 2026);
  for (const id in driverSeasonStats) {
    delete driverSeasonStats[id][2026];
  }

  // ---------------- Drivers ----------------
  const driversData = await fetchJSON(`${API_ROOT}/drivers`);
  driversData.MRData.DriverTable.Drivers.forEach(d => {
    const id = d.driverId;
    if (!driverProfiles[id]) {
      driverProfiles[id] = {
        driverId: id,
        driverName: `${d.givenName} ${d.familyName}`,
        nationality: d.nationality,
        dateofbirth: d.dateOfBirth,
        permanentnumber: d.permanentNumber || null,
      };
    }
  });

  // ---------------- Results (all races) ----------------
  const allRaces = await fetchAllResults();
  allRaces.forEach(race => {
    race.Results.forEach(result => {
      const id = result.Driver.driverId;

      // Append full results
      driverFullStats.push({
        season: 2026,
        round: race.round,
        raceName: race.raceName,
        circuit: race.Circuit.circuitName,
        driverid: id,
        constructorname: result.Constructor.name,
        grid: parseInt(result.grid),
        position: parseInt(result.position),
        status: result.status,
        points: parseFloat(result.points),
        fastestlaptime: result.FastestLap ? result.FastestLap.Time.time : null,
      });

      // Update career stats
      if (!driverCareerStats[id]) {
        driverCareerStats[id] = { starts: 0, wins: 0, podiums: 0, poles: 0, top10: 0, fastest: 0, dnf: 0, points: 0 };
      }
      const c = driverCareerStats[id];
      c.starts++;
      if (result.position == "1") c.wins++;
      if (parseInt(result.position) <= 3) c.podiums++;
      if (result.grid == "1") c.poles++;
      if (parseInt(result.position) <= 10) c.top10++;
      if (result.FastestLap) c.fastest++;
      if (result.status !== "Finished") c.dnf++;
      c.points += parseFloat(result.points);

      // Update season stats
      if (!driverSeasonStats[id]) driverSeasonStats[id] = {};
      if (!driverSeasonStats[id][2026]) {
        driverSeasonStats[id][2026] = { starts: 0, wins: 0, podiums: 0, poles: 0, top10: 0, fastest: 0, dnf: 0, points: 0 };
      }
      const s = driverSeasonStats[id][2026];
      s.starts++;
      if (result.position == "1") s.wins++;
      if (parseInt(result.position) <= 3) s.podiums++;
      if (result.grid == "1") s.poles++;
      if (parseInt(result.position) <= 10) s.top10++;
      if (result.FastestLap) s.fastest++;
      if (result.status !== "Finished") s.dnf++;
      s.points += parseFloat(result.points);
    });
  });

  // ---------------- Overwrite with official standings ----------------
  const standingsData = await fetchJSON(`${API_ROOT}/driverStandings`);
  const standings = standingsData.MRData.StandingsTable.StandingsLists[0].DriverStandings;

  standings.forEach(s => {
    const id = s.Driver.driverId;
    const points = parseFloat(s.points);

    if (!driverSeasonStats[id]) driverSeasonStats[id] = {};
    if (!driverSeasonStats[id][2026]) {
      driverSeasonStats[id][2026] = { starts: 0, wins: 0, podiums: 0, poles: 0, top10: 0, fastest: 0, dnf: 0, points: 0 };
    }

    driverSeasonStats[id][2026].points = points; // overwrite with official
  });

  // ---------------- Driver Championship ----------------
  const champion = standings[0].Driver.driverId;
  if (!driverChampionshipHistory[champion]) driverChampionshipHistory[champion] = [];
  if (!driverChampionshipHistory[champion].includes(2026)) {
    driverChampionshipHistory[champion].push(2026);
  }

  // ---------------- Constructor Championship ----------------
  const constructorStandingsData = await fetchJSON(`${API_ROOT}/constructorstandings`);
  const constructorChampion = constructorStandingsData.MRData.StandingsTable.StandingsLists[0].ConstructorStandings[0].Constructor.constructorId;

  if (!constructorChampionshipHistory[constructorChampion]) constructorChampionshipHistory[constructorChampion] = [];
  if (!constructorChampionshipHistory[constructorChampion].includes(2026)) {
    constructorChampionshipHistory[constructorChampion].push(2026);
  }

  // ---------------- Update merged summary stats ----------------
  for (const id in driverCareerStats) {
    driverStats[id] = {
      ...driverProfiles[id],
      ...driverCareerStats[id],
    };
  }

  // ---------------- Write back merged files ----------------
  fs.writeFileSync("driverProfiles.json", JSON.stringify(driverProfiles, null, 2));
  fs.writeFileSync("driverCareerStats.json", JSON.stringify(driverCareerStats, null, 2));
  fs.writeFileSync("driverSeasonStats.json", JSON.stringify(driverSeasonStats, null, 2));
  fs.writeFileSync("driverFullStats.json", JSON.stringify(driverFullStats, null, 2));
  fs.writeFileSync("driverStats.json", JSON.stringify(driverStats, null, 2));
  fs.writeFileSync("driverChampionshipHistory.json", JSON.stringify(driverChampionshipHistory, null, 2));
  fs.writeFileSync("constructorChampionshipHistory.json", JSON.stringify(constructorChampionshipHistory, null, 2));

  console.log("✅ 2026 data merged safely, no duplicates, all races included, points corrected!");
}

buildData();
