import { SiteData } from "../js/site-data.js";
import { trustedHtml } from "../runtime/trusted-types.js";

/**
 * Shares read-only public catalog and page facts with calling agentic websites
 * through the cross-origin action bridge frame.
 */
class BridgeActions {
  static EVERY_SITE = ["*"];
  static PAGE = new URL("../index.html", import.meta.url).href;

  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
  }

  static readStateAction() {
    return {
      name: "get_site_state",
      description: "Read the public catalog items, prices, and site facts from this page. Changes nothing. Call this before answering about available items or pricing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.readState,
    };
  }

  static async readState() {
    const page = await BridgeActions.readPage(BridgeActions.PAGE);
    return {
      siteName: SiteData.SITE_NAME,
      catalog: SiteData.CATALOG.map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        priceCents: item.priceCents,
        summary: item.summary,
      })),
      facts: {
        overview: page.querySelector("#site-overview")?.textContent.trim() || "",
        contact: page.querySelector("#site-contact")?.textContent.trim() || "",
      },
    };
  }

  static async readPage(url) {
    if (typeof DOMParser === "undefined") {
      throw new Error("Reading the site's page needs a browser.");
    }
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`The site's page answered ${response.status}.`);
    }
    const page = new DOMParser().parseFromString(trustedHtml(await response.text()), "text/html");
    const base = page.createElement("base");
    base.href = url;
    page.head.prepend(base);
    return page;
  }
}

export const registerActions = BridgeActions.registerActions;
