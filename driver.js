const params = new URLSearchParams(window.location.search);
const driverKey = params.get("driver");

async function loadDriver(){
  const profilesRes = await fetch("driverProfiles.json");
  const profilesData = await profilesRes.json();

  const careerRes = await fetch("driverCareerStats.json");
  const careerData = await careerRes.json();

  const seasonRes = await fetch("driverSeasonStats.json");
  const seasonData = await seasonRes.json();

  const champRes = await fetch("driverChampionshipHistory.json");
  const champData = await champRes.json();

  const fullRes = await fetch("driverFullStats.json");
  const fullData = await fullRes.json();

  // NEW: fetch driverDetails.json
const detailsRes = await fetch("driverDetails.json");
const detailsData = await detailsRes.json();
const details = detailsData[driverKey]; // narrative details


  const profile = profilesData[driverKey];
  const careerStats = careerData[driverKey];
  const seasonStats = seasonData[driverKey];
  const championships = champData[driverKey] || [];
  const results = fullData.filter(r => r.driverid === driverKey);

  // ---------------- Profile ----------------
  document.getElementById("image").src = `drivers image/${driverKey}.png`;
  document.getElementById("name").textContent = profile.drivername;
  document.getElementById("nationality").textContent = profile.nationality;
  document.getElementById("dob").textContent = profile.dateofbirth;
  document.getElementById("birth").textContent = profile.birthPlace || "Unknown";
  document.getElementById("team").textContent = results.length ? results[results.length-1].constructorname : "Unknown";
  document.getElementById("number").textContent = profile.permanentnumber || "-";
  document.getElementById("about").textContent = profile.about || "";
  // ---------------- Narrative Details ----------------
if (details) {
  document.getElementById("driverProfile").textContent = details.profile;
  document.getElementById("driverDebut").textContent = details.debut;
  document.getElementById("driverTeams").textContent = details.teams;
  document.getElementById("driverTeammates").textContent = details.teammates;
  document.getElementById("driverAchievements").textContent = details.careerAchievements;
  document.getElementById("driverRecords").textContent = details.records;
  document.getElementById("driverCurrentTeam").textContent = details.currentTeam;
}


  // ---------------- Career Stats ----------------
  document.getElementById("gpRaces").textContent = careerStats.starts;
  document.getElementById("gpWins").textContent = careerStats.wins;
  document.getElementById("gpPodiums").textContent = careerStats.podiums;
  document.getElementById("gpPoles").textContent = careerStats.poles || 0;
  document.getElementById("top10").textContent = careerStats.top10 || 0;
  document.getElementById("fastest").textContent = careerStats.fastest || 0;
  document.getElementById("dnf").textContent = careerStats.dnf || 0;
  // Sprint stats
document.getElementById("careerSprintWins").textContent = careerStats.sprintWins || 0;
document.getElementById("careerSprintPodiums").textContent = careerStats.sprintPodiums || 0;
document.getElementById("careerSprintPoints").textContent = careerStats.sprintPoints || 0;
// ---------------- Current Season Stats ----------------
const currentSeason = "2026"; // or detect dynamically
const season = seasonStats[currentSeason];

if (season) {
  document.getElementById("seasonRaces").textContent = season.starts;
  document.getElementById("seasonWins").textContent = season.wins;
  document.getElementById("seasonPodiums").textContent = season.podiums;
  document.getElementById("seasonPoles").textContent = season.poles || 0;
  document.getElementById("seasonTop10").textContent = season.top10 || 0;
  document.getElementById("seasonFastest").textContent = season.fastest || 0;
  document.getElementById("seasonDnf").textContent = season.dnf || 0;
  document.getElementById("seasonPoints").textContent = season.points || 0;

  // Sprint stats
  document.getElementById("seasonSprintRaces").textContent = season.sprintRaces || 0;
  document.getElementById("seasonSprintPoints").textContent = season.sprintPoints || 0;
  document.getElementById("seasonSprintWins").textContent = season.sprintWins || 0;
  document.getElementById("seasonSprintPodiums").textContent = season.sprintPodiums || 0;
} else {
  // If no data yet for 2026
  document.getElementById("seasonRaces").textContent = "-";
  document.getElementById("seasonWins").textContent = "-";
  document.getElementById("seasonPodiums").textContent = "-";
  document.getElementById("seasonPoles").textContent = "-";
  document.getElementById("seasonTop10").textContent = "-";
  document.getElementById("seasonFastest").textContent = "-";
  document.getElementById("seasonDnf").textContent = "-";
  document.getElementById("seasonPoints").textContent = "-";

  // Sprint stats
  document.getElementById("seasonSprintRaces").textContent = "-";
  document.getElementById("seasonSprintPoints").textContent = "-";
  document.getElementById("seasonSprintWins").textContent = "-";
  document.getElementById("seasonSprintPodiums").textContent = "-";
}


  // ---------------- Career Highlights ----------------
  document.getElementById("championships").textContent = championships.length ? championships.join(", ") : "None";
  document.getElementById("wins").textContent = careerStats.wins;
  document.getElementById("debut").textContent = results.length ? results[0].season : "Unknown";

  const seasons = Object.keys(seasonStats);
  const wins = seasons.map(s => seasonStats[s].wins);
  const champBars = seasons.map(s => (champData[driverKey] || []).includes(parseInt(s)) ? 1 : 0);

  new Chart(document.getElementById("careerChart"), {
    type: "bar",
    data: {
      labels: seasons,
      datasets: [
        { label: "Wins", data: wins, backgroundColor: "red" },
        { label: "Championships", data: champBars, backgroundColor: "gold" }
      ]
    },
    options: {
      scales: {
        x: { title: { display: true, text: "Season" } },
        y: { beginAtZero: true }
      }
    }
  });

  // ---------------- Performance Stats ----------------
  const podiums = seasons.map(s => seasonStats[s].podiums);
  const poles = seasons.map(s => seasonStats[s].poles || 0);
  const fastestLaps = seasons.map(s => seasonStats[s].fastest || 0);

  // Fill left-side numbers
  document.getElementById("podiums").textContent = careerStats.podiums;
  document.getElementById("poles").textContent = careerStats.poles || 0;
  document.getElementById("fastestLaps").textContent = careerStats.fastest || 0;

  new Chart(document.getElementById("statsChart"), {
    type: "bar",
    data: {
      labels: seasons,
      datasets: [
        { label: "Podiums", data: podiums, backgroundColor: "blue" },
        { label: "Poles", data: poles, backgroundColor: "red" },
        { label: "Fastest Laps", data: fastestLaps, backgroundColor: "green" }
      ]
    }
  });

  // ---------------- Extra Insights ----------------
  const points = seasons.map(s => seasonStats[s].points);

  new Chart(document.getElementById("pointsChart"), {
    type: "line",
    data: {
      labels: seasons,
      datasets: [{ label: "Points per Season", data: points, borderColor: "orange", fill: false }]
    }
  });

  // Show season points in numbers (right side of chart)
  document.getElementById("pointsNumbers").innerHTML =
    seasons.map((s,i) => `<p><b>${s}:</b> ${points[i]} pts</p>`).join("");

// ---------------- Win % Pie ----------------
new Chart(document.getElementById("winPieChart"), {
  type: "pie",
  data: {
    labels: ["Wins", "Other Races"],
    datasets: [{
      data: [careerStats.wins, careerStats.starts - careerStats.wins],
      backgroundColor: ["red", "gray"]
    }]
  }
});

// ---------------- Sprint Stats Bar ----------------
new Chart(document.getElementById("sprintBarChart"), {
  type: "bar",
  data: {
    labels: ["Sprint Wins", "Sprint Podiums", "Sprint Points"],
    datasets: [{
      label: "Career Sprint Stats",
      data: [careerStats.sprintWins, careerStats.sprintPodiums, careerStats.sprintPoints],
      backgroundColor: ["blue", "orange", "green"]
    }]
  },
  options: {
    indexAxis: 'y', // horizontal bars
    scales: {
      x: { beginAtZero: true }
    },
    plugins: {
      legend: { display: false }
    }
  }
});

}
const driverOrder = [
  "hamilton",
  "max_verstappen",
  "leclerc",
  "norris",
  "russell",
  "alonso",
  "piastri",
  "albon",
  "arvid_lindblad",
  "sainz",
  "ocon",
  "colapinto",
  "bortoleto",
  "hadjar",
  "antonelli",
  "stroll",
  "lawson",
  "hulkenberg",
  "bearman",
  "gasly",
  "perez",
  "bottas"
];

function setupNavigation(driverKey) {
  const index = driverOrder.indexOf(driverKey);

  if (index > 0) {
    document.getElementById("prevDriver").href = `driver.html?driver=${driverOrder[index - 1]}`;
  } else {
    document.getElementById("prevDriver").style.display = "none"; // hide if first
  }

  if (index < driverOrder.length - 1) {
    document.getElementById("nextDriver").href = `driver.html?driver=${driverOrder[index + 1]}`;
  } else {
    document.getElementById("nextDriver").style.display = "none"; // hide if last
  }
}


loadDriver();
setupNavigation(driverKey);

