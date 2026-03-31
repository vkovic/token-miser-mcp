# TokenMiser MCP Server

A Model Context Protocol (MCP) server for hybrid local-cloud token optimization. Routes utility tasks to local LLMs (via Ollama) to reduce token costs and latency for cloud models.

## Quick Start

### Prerequisites
- Node.js 20+
- pnpm
- Ollama (for local inference)

### Installation

```bash
# Install dependencies
pnpm install

# Build the project
pnpm build
```

### Running the Server

The server runs on stdio transport:

```bash
node dist/index.js
```

### Integration with Claude Code

Add to your `~/.claude/settings.json`:

```json
{
  "mcpServers": {
    "token-miser": {
      "command": "node",
      "args": ["/path/to/token-miser-mcp/dist/index.js"]
    }
  }
}
```

After adding, restart Claude Code to pick up the new MCP server.

## Available Tools

### `hello_world`
A simple test tool to verify MCP server connectivity.

**Input:**
- `name` (string, optional): Name to greet (defaults to "World")

**Example:**
```json
{
  "name": "Claude"
}
```

**Output:**
```json
{
  "message": "Hello Claude!"
}
```

## Development

### Project Structure

```
src/
├── index.ts           # Main MCP server entry point
├── tools/             # Tool definitions
│   └── hello.ts       # Test tool
└── types/             # Shared types
```

### Building

```bash
# One-time build
pnpm build

# Watch mode
pnpm watch
```

## Roadmap

- [x] Basic MCP server with stdio transport
- [x] Hello world test tool
- [ ] Ollama integration
- [ ] Complexity routing (local vs cloud)
- [ ] Utility task execution

## Architecture

TokenMiser acts as a transparent utility layer:
1. Claude Code invokes MCP tool
2. TokenMiser routes based on complexity:
   - **Utility tasks** → Execute via Ollama → Return result
   - **High intelligence tasks** → Return routing decision for cloud handling
3. Optimizes token costs by offloading simple tasks locally

See `.work/specs.md` for full technical specification.