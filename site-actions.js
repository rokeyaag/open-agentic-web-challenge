import { App } from "./js/app.js";

/**
 * Registers this site's operations with the browser agent runtime.
 * Only action names listed under actions.agentTools in agent-manifest.json
 * become website_* tools for the model.
 */
class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.addItemAction());
    actions.register(SiteActions.submitRequestAction());
  }

  static readStateAction() {
    return {
      name: "get_site_state",
      description: "Read the catalog items, current selection, selection version, latest request, and site facts from this page. Call this before answering about items or selection, and again in the same turn before submitting a request.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.readState,
    };
  }

  static readState() {
    return App.page.getState();
  }

  static addItemAction() {
    return {
      name: "add_item",
      description: "Call this only when the visitor asks, using an id from website_get_site_state. Adds a quantity of a catalog item to the visible selection and returns the updated state and version.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id", "quantity"],
        properties: {
          id: {
            type: "string",
            enum: App.page.catalogIds(),
            description: "Catalog item id from website_get_site_state.",
          },
          quantity: {
            type: "integer",
            minimum: 1,
            maximum: 100,
            description: "How many units of this item to add.",
          },
        },
      },
      execute: SiteActions.addItem,
    };
  }

  static addItem(args) {
    return App.page.addItem(args.id, args.quantity);
  }

  static submitRequestAction() {
    return {
      name: "submit_request",
      description: "Submit a demo request for the currently selected items. Ask for the visitor's name first. In the same turn you call this, first call website_get_site_state to read the current expectedVersion. The browser asks the visitor to confirm.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["visitorName", "expectedVersion"],
        properties: {
          visitorName: {
            type: "string",
            minLength: 1,
            maxLength: 80,
            description: "The visitor's name.",
          },
          note: {
            type: "string",
            maxLength: 240,
            description: "Optional project or request note.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "Latest selection version from website_get_site_state or website_add_item in this turn.",
          },
        },
      },
      execute: SiteActions.submitRequest,
    };
  }

  static submitRequest(args) {
    return App.page.submitRequest(args);
  }
}

export const registerActions = SiteActions.registerActions;
