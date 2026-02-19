import { NextResponse } from "next/server";
import { GetCostAndUsageCommand } from "@aws-sdk/client-cost-explorer";
import { createCEClient, getDefaultTimeRange, parseFilters, buildFilter } from "../../../../lib/aws";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const startParam = searchParams.get("start");
  const endParam = searchParams.get("end");
  const { regions, services, accounts, tagKey, tagValues } = parseFilters(searchParams);

  const timePeriod =
    startParam && endParam
      ? { Start: startParam, End: endParam }
      : getDefaultTimeRange();

  try {
    const client = createCEClient();

    const command = new GetCostAndUsageCommand({
      TimePeriod: timePeriod,
      Granularity: "MONTHLY",
      Metrics: ["UnblendedCost"],
      GroupBy: [{ Type: "DIMENSION", Key: "SERVICE" }],
      Filter: buildFilter(regions, services, accounts, tagKey, tagValues),
    });

    const response = await client.send(command);

    const serviceMap = new Map<string, number>();

    for (const result of response.ResultsByTime ?? []) {
      for (const group of result.Groups ?? []) {
        const name = group.Keys?.[0] ?? "Unknown";
        const amount = parseFloat(group.Metrics?.UnblendedCost?.Amount ?? "0");
        serviceMap.set(name, (serviceMap.get(name) ?? 0) + amount);
      }
    }

    const services_out = Array.from(serviceMap.entries())
      .map(([name, cost]) => ({ name, cost: Math.round(cost * 100) / 100 }))
      .filter((s) => s.cost > 0)
      .sort((a, b) => b.cost - a.cost);

    return NextResponse.json({ services: services_out });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch service costs";
    console.error("AWS Cost Explorer (by-service) error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
