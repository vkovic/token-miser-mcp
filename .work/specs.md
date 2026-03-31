# Technical Specification: TokenMiser (Hybrid Local-Cloud MCP)

## Project Overview

**TokenMiser** is a Model Context Protocol (MCP) server built in TypeScript. It acts as a local-first architectural layer between High-Intelligence Cloud Models (Sonet, Opus, Haiku) and Local LLMs (via Ollama). Its primary purpose is to offload "utility tasks" locally to optimize token costs and reduce latency.

---

## Technical Stack

- **Language:** TypeScript (Strict Mode)
- **Runtime:** Node.js (v20+)
- **Communication:** JSON-RPC 2.0 over Standard I/O (stdio)
- **Schema Validation:** Zod
- **Local Inference:** Ollama API (`http://localhost:11434`)
- **Primary Host Target:** Claude Code

---

## Core Architecture & Logic

### Execution Flow
1. **Claude Code** invokes MCP tool with user request
2. **TokenMiser** routes request:
   - **Utility tasks** → Execute locally via Ollama → Return result to Claude
   - **High Intelligence tasks** → Return routing decision; Claude handles with cloud model
3. MCP server acts as transparent utility layer

### Routing Criteria

**Utility Tasks (Local):**
- Text formatting, transformation, simple parsing
- Regex operations, string manipulation
- Basic data extraction, counting, filtering
- Simple validation, linting
- Template filling

**High Intelligence Tasks (Cloud):**
- Complex reasoning, architectural decisions
- Creative work, nuanced analysis
- Multi-step problem solving
- Code generation with context awareness

### Configuration
- **Ollama Model:** qwen2.5-coder (fast, efficient for utility tasks)
- **Ollama Endpoint:** `http://localhost:11434`
- **Fallback:** If Ollama unavailable → route to cloud

---

## MCP Tool Definitions (Zod Schemas)

### `tool: complexity_route`
Evaluates task complexity and returns routing decision.
- **Input:** `{ task: string }`
- **Output:** `{ route: "local" | "cloud", reason: string }`

### `tool: execute_utility`
Executes utility task locally via Ollama.
- **Input:** `{ task: string, context?: string }`
- **Output:** `{ result: string }`

---

## Success Metrics
- **Cost Reduction:** >30% token savings on eligible workloads
- **Latency Improvement:** <500ms for local utility tasks
- **Routing Accuracy:** >90% correct local/cloud decisions
- **Local Success Rate:** >95% successful local task completions