---
trigger: always_on
description: "Always use the custom-browser MCP server instead of the built-in browser subagent for external web logins and portals."
---

# External Web Logins & Portals: Use `custom-browser` MCP Server

When a task involves external web logins, authenticated dashboards, SSO/MFA flows, or external web portals (any external site that relies on your active Google Chrome profile, cookies, or saved sessions):

1. **Always use the `custom-browser` MCP server** (`call_mcp_tool` with `ServerName: "custom-browser"`, checking its tool schemas first) rather than the built-in `browser` subagent.
2. **Do not delegate external logins or portals to the built-in `browser` subagent** (`invoke_subagent` with `TypeName: "browser"`), even when general subagent instructions suggest delegating web tasks—the built-in browser runs an isolated profile without the user's existing Chrome sessions.
3. **If `custom-browser` is unavailable or disconnected**, do not silently fall back to the built-in `browser` subagent for external logins or portals. Stop and inform the user so they can check `custom-browser` in `~/.gemini/config/mcp_config.json` and Chrome remote debugging (`chrome://inspect/#remote-debugging`).
