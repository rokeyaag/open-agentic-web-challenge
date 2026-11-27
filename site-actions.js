import { App } from "./js/app.js";
import { SiteData } from "./js/site-data.js";

/**
 * Exposes ReliefBridge operations as browser-local agent actions.
 * Only actions listed in agent-manifest.json -> actions.agentTools become website_* tools.
 */
class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.addPledgeItemAction());
    actions.register(SiteActions.setPledgeQuantitiesAction());
    actions.register(SiteActions.submitPledgeAction());
  }

  static readStateAction() {
    return {
      name: "get_aid_hubs_state",
      description: "Read active relief hubs, verified urgent supply needs with remaining quantities, valid dropoff windows, your current pledge draft with its version, latest pledge receipt, and site rules. Call this before answering about hubs or needs, and again in the same turn before submitting a pledge.",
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

  static addPledgeItemAction() {
    return {
      name: "add_pledge_item",
      description: "Call this only when the visitor asks, using a need id from website_get_aid_hubs_state. Adds a quantity of one needed supply item to the pledge draft and returns the updated state and version.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id", "quantity"],
        properties: {
          id: {
            type: "string",
            enum: App.needIds(),
            description: "Need item id from website_get_aid_hubs_state.",
          },
          quantity: {
            type: "integer",
            minimum: 1,
            maximum: 100,
            description: "How many units to add to the pledge draft.",
          },
        },
      },
      execute: SiteActions.addPledgeItem,
    };
  }

  static addPledgeItem(args) {
    return App.page.addPledgeItem(args.id, args.quantity);
  }

  static setPledgeQuantitiesAction() {
    return {
      name: "set_pledge_quantities",
      description: "Call this only when the visitor asks to change or remove items in the pledge draft. Sets exact quantities (0 removes an item) and returns the updated state and version.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["items"],
        properties: {
          items: {
            type: "array",
            minItems: 1,
            maxItems: 20,
            description: "List of {id, quantity} updates.",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["id", "quantity"],
              properties: {
                id: {
                  type: "string",
                  enum: App.needIds(),
                  description: "Need item id from website_get_aid_hubs_state.",
                },
                quantity: {
                  type: "integer",
                  minimum: 0,
                  maximum: 100,
                  description: "Exact quantity to keep (0 removes the item).",
                },
              },
            },
          },
        },
      },
      execute: SiteActions.setPledgeQuantities,
    };
  }

  static setPledgeQuantities(args) {
    return App.page.setPledgeQuantities(args.items);
  }

  static submitPledgeAction() {
    return {
      name: "submit_pledge",
      description: "Submit a demo supply pledge for the current pledge draft. First ask the visitor for their name, contact phone/email, and drop-off window from website_get_aid_hubs_state. In the same turn you call this, first call website_get_aid_hubs_state to get the current expectedVersion. The browser asks the visitor to confirm.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["visitorName", "contact", "dropoffWindow", "expectedVersion"],
        properties: {
          visitorName: {
            type: "string",
            minLength: 1,
            maxLength: 80,
            description: "The volunteer's name.",
          },
          contact: {
            type: "string",
            minLength: 1,
            maxLength: 100,
            description: "Phone number or email for drop-off coordination.",
          },
          dropoffWindow: {
            type: "string",
            enum: SiteData.DROPOFF_WINDOWS,
            description: "Selected drop-off window from website_get_aid_hubs_state.",
          },
          note: {
            type: "string",
            maxLength: 240,
            description: "Optional note for the hub coordinator.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "Latest version from website_get_aid_hubs_state or a draft change in this turn.",
          },
        },
      },
      execute: SiteActions.submitPledge,
    };
  }

  static submitPledge(args) {
    return App.page.submitPledge(args);
  }
}

export const registerActions = SiteActions.registerActions;
