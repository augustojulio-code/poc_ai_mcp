import express from "express";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const app = express();
const port = process.env.PORT || 3000;

// Server config localhost
const mcpServer = new Server({
  name: "mcp-cloud-server",
  version: "1.0.0",
}, {
  capabilities: { tools: {} },
});

// 2Tools
mcpServer.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [{
    name: "cloud_hello",
    description: "Retorna uma saudação vinda da nuvem",
    inputSchema: {
      type: "object",
      properties: {
        user: { type: "string", description: "Nome do usuário" }
      }
    },
  }],
}));

// Execute logic
mcpServer.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "cloud_hello") {
    const user = request.params.arguments?.user || "Visitante";
    return {
      content: [{ type: "text", text: `Olá ${user}! Este comando foi processado na nuvem via SSE.` }],
    };
  }
  throw new Error("Tool não encontrada");
});

let transport;

// Endpoint 
app.get("/sse", async (req, res) => {
  console.log("Nova conexão SSE iniciada");
  transport = new SSEServerTransport("/messages", res);
  await mcpServer.connect(transport);
});

// Endpoint for AI
app.post("/messages", async (req, res) => {
  if (transport) {
    await transport.handlePostMessage(req, res);
  } else {
    res.status(400).send("Conexão SSE não estabelecida");
  }
});

app.listen(port, () => {
  console.log(`Servidor MCP ativo em: http://localhost:${port}/sse`);
});