import { messageText } from "./http.js";

// Runs an agent on a single user prompt.
// Logs every tool call the model made (for the "prove tools ran" requirement)
// and returns only the final AI message text — never raw tool messages.
// `config` is passed through to tools (e.g. { configurable: { allowWrites: true } }).
export async function runAgent(agent, prompt, label = "agent", config = {}) {
  const result = await agent.invoke(
    { messages: [{ role: "user", content: prompt }] },
    config
  );

  const toolCalls = result.messages.flatMap((m) => m.tool_calls ?? []);
  console.log(`[${label}] tool calls this request: ${toolCalls.length}`);
  for (const call of toolCalls) {
    console.log(`[${label}]   -> ${call.name} ${JSON.stringify(call.args)}`);
  }

  return messageText(result.messages.at(-1));
}
