import { type NextRequest, NextResponse } from "next/server"
import { validatePhoneNumber } from "@/lib/relworx"

export async function POST(request: NextRequest) {
  try {
    const { msisdn } = await request.json()

    console.log("[v0] Validate request received:", { msisdn })

    if (!msisdn) {
      return NextResponse.json({ success: false, message: "Phone number is required" }, { status: 400 })
    }

    const apiKey = process.env.RELWORX_API_KEY
    if (!apiKey) {
      console.error("[v0] RELWORX_API_KEY not configured")
      return NextResponse.json({ success: false, message: "Payment system not configured" }, { status: 500 })
    }

    const result = await validatePhoneNumber(msisdn, apiKey)
    console.log("[v0] Validate result:", result)

    return NextResponse.json(result)
  } catch (error) {
    console.error("[v0] Validate phone error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to validate phone number",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
