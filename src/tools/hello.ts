import { z } from "zod";

/**
 * Schema for the hello_world tool input
 */
export const HelloInputSchema = z.object({
  name: z.string().optional().default("World"),
});

export type HelloInput = z.infer<typeof HelloInputSchema>;

/**
 * Hello world tool implementation
 * Simple test tool to verify MCP server connectivity
 */
export function helloWorld(input: HelloInput): { message: string } {
  return {
    message: `Hello ${input.name}!`,
  };
}

/**
 * Tool definition for MCP registration
 */
export const helloToolDefinition = {
  name: "hello_world",
  description: "A simple test tool that greets the user. Used to verify MCP server connectivity.",
  inputSchema: HelloInputSchema,
  handler: helloWorld,
};