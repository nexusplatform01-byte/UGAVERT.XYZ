import { NextResponse } from "next/server"
import { db } from "@/lib/firebase"
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 })
    }

    const walletRef = doc(db, "wallets", userId)
    const walletSnap = await getDoc(walletRef)

    if (!walletSnap.exists()) {
      // Create wallet if it doesn't exist
      await setDoc(walletRef, {
        userId,
        balance: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      return NextResponse.json({ balance: 0 })
    }

    return NextResponse.json({ balance: walletSnap.data().balance || 0 })
  } catch (error) {
    console.error("[v0] Get wallet balance error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    )
  }
}
