import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeInvestment } from "@/services/research-agent";
import type { AnalyzeResponse, ApiErrorResponse } from "@/types/investment";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const requestSchema = z.object({
  companyName: z.string().trim().min(1, "Enter a company name.").max(120)
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json<ApiErrorResponse>(
        { error: parsed.error.issues[0]?.message ?? "Invalid request." },
        { status: 400 }
      );
    }

    const report = await analyzeInvestment(parsed.data.companyName);
    return NextResponse.json<AnalyzeResponse>({ report });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    const isUnresolvedCompany = message.includes("couldn't confirm");

    return NextResponse.json<ApiErrorResponse>(
      {
        error: isUnresolvedCompany ? message : "We could not complete the investment analysis.",
        details: message
      },
      { status: isUnresolvedCompany ? 404 : 500 }
    );
  }
}
