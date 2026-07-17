const fs = require("fs");
const fetch = require("node-fetch");

// Only include current teams
const currentTeams = [
  "ferrari",
  "mercedes",
  "red_bull",
  "mclaren",
  "aston_martin",
  "alpine",
  "williams",
  "haas",
  "audi",
  "rb",
  "cadillac"
];

// Load driverFullStats.json (race-by-race results)
const fullData = JSON.parse(fs.readFileSync("driverFullStats.json"));

const teamProfiles = {};
const teamCareerStats = {};
const teamSeasonStats = {};
const teamDetails = {};

async function getWikiSummary(teamName) {
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(teamName)}`;
    const res = await fetch(url);
    if (!res.ok) return "";
    const data = await res.json();
    return data.extract || "";
  } catch {
    return "";
  }
}

async function main() {
  // Aggregate stats only for current teams
  fullData.forEach(race => {
    const teamKey = race.constructorname.toLowerCase().replace(/\s+/g, "_");
    if (!currentTeams.includes(teamKey)) return;

    // Profiles
    if (!teamProfiles[teamKey]) {
      teamProfiles[teamKey] = {
        teamName: race.constructorname,
        teamBase: "Unknown",
        teamFounded: "Unknown",
        teamPrincipal: "Unknown",
        teamEngine: "Unknown",
        teamDrivers: []
      };
    }
    if (!teamProfiles[teamKey].teamDrivers.includes(race.drivername)) {
      teamProfiles[teamKey].teamDrivers.push(race.drivername);
    }

    // Career Stats
    if (!teamCareerStats[teamKey]) {
      teamCareerStats[teamKey] = {
        teamRaces: 0,
        teamWins: 0,
        teamPodiums: 0,
        teamPoles: 0,
        teamFastest: 0,
        teamChampionships: 0
      };
    }
    teamCareerStats[teamKey].teamRaces++;
    if (race.position === 1) teamCareerStats[teamKey].teamWins++;
    if (race.position <= 3) teamCareerStats[teamKey].teamPodiums++;
    if (race.grid === 1) teamCareerStats[teamKey].teamPoles++;
    if (race.fastestlap === true) teamCareerStats[teamKey].teamFastest++;

    // Season Stats
    const season = race.season;
    if (!teamSeasonStats[teamKey]) teamSeasonStats[teamKey] = {};
    if (!teamSeasonStats[teamKey][season]) {
      teamSeasonStats[teamKey][season] = {
        seasonTeamRaces: 0,
        seasonTeamWins: 0,
        seasonTeamPodiums: 0,
        seasonTeamPoles: 0,
        seasonTeamPoints: 0
      };
    }
    teamSeasonStats[teamKey][season].seasonTeamRaces++;
    if (race.position === 1) teamSeasonStats[teamKey][season].seasonTeamWins++;
    if (race.position <= 3) teamSeasonStats[teamKey][season].seasonTeamPodiums++;
    if (race.grid === 1) teamSeasonStats[teamKey][season].seasonTeamPoles++;
    teamSeasonStats[teamKey][season].seasonTeamPoints += race.points;
  });

  // Team Details (Wikipedia summaries for history)
  for (const teamKey of currentTeams) {
    const teamName = teamProfiles[teamKey]?.teamName || teamKey;
    const history = await getWikiSummary(teamName);

    teamDetails[teamKey] = {
      teamHistory: history,
      teamAchievements: "",
      teamRecords: "",
      teamCurrentStatus: "",
      teamChampYears: "",
      teamLegends: "",
      teamHistoricWins: ""
    };
  }

  // Save outputs
  fs.writeFileSync("teamProfiles.json", JSON.stringify(teamProfiles, null, 2));
  fs.writeFileSync("teamCareerStats.json", JSON.stringify(teamCareerStats, null, 2));
  fs.writeFileSync("teamSeasonStats.json", JSON.stringify(teamSeasonStats, null, 2));
  fs.writeFileSync("teamDetails.json", JSON.stringify(teamDetails, null, 2));

  console.log("✅ Team JSON files generated for current teams only!");
}

main();
