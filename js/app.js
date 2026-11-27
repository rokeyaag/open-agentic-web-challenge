import { SiteData } from "./site-data.js";

/**
 * ReliefBridge page controller.
 * Manages live hub needs, the visitor's pledge draft, and confirmed demo pledges.
 * Manual controls and agent actions (site-actions.js) share these exact methods.
 */
export class App {
  static FACTS = {
    mission: "site-overview",
    intakeRules: "intake-rules",
    unsupported: "unsupported-note",
    embedInfo: "embed-note",
  };

  static page = null;

  constructor() {
    this.pledgeDraft = new Map();
    this.fulfilledById = new Map(SiteData.NEEDS.map((need) => [need.id, need.pledgedQty]));
    this.version = 0;
    this.latestPledge = null;
    this.activePriority = "all";
    this.activeHub = "all";

    this.hubsList = document.querySelector("#hubs-list");
    this.needsList = document.querySelector("#needs-list");
    this.priorityFilter = document.querySelector("#priority-filter");
    this.hubFilter = document.querySelector("#hub-filter");
    this.draftList = document.querySelector("#pledge-draft-list");
    this.draftCount = document.querySelector("#pledge-draft-count");
    this.pledgeForm = document.querySelector("#pledge-form");
    this.nameInput = document.querySelector("#visitor-name");
    this.contactInput = document.querySelector("#visitor-contact");
    this.windowSelect = document.querySelector("#dropoff-window");
    this.noteInput = document.querySelector("#visitor-note");
    this.confirmation = document.querySelector("#pledge-confirmation");
    this.embedSnippet = document.querySelector("#embed-snippet");
    this.copyEmbedBtn = document.querySelector("#copy-embed-btn");
    this.copyStatus = document.querySelector("#copy-embed-status");

    this.populateFilters();
    this.bindEvents();
    this.renderHubs();
    this.renderNeeds();
    this.renderDraft();
    this.renderEmbedSnippet();
  }

  static plain(text) {
    return String(text || "").replace(/\s+/g, " ").trim();
  }

  static refusal(reason, field = null) {
    return { ok: false, reason, field };
  }

  static findNeed(id) {
    return SiteData.NEEDS.find((need) => need.id === id) || null;
  }

  static findHub(id) {
    return SiteData.HUBS.find((hub) => hub.id === id) || null;
  }

  static needIds() {
    return SiteData.NEEDS.map((need) => need.id);
  }

  remainingFor(id) {
    const need = App.findNeed(id);
    if (!need) {
      return 0;
    }
    const pledged = this.fulfilledById.get(id) ?? need.pledgedQty;
    return Math.max(0, need.neededQty - pledged);
  }

  populateFilters() {
    if (this.hubFilter) {
      this.hubFilter.replaceChildren();
      const allOpt = new Option("All hubs", "all");
      this.hubFilter.append(allOpt);
      for (const hub of SiteData.HUBS) {
        this.hubFilter.append(new Option(hub.name, hub.id));
      }
      this.hubFilter.value = this.activeHub;
    }

    if (this.windowSelect) {
      this.windowSelect.replaceChildren();
      for (const win of SiteData.DROPOFF_WINDOWS) {
        this.windowSelect.append(new Option(win, win));
      }
      this.windowSelect.value = SiteData.DROPOFF_WINDOWS[0];
    }
  }

