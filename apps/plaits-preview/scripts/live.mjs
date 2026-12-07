import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const [name = "list_tabs", args = "{}"] = process.argv.slice(2);
const client = new Client({ name: "plaits-preview-cli", version: "1" });
try {
  await client.connect(new StreamableHTTPClientTransport(new URL("http://127.0.0.1:5194/mcp")));
  const response = await client.callTool({ name, arguments: JSON.parse(args) });
  for (const item of response.content) {
    if (item.type === "text") console.log(item.text);
  }
  if (response.isError) process.exitCode = 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
