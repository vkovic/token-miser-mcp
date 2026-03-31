#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { helloToolDefinition } from "./tools/hello.js";

/**
 * TokenMiser MCP Server
 * A hybrid local-cloud MCP server for token optimization
 */
class TokenMiserServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "token-miser-mcp",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers(): void {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: helloToolDefinition.name,
          description: helloToolDefinition.description,
          inputSchema: {
            type: "object",
            properties: {
              name: {
                type: "string",
                description: "Name to greet (optional, defaults to 'World')",
              },
            },
          },
        },
      ],
    }));

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        if (name === helloToolDefinition.name) {
          // Validate and parse input using Zod schema
          const validatedInput = helloToolDefinition.inputSchema.parse(
            args ?? {}
          );
          const result = helloToolDefinition.handler(validatedInput);

          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(result, null, 2),
              },
            ],
          };
        }

        throw new Error(`Unknown tool: ${name}`);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: "text",
              text: `Error: ${errorMessage}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  async start(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("TokenMiser MCP server running on stdio");
  }
}

// Start the server
const server = new TokenMiserServer();
server.start().catch((error) => {
  console.error("Fatal error starting server:", error);
  process.exit(1);
});