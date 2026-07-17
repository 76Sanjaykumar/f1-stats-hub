const fs = require("fs");
const path = require("path");

// Load all three files
const driverStats = JSON.parse(fs.readFileSync(path.join(__dirname, "driverCareerStats.json"), "utf8"));
const teamCareerStats = JSON.parse(fs.readFileSync(path.join(__dirname, "teamCareerStats.json"), "utf8"));
const teamProfiles = JSON.parse(fs.readFileSync(path.join(__dirname, "teamProfiles.json"), "utf8"));

// Merge everything into one object
const comparisonData = {
  drivers: driverStats,
  teamCareerStats: teamCareerStats,
  teamProfiles: teamProfiles
};

// Write unified file
fs.writeFileSync(
  path.join(__dirname, "comparisonData.json"),
  JSON.stringify(comparisonData, null, 2)
);

console.log("✅ comparisonData.json created successfully!");

