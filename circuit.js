const params = new URLSearchParams(window.location.search);
const circuitKey = params.get("circuit");

async function loadCircuit() {
  const res = await fetch("circuits.json");
  const circuitsData = await res.json();

  const circuit = circuitsData[circuitKey];
  if (!circuit) {
    console.error("Circuit not found:", circuitKey);
    document.getElementById("circuitName").textContent = "Circuit Not Found";
    return;
  }

  // Map circuit keys to image filenames
  const circuitImages = {
    albert_park: "c1.png",
    algarve: "c2.png",
    hermanos_rodriguez: "c3.png",
    imola: "c4.png",
    interlagos: "c5.png",
    monza: "c6.png",
    bahrain: "c7.png",
    baku: "c8.png",
    barcelona: "c9.png",
    monaco: "c10.png",
    spa: "c11.png",
    gilles_villeneuve: "c12.png",
    cota: "c13.png",
    zandvoort: "c14.png",
    hungaroring: "c15.png",
    jeddah: "c16.png",
    las_vegas: "c17.png",
    lusail: "c18.png",
    singapore: "c19.png",
    miami: "c20.png",
    red_bull_ring: "c21.png",
    shanghai: "c22.png",
    silverstone: "c23.png",
    suzuka: "c24.png",
    yas_marina: "c25.png"
  };

  // Set image source using mapping
  const imageFile = circuitImages[circuitKey];
  document.getElementById("circuitImage").src = `circuit images/${imageFile}`;

  // Fill in circuit details
  document.getElementById("circuitName").textContent = circuit.circuitName;
  document.getElementById("circuitLocation").textContent = circuit.location;
  document.getElementById("circuitCountry").textContent = circuit.country;
  document.getElementById("circuitFirstGP").textContent = circuit.firstGP;
  document.getElementById("circuitLength").textContent = circuit.length;
  document.getElementById("circuitLaps").textContent = circuit.laps;
  document.getElementById("circuitLapRecord").textContent = circuit.lapRecord;
  document.getElementById("circuitHistory").textContent = circuit.history || "";
}

// Navigation between circuits
const circuitOrder = [
  "albert_park","algarve","hermanos_rodriguez","imola","interlagos","monza",
  "bahrain","baku","barcelona","monaco","spa","gilles_villeneuve","cota",
  "zandvoort","hungaroring","jeddah","las_vegas","lusail","singapore","miami",
  "red_bull_ring","shanghai","silverstone","suzuka","yas_marina"
];

function setupNavigation(circuitKey) {
  const index = circuitOrder.indexOf(circuitKey);

  if (index > 0) {
    document.getElementById("prevCircuit").href = `circuitDetails.html?circuit=${circuitOrder[index - 1]}`;
  } else {
    document.getElementById("prevCircuit").style.display = "none";
  }

  if (index < circuitOrder.length - 1) {
    document.getElementById("nextCircuit").href = `circuitDetails.html?circuit=${circuitOrder[index + 1]}`;
  } else {
    document.getElementById("nextCircuit").style.display = "none";
  }
}

loadCircuit();
setupNavigation(circuitKey);

