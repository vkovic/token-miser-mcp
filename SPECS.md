# Technical Specification: TokenMiser (Hybrid Local-Cloud MCP)

## 1. Project Overview
**TokenMiser** is a Model Context Protocol (MCP) server built in TypeScript. It acts as a local-first architectural layer between High-Intelligence Cloud Models (e.g., Claude 3.5, GPT-4o) and Local LLMs (via Ollama). Its primary purpose is to offload "utility tasks" locally to optimize token costs, reduce latency, and ensure data privacy by scrubbing sensitive information before it reaches the cloud.

---

## 2. Technical Stack
- **Language:** TypeScript (Strict Mode)
- **Runtime:** Node.js (v20+) on macOS
- **Communication:** JSON-RPC 2.0 over Standard I/O (stdio)
- **Schema Validation:** Zod
- **Local Inference:** Ollama API (`http://localhost:11434`)
- **Primary Host Target:** Claude Desktop / Cursor

---

## 3. Core Architecture & Logic

### A. The "Privacy Shield" Filter
A local pre-processing tool that identifies and redacts PII (Personally Identifiable Information) and Secrets.
- **Input:** Raw code or text.
- **Internal Logic:** Executes a 1-shot prompt against a local model (e.g., `llama3.2`) to identify patterns (API Keys, JWTs, emails, IPs).
- **Output:** Redacted string where sensitive data is replaced by placeholders like `[REDACTED_SECRET_n]`.

### B. The "Complexity Router"
An evaluation tool that determines if a user request is "High Intelligence" (Cloud) or "Utility" (Local).
- **Local Tasks:** RegEx generation, unit test boilerplate, docstring generation, JSON formatting, summarization.
- **Cloud Tasks:** Architectural reasoning, multi-file refactoring, complex bug hunting.

### C. The "Context Refiner"
Compresses large local files into semantic summaries to fit within the Cloud Agent's context window more efficiently.

---

## 4. MCP Tool Definitions (Zod Schemas)

### `tool: local_utility_exec`
Executes low-level coding tasks locally to save cloud tokens.
```typescript
const LocalUtilitySchema = z.object({
  task: z.string().describe("The specific micro-task to perform"),
  input_data: z.string().describe("The code or text to process"),
  model_preference: z.enum(["llama3.2", "codellama", "mistral"]).default("llama3.2")
});
```

### `tool: privacy_scrub`
The security gatekeeper for cloud-bound data.
```typescript
const PrivacyScrubSchema = z.object({
  content: z.string().describe("Text to be scrubbed before cloud transmission"),
  aggressive_mode: z.boolean().default(false).describe("Whether to flag ambiguous patterns")
});
```

---

## 5. Implementation Requirements (macOS)

### Environmental Configuration
- **Ollama Check:** Server must verify Ollama is running and required models are pulled before initializing the MCP handshake.
- **Pathing:** MCP config must be compatible with `~/Library/Application Support/Claude/claude_desktop_config.json`.

### Error Handling & Resilience
- **Model Fallback:** If a specific local model fails, the system must fallback to a generic `llama3` instance.
- **Async Concurrency:** Use `AbortController` for local LLM requests to ensure that if the Cloud Agent cancels a tool call, the local process is terminated immediately.
- **Streaming:** Implement internal streaming for local responses to minimize "Time to First Token" (TTFT) in the IDE.

---

## 6. Success Metrics for Demo
- **Zero-Footprint Privacy:** Cloud Agent never sees raw API keys during the workflow.
- **Cost Reduction:** Successful offloading of "trivial" tasks to `localhost`.
- **Protocol Compliance:** Fully passes the `mcp-inspector` validation suite.