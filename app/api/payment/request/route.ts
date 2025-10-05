import { type NextRequest, NextResponse } from "next/server"
import { requestPayment, formatPhoneNumber } from "@/lib/relworx"
import { doc, setDoc, serverTimestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("[v0] Payment request received:", { ...body, userId: body.userId?.substring(0, 8) })

    const { userId, planId, planName, msisdn, amount, durationDays } = body

    if (!userId) {
      return NextResponse.json({ success: false, message: "User ID is required" }, { status: 400 })
    }
    if (!planId) {
      return NextResponse.json({ success: false, message: "Plan ID is required" }, { status: 400 })
    }
    if (!msisdn) {
      return NextResponse.json({ success: false, message: "Phone number is required" }, { status: 400 })
    }
    if (!amount || amount <= 0) {
      return NextResponse.json({ success: false, message: "Valid amount is required" }, { status: 400 })
    }

    const apiKey = process.env.RELWORX_API_KEY
    const accountNo = process.env.RELWORX_ACCOUNT_NO

    console.log("[v0] Environment check:", {
      hasApiKey: !!apiKey,
      hasAccountNo: !!accountNo,
      apiKeyLength: apiKey?.length,
      accountNoLength: accountNo?.length,
      accountNo: accountNo,
    })

    if (!apiKey) {
      console.error("[v0] RELWORX_API_KEY not configured")
      return NextResponse.json({ success: false, message: "Payment API key not configured" }, { status: 500 })
    }

    if (!accountNo) {
      console.error("[v0] RELWORX_ACCOUNT_NO not configured")
      return NextResponse.json({ success: false, message: "Payment account not configured" }, { status: 500 })
    }

    const formattedPhone = formatPhoneNumber(msisdn)
    console.log("[v0] Phone formatting:", { original: msisdn, formatted: formattedPhone })

    // Generate unique reference (8-36 characters as per Relworx requirements)
    const reference = `UGAVERT${Date.now()}${userId.substring(0, 8)}`.substring(0, 36)
    console.log("[v0] Generated reference:", reference)

    // Request payment from Relworx
    console.log("[v0] Requesting payment from Relworx:", {
      accountNo,
      reference,
      msisdn: formattedPhone,
      amount,
      planName,
    })

    const result = await requestPayment(
      accountNo,
      reference,
      formattedPhone,
      amount,
      `Ugavert ${planName} Subscription`,
      apiKey,
    )

    console.log("[v0] Relworx response:", result)

    if (result.success && result.internal_reference) {
      // Store pending payment in Firestore
      console.log("[v0] Storing payment in Firestore")
      try {
        const paymentRef = doc(db, "payments", reference)
        await setDoc(paymentRef, {
          userId,
          planId,
          planName,
          amount,
          durationDays,
          msisdn: formattedPhone,
          customerReference: reference,
          internalReference: result.internal_reference,
          status: "pending",
          createdAt: serverTimestamp(),
        })

        console.log("[v0] Payment stored successfully")
      } catch (firestoreError) {
        console.error("[v0] Firestore error:", firestoreError)
        // Continue even if Firestore fails - payment was initiated
      }

      return NextResponse.json({
        success: true,
        reference,
        internal_reference: result.internal_reference,
        message: result.message || "Payment request sent. Please check your phone to complete the payment.",
      })
    }

    console.log("[v0] Payment request failed:", result.message)
    return NextResponse.json(
      {
        success: false,
        message: result.message || "Payment request failed. Please try again.",
      },
      { status: 400 },
    )
  } catch (error) {
    console.error("[v0] Request payment error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to process payment request. Please try again.",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
