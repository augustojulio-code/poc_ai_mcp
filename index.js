import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { 
  CallToolRequestSchema, 
  ListToolsRequestSchema 
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server({
  name: "meu-servidor-mcp",
  version: "1.0.0",
}, {
  capabilities: { tools: {} },
});

// 1. Tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "say_hello",
        description: "Uma ferramenta simples que diz Hello World",
        inputSchema: {
          type: "object",
          properties: {
            name: { type: "string", description: "Seu nome" }
          },
          required: ["name"]
        },
      },
      {
        name: "somar_numeros",
        description: "Soma dois números reais e retorna o resultado",
        inputSchema: {
          type: "object",
          properties: {
            a: { type: "number", description: "Primeiro número" },
            b: { type: "number", description: "Segundo número" }
          },
          required: ["a", "b"]
        },
      }
    ],
  };
});

// 2 Execute Logic
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "say_hello":
      return {
        content: [{ type: "text", text: `Olá, ${args.name}! MCP rodando perfeitamente.` }],
      };

    case "somar_numeros":
      const soma = args.a + args.b;
      return {
        content: [{ type: "text", text: `A soma de ${args.a} + ${args.b} é igual a ${soma}.` }],
      };

    default:
      throw new Error("Ferramenta não encontrada");
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);