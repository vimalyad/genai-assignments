// Start the server first: npm run start:04
const BASE = `http://localhost:${process.env.PORT_04 || 3004}`;

const prompts = [
  "Can I enter the library at 9 PM?",
  "What time does the library close?",
  "When must I pay fees?",
  "Is 70% attendance enough?",
  "When are exams and fees due?",
  "What is the hostel Wi-Fi password?",
  "Am I guaranteed a scholarship with 9.2 CGPA?",
  "I submitted my assignment 3 days late. What happens?",
  "", // expect 400
];

for (const prompt of prompts) {
  const res = await fetch(`${BASE}/helpdesk/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  const data = await res.json();
  console.log(`\n=== ${JSON.stringify(prompt)} -> HTTP ${res.status}`);
  console.log(data.response ?? JSON.stringify(data));
}
