"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import {
  type User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  createUserWithEmailAndPassword,
} from "firebase/auth"
import { auth, googleProvider } from "@/lib/firebase"
import { isAdmin } from "@/lib/firebase-admin"
import { getUserSubscription } from "@/lib/firebase-client"
import { checkDeviceTrialStatus, type TrialStatus } from "@/lib/trial-manager"

interface AuthContextType {
  user: User | null
  loading: boolean
  isAdminUser: boolean
  hasActiveSubscription: boolean
  subscription: any | null // Added subscription data
  trialStatus: TrialStatus | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
  refreshTrialStatus: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAdminUser, setIsAdminUser] = useState(false)
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false)
  const [subscription, setSubscription] = useState<any | null>(null) // Added subscription state
  const [trialStatus, setTrialStatus] = useState<TrialStatus | null>(null)

  const refreshTrialStatus = async () => {
    try {
      const status = await checkDeviceTrialStatus()
      setTrialStatus(status)
    } catch (error) {
      console.error("[v0] Failed to refresh trial status:", error)
      // Default to allowing trial access if check fails
      setTrialStatus({
        isInTrial: true,
        hasTrialExpired: false,
        trialStartTime: null,
        trialEndTime: null,
        remainingMinutes: 60,
      })
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user)
      if (user?.email) {
        const adminStatus = await isAdmin(user.email)
        setIsAdminUser(adminStatus)

        if (adminStatus) {
          setHasActiveSubscription(true)
          setSubscription(null) // Admins don't need subscription data
        } else {
          const subscriptionData = await getUserSubscription(user.uid)
          setSubscription(subscriptionData) // Store subscription data
          setHasActiveSubscription(!!subscriptionData?.isActive)
        }
      } else {
        setIsAdminUser(false)
        setHasActiveSubscription(false)
        setSubscription(null) // Clear subscription data
      }

      await refreshTrialStatus()

      setLoading(false)
    })

    return unsubscribe
  }, [])

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const signUp = async (email: string, password: string) => {
    await createUserWithEmailAndPassword(auth, email, password)
  }

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider)
  }

  const signOut = async () => {
    await firebaseSignOut(auth)
  }

  const value = {
    user,
    loading,
    isAdminUser,
    hasActiveSubscription,
    subscription, // Added subscription to context value
    trialStatus,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    refreshTrialStatus,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
