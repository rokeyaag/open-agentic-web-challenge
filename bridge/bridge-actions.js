import { SiteData } from "../js/site-data.js";
import { trustedHtml } from "../runtime/trusted-types.js";

/**
 * Shares public, read-only relief hub info and remaining supply needs
 * with any external agentic website calling ReliefBridge via the action bridge.
 * Never exposes visitor drafts or private contact details.
 */
class BridgeActions {
  static EVERY_SITE = ["*"];
  static PAGE = new URL("../index.html", import.meta.url).href;

  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
  }

  static readStateAction() {
    return {
      name: "get_aid_hubs_state",
      description: "Read public relief hubs, hours, accessibility notes, drop-off windows, and verified urgent supply needs with remaining quantities. Changes nothing. Call this before answering about relief supplies or hubs.",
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
      dropoffWindows: [...SiteData.DROPOFF_WINDOWS],
      hubs: SiteData.HUBS.map((hub) => ({ ...hub })),
      needs: SiteData.NEEDS.map((need) => ({
        id: need.id,
        hubId: need.hubId,
        name: need.name,
        category: need.category,
        unit: need.unit,
        neededQty: need.neededQty,
        remainingQty: Math.max(0, need.neededQty - need.pledgedQty),
        priority: need.priority,
        notes: need.notes,
      })),
      facts: {
        mission: page.querySelector("#site-overview")?.textContent.trim() || "",
        intakeRules: page.querySelector("#intake-rules")?.textContent.trim() || "",
        unsupported: page.querySelector("#unsupported-note")?.textContent.trim() || "",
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
