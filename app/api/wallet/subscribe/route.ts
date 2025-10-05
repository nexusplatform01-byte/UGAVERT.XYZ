import { NextResponse } from "next/server"
import { db } from "@/lib/firebase-admin"

export async function POST(request: Request) {
  try {
    const { userId, minutes, amount } = await request.json()

    if (!userId || !minutes || !amount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    console.log("[v0] Wallet subscribe request:", { userId, minutes, amount })

    // Check wallet balance
    const walletRef = db.collection("wallets").doc(userId)
    const walletDoc = await walletRef.get()

    if (!walletDoc.exists) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 })
    }

    const currentBalance = walletDoc.data()?.balance || 0

    if (currentBalance < amount) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 })
    }

    // Deduct from wallet
    await walletRef.update({
      balance: currentBalance - amount,
    })

    // Add transaction
    await db.collection("walletTransactions").add({
      userId,
      type: "subscription",
      amount,
      status: "completed",
      description: `${minutes} minutes subscription`,
      createdAt: new Date(),
    })

    const now = new Date()
    const expiryDate = new Date(now.getTime() + minutes * 60 * 1000)

    await db
      .collection("subscriptions")
      .doc(userId)
      .set({
        userId,
        planName: `${minutes} Minutes Plan`,
        planId: `custom-${minutes}min`,
        price: amount,
        startDate: now,
        expiryDate: expiryDate.toISOString(),
        status: "active",
        duration: minutes,
        createdAt: now,
      })

    console.log("[v0] Subscription activated successfully:", {
      userId,
      minutes,
      expiryDate: expiryDate.toISOString(),
    })

    return NextResponse.json({
      success: true,
      message: "Subscription activated successfully",
      expiryDate: expiryDate.toISOString(),
    })
  } catch (error) {
    console.error("[v0] Subscribe error:", error)
    return NextResponse.json({ error: "Failed to process subscription" }, { status: 500 })
  }
}
