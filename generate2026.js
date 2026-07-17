import fs from "fs";
import fetch from "node-fetch";

const API_ROOT = "https://api.jolpi.ca/ergast/f1/2026";

const driverProfiles = {};
const driverCareerStats = {};
const driverSeasonStats = {};
const driverFullStats = [];
const driverStats = {};

async function fetchJSON(url) {
  const res = await fetch(url);
  const text = await res.text();
  return JSON.parse(text);
}

async function buildData() {
  console.log("Fetching 2026 season...");

  // Drivers
  const driversData = await fetchJSON(`${API_ROOT}/drivers`);
  driversData.MRData.DriverTable.Drivers.forEach(d => {
    const id = d.driverId;
    driverProfiles[id] = {
      driverId: id,
      driverName: `${d.givenName} ${d.familyName}`,
      nationality: d.nationality,
      dateofbirth: d.dateOfBirth,
      permanentnumber: d.permanentNumber || null,
    };
  });

  // Results
  const resultsData = await fetchJSON(`${API_ROOT}/results`);
  resultsData.MRData.RaceTable.Races.forEach(race => {
    race.Results.forEach(result => {
      const id = result.Driver.driverId;

      // Full results log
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

      // Career stats (for 2026 only)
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

      // Season stats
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

  // Merge summary stats
  for (const id in driverCareerStats) {
    driverStats[id] = {
      ...driverProfiles[id],
      ...driverCareerStats[id],
    };
  }

  // Write files
  fs.writeFileSync("driverProfiles2.json", JSON.stringify(driverProfiles, null, 2));
  fs.writeFileSync("driverCareerStats2.json", JSON.stringify(driverCareerStats, null, 2));
  fs.writeFileSync("driverSeasonStats2.json", JSON.stringify(driverSeasonStats, null, 2));
  fs.writeFileSync("driverFullStats2.json", JSON.stringify(driverFullStats, null, 2));
  fs.writeFileSync("driverStats2.json", JSON.stringify(driverStats, null, 2));

  console.log("✅ 2026 season files generated!");
}

buildData();
