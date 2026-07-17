import wikipediaapi
import wptools
import json

# Wikipedia API with proper user agent
wiki = wikipediaapi.Wikipedia(
    language='en',
    user_agent='F1VisionX/1.0 (Driver Info Collector)'
)

drivers = [
    "Lewis Hamilton", "Max Verstappen", "Charles Leclerc", "Lando Norris",
    "George Russell", "Carlos Sainz", "Oscar Piastri", "Fernando Alonso",
    "Sergio Perez", "Esteban Ocon", "Pierre Gasly",
    "Valtteri Bottas", "Nico Hülkenberg",
    "Alexander Albon", "Oliver Bearman", "Franco Colapinto",
    "Kimi Antonelli", "Arvid Lindblad", "Gabriel Bortoleto",
    "Isack Hadjar", "Lance Stroll", "Liam Lawson"
]

sections_to_keep = [
    "Early life", "Driver profile", "Formula One career",
    "Awards", "Honours", "Achievements", "Career achievements"
]

def get_sections_text(sections, keep_list):
    content = {}
    for s in sections:
        for keep in keep_list:
            if keep.lower() in s.title.lower():
                content[s.title] = s.text
        # recurse into subsections
        content.update(get_sections_text(s.sections, keep_list))
    return content

driver_data = {}

for name in drivers:
    print(f"Fetching {name}...")
    page = wiki.page(name)
    driver_data[name] = {}

    # Text sections
    if page.exists():
        driver_data[name]["bioSections"] = get_sections_text(page.sections, sections_to_keep)

    # Tables (Racing record, results)
    try:
        wp_page = wptools.page(name).get_parse()
        wikitext = wp_page.data.get("wikitext", "")
        # crude capture of "Racing record" tables
        if "Racing record" in wikitext:
            start = wikitext.find("== Racing record")
            end = wikitext.find("==", start+1)
            driver_data[name]["Racing record"] = wikitext[start:end].strip()
        else:
            driver_data[name]["Racing record"] = "Not available"
    except Exception as e:
        driver_data[name]["Racing record"] = f"Error fetching: {e}"

# Save to JSON
with open("driverInfo.json", "w") as f:
    json.dump(driver_data, f, indent=2)

print("✅ Driver info saved to driverInfo.json")
