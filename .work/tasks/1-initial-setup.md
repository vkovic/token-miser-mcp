---
id: 1
name: initial-setup
summary: Set up TypeScript MCP server with hello_world test tool and Claude Code integration
---

# Task 1: Initial Project Setup - Hello World MCP Server

## Goal
Set up a basic TypeScript MCP server that Claude Code can connect to, with one test tool to verify the connection works.

## Checklist

### Project Initialization
- [x] Initialize Node.js project with `pnpm init`
- [x] Set up TypeScript configuration (`tsconfig.json`) with strict mode
- [x] Install core dependencies:
  - [x] `@modelcontextprotocol/sdk`
  - [x] `zod`
  - [x] `typescript`
  - [x] `@types/node`
- [x] Add build scripts to `package.json`

### Project Structure
- [x] Create directory structure:
```
  src/
  ├── index.ts           # Main server entry point
  ├── tools/             # Tool definitions
  │   └── hello.ts       # Test tool
  └── types/             # Shared types
  ```

### Hello World Tool Implementation
- [x] Create `src/tools/hello.ts` with tool definition
  - Input schema: `{ name?: string }` (Zod)
  - Output: `{ message: "Hello {name}!" }`
- [x] Export tool definition

### MCP Server Setup
- [x] Implement `src/index.ts`:
  - [x] Initialize MCP server with stdio transport
  - [x] Register `hello_world` tool
  - [x] Handle tool invocation requests
  - [x] Add error handling
- [x] Add executable entry point

### Testing & Integration
- [x] Build the project (`pnpm build`)
- [x] Test server manually (run with stdio)
- [x] Add MCP server to Claude Code configuration
- [ ] Test tool invocation from Claude Code (requires restart)

### Documentation
- [x] Create/update `README.md` with:
  - [x] Project setup instructions
  - [x] How to run the server
  - [x] How to test with Claude Code
  - [x] Available tools list

## Success Criteria
- Server starts without errors
- Claude Code can discover the server
- `hello_world` tool can be invoked successfully from Claude Code
- Foundation is ready for adding routing and Ollama integration

## Notes
- Keep it minimal - this is just infrastructure validation
- Focus on getting the MCP protocol working correctly
- Don't add Ollama or routing logic yet
