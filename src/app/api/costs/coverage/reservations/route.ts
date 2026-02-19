import { NextResponse } from "next/server";
import { GetReservationCoverageCommand } from "@aws-sdk/client-cost-explorer";
import { createCEClient, getDefaultTimeRange, parseFilters, buildFilter } from "../../../../../lib/aws";
import type { GetReservationCoverageCommandOutput } from "@aws-sdk/client-cost-explorer";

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

    const allResults: GetReservationCoverageCommandOutput["CoveragesByTime"] = [];
    let nextPageToken: string | undefined;

    do {
      const command = new GetReservationCoverageCommand({
        TimePeriod: timePeriod,
        Granularity: "MONTHLY",
        Filter: buildFilter(regions, services, accounts, tagKey, tagValues),
        ...(nextPageToken ? { NextPageToken: nextPageToken } : {}),
      });

      const response = await client.send(command);
      allResults.push(...(response.CoveragesByTime ?? []));
      nextPageToken = response.NextPageToken;
    } while (nextPageToken);

    const periods = allResults.map((cov) => {
      const hours = cov.Total?.CoverageHours;
      return {
        start: cov.TimePeriod?.Start ?? "",
        end: cov.TimePeriod?.End ?? "",
        onDemandHours: parseFloat(hours?.OnDemandHours ?? "0"),
        reservedHours: parseFloat(hours?.ReservedHours ?? "0"),
        totalRunningHours: parseFloat(hours?.TotalRunningHours ?? "0"),
        coveragePercentage: parseFloat(hours?.CoverageHoursPercentage ?? "0"),
        onDemandCost: parseFloat(cov.Total?.CoverageCost?.OnDemandCost ?? "0"),
      };
    });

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
      error instanceof Error ? error.message : "Failed to fetch RI coverage";
    console.error("AWS Cost Explorer (RI coverage) error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
