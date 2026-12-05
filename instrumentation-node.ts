/** Node startup for the published pricing release. Next calls instrumentation.ts, which loads this file. */
export async function warmPublishedPricing(): Promise<void> {
  const { warmSitePricing } = await import("./lib/p5/pricingReleaseClient");
  await warmSitePricing();
}
