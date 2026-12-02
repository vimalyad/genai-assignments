// Start the server first: npm run start:03
// For the search-failure case run the server with: SIMULATE_SEARCH_FAILURE=true npm run start:03
const BASE = `http://localhost:${process.env.PORT_03 || 3003}`;

const all = [
  { name: "Frontend role, React skills", body: { targetRole: "Frontend Developer", currentSkills: ["HTML", "CSS", "JavaScript", "React"], experienceLevel: "Fresher", location: "India" } },
  { name: "Backend role, Node.js skills", body: { targetRole: "Backend Developer", currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"], experienceLevel: "Fresher", location: "India" } },
  { name: "AI Engineer, no AI skills", body: { targetRole: "AI Engineer", currentSkills: [], experienceLevel: "Fresher", location: "India" } },
  { name: "Different location (Germany)", body: { targetRole: "Backend Developer", currentSkills: ["Java", "Spring Boot"], experienceLevel: "1 year", location: "Berlin, Germany" } },
  { name: "Missing target role (expect 400)", body: { currentSkills: ["React"], experienceLevel: "Fresher", location: "India" } },
  { name: "Skills not an array (expect 400)", body: { targetRole: "Frontend Developer", currentSkills: "React", experienceLevel: "Fresher", location: "India" } },
  { name: "Bonus: weeksAvailable = 2", body: { targetRole: "Frontend Developer", currentSkills: ["HTML", "CSS"], experienceLevel: "Fresher", location: "Bengaluru, India", weeksAvailable: 2 } },
];

// Optional filter: node test-requests.js 1 5  (runs only cases 1 and 5)
const pick = process.argv.slice(2).map(Number);
const cases = pick.length ? all.filter((_, i) => pick.includes(i + 1)) : all;

// Free-tier Gemini allows ~15 requests/minute, so requests are spaced out.
// Override with DELAY_MS=0.
const DELAY_MS = Number(process.env.DELAY_MS ?? 10000);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

for (const [i, c] of cases.entries()) {
  if (i > 0) await wait(DELAY_MS);
  const res = await fetch(`${BASE}/career/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(c.body),
  });
  const data = await res.json();
  console.log(`\n=== ${c.name} -> HTTP ${res.status}`);
  console.log(data.response ?? JSON.stringify(data));
}
