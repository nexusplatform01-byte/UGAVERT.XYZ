"use client"

import type React from "react"

import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { Crown, Clock } from "lucide-react"
import Link from "next/link"

interface SubscriptionGuardProps {
  children: React.ReactNode
  message?: string
}

export function SubscriptionGuard({ children, message }: SubscriptionGuardProps) {
  const { user, hasActiveSubscription, isAdminUser, trialStatus, loading } = useAuth()
  const router = useRouter()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const hasAccess = isAdminUser || hasActiveSubscription || (trialStatus?.isInTrial ?? false)

  if (!user) {
    return (
      <div className="glass rounded-2xl p-12 text-center max-w-md mx-auto my-12">
        <Crown className="w-16 h-16 mx-auto mb-4 text-amber-500" />
        <h3 className="text-2xl font-bold mb-2">Sign In Required</h3>
        <p className="text-muted-foreground mb-6">Please sign in to access this content</p>
        <Link
          href="/login"
          className="inline-block px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
        >
          Sign In
        </Link>
      </div>
    )
  }

  if (!hasAccess) {
    return (
      <div className="glass rounded-2xl p-12 text-center max-w-md mx-auto my-12">
        <Crown className="w-16 h-16 mx-auto mb-4 text-amber-500" />
        <h3 className="text-2xl font-bold mb-2">Free Trial Expired</h3>
        <p className="text-muted-foreground mb-6">
          {message ||
            "Your 1-hour free trial has ended. Subscribe to continue enjoying premium content, live sports, and exclusive movies"}
        </p>
        <Link
          href="/subscription"
          className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:opacity-90 transition-opacity font-semibold"
        >
          View Plans
        </Link>
      </div>
    )
  }

  if (trialStatus?.isInTrial && !hasActiveSubscription && !isAdminUser) {
    return (
      <>
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-xl p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-blue-400" />
            <div>
              <p className="font-semibold text-sm">Free Trial Active</p>
              <p className="text-xs text-muted-foreground">{trialStatus.remainingMinutes} minutes remaining</p>
            </div>
          </div>
          <Link
            href="/subscription"
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Subscribe Now
          </Link>
        </div>
        {children}
      </>
    )
  }

  return <>{children}</>
}
