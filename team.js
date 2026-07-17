const params = new URLSearchParams(window.location.search);
const teamKey = params.get("team");

async function loadTeam() {
  // Fetch JSON files
  const profilesRes = await fetch("teamProfiles.json");
  const profilesData = await profilesRes.json();

  const careerRes = await fetch("teamCareerStats.json");
  const careerData = await careerRes.json();

  const seasonRes = await fetch("teamSeasonStats.json");
  const seasonData = await seasonRes.json();

  const detailsRes = await fetch("teamDetails.json");
  const detailsData = await detailsRes.json();

  // Extract data for this team
  const profile = profilesData[teamKey];
  const careerStats = careerData[teamKey];
  const seasonStats = seasonData[teamKey];
  const details = detailsData[teamKey];

  // ---------------- Team Profile ----------------
  document.getElementById("teamLogo").src = `teams images/${teamKey}.png`;
  document.getElementById("teamName").textContent = profile.teamName;
  document.getElementById("teamBase").textContent = profile.teamBase;
  document.getElementById("teamFounded").textContent = profile.teamFounded;
  document.getElementById("teamPrincipal").textContent = profile.teamPrincipal;
  document.getElementById("teamEngine").textContent = profile.teamEngine;
  document.getElementById("teamDrivers").textContent = profile.teamDrivers;

  // ---------------- Career Stats ----------------
  document.getElementById("teamRaces").textContent = careerStats.teamRaces;
  document.getElementById("teamWins").textContent = careerStats.teamWins;
  document.getElementById("teamPodiums").textContent = careerStats.teamPodiums;
  document.getElementById("teamPoles").textContent = careerStats.teamPoles;
  document.getElementById("teamFastest").textContent = careerStats.teamFastest;
  document.getElementById("teamChampionships").textContent = careerStats.teamChampionships;

  // ---------------- Current Season Stats ----------------
  const currentSeason = "2026"; // or detect dynamically
  const season = seasonStats[currentSeason];

  if (season) {
    document.getElementById("seasonTeamRaces").textContent = season.seasonTeamRaces;
    document.getElementById("seasonTeamWins").textContent = season.seasonTeamWins;
    document.getElementById("seasonTeamPodiums").textContent = season.seasonTeamPodiums;
    document.getElementById("seasonTeamPoles").textContent = season.seasonTeamPoles;
    document.getElementById("seasonTeamPoints").textContent = season.seasonTeamPoints;
  } else {
    document.getElementById("seasonTeamRaces").textContent = "-";
    document.getElementById("seasonTeamWins").textContent = "-";
    document.getElementById("seasonTeamPodiums").textContent = "-";
    document.getElementById("seasonTeamPoles").textContent = "-";
    document.getElementById("seasonTeamPoints").textContent = "-";
  }

  // ---------------- Career Highlights ----------------
  document.getElementById("teamChampYears").textContent = details.teamChampYears || "None";
  document.getElementById("teamLegends").textContent = details.teamLegends || "None";
  document.getElementById("teamHistoricWins").textContent = details.teamHistoricWins || "None";

  // Chart example: wins per season
  const seasons = Object.keys(seasonStats);
  const wins = seasons.map(s => seasonStats[s].seasonTeamWins);

  new Chart(document.getElementById("teamCareerChart"), {
    type: "bar",
    data: {
      labels: seasons,
      datasets: [{ label: "Wins", data: wins, backgroundColor: "red" }]
    },
    options: {
      scales: {
        x: { title: { display: true, text: "Season" } },
        y: { beginAtZero: true }
      }
    }
  });

  // ---------------- Narrative Details ----------------
  document.getElementById("teamHistory").textContent = details.teamHistory || "";
  document.getElementById("teamAchievements").textContent = details.teamAchievements || "";
  document.getElementById("teamRecords").textContent = details.teamRecords || "";
  document.getElementById("teamCurrentStatus").textContent = details.teamCurrentStatus || "";
}

// Navigation between teams
const teamOrder = [
  "ferrari",
  "mercedes",
  "red_bull",
  "mclaren",
  "aston_martin",
  "alpine",
  "williams",
  "haas",
  "audi",
  "rb"
];

function setupNavigation(teamKey) {
  const index = teamOrder.indexOf(teamKey);

  if (index > 0) {
    document.getElementById("prevTeam").href = `team.html?team=${teamOrder[index - 1]}`;
  } else {
    document.getElementById("prevTeam").style.display = "none";
  }

  if (index < teamOrder.length - 1) {
    document.getElementById("nextTeam").href = `team.html?team=${teamOrder[index + 1]}`;
  } else {
    document.getElementById("nextTeam").style.display = "none";
  }
}

loadTeam();
setupNavigation(teamKey);
