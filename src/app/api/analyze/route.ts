import { NextResponse } from "next/server";
import { generateTransactions } from "@/lib/mock-data";
import { runFinanceAgent } from "@/lib/agent/graph";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const transactions = generateTransactions();
    const result = await runFinanceAgent(transactions);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Analysis failed:", err);
    return NextResponse.json(
      { error: "Failed to run finance agent." },
      { status: 500 }
    );
  }
}
