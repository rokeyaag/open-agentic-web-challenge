# Open Agentic Web Challenge — Starter Project

This project is a spec-compliant starter website for the **Open Agentic Web Challenge**, built on the [Worldwide Agentic Web MVP specification](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md) and the official `agentify-website` runtime & tooling.

## Project Structure

```text
.
├── index.html                    # Main website + mounted #agent-app assistant section
├── styles.css                    # Site stylesheet + assistant theme & dialog rules
├── js/
│   ├── site-data.js              # Shared catalog data (imported by page & bridge)
│   └── app.js                    # App.page state & operations (shared by UI & agent actions)
├── site.js                       # Boots ./runtime/index.js and renders confirmation dialogs
├── site-actions.js               # Registers website_* actions (read / write / irreversible)
├── site_assistant.hocon          # Source-of-truth agent network definition
├── site_assistant.network.json   # Generated resolved network JSON (do not edit by hand)
├── agent-manifest.json           # Public agent site manifest (networks, router, policies, actions)
├── agent-mcp.json                # Generated discovery metadata
├── links.json                    # Peer-network link bindings
├── .well-known/                  # Generated nsdeploy discovery files
├── bridge/
│   ├── action-bridge.html        # Generated cross-site bridge frame
│   ├── agent-manifest.json       # Generated bridge manifest
│   └── bridge-actions.js         # Public read actions shared with partner agentic sites
├── runtime/                      # Unchanged browser agent runtime (ES modules)
├── tests/                        # Node.js integration & conformance tests (ScriptedModel)
├── tools/                        # Official build_network, serve_site & check_partner scripts
├── _headers                      # CORS + sandbox CSP headers for static hosting
└── package.json                  # npm scripts for build, check, test, and local serving
```

## Quick Commands

Requires **Node.js 22+**.

```bash
# Build site_assistant.network.json, .well-known/, agent-mcp.json, and bridge/
npm run build

# Validate the HOCON network, manifest, and generated artifacts without writing
npm run check

# Run the automated Node test suite (with ScriptedModel & StubDocument)
npm test

# Serve locally with proper CORS & sandbox CSP headers at http://127.0.0.1:8080/
npm run serve
```

## Testing in Browser

1. Run `npm run serve` and open `http://127.0.0.1:8080/`.
2. Scroll to **Ask Open Agentic Web Starter**, open **⚙ AI model settings**, and connect Mozilla Otari, OpenRouter, or another CORS-enabled provider key.
3. Ask questions like `"What items are in the catalog?"`, `"Add one Spec Conformance Review to my selection"`, or `"Submit a demo request for Alex Rivera"`.
4. When done testing locally on `127.0.0.1`, remove your key via **Delete setup** in **Advanced settings (optional)** and close the tab.

## Static Hosting Notes

Deploy the root directory to any static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel). Ensure CORS (`Access-Control-Allow-Origin: *`) is served on `agent-manifest.json`, `site_assistant.network.json`, `links.json`, `agent-mcp.json`, and `.well-known/*`, and do **not** send `X-Frame-Options` on `bridge/`. See `_headers` for the ready-to-use Netlify/Cloudflare Pages config.
