const { Client } = require("pg");
const fs = require("fs");
const path = require("path");

const client = new Client({
  user: "sanjaykumar",
  host: "localhost",
  database: "f1db",
  port: 5432,
});

// Utility functions
function computeCareerStats(results, championships) {
  const starts = results.length;
  const wins = results.filter(r => r.position == 1).length;
  const podiums = results.filter(r => r.position <= 3).length;
  const poles = results.filter(r => r.grid == 1).length;
  const top10 = results.filter(r => r.position && r.position <= 10).length;
  const fastest = results.filter(r => r.fastestlaptime).length;
  const dnf = results.filter(r => r.status && r.status.toLowerCase() !== "finished").length;
  const points = results.reduce((sum, r) => sum + Number(r.points || 0), 0);
 // NEW: Sprint Wins
  const sprintWins = results.filter(r => r.position == 1 && r.raceType === "Sprint").length;

  return { starts, wins, podiums, poles, top10, fastest, dnf, points, championships, sprintWins };
}



function computeSeasonStats(results) {
  const bySeason = {};
  for (const r of results) {
    if (!bySeason[r.season]) {
      bySeason[r.season] = { starts: 0, wins: 0, podiums: 0, poles: 0, top10: 0, fastest: 0, dnf: 0, points: 0 };
    }
    bySeason[r.season].starts++;
    if (r.position == 1) bySeason[r.season].wins++;
    if (r.position <= 3) bySeason[r.season].podiums++;
    if (r.grid == 1) bySeason[r.season].poles++;
    if (r.position && r.position <= 10) bySeason[r.season].top10++;
    if (r.fastestlaptime) bySeason[r.season].fastest++;
    if (r.status && r.status.toLowerCase() !== "finished") bySeason[r.season].dnf++;
    bySeason[r.season].points += Number(r.points || 0);
  }
  return bySeason;
}



async function generateAll() {
  await client.connect();

  // ---------------- Driver Profiles ----------------
  const ergastDrivers = await client.query(`
    SELECT driverref as driverId, code as driverCode,
           forename || ' ' || surname as driverName,
           nationality, dob as dateOfBirth, number as permanentNumber
    FROM drivers
  `);
  const customDrivers = await client.query(`
    SELECT DISTINCT driverId, driverCode, driverName
    FROM custom_results
  `);
  const profiles = {};
  for (const d of ergastDrivers.rows) profiles[d.driverid] = d;
  for (const d of customDrivers.rows) if (!profiles[d.driverid]) profiles[d.driverid] = d;
  fs.writeFileSync(path.join(__dirname, "driverProfiles.json"), JSON.stringify(profiles, null, 2));
  console.log("✅ driverProfiles.json updated");

  // ---------------- Championship History ----------------
  const ergastChampions = await client.query(`
    SELECT d.driverref as driverId, r.year
    FROM driverstandings ds
    JOIN drivers d ON ds.driverid = d.driverid
    JOIN races r ON ds.raceid = r.raceid
    WHERE ds.position = 1
      AND ds.raceid = (SELECT MAX(r2.raceid) FROM races r2 WHERE r2.year = r.year)
  `);
  const customChampions = await client.query(`SELECT driverId, season as year FROM custom_champions`);
  const history = {};
  for (const row of ergastChampions.rows) {
    if (!history[row.driverid]) history[row.driverid] = [];
    history[row.driverid].push(row.year);
  }
  for (const row of customChampions.rows) {
    if (!history[row.driverid]) history[row.driverid] = [];
    history[row.driverid].push(row.year);
  }
  fs.writeFileSync(path.join(__dirname, "driverChampionshipHistory.json"), JSON.stringify(history, null, 2));
  console.log("✅ driverChampionshipHistory.json updated");

  // ---------------- Full Stats ----------------
  const ergastResults = await client.query(`
    SELECT r.year as season, r.round, r.name as raceName, c.name as circuitName,
           d.driverref as driverId, d.code as driverCode,
           d.forename || ' ' || d.surname as driverName,
           cons.name as constructorName,
           rs.grid, rs.position, rs.points, s.status,
           rs.laps, rs.milliseconds, rs.time,
           rs.rank as fastestLapRank,
           rs.fastestlap as fastestLap,
           rs.fastestlaptime as fastestLapTime,
           rs.fastestlapspeed as fastestLapSpeed
    FROM results rs
    JOIN races r ON rs.raceid = r.raceid
    JOIN circuits c ON r.circuitid = c.circuitid
    JOIN drivers d ON rs.driverid = d.driverid
    JOIN constructors cons ON rs.constructorid = cons.constructorid
    JOIN status s ON rs.statusid = s.statusid
    ORDER BY r.year, r.round
  `);
  const customResults = await client.query(`SELECT * FROM custom_results ORDER BY season, round`);
  const fullStats = [...ergastResults.rows, ...customResults.rows];
  fs.writeFileSync(path.join(__dirname, "driverFullStats.json"), JSON.stringify(fullStats, null, 2));
  console.log("✅ driverFullStats.json updated");

  // ---------------- Career Stats ----------------
  const allResults = [...ergastResults.rows, ...customResults.rows];
  const careerStats = {};
  for (const r of allResults) {
    if (!careerStats[r.driverid]) careerStats[r.driverid] = [];
    careerStats[r.driverid].push(r);
  }
  const careerStatsFinal = {};
  for (const driverId in careerStats) {
    careerStatsFinal[driverId] = computeCareerStats(careerStats[driverId]);
  }
  fs.writeFileSync(path.join(__dirname, "driverCareerStats.json"), JSON.stringify(careerStatsFinal, null, 2));
  console.log("✅ driverCareerStats.json updated");

  // ---------------- Season Stats ----------------
  const seasonStats = {};
  for (const r of allResults) {
    if (!seasonStats[r.driverid]) seasonStats[r.driverid] = [];
    seasonStats[r.driverid].push(r);
  }
  const seasonStatsFinal = {};
  for (const driverId in seasonStats) {
    seasonStatsFinal[driverId] = computeSeasonStats(seasonStats[driverId]);
  }
  fs.writeFileSync(path.join(__dirname, "driverSeasonStats.json"), JSON.stringify(seasonStatsFinal, null, 2));
  console.log("✅ driverSeasonStats.json updated");

  await client.end();
  console.log("🎉 All driver JSON files regenerated successfully!");
}

generateAll();
