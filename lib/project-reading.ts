/** One editorial suggestion for a specific article or local planning question.
 * Keys and destinations are public site paths. Unlisted pages render no extra text. */
type Reading = { before: string; label: string; href: string; after: string };

export const projectReading: Readonly<Partial<Record<string, Reading>>> = {
  "/guides/boise-cabinet-cost-guide": {
    before: "What would it cost to paint your cabinets? A new cabinet estimate won’t answer that. Compare ",
    label: "refinishing, refacing and replacement", href: "/blog/cabinet-refacing-vs-refinishing-vs-replacing",
    after: " first, then ask for a separate finish quote that covers prep, doors, frames and hardware.",
  },
  "/guides/boise-kitchen-cabinet-guide": {
    before: "Mark the refrigerator door swing and the open dishwasher on your plan. Use the space left for walking and drawers to narrow down your ",
    label: "kitchen cabinet layout", href: "/cabinets/kitchen",
    after: ".",
  },
  "/guides/choose-cabinet-company-boise": {
    before: "When comparing ",
    label: "custom cabinets in Boise", href: "/locations/boise",
    after: ", give each company the same appliance list and wall measurements. Ask who checks the final dimensions before the order goes in.",
  },
  "/guides/whole-home-cabinetry-guide": {
    before: "For a new build, mark each room on one floor plan. The ",
    label: "cabinet planning page for builders", href: "/builders",
    after: " helps you coordinate selections across rooms before ordering.",
  },
  "/guides/cabinet-roi-guide-boise": {
    before: "If two layouts cost about the same, compare how each handles the items you use every day. Start with the ",
    label: "kitchen cabinet options", href: "/cabinets/kitchen",
    after: " closest to your existing footprint.",
  },
  "/blog/pantry-cabinet-ideas": {
    before: "Measure the tallest appliance you plan to store and leave room for its plug. Compare ",
    label: "pantry cabinet layouts", href: "/cabinets/pantry",
    after: " with that shelf height in mind.",
  },
  "/blog/how-to-compare-cabinet-quotes": {
    before: "Check the ",
    label: "cabinet installation scope", href: "/services/cabinet-installation",
    after: " on each bid. Delivery, removal, fillers, end panels and final door adjustments can be separate line items.",
  },
  "/blog/custom-kitchen-cabinet-cost": {
    before: "For ",
    label: "custom cabinets in Boise", href: "/locations/boise",
    after: ", bring the same sketch to each estimate. Mark the sink, appliances and any tall storage so you can compare prices for the same layout.",
  },
  "/blog/cabinet-materials-labels-certifications": {
    before: "Putting together a ",
    label: "cabinet package for a build", href: "/builders",
    after: "? List the box material, door finish and hardware separately so the supplier can flag substitutions before ordering.",
  },
  "/blog/cabinet-planning-checklist": {
    before: "If the pantry shares a wall with the refrigerator, compare ",
    label: "pantry cabinet options", href: "/cabinets/pantry",
    after: " with both doors open on the plan.",
  },
  "/blog/kitchen-cabinet-organization-ideas": {
    before: "Short on drawer space? Map the overflow to ",
    label: "pantry storage", href: "/cabinets/pantry",
    after: " and keep everyday items within reach of the prep counter.",
  },
  "/blog/laundry-room-cabinet-ideas": {
    before: "When laundry doubles as an entry, leave a clear path past the open washer. Compare ",
    label: "mudroom cabinets", href: "/cabinets/mudroom",
    after: " for shoes and bags on the other wall.",
  },
  "/blog/home-office-built-ins": {
    before: "Measure the depth of your monitor stand and the space your chair needs. Use those dimensions to compare ",
    label: "home office cabinets and built-ins", href: "/cabinets/home-office",
    after: ".",
  },
  "/blog/how-to-plan-a-kitchen-cabinet-project": {
    before: "Before ordering, match the floor plan to your ",
    label: "cabinet installation plan", href: "/services/cabinet-installation",
    after: ". Confirm who measures after demolition and who handles any uneven walls.",
  },
  "/blog/best-kitchen-cabinet-colors": {
    before: "For a ",
    label: "Boise cabinet project", href: "/locations/boise",
    after: ", check a sample beside your counters in morning light and again under the fixtures you’ll use at night.",
  },
};
