import { SiteData } from "./site-data.js";

/**
 * Page controller managing catalog items, selection state, and request submission.
 * Both manual DOM interactions and agent actions (via site-actions.js) invoke App.page.
 */
export class App {
  static FACTS = {
    overview: "site-overview",
    contact: "site-contact",
  };

  static page = null;

  constructor() {
    this.selection = new Map();
    this.version = 0;
    this.latestRequest = null;

    this.catalogList = document.querySelector("#catalog-list");
    this.selectionList = document.querySelector("#selection-list");
    this.selectionTotal = document.querySelector("#selection-total");
    this.selectionCount = document.querySelector("#selection-count");
    this.requestForm = document.querySelector("#request-form");
    this.nameInput = document.querySelector("#visitor-name");
    this.noteInput = document.querySelector("#visitor-note");
    this.confirmation = document.querySelector("#request-confirmation");

    this.bindEvents();
    this.renderCatalog();
    this.renderSelection();
  }

  static money(cents) {
    if (cents === 0) {
      return "Free";
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  }

  static findItem(id) {
    return SiteData.CATALOG.find((item) => item.id === id) || null;
  }

  static plain(text) {
    return String(text || "").replace(/\s+/g, " ").trim();
  }

  static refusal(reason, field = null) {
    return { ok: false, reason, field };
  }

  bindEvents() {
    if (this.requestForm) {
      this.requestForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const result = this.submitRequest({
          visitorName: this.nameInput ? this.nameInput.value : "",
          note: this.noteInput ? this.noteInput.value : "",
          expectedVersion: this.version,
        });
        if (!result.ok && this.confirmation) {
          this.confirmation.hidden = false;
          this.confirmation.textContent = result.reason;
          return;
        }
        if (this.requestForm.reset) {
          this.requestForm.reset();
        }
      });
    }
  }

  renderCatalog() {
    if (!this.catalogList) {
      return;
    }
    this.catalogList.replaceChildren();
    for (const item of SiteData.CATALOG) {
      const card = document.createElement("article");
      card.className = "catalog-card";

      const title = document.createElement("h3");
      title.textContent = item.name;

      const meta = document.createElement("p");
      meta.className = "catalog-meta";
      meta.textContent = `${item.category} · ${App.money(item.priceCents)}`;

      const desc = document.createElement("p");
      desc.textContent = item.summary;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = `Add ${item.name}`;
      btn.addEventListener("click", () => {
        this.addItem(item.id, 1);
      });

      card.append(title, meta, desc, btn);
      this.catalogList.append(card);
    }
  }

  renderSelection() {
    let count = 0;
    let totalCents = 0;
    const rows = [];

    for (const [id, quantity] of this.selection.entries()) {
      const item = App.findItem(id);
      if (!item) {
        continue;
      }
      count += quantity;
      totalCents += item.priceCents * quantity;

      const li = document.createElement("li");
      li.textContent = `${item.name} × ${quantity} (${App.money(item.priceCents * quantity)})`;
      rows.push(li);
    }

    if (this.selectionList) {
      if (rows.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = "No items selected yet.";
        this.selectionList.replaceChildren(empty);
      } else {
        this.selectionList.replaceChildren(...rows);
      }
    }
    if (this.selectionCount) {
      this.selectionCount.textContent = String(count);
    }
    if (this.selectionTotal) {
      this.selectionTotal.textContent = App.money(totalCents);
    }
  }

  catalogIds() {
    return SiteData.CATALOG.map((item) => item.id);
  }

  getFacts() {
    const facts = {};
    for (const [key, id] of Object.entries(App.FACTS)) {
      const el = document.querySelector(`#${id}`);
      facts[key] = el ? App.plain(el.textContent) : "";
    }
    return facts;
  }

  getState() {
    const items = [];
    let totalCents = 0;
    for (const [id, quantity] of this.selection.entries()) {
      const item = App.findItem(id);
      if (!item) {
        continue;
      }
      const lineTotalCents = item.priceCents * quantity;
      totalCents += lineTotalCents;
      items.push({
        id: item.id,
        name: item.name,
        quantity,
        unitPrice: App.money(item.priceCents),
        lineTotal: App.money(lineTotalCents),
      });
    }

    return {
      siteName: SiteData.SITE_NAME,
      version: this.version,
      catalog: SiteData.CATALOG.map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        price: App.money(item.priceCents),
        summary: item.summary,
      })),
      selection: {
        items,
        total: App.money(totalCents),
      },
      latestRequest: this.latestRequest,
      facts: this.getFacts(),
    };
  }

  addItem(id, quantity = 1) {
    const item = App.findItem(id);
    if (!item) {
      return App.refusal(`Unknown catalog item "${id}".`, "id");
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      return App.refusal("Quantity must be an integer between 1 and 100.", "quantity");
    }
    const nextQty = (this.selection.get(id) || 0) + quantity;
    this.selection.set(id, nextQty);
    this.version += 1;
    this.renderSelection();
    return {
      ok: true,
      ...this.getState(),
    };
  }

  checkRequest(args) {
    if (!args || typeof args !== "object") {
      return App.refusal("Request details are missing.");
    }
    if (args.expectedVersion !== this.version) {
      return App.refusal(
        `Selection changed since it was read (expected version ${this.version}, got ${args.expectedVersion}). Read the page state again.`,
        "expectedVersion",
      );
    }
    if (this.selection.size === 0) {
      return App.refusal("Select at least one catalog item before submitting a request.", "selection");
    }
    const visitorName = App.plain(args.visitorName);
    if (!visitorName) {
      return App.refusal("Please provide your name before submitting.", "visitorName");
    }
    const state = this.getState();
    return {
      ok: true,
      visitorName,
      note: App.plain(args.note),
      itemsSummary: state.selection.items.map((item) => `${item.name} × ${item.quantity}`).join(", "),
      total: state.selection.total,
    };
  }

  submitRequest(args) {
    const check = this.checkRequest(args);
    if (!check.ok) {
      return check;
    }
    const receipt = {
      ok: true,
      requestId: `REQ-${String(this.version + 1).padStart(4, "0")}`,
      visitorName: check.visitorName,
      note: check.note,
      itemsSummary: check.itemsSummary,
      total: check.total,
    };
    this.latestRequest = receipt;
    this.selection.clear();
    this.version += 1;
    this.renderSelection();

    if (this.confirmation) {
      this.confirmation.hidden = false;
      this.confirmation.textContent = `Request ${receipt.requestId} recorded for ${receipt.visitorName}: ${receipt.itemsSummary} (${receipt.total}).`;
    }
    return receipt;
  }
}

App.page = new App();
