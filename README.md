# ReliefBridge — Open Agentic Community Aid Matcher

Built for the **Open Agentic Web Challenge** (Social Good), **ReliefBridge** connects volunteers with verified urgent supply needs across local community relief hubs using open web standards and browser-side AI agents.

## Key Features

- **Verified Needs & Hub Directory:** Filter urgent supply needs by relief hub and priority (`critical`, `high`, `standard`), check accessibility & services, and manage a pledge draft directly on the page or through the AI coordinator.
- **Browser-Executed Agent Network (`relief_bridge`):** Conforms to the [Worldwide Agentic Web MVP Spec](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md). Runs in the visitor's browser with Bring-Your-Own-Key (BYOK) LLM settings (Mozilla Otari, OpenRouter, OpenAI, etc.).
- **Human-in-the-Loop Safety:** Read (`get_aid_hubs_state`) and reversible draft edits (`add_pledge_item`, `set_pledge_quantities`) update live UI state; irreversible pledge submission (`submit_pledge`) validates `expectedVersion` and requires explicit visitor confirmation via a custom review dialog.
- **Cross-Site Action Bridge & Embeddable Widget:** Shares read-only hub and supply data via `bridge/bridge-actions.js` for any partner agentic website, and ships a 2-line `<relief-bridge-card>` Web Component (`widget/relief-bridge-widget.js`) for any community website.

## Project Structure

```text
.
├── index.html                        # ReliefBridge UI + mounted #agent-app assistant
├── styles.css                        # App styling + runtime/dialog CSS overrides
├── js/
│   ├── site-data.js                  # Shared hub directory, urgent needs & drop-off windows
│   └── app.js                        # App.page state, draft builder & pledge validation
├── widget/
│   └── relief-bridge-widget.js       # Reusable <relief-bridge-card> custom element
├── site.js                           # Boots ./runtime/index.js & custom confirmation dialog
├── site-actions.js                   # Registers website_* actions for the browser agent
├── relief_bridge.hocon               # Source-of-truth Neuro SAN HOCON network
├── relief_bridge.network.json        # Generated network JSON (via npm run build)
├── agent-manifest.json               # Public manifest (BYOK router, peer_policy, actions)
├── agent-mcp.json                    # Generated discovery metadata
├── links.json                        # Peer-network link bindings
├── .well-known/                      # Generated nsdeploy discovery files
├── bridge/
│   ├── action-bridge.html            # Generated cross-site bridge frame
│   ├── agent-manifest.json           # Generated bridge manifest
│   └── bridge-actions.js             # Read-only public needs shared with peer sites
├── runtime/                          # Unchanged browser agent runtime
├── tests/                            # Node.js integration & conformance tests
├── scripts/                          # Official build_network, serve_site & check_partner scripts
├── templates/                        # Official HOCON & bridge templates used by build_network
├── _headers                          # CORS & sandbox CSP headers (Netlify / Cloudflare Pages)
└── vercel.json                       # CORS & sandbox CSP headers (Vercel)
```

## Quick Start (Node.js 22+)

```bash
# Build relief_bridge.network.json, .well-known/, agent-mcp.json, and bridge/
npm run build

# Verify generated artifacts and manifest conformance
npm run check

# Run the automated Node test suite
npm test

# Serve locally with CORS & sandbox CSP headers at http://127.0.0.1:8080/
npm run serve
```

## Testing Locally

1. Run `npm run serve` and open `http://127.0.0.1:8080/`.
2. Open **⚙ AI model settings**, connect **Mozilla Otari** (default `alibaba/qwen3.8-flash`) or another CORS-enabled provider key.
3. Try asking:
   - `"Which relief hubs have critical supply needs right now?"`
   - `"Add 5 sealed drinking water jugs to my pledge draft."`
   - `"Check if a Fisher-Price Rock 'n Play sleeper is safe to donate as baby gear."`
   - `"Submit my pledge for Today 13:00-17:00 under Samira Rahman (samira@example.org)."`
4. When finished on `127.0.0.1`, remove your key via **Delete setup** under **Advanced settings (optional)** and close the tab.

## Linked Sites

- **Recalled? (`https://chen931222.github.io/recalled/recall_check`):** ReliefBridge can ask Recalled? whether second-hand baby and kids gear appears in official U.S. CPSC or Health Canada recall notices. Before any request is sent, the browser shows a consent card naming `Recalled? Safety Check` (`chen931222.github.io`) and the first 140 characters of the request; **Always allow** skips the card for that host until the page reloads. ReliefBridge never sends names, emails, or phone numbers in partner requests.
- **Calling ReliefBridge from other sites:** Any external Open Agentic Web site can call `https://rokeyaag.github.io/open-agentic-web-challenge/relief_bridge` (or `https://relief-bridge-sigma.vercel.app/relief_bridge`) and read live public hub needs through `bridge/bridge-actions.js` (`get_aid_hubs_state`).

