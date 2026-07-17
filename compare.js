// Hard-coded driver data
const drivers = {
hamilton: { name: "Lewis Hamilton", type: "Driver", team: "Mercedes", championships: 7, wins: 103, podiums: 197, poles: 104, fastestLaps: 59, sprintWins: 5, sprintPodiums: 12 },
  russell: { name: "George Russell", type: "Driver", team: "Mercedes", championships: 0, wins: 2, podiums: 12, poles: 2, fastestLaps: 3, sprintWins: 0, sprintPodiums: 2 },
  verstappen: { name: "Max Verstappen", type: "Driver", team: "Red Bull", championships: 3, wins: 60, podiums: 100, poles: 40, fastestLaps: 30, sprintWins: 8, sprintPodiums: 15 },
  perez: { name: "Sergio Perez", type: "Driver", team: "Red Bull", championships: 0, wins: 6, podiums: 35, poles: 3, fastestLaps: 9, sprintWins: 1, sprintPodiums: 4 },
  leclerc: { name: "Charles Leclerc", type: "Driver", team: "Ferrari", championships: 0, wins: 5, podiums: 30, poles: 20, fastestLaps: 10, sprintWins: 1, sprintPodiums: 3 },
  sainz: { name: "Carlos Sainz", type: "Driver", team: "Ferrari", championships: 0, wins: 3, podiums: 20, poles: 2, fastestLaps: 5, sprintWins: 0, sprintPodiums: 2 },
  norris: { name: "Lando Norris", type: "Driver", team: "McLaren", championships: 0, wins: 1, podiums: 15, poles: 2, fastestLaps: 3, sprintWins: 0, sprintPodiums: 2 },
  piastri: { name: "Oscar Piastri", type: "Driver", team: "McLaren", championships: 0, wins: 1, podiums: 5, poles: 1, fastestLaps: 1, sprintWins: 1, sprintPodiums: 2 },
  alonso: { name: "Fernando Alonso", type: "Driver", team: "Aston Martin", championships: 2, wins: 32, podiums: 100, poles: 22, fastestLaps: 23, sprintWins: 0, sprintPodiums: 1 },
  stroll: { name: "Lance Stroll", type: "Driver", team: "Aston Martin", championships: 0, wins: 0, podiums: 3, poles: 1, fastestLaps: 0, sprintWins: 0, sprintPodiums: 0 },
  ocon: { name: "Esteban Ocon", type: "Driver", team: "Alpine", championships: 0, wins: 1, podiums: 3, poles: 0, fastestLaps: 0, sprintWins: 0, sprintPodiums: 0 },
  gasly: { name: "Pierre Gasly", type: "Driver", team: "Alpine", championships: 0, wins: 1, podiums: 4, poles: 0, fastestLaps: 1, sprintWins: 0, sprintPodiums: 1 },
  bottas: { name: "Valtteri Bottas", type: "Driver", team: "Sauber", championships: 0, wins: 10, podiums: 67, poles: 20, fastestLaps: 19, sprintWins: 0, sprintPodiums: 0 },
  hulkenberg: { name: "Nico Hulkenberg", type: "Driver", team: "Haas", championships: 0, wins: 0, podiums: 0, poles: 1, fastestLaps: 2, sprintWins: 0, sprintPodiums: 0 },
  albon: { name: "Alexander Albon", type: "Driver", team: "Williams", championships: 0, wins: 0, podiums: 2, poles: 0, fastestLaps: 0, sprintWins: 0, sprintPodiums: 0 },
  kimi: { 
    name: "Kimi Räikkönen", 
    type: "Driver", 
    team: "Retired (Ferrari/Alfa Romeo)", 
    championships: 1, 
    wins: 21, 
    podiums: 103, 
    poles: 18, 
    fastestLaps: 46, 
    sprintWins: 0, 
    sprintPodiums: 0 
  },
  lawson: { 
    name: "Liam Lawson", 
    type: "Driver", 
    team: "RB (Reserve)", 
    championships: 0, 
    wins: 0, 
    podiums: 0, 
    poles: 0, 
    fastestLaps: 0, 
    sprintWins: 0, 
    sprintPodiums: 0 
  },
  hadjar: { 
    name: "Isack Hadjar", 
    type: "Driver", 
    team: "RB (Junior)", 
    championships: 0, 
    wins: 0, 
    podiums: 0, 
    poles: 0, 
    fastestLaps: 0, 
    sprintWins: 0, 
    sprintPodiums: 0 
  },
  bortoleto: { 
    name: "Gabriel Bortoleto", 
    type: "Driver", 
    team: "McLaren (Junior)", 
    championships: 0, 
    wins: 0, 
    podiums: 0, 
    poles: 0, 
    fastestLaps: 0, 
    sprintWins: 0, 
    sprintPodiums: 0 
  },
  bearman: { 
    name: "Oliver Bearman", 
    type: "Driver", 
    team: "Ferrari (Junior)", 
    championships: 0, 
    wins: 0, 
    podiums: 0, 
    poles: 0, 
    fastestLaps: 0, 
    sprintWins: 0, 
    sprintPodiums: 0 
  },
  perez: { 
    name: "Sergio Pérez", 
    type: "Driver", 
    team: "Red Bull Racing", 
    championships: 0, 
    wins: 6, 
    podiums: 35, 
    poles: 3, 
    fastestLaps: 9, 
    sprintWins: 1, 
    sprintPodiums: 4 
  }
};

