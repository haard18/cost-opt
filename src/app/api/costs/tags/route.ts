import { NextResponse } from "next/server";
import { GetTagsCommand } from "@aws-sdk/client-cost-explorer";
import { createCEClient, getDefaultTimeRange } from "../../../../lib/aws";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tagKey = searchParams.get("tagKey");
  const startParam = searchParams.get("start");
  const endParam = searchParams.get("end");

  const timePeriod =
    startParam && endParam
      ? { Start: startParam, End: endParam }
      : getDefaultTimeRange();

  try {
    const client = createCEClient();

    const command = new GetTagsCommand({
      TimePeriod: timePeriod,
      ...(tagKey ? { TagKey: tagKey } : {}),
    });

    const response = await client.send(command);
    const tags = response.Tags ?? [];

    if (tagKey) {
      return NextResponse.json({ key: tagKey, values: tags });
    }

    return NextResponse.json({ keys: tags });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch tags";
    console.error("AWS Cost Explorer (tags) error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
