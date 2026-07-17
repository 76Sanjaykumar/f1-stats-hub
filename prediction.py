import json
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

# === Load JSON files ===
with open("driverSeasonStats.json") as f:
    season_stats = json.load(f)
with open("driverCareerStats.json") as f:
    career_stats = json.load(f)
with open("driverFullStats.json") as f:
    full_stats = json.load(f)
with open("driverStats.json") as f:
    driver_stats = json.load(f)

# === Current drivers list ===
current_drivers = {
    "hamilton","max_verstappen","leclerc","norris","russell","alonso","piastri","albon",
    "arvid_lindblad","sainz","ocon","colapinto","bortoleto","hadjar","antonelli","stroll",
    "lawson","hulkenberg","bearman","gasly","perez","bottas"
}

# === Build dataset from race-level stats ===
records = []
for race in full_stats:
    driver_id = race["driverid"]
    if driver_id not in current_drivers:
        continue

    career = career_stats.get(driver_id, {})
    season = season_stats.get(driver_id, {}).get(str(race["season"]), {})
    profile = driver_stats.get(driver_id, {})

    records.append({
        "driver": driver_id,
        "season": race["season"],
        "grid": race["grid"],
        "points": race["points"],
        "career_wins": career.get("wins", 0),
        "career_podiums": career.get("podiums", 0),
        "career_starts": career.get("starts", 0),
        "season_points": season.get("points", 0),
        "season_wins": season.get("wins", 0),
        "season_podiums": season.get("podiums", 0),
        "starts": profile.get("starts", 0),
        "wins": profile.get("wins", 0),
        "podiums": profile.get("podiums", 0),
        "dnf": profile.get("dnf", 0),
        "outcome": (
            "Win" if race["position"] == 1 else
            "Podium" if race["position"] in [2,3] else
            "Retired" if "Retired" in race["status"] or "Lapped" in race["status"] else
            "Finished"
        )
    })

df = pd.DataFrame(records)

# === Encode categorical features ===
df["driver"] = df["driver"].astype("category").cat.codes
y = df["outcome"]
X = df.drop(columns=["outcome"])

# === Train/test split ===
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# === Train model ===
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# === Evaluate ===
y_pred = model.predict(X_test)
print("Accuracy:", accuracy_score(y_test, y_pred))

# === Predict outcomes for current drivers in the latest race ===
print("\nPredicted outcomes for current drivers (next race):\n")
print("{:<15} {:<10} {:<10}".format("Driver", "Grid", "Prediction"))

latest_season = max(r["season"] for r in full_stats)
latest_round = max(int(r["round"]) for r in full_stats if r["season"] == latest_season)
next_race_entries = [r for r in full_stats if r["season"] == latest_season and int(r["round"]) == latest_round]

results = []

for race in next_race_entries:
    driver_id = race["driverid"]
    if driver_id not in current_drivers:
        continue

    career = career_stats.get(driver_id, {})
    season = season_stats.get(driver_id, {}).get(str(race["season"]), {})
    profile = driver_stats.get(driver_id, {})

    sample = pd.DataFrame([{
        "driver": pd.Series([driver_id]).astype("category").cat.codes[0],
        "season": race["season"],
        "grid": race["grid"],
        "points": race["points"],
        "career_wins": career.get("wins", 0),
        "career_podiums": career.get("podiums", 0),
        "career_starts": career.get("starts", 0),
        "season_points": season.get("points", 0),
        "season_wins": season.get("wins", 0),
        "season_podiums": season.get("podiums", 0),
        "starts": profile.get("starts", 0),
        "wins": profile.get("wins", 0),
        "podiums": profile.get("podiums", 0),
        "dnf": profile.get("dnf", 0),
    }])

    pred = model.predict(sample)[0]
    outcome_label = pred  # use model output directly

    print("{:<15} {:<10} {:<10}".format(driver_id, race["grid"], outcome_label))

    results.append({
        "driver": driver_id,
        "grid": race["grid"],
        "prediction": outcome_label
    })

# === Save predictions to JSON for website ===
with open("predictions.json", "w") as f:
    json.dump(results, f, indent=2)

