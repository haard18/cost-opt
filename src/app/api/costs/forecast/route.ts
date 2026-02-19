import { NextResponse } from "next/server";
import { GetCostForecastCommand } from "@aws-sdk/client-cost-explorer";
import { createCEClient, parseFilters, buildFilter } from "../../../../lib/aws";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const { regions, services, accounts, tagKey, tagValues } = parseFilters(searchParams);

  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  if (tomorrow >= endOfMonth) {
    return NextResponse.json({
      forecastedTotal: 0,
      start: tomorrow.toISOString().split("T")[0],
      end: endOfMonth.toISOString().split("T")[0],
      note: "No forecast available — at end of month",
    });
  }

  const start = tomorrow.toISOString().split("T")[0];
  const end = endOfMonth.toISOString().split("T")[0];

  try {
    const client = createCEClient();

    const command = new GetCostForecastCommand({
      TimePeriod: { Start: start, End: end },
      Metric: "UNBLENDED_COST",
      Granularity: "MONTHLY",
      Filter: buildFilter(regions, services, accounts, tagKey, tagValues),
    });

    const response = await client.send(command);
    const forecastedTotal = parseFloat(response.Total?.Amount ?? "0");

    return NextResponse.json({
      forecastedTotal: Math.round(forecastedTotal * 100) / 100,
      start,
      end,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch forecast";
    console.error("AWS Cost Explorer (forecast) error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
