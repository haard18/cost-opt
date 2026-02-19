import { NextResponse } from "next/server";
import { GetRightsizingRecommendationCommand } from "@aws-sdk/client-cost-explorer";
import { createCEClient } from "../../../../lib/aws";

export async function GET() {
  try {
    const client = createCEClient();

    const command = new GetRightsizingRecommendationCommand({
      Service: "AmazonEC2",
      Configuration: {
        RecommendationTarget: "SAME_INSTANCE_FAMILY",
        BenefitsConsidered: true,
      },
    });

    const response = await client.send(command);

    const summary = {
      totalRecommendations:
        parseInt(response.Summary?.TotalRecommendationCount ?? "0", 10),
      estimatedMonthlySavings:
        response.Summary?.EstimatedTotalMonthlySavingsAmount ?? "0",
      savingsPercentage:
        response.Summary?.SavingsPercentage ?? "0",
      currency:
        response.Summary?.SavingsCurrencyCode ?? "USD",
    };

    const recommendations = (response.RightsizingRecommendations ?? []).map(
      (rec) => {
        const curr = rec.CurrentInstance;
        const currentInstance = {
          resourceId: curr?.ResourceId ?? "",
          instanceName: curr?.InstanceName ?? "",
          instanceType: curr?.ResourceDetails?.EC2ResourceDetails?.InstanceType ?? "",
          region: curr?.ResourceDetails?.EC2ResourceDetails?.Region ?? "",
          platform: curr?.ResourceDetails?.EC2ResourceDetails?.Platform ?? "",
          vcpu: curr?.ResourceDetails?.EC2ResourceDetails?.Vcpu ?? "",
          memory: curr?.ResourceDetails?.EC2ResourceDetails?.Memory ?? "",
          monthlyCost: curr?.MonthlyCost ?? "0",
          cpuUtilization:
            curr?.ResourceUtilization?.EC2ResourceUtilization
              ?.MaxCpuUtilizationPercentage ?? "0",
          memoryUtilization:
            curr?.ResourceUtilization?.EC2ResourceUtilization
              ?.MaxMemoryUtilizationPercentage ?? "0",
        };

        const targets = (rec.ModifyRecommendationDetail?.TargetInstances ?? []).map(
          (t) => ({
            instanceType:
              t.ResourceDetails?.EC2ResourceDetails?.InstanceType ?? "",
            estimatedMonthlyCost: t.EstimatedMonthlyCost ?? "0",
            estimatedMonthlySavings: t.EstimatedMonthlySavings ?? "0",
            vcpu: t.ResourceDetails?.EC2ResourceDetails?.Vcpu ?? "",
            memory: t.ResourceDetails?.EC2ResourceDetails?.Memory ?? "",
          })
        );

        return {
          currentInstance,
          rightsizingType: (rec.RightsizingType ?? "MODIFY") as
            | "TERMINATE"
            | "MODIFY",
          targets,
          estimatedMonthlySavings:
            rec.ModifyRecommendationDetail?.TargetInstances?.[0]
              ?.EstimatedMonthlySavings ??
            rec.TerminateRecommendationDetail?.EstimatedMonthlySavings ?? "0",
          findingReasonCodes: (rec.FindingReasonCodes ?? []) as string[],
        };
      }
    );

    return NextResponse.json({ summary, recommendations });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch rightsizing data";
    console.error("AWS Cost Explorer (rightsizing) error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
