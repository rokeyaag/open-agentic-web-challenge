/**
 * Shared catalog and static site facts used by both the page UI and the cross-site action bridge.
 */
export class SiteData {
  static SITE_NAME = "Open Agentic Web Starter";

  static CATALOG = [
    {
      id: "starter-kit",
      name: "Agentic Site Starter Kit",
      category: "Template",
      priceCents: 0,
      summary: "Static HTML, CSS, ES modules, manifest, and browser runtime bundle.",
    },
    {
      id: "audit-pass",
      name: "Spec Conformance Review",
      category: "Service",
      priceCents: 2500,
      summary: "Check manifest, CORS headers, grounding rules, and action safety.",
    },
    {
      id: "bridge-pack",
      name: "Cross-Site Bridge Pack",
      category: "Extension",
      priceCents: 1500,
      summary: "Expose read-only catalog actions to partner agentic websites.",
    },
  ];
}
