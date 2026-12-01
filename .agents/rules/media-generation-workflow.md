---
trigger: always_on
description: "Preferred options for image generation, animation, and video generation (Canva connector, Google AI Studio, Gemini AI, and Google Flow via custom-browser)."
---

# Image, Animation & Video Generation Workflow Preferences

When generating or animating visual media (illustrations, scene assets, animations, or videos), choose from the following approved options as needed instead of unrequested fallbacks:

## 1. Image Generation & Animation
Choose from these options based on the task requirements:
- **Canva via MCP Connector** (`canva` / `canva_canva` MCP tools such as `generate-image`, `create-design`, `edit-design`, `remove-background`, `separate-image-layers`, and `export-design`).
- **Google AI Studio via `custom-browser`** (`https://aistudio.google.com/` via `call_mcp_tool` with `ServerName: "custom-browser"`).
- **Gemini AI via `custom-browser`** (`https://gemini.google.com/` via `call_mcp_tool` with `ServerName: "custom-browser"`).

## 2. Video Generation
Choose from these options based on the task requirements:
- **Gemini AI via `custom-browser`** (`https://gemini.google.com/` via `call_mcp_tool` with `ServerName: "custom-browser"`).
- **Google Flow via `custom-browser`** (`https://flow.google.com/` via `call_mcp_tool` with `ServerName: "custom-browser"`).

## Browser Access Rule
- Always use the **`custom-browser`** MCP server (your active Chrome session) rather than the built-in `browser` subagent for Google AI Studio, Gemini AI, and Google Flow.
- If `custom-browser` is disconnected or unavailable, stop and ask the user to verify Chrome remote debugging (`chrome://inspect/#remote-debugging`) and `custom-browser` in `~/.gemini/config/mcp_config.json` rather than falling back silently.
