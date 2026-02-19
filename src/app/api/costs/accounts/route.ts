import { NextResponse } from "next/server";
import { GetDimensionValuesCommand } from "@aws-sdk/client-cost-explorer";
import { createCEClient, getDefaultTimeRange } from "../../../../lib/aws";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const startParam = searchParams.get("start");
  const endParam = searchParams.get("end");

  const timePeriod =
    startParam && endParam
      ? { Start: startParam, End: endParam }
      : getDefaultTimeRange();

  try {
    const client = createCEClient();

    const command = new GetDimensionValuesCommand({
      TimePeriod: timePeriod,
      Dimension: "LINKED_ACCOUNT",
    });

    const response = await client.send(command);

    const accounts = (response.DimensionValues ?? []).map((d) => ({
      value: d.Value ?? "",
      label: d.Attributes?.description || d.Value || "",
    }));

    return NextResponse.json({ accounts });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch accounts";
    console.error("AWS Cost Explorer (accounts) error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
