/**
 * Floo MCP Server Example
 *
 * This example demonstrates how to use the high-level `McpClient` API to
 * connect to Floo, a remote MCP server that lets agents build and run
 * production web apps: hosting, Postgres, auth, scheduled jobs and storage,
 * managed through MCP.
 *
 * Floo's MCP server is remote (Streamable HTTP) at
 * https://api.getfloo.com/mcp and authenticates with a Floo API key sent as
 * an `Authorization: Bearer` header. The server also supports OAuth; see
 * `connect_oauth.ts` and `mcp_client.tsx` for the OAuth flow.
 *
 * Docs: https://getfloo.com/docs/guides/mcp
 *
 * Usage:
 *   FLOO_KEY=<your-floo-api-key> deno run --allow-all examples/mcp/floo.ts
 */

import {
  createZypherContext,
  McpClient,
  type McpServerEndpoint,
} from "@zypher/agent";

const FLOO_MCP_URL = "https://api.getfloo.com/mcp";

async function run() {
  const flooKey = Deno.env.get("FLOO_KEY");
  if (!flooKey) {
    console.error(
      "❌ FLOO_KEY is not set. Set it to your Floo API key:\n" +
        "   FLOO_KEY=<your-floo-api-key> deno run --allow-all examples/mcp/floo.ts",
    );
    Deno.exit(1);
  }

  console.log("🔗 Floo MCP Server Example");
  console.log("===========================");
  console.log(`Server URL: ${FLOO_MCP_URL}`);
  console.log("");

  const serverEndpoint: McpServerEndpoint = {
    id: "floo",
    displayName: "Floo",
    type: "remote",
    remote: {
      url: FLOO_MCP_URL,
      headers: {
        Authorization: `Bearer ${flooKey}`,
      },
    },
  };

  const context = await createZypherContext(Deno.cwd());
  const client = new McpClient(context, serverEndpoint);

  try {
    client.desiredEnabled = true;
    await client.waitForConnection(30_000);

    console.log("🎉 Connected to Floo successfully!");
    console.log("");

    // List available tools (for example list_orgs, list_apps, create_app,
    // plan_deploy, list_deploys, get_logs and set_env_var)
    const tools = client.tools;
    console.log(`🔧 Tools (${tools.length}):`);
    if (tools.length === 0) {
      console.log("   No tools available");
    } else {
      tools.forEach((tool, index) => {
        console.log(`   ${index + 1}. ${tool.name} - ${tool.description}`);
      });
    }

    console.log("");
    console.log("✨ Floo example completed successfully!");
  } catch (error) {
    console.error("");
    console.error("❌ Floo connection failed:", error);
    Deno.exit(1);
  } finally {
    try {
      await client.dispose();
    } catch (_error) {
      // Ignore cleanup errors
    }
  }
}

if (import.meta.main) {
  await run();
}
