const { Client } = require("pg");
const fs = require("fs");
const path = require("path");

const client = new Client({
  user: "sanjaykumar",
  host: "localhost",
  database: "f1db",
  port: 5432,
});

// Get driver profile (Ergast + custom)
async function getDriverProfile(driverRef) {
  const ergastRes = await client.query(`
    SELECT driverref as driverId, code as driverCode,
           forename || ' ' || surname as driverName,
           nationality, dob as dateOfBirth, number as permanentNumber
    FROM drivers
    WHERE driverref = $1
  `, [driverRef]);

  if (ergastRes.rows.length > 0) return ergastRes.rows[0];

  const customRes = await client.query(`
    SELECT driverId, driverCode, driverName
    FROM custom_results
    WHERE driverId = $1
    LIMIT 1
  `, [driverRef]);
  return customRes.rows[0] || null;
}

// Get all race results
async function getDriverResults(driverRef) {
// Ergast results (1950–2023)
const ergastRes = await client.query(`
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
  WHERE d.driverref = $1
  ORDER BY r.year, r.round
`, [driverRef]);


  const customRes = await client.query(`
    SELECT season, round, raceName, circuitName,
           driverId, driverCode, driverName,
           constructorName, grid, position, points,
           status, laps, time, fastestLapTime
    FROM custom_results
    WHERE driverId = $1
    ORDER BY season, round
  `, [driverRef]);

  return [...ergastRes.rows, ...customRes.rows];
}

// Championship history
async function getChampionshipHistory(driverRef) {
  const ergastRes = await client.query(`
    SELECT DISTINCT r.year
    FROM driverstandings ds
    JOIN drivers d ON ds.driverid = d.driverid
    JOIN races r ON ds.raceid = r.raceid
    WHERE d.driverref = $1
      AND ds.position = 1
      AND ds.raceid = (
        SELECT MAX(r2.raceid) FROM races r2 WHERE r2.year = r.year
      )
    ORDER BY r.year
  `, [driverRef]);

  const ergastYears = ergastRes.rows.map(r => r.year);

  const customRes = await client.query(`
    SELECT season FROM custom_champions WHERE driverId = $1
  `, [driverRef]);

  const customYears = customRes.rows.map(r => r.season);

  return [...ergastYears, ...customYears];
}


// Career stats
function computeCareerStats(results) {
  const starts = results.length;
  const wins = results.filter(r => r.position == 1).length;
  const podiums = results.filter(r => r.position <= 3).length;
  const points = results.reduce((sum, r) => sum + Number(r.points || 0), 0);

  return { starts, wins, podiums, points };
}

// Season stats
function computeSeasonStats(results) {
  const bySeason = {};
  for (const r of results) {
    if (!bySeason[r.season]) {
      bySeason[r.season] = { starts: 0, wins: 0, podiums: 0, points: 0 };
    }
    bySeason[r.season].starts++;
    if (r.position == 1) bySeason[r.season].wins++;
    if (r.position <= 3) bySeason[r.season].podiums++;
    bySeason[r.season].points += Number(r.points || 0);
  }
  return bySeason;
}

// Generate stats JSON
async function generateStats() {
  await client.connect();

  const ergastDrivers = await client.query(`SELECT driverref FROM drivers`);
  const customDrivers = await client.query(`SELECT DISTINCT driverId FROM custom_results`);

  const driverRefs = [
    ...new Set([
      ...ergastDrivers.rows.map(d => d.driverref),
      ...customDrivers.rows.map(d => d.driverid)
    ])
  ];

  const stats = {};

  for (const driverRef of driverRefs) {
    const profile = await getDriverProfile(driverRef);
    const results = await getDriverResults(driverRef);
    const championships = await getChampionshipHistory(driverRef);
    const careerStats = computeCareerStats(results);
    const seasonStats = computeSeasonStats(results);

    stats[driverRef] = {
      profile,
      championships,
      results,
      careerStats,
      seasonStats
    };
  }

  fs.writeFileSync(
    path.join(__dirname, "driverStats.json"),
    JSON.stringify(stats, null, 2)
  );

  await client.end();
  console.log("✅ Stats generated: driverStats.json");
}

generateStats();
