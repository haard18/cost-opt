import { NextResponse } from "next/server";
import { GetCostAndUsageCommand } from "@aws-sdk/client-cost-explorer";
import type { GroupDefinition } from "@aws-sdk/client-cost-explorer";
import { createCEClient, getDefaultTimeRange, parseFilters, buildFilter } from "../../../../lib/aws";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dimension = searchParams.get("dimension") || "LINKED_ACCOUNT";
  const dimTagKey = searchParams.get("dimTagKey"); // separate from filter tagKey
  const startParam = searchParams.get("start");
  const endParam = searchParams.get("end");
  const { regions, services, accounts, tagKey, tagValues } = parseFilters(searchParams);

  const timePeriod =
    startParam && endParam
      ? { Start: startParam, End: endParam }
      : getDefaultTimeRange();

  // Build group-by based on dimension type
  let groupBy: GroupDefinition[];
  if (dimension === "TAG") {
    if (!dimTagKey) {
      return NextResponse.json(
        { error: "dimTagKey parameter required for TAG dimension" },
        { status: 400 }
      );
    }
    groupBy = [{ Type: "TAG", Key: dimTagKey }];
  } else {
    groupBy = [{ Type: "DIMENSION", Key: dimension }];
  }

  try {
    const client = createCEClient();

    const command = new GetCostAndUsageCommand({
      TimePeriod: timePeriod,
      Granularity: "MONTHLY",
      Metrics: ["UnblendedCost"],
      GroupBy: groupBy,
      Filter: buildFilter(regions, services, accounts, tagKey, tagValues),
    });

    const response = await client.send(command);

    const itemMap = new Map<string, number>();

    for (const result of response.ResultsByTime ?? []) {
      for (const group of result.Groups ?? []) {
        const name = group.Keys?.[0] ?? "Unknown";
        const amount = parseFloat(group.Metrics?.UnblendedCost?.Amount ?? "0");
        itemMap.set(name, (itemMap.get(name) ?? 0) + amount);
      }
    }

    const items = Array.from(itemMap.entries())
      .map(([name, cost]) => ({ name, cost: Math.round(cost * 100) / 100 }))
      .filter((i) => i.cost > 0)
      .sort((a, b) => b.cost - a.cost);

    const total = items.reduce((sum, i) => sum + i.cost, 0);

    return NextResponse.json({
      dimension,
      items,
      total: Math.round(total * 100) / 100,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch dimension data";
    console.error("AWS Cost Explorer (dimensions) error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
