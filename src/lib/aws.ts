import { CostExplorerClient } from "@aws-sdk/client-cost-explorer";
import { fromSSO } from "@aws-sdk/credential-providers";
import type { Expression, CostExplorerClientConfig } from "@aws-sdk/client-cost-explorer";

const PROFILE = process.env.AWS_PROFILE || "haard";

export function createCEClient(): CostExplorerClient {
  const config: CostExplorerClientConfig = {
    region: process.env.AWS_REGION || "us-east-1",
  };

  if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
    // Static credentials — works on Vercel / any serverless
    config.credentials = {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      ...(process.env.AWS_SESSION_TOKEN
        ? { sessionToken: process.env.AWS_SESSION_TOKEN }
        : {}),
    };
  } else {
    // SSO credentials — local dev only
    config.credentials = fromSSO({ profile: PROFILE });
  }

  return new CostExplorerClient(config);
}

export function getDefaultTimeRange(): { Start: string; End: string } {
  const now = new Date();
  const end = now.toISOString().split("T")[0];
  const start = new Date(now.getFullYear(), now.getMonth() - 2, 1)
    .toISOString()
    .split("T")[0];
  return { Start: start, End: end };
}

export function parseFilters(searchParams: URLSearchParams): {
  regions: string[];
  services: string[];
  accounts: string[];
  tagKey: string | null;
  tagValues: string[];
} {
  const regionsParam = searchParams.get("regions");
  const servicesParam = searchParams.get("services");
  const accountsParam = searchParams.get("accounts");
  const tagKeyParam = searchParams.get("tagKey");
  const tagValuesParam = searchParams.get("tagValues");
  return {
    regions: regionsParam ? regionsParam.split(",").filter(Boolean) : [],
    services: servicesParam ? servicesParam.split(",").filter(Boolean) : [],
    accounts: accountsParam ? accountsParam.split(",").filter(Boolean) : [],
    tagKey: tagKeyParam || null,
    tagValues: tagValuesParam ? tagValuesParam.split(",").filter(Boolean) : [],
  };
}

export function buildFilter(
  regions: string[],
  services: string[],
  accounts?: string[],
  tagKey?: string | null,
  tagValues?: string[]
): Expression | undefined {
  const conditions: Expression[] = [];

  if (regions.length > 0) {
    conditions.push({
      Dimensions: { Key: "REGION", Values: regions },
    });
  }

  if (services.length > 0) {
    conditions.push({
      Dimensions: { Key: "SERVICE", Values: services },
    });
  }

  if (accounts && accounts.length > 0) {
    conditions.push({
      Dimensions: { Key: "LINKED_ACCOUNT", Values: accounts },
    });
  }

  if (tagKey && tagValues && tagValues.length > 0) {
    conditions.push({
      Tags: { Key: tagKey, Values: tagValues },
    });
  }

  if (conditions.length === 0) return undefined;
  if (conditions.length === 1) return conditions[0];
  return { And: conditions };
}
