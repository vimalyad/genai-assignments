// Tests the lookup function and the tool on their own, before adding the agent.
// Run: node 04-university-helpdesk/tool-check.js
import { getUniversityInformation } from "./lookup.js";
import { universityInfoTool } from "./tool.js";

console.log("lookup('attendance')  ", getUniversityInformation("attendance"));
console.log("lookup('  Library ')  ", getUniversityInformation("  Library "));
console.log("lookup('exam')        ", getUniversityInformation("exam"));
console.log("lookup('hostel')      ", getUniversityInformation("hostel"));

console.log("\ntool.invoke({ topic: 'fees' })   ", await universityInfoTool.invoke({ topic: "fees" }));
console.log("tool.invoke({ topic: 'wifi' })   ", await universityInfoTool.invoke({ topic: "wifi" }));

try {
  await universityInfoTool.invoke({ topic: 42 });
  console.log("tool.invoke({ topic: 42 })   unexpectedly passed");
} catch (err) {
  console.log("tool.invoke({ topic: 42 })   rejected by Zod schema:", err.message.split("\n")[0]);
}
