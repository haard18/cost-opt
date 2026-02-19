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
      GroupBy: [
        { Type: "DIMENSION", Key: "SERVICE" },
        { Type: "DIMENSION", Key: "USAGE_TYPE" },
      ],
      Filter: buildFilter(regions, services, accounts, tagKey, tagValues),
    });

    const response = await client.send(command);

    const serviceMap = new Map<string, Map<string, number>>();

    for (const result of response.ResultsByTime ?? []) {
      for (const group of result.Groups ?? []) {
        const service = group.Keys?.[0] ?? "Unknown";
        const usageType = group.Keys?.[1] ?? "Unknown";
        const amount = parseFloat(group.Metrics?.UnblendedCost?.Amount ?? "0");

        if (!serviceMap.has(service)) {
          serviceMap.set(service, new Map());
        }
        const usageMap = serviceMap.get(service)!;
        usageMap.set(usageType, (usageMap.get(usageType) ?? 0) + amount);
      }
    }

    const servicesList = Array.from(serviceMap.entries())
      .map(([service, usageMap]) => {
        const usageTypes = Array.from(usageMap.entries())
          .map(([name, cost]) => ({
            name,
            cost: Math.round(cost * 100) / 100,
          }))
          .filter((u) => u.cost > 0.001)
          .sort((a, b) => b.cost - a.cost);

        const totalCost = usageTypes.reduce((sum, u) => sum + u.cost, 0);

        return {
          service,
          totalCost: Math.round(totalCost * 100) / 100,
          usageTypes,
        };
      })
      .filter((s) => s.totalCost > 0.01)
      .sort((a, b) => b.totalCost - a.totalCost);

    const total = servicesList.reduce((sum, s) => sum + s.totalCost, 0);

    return NextResponse.json({ services: servicesList, total: Math.round(total * 100) / 100 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch drilldown data";
    console.error("AWS Cost Explorer (drilldown) error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
