import { type NextRequest, NextResponse } from "next/server"
import { checkPaymentStatus } from "@/lib/relworx"
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const reference = searchParams.get("reference")

    if (!reference) {
      return NextResponse.json({ success: false, message: "Reference is required" }, { status: 400 })
    }

    const apiKey = process.env.RELWORX_API_KEY
    const accountNo = process.env.RELWORX_ACCOUNT_NO

    if (!apiKey || !accountNo) {
      return NextResponse.json({ success: false, message: "Payment system not configured" }, { status: 500 })
    }

    // Get payment from Firestore
    const paymentRef = doc(db, "payments", reference)
    const paymentDoc = await getDoc(paymentRef)

    if (!paymentDoc.exists()) {
      return NextResponse.json({ success: false, message: "Payment not found" }, { status: 404 })
    }

    const paymentData = paymentDoc.data()

    // Check status with Relworx
    const result = await checkPaymentStatus(accountNo, paymentData.internalReference, apiKey)

    // Update payment status in Firestore
    await updateDoc(paymentRef, {
      status: result.request_status || result.status,
      lastChecked: serverTimestamp(),
      providerTransactionId: result.provider_transaction_id,
      completedAt: result.completed_at,
    })

    if (result.request_status === "success" && paymentData.status !== "success") {
      const expiryDate = new Date()

      // For plans less than 1 day, calculate expiry in minutes
      if (paymentData.durationDays < 1) {
        const minutes = Math.round(paymentData.durationDays * 24 * 60)
        expiryDate.setMinutes(expiryDate.getMinutes() + minutes)
      } else {
        // For plans 1 day or more, calculate expiry in days
        expiryDate.setDate(expiryDate.getDate() + Math.round(paymentData.durationDays))
      }

      const subscriptionRef = doc(db, "subscriptions", paymentData.userId)
      await setDoc(subscriptionRef, {
        userId: paymentData.userId,
        planId: paymentData.planId,
        planName: paymentData.planName,
        price: paymentData.amount,
        startDate: serverTimestamp(),
        expiryDate: expiryDate.toISOString(),
        status: "active",
        paymentReference: reference,
        createdAt: serverTimestamp(),
      })

      // Update payment to success
      await updateDoc(paymentRef, {
        status: "success",
      })

      console.log("[v0] Subscription activated automatically:", {
        userId: paymentData.userId,
        planName: paymentData.planName,
        expiryDate: expiryDate.toISOString(),
      })
    }

    return NextResponse.json({
      success: true,
      status: result.request_status || result.status,
      message: result.message,
    })
  } catch (error) {
    console.error("Check status error:", error)
    return NextResponse.json({ success: false, message: "Failed to check payment status" }, { status: 500 })
  }
}
