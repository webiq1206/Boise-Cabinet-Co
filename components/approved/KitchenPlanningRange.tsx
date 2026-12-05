import Link from "next/link";
import { publishedScenarioFigure, type ScenarioId } from "@/lib/publishedScenario";

/**
 * A stated project from the published pricing release. The local planning
 * slider is retired. This section names the inputs and shows the customer
 * total, or Call for pricing when no release was fetched.
 */
export async function KitchenPlanningRange({ scenario = "kitchen" }: { scenario?: ScenarioId; idPrefix?: string }) {
  const { inputs, figure } = await publishedScenarioFigure(scenario);
  const priced = figure !== "Call for pricing";
  return (
    <section className="section wrap" data-testid={`published-scenario-${scenario}`} aria-label={inputs}>
      <p className="text-base text-foreground/90 leading-relaxed">{inputs}</p>
      <p className="mt-2 text-lg" data-testid="published-scenario-figure">
        {priced ? `Preliminary price range: ${figure}.` : "Call for pricing."}
      </p>
      <p className="mt-3 text-sm">
        <Link href="/instant-estimate" className="underline underline-offset-2">
          Get an instant estimate
        </Link>
        {" "}
        for your own size.
      </p>
    </section>
  );
}
