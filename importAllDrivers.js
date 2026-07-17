const { Client } = require("pg");
const fs = require("fs");
const path = require("path");

const client = new Client({
  user: "sanjaykumar", // your DB role
  host: "localhost",
  database: "f1db",
  port: 5432,
});

async function importDriverJSON(filePath) {
  const data = JSON.parse(fs.readFileSync(filePath));
  const races = data.MRData.RaceTable.Races;

  for (const race of races) {
    for (const r of race.Results) {
      await client.query(`
        INSERT INTO custom_results
        (season, round, raceName, circuitName, driverId, driverCode, driverName,
         constructorName, grid, position, points, status, laps, time, fastestLapTime)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
      `, [
        race.season,
        race.round,
        race.raceName,
        race.Circuit.circuitName,
        r.Driver.driverId,
        r.Driver.code,
        `${r.Driver.givenName} ${r.Driver.familyName}`,
        r.Constructor.name,
        parseInt(r.grid),
        parseInt(r.position),
        parseFloat(r.points),
        r.status,
        parseInt(r.laps),
        r.Time?.time || null,
        r.FastestLap?.Time?.time || null
      ]);
    }
  }
}

async function run() {
  await client.connect();

  const dir = path.join(__dirname, "data"); // points to F1VisionX/data
  const files = fs.readdirSync(dir).filter(f => f.endsWith(".json"));

  for (const file of files) {
    console.log("Importing:", file);
    await importDriverJSON(path.join(dir, file));
  }

  await client.end();
  console.log("✅ Imported all driver JSON files");
}

run();
