import { NextResponse } from "next/server"
import { checkPaymentStatus } from "@/lib/relworx"
import { db } from "@/lib/firebase"
import { collection, query, where, getDocs, updateDoc, doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, internalReference } = body

    console.log("[v0] Check deposit status:", { userId, internalReference })

    if (!userId || !internalReference) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const apiKey = process.env.RELWORX_API_KEY
    const accountNo = process.env.RELWORX_ACCOUNT_NO

    if (!apiKey || !accountNo) {
      return NextResponse.json({ error: "Payment service not configured" }, { status: 500 })
    }

    // Check payment status with Relworx
    const result = await checkPaymentStatus(accountNo, internalReference, apiKey)

    console.log("[v0] Deposit status result:", result)

    // Find the transaction
    const transactionsRef = collection(db, "walletTransactions")
    const q = query(transactionsRef, where("internalReference", "==", internalReference), where("userId", "==", userId))
    const querySnapshot = await getDocs(q)

    if (querySnapshot.empty) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 })
    }

    const transactionDoc = querySnapshot.docs[0]
    const transactionData = transactionDoc.data()

    // If already processed, return current status
    if (transactionData.status === "completed") {
      return NextResponse.json({
        status: "completed",
        message: "Deposit already processed",
      })
    }

    // Check if payment is successful
    if (result.success && result.request_status === "success") {
      // Update transaction status
      await updateDoc(transactionDoc.ref, {
        status: "completed",
        completedAt: serverTimestamp(),
      })

      // Update wallet balance
      const walletRef = doc(db, "wallets", userId)
      const walletSnap = await getDoc(walletRef)

      if (walletSnap.exists()) {
        const currentBalance = walletSnap.data().balance || 0
        await updateDoc(walletRef, {
          balance: currentBalance + transactionData.amount,
          updatedAt: serverTimestamp(),
        })
      } else {
        await setDoc(walletRef, {
          userId,
          balance: transactionData.amount,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }

      return NextResponse.json({
        status: "completed",
        message: "Deposit successful!",
        amount: transactionData.amount,
      })
    } else if (result.request_status === "failed") {
      await updateDoc(transactionDoc.ref, {
        status: "failed",
        failedAt: serverTimestamp(),
      })

      return NextResponse.json({
        status: "failed",
        message: result.message || "Payment failed",
      })
    }

    return NextResponse.json({
      status: "pending",
      message: "Payment is still pending. Please complete on your phone.",
    })
  } catch (error) {
    console.error("[v0] Check deposit error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    )
  }
}
