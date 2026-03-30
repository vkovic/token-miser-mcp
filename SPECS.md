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
- **Internal Logic (Two-Phase):**
  1. **Regex Pre-scan:** Pattern-based detection for known formats (AWS keys, JWTs, GitHub tokens, emails, IPs, credit cards).
  2. **LLM Fuzzy Scan:** Local model identifies context-dependent secrets the regex missed (custom API keys, hardcoded passwords in variable assignments).
- **Output:** Redacted string where sensitive data is replaced by placeholders like `[REDACTED_SECRET_n]`.

### B. The "Complexity Router"
An evaluation tool that determines if a user request is "High Intelligence" (Cloud) or "Utility" (Local).
- **Local Tasks:** RegEx generation, unit test boilerplate, docstring generation, JSON formatting, summarization.
- **Cloud Tasks:** Architectural reasoning, multi-file refactoring, complex bug hunting.

#### Routing Mechanism (Hybrid Approach)
1. **Keyword Matching (Fast Path):** Scan task description for local-task phrases ("generate regex", "write docstring", "format JSON", "summarize"). High-confidence match → recommend local immediately.
2. **Content Heuristics:** Analyze input size, file count, presence of architectural keywords ("refactor", "design", "architecture"). Small/simple inputs lean local.
3. **LLM Fallback:** If rules are inconclusive, invoke local model to classify. Return recommendation with lower confidence score.

### C. The "Context Refiner"
Compresses large local files into semantic summaries to fit within the Cloud Agent's context window more efficiently.
- **Strategy:** LLM-based summarization via local model.
- **Use Case:** Before sending large codebases or documentation to cloud, compress to essential structure and semantics.

---

## 4. MCP Tool Definitions (Zod Schemas)

### `tool: complexity_route`
Evaluates task complexity and recommends local vs cloud execution.
```typescript
const ComplexityRouteSchema = z.object({
  task_description: z.string().describe("What the user wants to accomplish"),
  input_preview: z.string().optional().describe("First ~500 chars of input for heuristic analysis")
});

// Response type
type ComplexityRouteResponse = {
  recommendation: "local" | "cloud";
  confidence: number;  // 0.0 - 1.0
  reasoning: string;   // Explanation for the routing decision
};
```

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

**Mode behavior:**
- **Normal mode:** Redacts definite secrets (API keys, JWTs, emails, IPs, credit cards).
- **Aggressive mode:** Also redacts ambiguous patterns:
  - UUIDs and hashes (MD5, SHA)
  - Internal IPs/URLs (10.x, 192.168.x, localhost, internal domains)
  - Base64-encoded strings

### `tool: context_refine`
Compresses large content into semantic summaries for efficient cloud context usage.
```typescript
const ContextRefineSchema = z.object({
  content: z.string().describe("The large text/code to compress"),
  focus: z.string().optional().describe("What aspects to prioritize in the summary (e.g., 'API signatures', 'data flow')"),
  model_preference: z.enum(["llama3.2", "codellama", "mistral"]).default("llama3.2")
});

// Returns: string (the semantic summary)
```

---

## 5. Implementation Requirements (macOS)

### Environmental Configuration
- **Ollama Check:** Server must verify Ollama is running and required models are pulled before initializing the MCP handshake.
- **Pathing:** MCP config must be compatible with `~/Library/Application Support/Claude/claude_desktop_config.json`.

### Error Handling & Resilience
- **Model Fallback:** If a specific local model fails, the system must fallback to `llama3.2` (the default model).
- **Async Concurrency:** Use `AbortController` for local LLM requests to ensure that if the Cloud Agent cancels a tool call, the local process is terminated immediately.
- **Timeouts:** Set reasonable timeouts for local LLM calls (e.g., 60s) to prevent hanging.

---

## 6. Success Metrics for Demo
- **Zero-Footprint Privacy:** Cloud Agent never sees raw API keys during the workflow.
- **Cost Reduction:** Successful offloading of "trivial" tasks to `localhost`.