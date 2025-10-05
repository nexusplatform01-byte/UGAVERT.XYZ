import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { getStoredDeviceId } from "./device-fingerprint"

const TRIAL_DURATION_MS = 60 * 60 * 1000 // 1 hour in milliseconds

export interface TrialStatus {
  isInTrial: boolean
  hasTrialExpired: boolean
  trialStartTime: Date | null
  trialEndTime: Date | null
  remainingMinutes: number
}

export async function checkDeviceTrialStatus(): Promise<TrialStatus> {
  try {
    const deviceId = getStoredDeviceId()

    if (!deviceId) {
      console.log("[v0] No device ID found, trial not available")
      return {
        isInTrial: false,
        hasTrialExpired: true,
        trialStartTime: null,
        trialEndTime: null,
        remainingMinutes: 0,
      }
    }

    const trialRef = doc(db, "deviceTrials", deviceId)

    let trialDoc
    try {
      trialDoc = await getDoc(trialRef)
    } catch (error: any) {
      // If permissions error, provide helpful message
      if (error?.code === "permission-denied") {
        console.error(
          "[v0] Firebase permissions error. Please update Firestore rules in Firebase Console.\n" +
            "Go to: Firebase Console → Firestore Database → Rules\n" +
            "Copy the rules from firestore.rules file in your project.",
        )
      }
      throw error
    }

    if (!trialDoc.exists()) {
      // Create new trial for this device
      const startTime = new Date()
      const endTime = new Date(startTime.getTime() + TRIAL_DURATION_MS)

      console.log("[v0] Creating new trial for device:", deviceId)

      await setDoc(trialRef, {
        deviceId,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        createdAt: serverTimestamp(),
      })

      return {
        isInTrial: true,
        hasTrialExpired: false,
        trialStartTime: startTime,
        trialEndTime: endTime,
        remainingMinutes: 60,
      }
    }

    // Check if trial has expired
    const trialData = trialDoc.data()
    const endTime = new Date(trialData.endTime)
    const now = new Date()
    const hasExpired = now > endTime

    const remainingMs = Math.max(0, endTime.getTime() - now.getTime())
    const remainingMinutes = Math.floor(remainingMs / (60 * 1000))

    console.log("[v0] Trial status:", { hasExpired, remainingMinutes })

    return {
      isInTrial: !hasExpired,
      hasTrialExpired: hasExpired,
      trialStartTime: new Date(trialData.startTime),
      trialEndTime: endTime,
      remainingMinutes,
    }
  } catch (error: any) {
    console.error("Error checking trial status:", error?.message || error)

    return {
      isInTrial: true,
      hasTrialExpired: false,
      trialStartTime: null,
      trialEndTime: null,
      remainingMinutes: 60,
    }
  }
}
