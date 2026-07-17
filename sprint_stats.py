import fastf1
import json
from collections import defaultdict

fastf1.Cache.enable_cache('cache')

def collect_sprint_stats(year):
    schedule = fastf1.get_event_schedule(year)
    stats = defaultdict(lambda: {"sprintWins": 0, "sprintPodiums": 0, "sprintPoints": 0, "sprintRaces": 0})

    for _, event in schedule.iterrows():
        gp_name = event['EventName']
        try:
            session = fastf1.get_session(year, gp_name, 'Sprint')
            session.load()
        except Exception:
            continue  # skip if no sprint session

        classification = session.results
        for row in classification.itertuples():
            driver = row.DriverId
            position = row.Position
            points = row.Points

            stats[driver]["sprintRaces"] += 1
            stats[driver]["sprintPoints"] += points

            if position == 1:
                stats[driver]["sprintWins"] += 1
            if position <= 3:
                stats[driver]["sprintPodiums"] += 1

    return stats


def merge_into_json(season_stats, year, season_file="driverSeasonStats.json"):
    try:
        with open(season_file) as f:
            season_data = json.load(f)
    except FileNotFoundError:
        season_data = {}

    for driver, s in season_stats.items():
        if str(year) not in season_data.get(driver, {}):
            season_data.setdefault(driver, {})[str(year)] = {}
        season_data[driver][str(year)].update(s)

    with open(season_file, "w") as f:
        json.dump(season_data, f, indent=2)


def update_career_stats(season_file="driverSeasonStats.json", career_file="driverCareerStats.json"):
    try:
        with open(season_file) as f:
            season_data = json.load(f)
    except FileNotFoundError:
        print("No season stats file found.")
        return

    try:
        with open(career_file) as f:
            career_data = json.load(f)
    except FileNotFoundError:
        career_data = {}

    for driver, seasons in season_data.items():
        sprintWins = sum(season.get("sprintWins", 0) for season in seasons.values())
        sprintPodiums = sum(season.get("sprintPodiums", 0) for season in seasons.values())
        sprintPoints = sum(season.get("sprintPoints", 0) for season in seasons.values())

        if driver not in career_data:
            career_data[driver] = {}

        career_data[driver]["sprintWins"] = sprintWins
        career_data[driver]["sprintPodiums"] = sprintPodiums
        career_data[driver]["sprintPoints"] = sprintPoints

    with open(career_file, "w") as f:
        json.dump(career_data, f, indent=2)


if __name__ == "__main__":
    for year in range(2021, 2027):  # loop through sprint seasons
        print(f"Processing {year} sprint stats...")
        sprint_stats = collect_sprint_stats(year)
        merge_into_json(sprint_stats, year)

    update_career_stats()
    print("✅ Sprint stats merged for all seasons and career totals updated")