function initDriverList() {
  const driverList = document.getElementById("driverList");
  driverList.innerHTML = "";

  Object.entries(drivers).forEach(([key, driver]) => {
    const btn = document.createElement("button");
    btn.textContent = driver.name;
    btn.dataset.key = key;
    btn.addEventListener("click", () => {
      btn.classList.toggle("selected");
    });
    driverList.appendChild(btn);
  });
}

function loadComparison() {
  const selectedButtons = document.querySelectorAll("#driverList button.selected");
  if (selectedButtons.length !== 2) {
    alert("Please select exactly two drivers.");
    return;
  }

  const e1 = drivers[selectedButtons[0].dataset.key];
  const e2 = drivers[selectedButtons[1].dataset.key];

  // Fill cards
  document.getElementById("card1").innerHTML = `
    <h2>${e1.name}</h2>
    <p>Team: ${e1.team}</p>
    <p>Championships: ${e1.championships}</p>
    <p>Wins: ${e1.wins}</p>
    <p>Podiums: ${e1.podiums}</p>
    <p>Poles: ${e1.poles}</p>
    <p>Fastest Laps: ${e1.fastestLaps}</p>
    <p>Sprint Wins: ${e1.sprintWins}</p>
    <p>Sprint Podiums: ${e1.sprintPodiums}</p>
  `;

  document.getElementById("card2").innerHTML = `
    <h2>${e2.name}</h2>
    <p>Team: ${e2.team}</p>
    <p>Championships: ${e2.championships}</p>
    <p>Wins: ${e2.wins}</p>
    <p>Podiums: ${e2.podiums}</p>
    <p>Poles: ${e2.poles}</p>
    <p>Fastest Laps: ${e2.fastestLaps}</p>
    <p>Sprint Wins: ${e2.sprintWins}</p>
    <p>Sprint Podiums: ${e2.sprintPodiums}</p>
  `;

  // Chart.js comparison
  const ctx = document.getElementById("comparisonChart").getContext("2d");
  if (window.compChart) window.compChart.destroy();

  window.compChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Wins", "Podiums", "Poles", "Fastest Laps", "Sprint Wins", "Sprint Podiums"],
      datasets: [
        {
          label: e1.name,
          data: [e1.wins, e1.podiums, e1.poles, e1.fastestLaps, e1.sprintWins, e1.sprintPodiums],
          backgroundColor: "rgba(255, 99, 132, 0.6)"
        },
        {
          label: e2.name,
          data: [e2.wins, e2.podiums, e2.poles, e2.fastestLaps, e2.sprintWins, e2.sprintPodiums],
          backgroundColor: "rgba(54, 162, 235, 0.6)"
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "top" },
        title: { display: true, text: "Performance Comparison" }
      }
    }
  });

  // Table comparison
  document.getElementById("comparisonTable").innerHTML = `
    <tr><th>Stat</th><th>${e1.name}</th><th>${e2.name}</th></tr>
    <tr><td>Championships</td><td>${e1.championships}</td><td>${e2.championships}</td></tr>
    <tr><td>Wins</td><td>${e1.wins}</td><td>${e2.wins}</td></tr>
    <tr><td>Podiums</td><td>${e1.podiums}</td><td>${e2.podiums}</td></tr>
    <tr><td>Poles</td><td>${e1.poles}</td><td>${e2.poles}</td></tr>
    <tr><td>Fastest Laps</td><td>${e1.fastestLaps}</td><td>${e2.fastestLaps}</td></tr>
    <tr><td>Sprint Wins</td><td>${e1.sprintWins}</td><td>${e2.sprintWins}</td></tr>
    <tr><td>Sprint Podiums</td><td>${e1.sprintPodiums}</td><td>${e2.sprintPodiums}</td></tr>
  `;
}

// Initialize
window.addEventListener("DOMContentLoaded", () => {
  initDriverList();
  document.getElementById("compareBtn").addEventListener("click", loadComparison);
});


