import { NextResponse } from "next/server";
import { GetAnomaliesCommand } from "@aws-sdk/client-cost-explorer";
import { createCEClient } from "../../../../lib/aws";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const startParam = searchParams.get("start");
  const endParam = searchParams.get("end");

  const now = new Date();
  const end = endParam || now.toISOString().split("T")[0];
  const start =
    startParam ||
    new Date(now.getFullYear(), now.getMonth() - 3, 1)
      .toISOString()
      .split("T")[0];

  try {
    const client = createCEClient();

    const command = new GetAnomaliesCommand({
      DateInterval: { StartDate: start, EndDate: end },
    });

    const response = await client.send(command);

    const anomalies = (response.Anomalies ?? []).map((a) => ({
      anomalyId: a.AnomalyId ?? "",
      startDate: a.AnomalyStartDate ?? "",
      endDate: a.AnomalyEndDate ?? "",
      rootCauses: (a.RootCauses ?? []).map((rc) => ({
        Service: rc.Service,
        Region: rc.Region,
        LinkedAccount: rc.LinkedAccount,
        UsageType: rc.UsageType,
      })),
      anomalyScore: a.AnomalyScore?.CurrentScore ?? 0,
      maxScore: a.AnomalyScore?.MaxScore ?? 0,
      totalImpact: a.Impact?.TotalImpact ?? 0,
      totalActualSpend: a.Impact?.TotalActualSpend ?? 0,
      totalExpectedSpend: a.Impact?.TotalExpectedSpend ?? 0,
      dimensionValue: a.DimensionValue ?? "",
    }));

    // Sort by totalImpact descending
    anomalies.sort((a, b) => b.totalImpact - a.totalImpact);

    return NextResponse.json({ anomalies });
  } catch (error: unknown) {
    // If no anomaly monitors are configured, return empty (not error)
    const message = error instanceof Error ? error.message : "";
    if (
      message.includes("no anomaly monitor") ||
      message.includes("AnomalyMonitor") ||
      message.includes("NoAnomalyMonitor")
    ) {
      return NextResponse.json({ anomalies: [] });
    }
    console.error("AWS Cost Explorer (anomalies) error:", message);
    return NextResponse.json({ error: message || "Failed to fetch anomalies" }, { status: 500 });
  }
}
