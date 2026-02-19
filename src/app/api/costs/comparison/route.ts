import { NextResponse } from "next/server";
import { GetCostAndUsageCommand } from "@aws-sdk/client-cost-explorer";
import { createCEClient, parseFilters, buildFilter } from "../../../../lib/aws";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const baselineStart = searchParams.get("baselineStart");
  const baselineEnd = searchParams.get("baselineEnd");
  const comparisonStart = searchParams.get("comparisonStart");
  const comparisonEnd = searchParams.get("comparisonEnd");
  const { regions, services, accounts, tagKey, tagValues } = parseFilters(searchParams);

  if (!baselineStart || !baselineEnd || !comparisonStart || !comparisonEnd) {
    return NextResponse.json(
      { error: "Missing period parameters" },
      { status: 400 }
    );
  }

  try {
    const client = createCEClient();
    const filter = buildFilter(regions, services, accounts, tagKey, tagValues);

    // Fetch both periods with service grouping
    const [baselineRes, comparisonRes] = await Promise.all([
      client.send(
        new GetCostAndUsageCommand({
          TimePeriod: { Start: baselineStart, End: baselineEnd },
          Granularity: "MONTHLY",
          Metrics: ["UnblendedCost"],
          GroupBy: [{ Type: "DIMENSION", Key: "SERVICE" }],
          Filter: filter,
        })
      ),
      client.send(
        new GetCostAndUsageCommand({
          TimePeriod: { Start: comparisonStart, End: comparisonEnd },
          Granularity: "MONTHLY",
          Metrics: ["UnblendedCost"],
          GroupBy: [{ Type: "DIMENSION", Key: "SERVICE" }],
          Filter: filter,
        })
      ),
    ]);

    // Aggregate by service
    const aggregate = (results: typeof baselineRes) => {
      const map = new Map<string, number>();
      for (const result of results.ResultsByTime ?? []) {
        for (const group of result.Groups ?? []) {
          const name = group.Keys?.[0] ?? "Unknown";
          const amount = parseFloat(group.Metrics?.UnblendedCost?.Amount ?? "0");
          map.set(name, (map.get(name) ?? 0) + amount);
        }
      }
      return map;
    };

    const baselineMap = aggregate(baselineRes);
    const comparisonMap = aggregate(comparisonRes);

    // All unique service names
    const allServices = new Set([...baselineMap.keys(), ...comparisonMap.keys()]);

    const drivers = Array.from(allServices).map((name) => {
      const baselineAmount = Math.round((baselineMap.get(name) ?? 0) * 100) / 100;
      const comparisonAmount = Math.round((comparisonMap.get(name) ?? 0) * 100) / 100;
      return {
        type: "SERVICE",
        name,
        baselineAmount,
        comparisonAmount,
        difference: Math.round((comparisonAmount - baselineAmount) * 100) / 100,
        unit: "USD",
      };
    });

    // Sort by absolute difference descending
    drivers.sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference));

    const baselineTotal = drivers.reduce((s, d) => s + d.baselineAmount, 0);
    const comparisonTotal = drivers.reduce((s, d) => s + d.comparisonAmount, 0);

    return NextResponse.json({
      baselinePeriod: { start: baselineStart, end: baselineEnd },
      comparisonPeriod: { start: comparisonStart, end: comparisonEnd },
      totals: {
        baselineAmount: Math.round(baselineTotal * 100) / 100,
        comparisonAmount: Math.round(comparisonTotal * 100) / 100,
        difference: Math.round((comparisonTotal - baselineTotal) * 100) / 100,
        unit: "USD",
      },
      drivers,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "";
    // Gracefully degrade for billing view health issues
    if (message.includes("BillingViewHealthStatus")) {
      return NextResponse.json({ unavailable: true });
    }
    console.error("AWS Cost Explorer (comparison) error:", message);
    return NextResponse.json(
      { error: message || "Failed to fetch comparison data" },
      { status: 500 }
    );
  }
}
