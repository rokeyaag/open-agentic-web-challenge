/**
 * Shared ReliefBridge hub directory, urgent supply needs, and drop-off windows.
 * Imported by both the main page (js/app.js) and the cross-site action bridge.
 */
export class SiteData {
  static SITE_NAME = "ReliefBridge";

  static DROPOFF_WINDOWS = [
    "Today 09:00-12:00",
    "Today 13:00-17:00",
    "Tomorrow 09:00-12:00",
    "Tomorrow 13:00-17:00",
  ];

  static HUBS = [
    {
      id: "harbor-shelter",
      name: "Harbor Community Shelter",
      zone: "South Waterfront",
      hours: "Daily 08:00-20:00",
      accessibility: "Step-free ramp entrance, quiet family room, pet crates available",
      services: ["Hot meals", "Device charging", "Overnight cots (14 open)"],
    },
    {
      id: "northside-clinic",
      name: "Northside Relief Clinic",
      zone: "North District",
      hours: "Daily 07:00-22:00",
      accessibility: "Wheelchair accessible, multilingual triage desk",
      services: ["First aid", "Pediatric checkups", "Prescription refill guidance"],
    },
    {
      id: "eastbrook-center",
      name: "Eastbrook Family Center",
      zone: "Eastbrook",
      hours: "Daily 09:00-19:00",
      accessibility: "Stroller and wheelchair access, infant care corner",
      services: ["Infant supplies", "Clean drinking water", "Cooling station"],
    },
  ];

  static NEEDS = [
    {
      id: "clean-water-5l",
      hubId: "harbor-shelter",
      name: "Sealed Drinking Water (5L Jug)",
      category: "Water & Food",
      unit: "jugs",
      neededQty: 40,
      pledgedQty: 12,
      priority: "critical",
      notes: "Factory-sealed jugs only.",
    },
    {
      id: "solar-lantern",
      hubId: "harbor-shelter",
      name: "Rechargeable Solar Lantern",
      category: "Power & Light",
      unit: "units",
      neededQty: 25,
      pledgedQty: 5,
      priority: "high",
      notes: "USB-rechargeable or solar-charged.",
    },
    {
      id: "first-aid-kit",
      hubId: "northside-clinic",
      name: "Sealed First-Aid Trauma Kit",
      category: "Medical",
      unit: "kits",
      neededQty: 30,
      pledgedQty: 10,
      priority: "critical",
      notes: "Unexpired sterile bandages and antiseptic wipes only.",
    },
    {
      id: "thermal-blanket",
      hubId: "northside-clinic",
      name: "Emergency Thermal Blanket",
      category: "Shelter",
      unit: "blankets",
      neededQty: 50,
      pledgedQty: 18,
      priority: "standard",
      notes: "Clean, individually wrapped.",
    },
    {
      id: "infant-formula",
      hubId: "eastbrook-center",
      name: "Infant Formula (Unopened Tin)",
      category: "Family Care",
      unit: "tins",
      neededQty: 20,
      pledgedQty: 4,
      priority: "critical",
      notes: "Unopened and at least 3 months before expiry.",
    },
    {
      id: "hygiene-pack",
      hubId: "eastbrook-center",
      name: "Family Hygiene Pack",
      category: "Hygiene",
      unit: "packs",
      neededQty: 35,
      pledgedQty: 15,
      priority: "high",
      notes: "Soap, toothbrushes, sanitary pads, and wipes.",
    },
  ];
}
