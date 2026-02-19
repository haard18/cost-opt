import { NextResponse } from "next/server";
import { GetCostAndUsageCommand } from "@aws-sdk/client-cost-explorer";
import { createCEClient, getDefaultTimeRange, parseFilters, buildFilter } from "../../../lib/aws";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const granularity = searchParams.get("granularity") || "MONTHLY";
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
      Granularity: granularity as "DAILY" | "MONTHLY",
      Metrics: ["UnblendedCost"],
      Filter: buildFilter(regions, services, accounts, tagKey, tagValues),
    });

    const response = await client.send(command);

    return NextResponse.json({
      ResultsByTime: response.ResultsByTime?.map((r) => ({
        TimePeriod: r.TimePeriod,
        Total: {
          UnblendedCost: {
            Amount: r.Total?.UnblendedCost?.Amount ?? "0",
            Unit: r.Total?.UnblendedCost?.Unit ?? "USD",
          },
        },
        Estimated: r.Estimated ?? false,
      })),
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch cost data";
    console.error("AWS Cost Explorer error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