  bindEvents() {
    if (this.priorityFilter) {
      this.priorityFilter.addEventListener("change", () => {
        this.activePriority = this.priorityFilter.value || "all";
        this.renderNeeds();
      });
    }

    if (this.hubFilter) {
      this.hubFilter.addEventListener("change", () => {
        this.activeHub = this.hubFilter.value || "all";
        this.renderNeeds();
        this.renderEmbedSnippet();
      });
    }

    if (this.pledgeForm) {
      this.pledgeForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (this.confirmation) {
          this.confirmation.hidden = true;
          this.confirmation.textContent = "";
        }
        const result = this.submitPledge({
          visitorName: this.nameInput ? this.nameInput.value : "",
          contact: this.contactInput ? this.contactInput.value : "",
          dropoffWindow: this.windowSelect ? this.windowSelect.value : SiteData.DROPOFF_WINDOWS[0],
          note: this.noteInput ? this.noteInput.value : "",
          expectedVersion: this.version,
        });
        if (!result.ok) {
          if (this.confirmation) {
            this.confirmation.hidden = false;
            this.confirmation.dataset.kind = "error";
            this.confirmation.textContent = result.reason;
          }
          return;
        }
        if (this.pledgeForm.reset) {
          this.pledgeForm.reset();
        }
        if (this.windowSelect) {
          this.windowSelect.value = SiteData.DROPOFF_WINDOWS[0];
        }
      });
    }

    if (this.copyEmbedBtn) {
      this.copyEmbedBtn.addEventListener("click", async () => {
        const text = this.embedSnippet ? this.embedSnippet.textContent : "";
        if (!text) {
          return;
        }
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
          }
          if (this.copyStatus) {
            this.copyStatus.textContent = "Embed snippet copied.";
          }
        } catch {
          if (this.copyStatus) {
            this.copyStatus.textContent = "Copy the snippet manually from the box above.";
          }
        }
      });
    }
  }

  renderHubs() {
    if (!this.hubsList) {
      return;
    }
    this.hubsList.replaceChildren();
    for (const hub of SiteData.HUBS) {
      const card = document.createElement("article");
      card.className = "hub-card";

      const title = document.createElement("h3");
      title.textContent = hub.name;

      const meta = document.createElement("p");
      meta.className = "meta-line";
      meta.textContent = `${hub.zone} · ${hub.hours}`;

      const services = document.createElement("p");
      services.textContent = `Services: ${hub.services.join(", ")}`;

      const access = document.createElement("p");
      access.className = "access-note";
      access.textContent = hub.accessibility;

      card.append(title, meta, services, access);
      this.hubsList.append(card);
    }
  }

  renderNeeds() {
    if (!this.needsList) {
      return;
    }
    this.needsList.replaceChildren();
    for (const need of SiteData.NEEDS) {
      if (this.activePriority !== "all" && need.priority !== this.activePriority) {
        continue;
      }
      if (this.activeHub !== "all" && need.hubId !== this.activeHub) {
        continue;
      }
      const hub = App.findHub(need.hubId);
      const remaining = this.remainingFor(need.id);

      const card = document.createElement("article");
      card.className = `need-card priority-${need.priority}`;

      const badge = document.createElement("span");
      badge.className = `badge badge-${need.priority}`;
      badge.textContent = need.priority.toUpperCase();

      const title = document.createElement("h3");
      title.textContent = need.name;

      const hubLine = document.createElement("p");
      hubLine.className = "meta-line";
      hubLine.textContent = `${hub ? hub.name : need.hubId} · ${need.category}`;

      const qtyLine = document.createElement("p");
      qtyLine.textContent = remaining > 0
        ? `Still needed: ${remaining} ${need.unit} (of ${need.neededQty})`
        : `Fully pledged (${need.neededQty} ${need.unit})`;

      const noteLine = document.createElement("p");
      noteLine.className = "need-note";
      noteLine.textContent = need.notes;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.disabled = remaining === 0;
      btn.textContent = remaining > 0 ? "Add 1 to pledge" : "Goal met";
      btn.addEventListener("click", () => {
        this.addPledgeItem(need.id, 1);
      });

      card.append(badge, title, hubLine, qtyLine, noteLine, btn);
      this.needsList.append(card);
    }
  }

  renderDraft() {
    let totalUnits = 0;
    const rows = [];

    for (const [id, quantity] of this.pledgeDraft.entries()) {
      const need = App.findNeed(id);
      const hub = need ? App.findHub(need.hubId) : null;
      if (!need) {
        continue;
      }
      totalUnits += quantity;

      const li = document.createElement("li");
      li.className = "draft-row";

      const label = document.createElement("span");
      label.textContent = `${need.name} × ${quantity} ${need.unit} (${hub ? hub.name : need.hubId})`;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "ghost-btn";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => {
        this.setPledgeQuantities([{ id, quantity: 0 }]);
      });

      li.append(label, removeBtn);
      rows.push(li);
    }

    if (this.draftList) {
      if (rows.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = "No supply items in your pledge draft yet.";
        this.draftList.replaceChildren(empty);
      } else {
        this.draftList.replaceChildren(...rows);
      }
    }
    if (this.draftCount) {
      this.draftCount.textContent = String(totalUnits);
    }
  }

  renderEmbedSnippet() {
    if (!this.embedSnippet) {
      return;
    }
    const origin = typeof window !== "undefined" ? new URL("./", document.URL).href : "https://your-site.example/";
    const hubAttr = this.activeHub !== "all" ? ` hub="${this.activeHub}"` : "";
    this.embedSnippet.textContent = `<script type="module" src="${origin}widget/relief-bridge-widget.js"></script>\n<relief-bridge-card manifest-base="${origin}"${hubAttr}></relief-bridge-card>`;
  }

  getFacts() {
    const facts = {};
    for (const [key, id] of Object.entries(App.FACTS)) {
      const el = document.querySelector(`#${id}`);
      facts[key] = el ? App.plain(el.textContent) : "";
    }
    const recallLink = document.querySelector("#partner-recall-link");
    facts.partnerRecallUrl = recallLink?.href || "https://chen931222.github.io/recalled/";
    return facts;
  }

  getState() {
    const draftItems = [];
    let draftUnits = 0;

    for (const [id, quantity] of this.pledgeDraft.entries()) {
      const need = App.findNeed(id);
      const hub = need ? App.findHub(need.hubId) : null;
      if (!need) {
        continue;
      }
      draftUnits += quantity;
      draftItems.push({
        id: need.id,
        name: need.name,
        hubId: need.hubId,
        hubName: hub ? hub.name : need.hubId,
        quantity,
        unit: need.unit,
      });
    }

    return {
      siteName: SiteData.SITE_NAME,
      version: this.version,
      dropoffWindows: [...SiteData.DROPOFF_WINDOWS],
      hubs: SiteData.HUBS.map((hub) => ({ ...hub })),
      needs: SiteData.NEEDS.map((need) => ({
        id: need.id,
        hubId: need.hubId,
        name: need.name,
        category: need.category,
        unit: need.unit,
        neededQty: need.neededQty,
        remainingQty: this.remainingFor(need.id),
        priority: need.priority,
        notes: need.notes,
      })),
      pledgeDraft: {
        totalUnits: draftUnits,
        items: draftItems,
      },
      latestPledge: this.latestPledge,
      facts: this.getFacts(),
    };
  }

  addPledgeItem(id, quantity = 1) {
    const need = App.findNeed(id);
    if (!need) {
      return App.refusal(`Unknown supply item "${id}".`, "id");
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      return App.refusal("Quantity must be an integer between 1 and 100.", "quantity");
    }
    const remaining = this.remainingFor(id);
    const current = this.pledgeDraft.get(id) || 0;
    const nextQty = current + quantity;
    if (nextQty > remaining) {
      return App.refusal(
        `Only ${remaining} ${need.unit} of ${need.name} remain needed (${current} already in your draft).`,
        "quantity",
      );
    }
    this.pledgeDraft.set(id, nextQty);
    this.version += 1;
    this.renderDraft();
    return {
      ok: true,
      ...this.getState(),
    };
  }

  setPledgeQuantities(items) {
    if (!Array.isArray(items) || items.length === 0) {
      return App.refusal("Provide at least one supply item update.", "items");
    }
    const nextMap = new Map(this.pledgeDraft);
    for (const entry of items) {
      if (!entry || typeof entry !== "object") {
        return App.refusal("Each item update must specify id and quantity.", "items");
      }
      const need = App.findNeed(entry.id);
      if (!need) {
        return App.refusal(`Unknown supply item "${entry.id}".`, "items");
      }
      if (!Number.isInteger(entry.quantity) || entry.quantity < 0 || entry.quantity > 100) {
        return App.refusal(`Quantity for ${need.name} must be an integer between 0 and 100.`, "items");
      }
      const remaining = this.remainingFor(entry.id);
      if (entry.quantity > remaining) {
        return App.refusal(`Only ${remaining} ${need.unit} of ${need.name} remain needed.`, "items");
      }
      if (entry.quantity === 0) {
        nextMap.delete(entry.id);
      } else {
        nextMap.set(entry.id, entry.quantity);
      }
    }

    this.pledgeDraft = nextMap;
    this.version += 1;
    this.renderDraft();
    return {
      ok: true,
      ...this.getState(),
    };
  }

  checkPledge(args) {
    if (!args || typeof args !== "object") {
      return App.refusal("Pledge details are missing.");
    }
    if (args.expectedVersion !== this.version) {
      return App.refusal(
        `Your pledge draft changed since it was read (expected version ${this.version}, got ${args.expectedVersion}). Read the current state first.`,
        "expectedVersion",
      );
    }
    if (this.pledgeDraft.size === 0) {
      return App.refusal("Add at least one supply item before submitting a pledge.", "pledgeDraft");
    }
    for (const [id, qty] of this.pledgeDraft.entries()) {
      const need = App.findNeed(id);
      const remaining = this.remainingFor(id);
      if (!need || qty > remaining) {
        return App.refusal(
          `Remaining need for ${need ? need.name : id} is now ${remaining}. Update your draft first.`,
          "pledgeDraft",
        );
      }
    }
    const visitorName = App.plain(args.visitorName);
    if (!visitorName) {
      return App.refusal("Please provide your name before submitting a pledge.", "visitorName");
    }
    const contact = App.plain(args.contact);
    if (contact.length < 5) {
      return App.refusal("Please provide a phone number or email (at least 5 characters) for drop-off coordination.", "contact");
    }
    const dropoffWindow = App.plain(args.dropoffWindow);
    if (!SiteData.DROPOFF_WINDOWS.includes(dropoffWindow)) {
      return App.refusal(
        `Choose one of the valid drop-off windows: ${SiteData.DROPOFF_WINDOWS.join(", ")}.`,
        "dropoffWindow",
      );
    }

    const state = this.getState();
    const hubs = [...new Set(state.pledgeDraft.items.map((item) => item.hubName))];
    return {
      ok: true,
      visitorName,
      contact,
      dropoffWindow,
      note: App.plain(args.note),
      hubsSummary: hubs.join(", "),
      itemsSummary: state.pledgeDraft.items.map((item) => `${item.name} × ${item.quantity} ${item.unit}`).join(", "),
      totalUnits: state.pledgeDraft.totalUnits,
    };
  }

  submitPledge(args) {
    const check = this.checkPledge(args);
    if (!check.ok) {
      return check;
    }

    for (const [id, qty] of this.pledgeDraft.entries()) {
      const current = this.fulfilledById.get(id) ?? 0;
      this.fulfilledById.set(id, current + qty);
    }

    const receipt = {
      ok: true,
      pledgeId: `RB-${String(this.version + 1).padStart(4, "0")}`,
      visitorName: check.visitorName,
      dropoffWindow: check.dropoffWindow,
      hubsSummary: check.hubsSummary,
      itemsSummary: check.itemsSummary,
      totalUnits: check.totalUnits,
      note: check.note,
    };

    this.latestPledge = receipt;
    this.pledgeDraft.clear();
    this.version += 1;
    this.renderNeeds();
    this.renderDraft();

    if (this.confirmation) {
      this.confirmation.hidden = false;
      this.confirmation.dataset.kind = "success";
      this.confirmation.textContent = `Demo pledge ${receipt.pledgeId} recorded for ${receipt.visitorName} (${receipt.dropoffWindow}): ${receipt.itemsSummary}.`;
    }
    return receipt;
  }
}

App.page = new App();
