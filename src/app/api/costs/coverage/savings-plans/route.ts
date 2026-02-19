import { NextResponse } from "next/server";
import { GetSavingsPlansCoverageCommand } from "@aws-sdk/client-cost-explorer";
import { createCEClient, getDefaultTimeRange, parseFilters, buildFilter } from "../../../../../lib/aws";
import type { GetSavingsPlansCoverageCommandOutput } from "@aws-sdk/client-cost-explorer";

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

    const allResults: GetSavingsPlansCoverageCommandOutput["SavingsPlansCoverages"] = [];
    let nextToken: string | undefined;

    do {
      const command = new GetSavingsPlansCoverageCommand({
        TimePeriod: timePeriod,
        Granularity: "MONTHLY",
        Filter: buildFilter(regions, services, accounts, tagKey, tagValues),
        ...(nextToken ? { NextToken: nextToken } : {}),
      });

      const response = await client.send(command);
      allResults.push(...(response.SavingsPlansCoverages ?? []));
      nextToken = response.NextToken;
    } while (nextToken);

    const periods = allResults.map((sp) => ({
      start: sp.TimePeriod?.Start ?? "",
      end: sp.TimePeriod?.End ?? "",
      spendCovered: parseFloat(sp.Coverage?.SpendCoveredBySavingsPlans ?? "0"),
      onDemandCost: parseFloat(sp.Coverage?.OnDemandCost ?? "0"),
      totalCost: parseFloat(sp.Coverage?.TotalCost ?? "0"),
      coveragePercentage: parseFloat(sp.Coverage?.CoveragePercentage ?? "0"),
    }));

    const averageCoverage =
      periods.length > 0
        ? periods.reduce((sum, p) => sum + p.coveragePercentage, 0) / periods.length
        : 0;

    return NextResponse.json({
      periods,
      averageCoverage: Math.round(averageCoverage * 100) / 100,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch SP coverage";
    console.error("AWS Cost Explorer (SP coverage) error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
