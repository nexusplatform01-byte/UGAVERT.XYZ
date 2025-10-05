import { NextResponse } from "next/server"
import { requestPayment } from "@/lib/relworx"
import { db } from "@/lib/firebase"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, phoneNumber, amount } = body

    console.log("[v0] Wallet deposit request:", { userId, phoneNumber, amount })

    // Validate required fields
    if (!userId || !phoneNumber || !amount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Validate amount
    const depositAmount = Number(amount)
    if (isNaN(depositAmount) || depositAmount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 })
    }

    // Get environment variables
    const apiKey = process.env.RELWORX_API_KEY
    const accountNo = process.env.RELWORX_ACCOUNT_NO

    if (!apiKey || !accountNo) {
      console.error("[v0] Missing Relworx credentials")
      return NextResponse.json({ error: "Payment service not configured" }, { status: 500 })
    }

    // Generate unique reference
    const reference = `WALLET_DEP_${Date.now()}_${Math.random().toString(36).substring(7)}`

    // Request payment from Relworx
    const result = await requestPayment(accountNo, reference, phoneNumber, depositAmount, "Wallet Deposit", apiKey)

    console.log("[v0] Relworx deposit result:", result)

    if (!result.success || !result.internal_reference) {
      return NextResponse.json({ error: result.message || "Payment request failed" }, { status: 400 })
    }

    // Create transaction record
    await addDoc(collection(db, "walletTransactions"), {
      userId,
      type: "deposit",
      amount: depositAmount,
      phoneNumber,
      reference,
      internalReference: result.internal_reference,
      status: "pending",
      createdAt: serverTimestamp(),
    })

    return NextResponse.json({
      success: true,
      internalReference: result.internal_reference,
      message: "Deposit request sent. Please complete payment on your phone.",
    })
  } catch (error) {
    console.error("[v0] Wallet deposit error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    )
  }
}
