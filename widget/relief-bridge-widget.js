/**
 * Reusable <relief-bridge-card> custom element for community websites.
 * Fetches public agent-manifest.json + bridge/bridge-actions.js data via CORS
 * or renders live urgent needs directly from the host ReliefBridge origin.
 */
export class ReliefBridgeCard extends HTMLElement {
  static observedAttributes = ["manifest-base", "hub"];

  connectedCallback() {
    this.renderLoading();
    void this.loadAndRender();
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      void this.loadAndRender();
    }
  }

  baseUrl() {
    const raw = this.getAttribute("manifest-base") || new URL("../", import.meta.url).href;
    return raw.endsWith("/") ? raw : `${raw}/`;
  }

  renderLoading() {
    this.innerHTML = `<div style="border:1px solid #cbd5e1;border-radius:12px;padding:16px;font:14px/1.5 system-ui,sans-serif;background:#fff;color:#0f172a;">Loading ReliefBridge urgent needs…</div>`;
  }

  async loadAndRender() {
    const base = this.baseUrl();
    const hubFilter = this.getAttribute("hub") || "all";
    try {
      const [manifestRes, dataMod] = await Promise.all([
        fetch(new URL("agent-manifest.json", base)),
        import(new URL("js/site-data.js", base).href),
      ]);
      if (!manifestRes.ok) {
        throw new Error(`Manifest returned ${manifestRes.status}`);
      }
      const manifest = await manifestRes.json();
      const { SiteData } = dataMod;
      const needs = SiteData.NEEDS
        .filter((item) => hubFilter === "all" || item.hubId === hubFilter)
        .map((item) => ({
          ...item,
          remaining: Math.max(0, item.neededQty - item.pledgedQty),
          hubName: SiteData.HUBS.find((h) => h.id === item.hubId)?.name || item.hubId,
        }))
        .filter((item) => item.remaining > 0)
        .slice(0, 4);

      this.replaceChildren(this.buildCard(base, manifest.brand || "ReliefBridge", needs));
    } catch (error) {
      const fallback = document.createElement("div");
      fallback.style.cssText = "border:1px solid #fca5a5;border-radius:12px;padding:16px;font:14px/1.5 system-ui,sans-serif;background:#fef2f2;color:#7f1d1d;";
      fallback.textContent = `ReliefBridge widget could not load from ${base}: ${error.message}`;
      this.replaceChildren(fallback);
    }
  }

  buildCard(base, brand, needs) {
    const box = document.createElement("section");
    box.style.cssText = "border:1px solid #cbd5e1;border-radius:12px;padding:16px;font:14px/1.5 system-ui,sans-serif;background:#ffffff;color:#0f172a;";

    const heading = document.createElement("h3");
    heading.style.cssText = "margin:0 0 6px;font-size:16px;";
    heading.textContent = `${brand} — Live Urgent Needs`;

    const list = document.createElement("ul");
    list.style.cssText = "margin:8px 0 12px;padding-left:18px;";

    if (needs.length === 0) {
      const li = document.createElement("li");
      li.textContent = "All listed needs for this filter are currently covered.";
      list.append(li);
    } else {
      for (const item of needs) {
        const li = document.createElement("li");
        li.textContent = `[${item.priority.toUpperCase()}] ${item.name} — ${item.remaining} ${item.unit} needed at ${item.hubName}`;
        list.append(li);
      }
    }

    const link = document.createElement("a");
    link.href = base;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.style.cssText = "display:inline-block;padding:7px 12px;border-radius:8px;background:#0f766e;color:#ffffff;text-decoration:none;font-weight:600;";
    link.textContent = "Pledge supplies on ReliefBridge";

    box.append(heading, list, link);
    return box;
  }
}

if (typeof customElements !== "undefined" && !customElements.get("relief-bridge-card")) {
  customElements.define("relief-bridge-card", ReliefBridgeCard);
}
