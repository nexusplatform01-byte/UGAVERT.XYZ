import { NextResponse } from "next/server"
import { sendPayment } from "@/lib/relworx"
import { db } from "@/lib/firebase"
import { collection, addDoc, doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, phoneNumber, amount } = body

    console.log("[v0] Wallet withdraw request:", { userId, phoneNumber, amount })

    // Validate required fields
    if (!userId || !phoneNumber || !amount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Validate amount
    const withdrawAmount = Number(amount)
    if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 })
    }

    // Get user's wallet balance
    const walletRef = doc(db, "wallets", userId)
    const walletSnap = await getDoc(walletRef)

    if (!walletSnap.exists()) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 })
    }

    const currentBalance = walletSnap.data().balance || 0

    // Check if user has sufficient balance
    if (currentBalance < withdrawAmount) {
      return NextResponse.json({ error: `Insufficient balance. Available: ${currentBalance} UGX` }, { status: 400 })
    }

    // Get environment variables
    const apiKey = process.env.RELWORX_API_KEY
    const accountNo = process.env.RELWORX_ACCOUNT_NO

    if (!apiKey || !accountNo) {
      console.error("[v0] Missing Relworx credentials")
      return NextResponse.json({ error: "Payment service not configured" }, { status: 500 })
    }

    // Generate unique reference
    const reference = `WALLET_WD_${Date.now()}_${Math.random().toString(36).substring(7)}`

    // Send payment via Relworx
    const result = await sendPayment(accountNo, reference, phoneNumber, withdrawAmount, "Wallet Withdrawal", apiKey)

    console.log("[v0] Relworx withdraw result:", result)

    if (!result.success || !result.internal_reference) {
      return NextResponse.json({ error: result.message || "Withdrawal request failed" }, { status: 400 })
    }

    // Deduct from wallet balance immediately
    await updateDoc(walletRef, {
      balance: currentBalance - withdrawAmount,
      updatedAt: serverTimestamp(),
    })

    // Create transaction record
    await addDoc(collection(db, "walletTransactions"), {
      userId,
      type: "withdrawal",
      amount: withdrawAmount,
      phoneNumber,
      reference,
      internalReference: result.internal_reference,
      status: "completed",
      createdAt: serverTimestamp(),
    })

    return NextResponse.json({
      success: true,
      internalReference: result.internal_reference,
      newBalance: currentBalance - withdrawAmount,
      message: "Withdrawal successful. Money will be sent to your phone shortly.",
    })
  } catch (error) {
    console.error("[v0] Wallet withdraw error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    )
  }
}
