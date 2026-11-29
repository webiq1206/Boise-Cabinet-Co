/**
 * The request form's project choice for a catalog project type.
 *
 * Kept apart from the retired planning engine (shared/estimateEngine.ts) so
 * the request form needs nothing from a module that can compute a price.
 */
export function mapEstimateProjectToConsultType(project: string): string {
  switch (project) {
    case "kitchen":
      return "kitchen";
    case "bathroom":
      return "bathroom";
    case "laundry":
    case "mudroom":
      return "laundry";
    default:
      return "other";
  }
}
