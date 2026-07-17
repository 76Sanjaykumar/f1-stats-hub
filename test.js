async function testOpenF1() {
  const url = "https://api.openf1.org/v1/sessions?year=2024";
  const res = await fetch(url);
  const data = await res.json();
  console.log("🔍 OpenF1 sessions (2024):", data.slice(0,5));
}

