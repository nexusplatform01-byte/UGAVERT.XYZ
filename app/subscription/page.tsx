"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { Crown, Check, Tv, Film, Trophy, Sparkles, Phone, Loader2 } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

const SUBSCRIPTION_PLANS = [
  {
    id: "30min",
    name: "30 Minutes",
    price: 500,
    duration: "30 minutes",
    durationDays: 0.0208, // 30 minutes in days (30/60/24)
    popular: false,
  },
  {
    id: "1day",
    name: "1 Day Pass",
    price: 5000,
    duration: "1 day",
    durationDays: 1,
    popular: false,
  },
  {
    id: "1week",
    name: "Weekly Pass",
    price: 30000,
    duration: "1 week",
    durationDays: 7,
    popular: true,
  },
  {
    id: "1month",
    name: "Monthly Pass",
    price: 50000,
    duration: "1 month",
    durationDays: 30,
    popular: false,
  },
  {
    id: "forever",
    name: "Lifetime VIP",
    price: 1500000,
    duration: "Forever",
    durationDays: 36500,
    popular: false,
  },
]

const VIP_FEATURES = [
  { icon: Tv, text: "All Premium Live TV Channels" },
  { icon: Trophy, text: "Premier League & Sports" },
  { icon: Film, text: "Unlimited Movies & Series" },
  { icon: Sparkles, text: "Ad-Free Experience" },
]

export default function SubscriptionPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [selectedPlan, setSelectedPlan] = useState<(typeof SUBSCRIPTION_PLANS)[0] | null>(null)
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [phoneNumber, setPhoneNumber] = useState("")
  const [validatedName, setValidatedName] = useState("")
  const [loading, setLoading] = useState(false)
  const [validating, setValidating] = useState(false)
  const [paymentReference, setPaymentReference] = useState("")
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "pending" | "checking" | "success" | "failed">("idle")
  const [phoneError, setPhoneError] = useState("")
  const [isPhoneValid, setIsPhoneValid] = useState(false)

  const validatePhoneFormat = (phone: string) => {
    if (!phone) {
      setPhoneError("")
      setIsPhoneValid(false)
      return
    }

    let formattedPhone = phone.trim().replace(/\s/g, "")

    if (formattedPhone.startsWith("0")) {
      formattedPhone = "+256" + formattedPhone.substring(1)
    } else if (formattedPhone.startsWith("256")) {
      formattedPhone = "+" + formattedPhone
    } else if (!formattedPhone.startsWith("+")) {
      formattedPhone = "+256" + formattedPhone
    }

    const phoneRegex = /^\+256[734]\d{8}$/
    if (phoneRegex.test(formattedPhone)) {
      setPhoneError("")
      setIsPhoneValid(true)
    } else {
      setPhoneError("Invalid number. Use MTN (077/078/076) or Airtel (070/075)")
      setIsPhoneValid(false)
    }
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setPhoneNumber(value)
    validatePhoneFormat(value)
  }

  const handleSelectPlan = (plan: (typeof SUBSCRIPTION_PLANS)[0]) => {
    if (!user) {
      router.push("/login")
      return
    }
    setSelectedPlan(plan)
    setShowPaymentDialog(true)
    setPaymentStatus("idle")
    setValidatedName("")
    setPhoneNumber("")
    setPhoneError("")
    setIsPhoneValid(false)
  }

  const handleValidatePhone = async () => {
    if (!phoneNumber) {
      alert("Please enter your phone number")
      return
    }

    if (!isPhoneValid) {
      alert("Please enter a valid MTN or Airtel Uganda number")
      return
    }

    let formattedPhone = phoneNumber.trim().replace(/\s/g, "")

    if (formattedPhone.startsWith("0")) {
      formattedPhone = "+256" + formattedPhone.substring(1)
    } else if (formattedPhone.startsWith("256")) {
      formattedPhone = "+" + formattedPhone
    } else if (!formattedPhone.startsWith("+")) {
      formattedPhone = "+256" + formattedPhone
    }

    console.log("[v0] Validating phone:", formattedPhone)
    setValidating(true)

    try {
      const response = await fetch("/api/payment/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ msisdn: formattedPhone }),
      })

      const data = await response.json()
      console.log("[v0] Validation response:", data)

      if (data.success && data.customer_name) {
        setValidatedName(data.customer_name)
        setPhoneNumber(formattedPhone)
        alert(`✓ Phone validated for: ${data.customer_name}`)
      } else {
        alert(data.message || "Failed to validate phone number. Please check and try again.")
      }
    } catch (error) {
      console.error("[v0] Validation error:", error)
      alert("Network error. Please check your connection and try again.")
    } finally {
      setValidating(false)
    }
  }

  const handlePayment = async () => {
    if (!selectedPlan || !user || !phoneNumber || !validatedName) {
      alert("Please validate your phone number first")
      return
    }

    console.log("[v0] Initiating payment:", {
      plan: selectedPlan.name,
      amount: selectedPlan.price,
      phone: phoneNumber,
    })

    setLoading(true)
    setPaymentStatus("pending")

    try {
      const response = await fetch("/api/payment/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.uid,
          planId: selectedPlan.id,
          planName: selectedPlan.name,
          msisdn: phoneNumber,
          amount: selectedPlan.price,
          durationDays: selectedPlan.durationDays,
        }),
      })

      const data = await response.json()
      console.log("[v0] Payment response:", data)

      if (data.success && data.reference) {
        setPaymentReference(data.reference)
        alert(
          `✓ Payment request sent!\n\nCheck your phone (${phoneNumber}) and enter your PIN to complete the payment.\n\nReference: ${data.reference}`,
        )
        checkPaymentStatus(data.reference)
      } else {
        setPaymentStatus("failed")
        alert(`Payment failed: ${data.message || "Unknown error"}\n\nPlease try again or contact support.`)
      }
    } catch (error) {
      console.error("[v0] Payment error:", error)
      setPaymentStatus("failed")
      alert("Network error. Please check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  const checkPaymentStatus = async (reference: string) => {
    console.log("[v0] Starting payment status check for:", reference)
    setPaymentStatus("checking")
    let attempts = 0
    const maxAttempts = 20 // Check for 2 minutes (20 * 6 seconds)

    const checkStatus = async () => {
      try {
        console.log(`[v0] Status check attempt ${attempts + 1}/${maxAttempts}`)
        const response = await fetch(`/api/payment/status?reference=${reference}`)
        const data = await response.json()
        console.log("[v0] Status response:", data)

        if (data.status === "success") {
          setPaymentStatus("success")
          alert("✓ Payment successful!\n\nYour VIP subscription is now active. Enjoy unlimited access!")
          router.push("/profile")
          return
        } else if (data.status === "failed") {
          setPaymentStatus("failed")
          alert("✗ Payment failed.\n\nPlease try again or contact support if money was deducted.")
          return
        }

        attempts++
        if (attempts < maxAttempts) {
          setTimeout(checkStatus, 6000) // Check every 6 seconds
        } else {
          setPaymentStatus("failed")
          alert(
            "⏱ Payment verification timeout.\n\nIf payment was deducted, your subscription will activate automatically.\n\nContact support if issues persist.",
          )
        }
      } catch (error) {
        console.error("[v0] Status check error:", error)
        attempts++
        if (attempts < maxAttempts) {
          setTimeout(checkStatus, 6000)
        } else {
          setPaymentStatus("failed")
          alert("Network error during verification. Please check your subscription status in your profile.")
        }
      }
    }

    checkStatus()
  }

  return (
    <div className="min-h-screen pb-24 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-4">
            <Crown className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-semibold">VIP Membership</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">Unlock Premium Entertainment</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-balance">
            Get unlimited access to all premium content, live sports, and exclusive movies
          </p>
        </div>

        {/* VIP Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {VIP_FEATURES.map((feature, index) => (
            <div
              key={index}
              className="glass rounded-2xl p-6 flex flex-col items-center text-center gap-3 hover:scale-105 transition-transform"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <p className="font-medium text-balance">{feature.text}</p>
            </div>
          ))}
        </div>

        {/* Subscription Plans */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {SUBSCRIPTION_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`glass rounded-2xl p-6 flex flex-col relative hover:scale-105 transition-transform ${
                plan.popular ? "ring-2 ring-amber-500" : ""
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold">
                  POPULAR
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold">UGX</span>
                  <span className="text-4xl font-bold">{plan.price.toLocaleString()}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{plan.duration}</p>
              </div>

              <div className="space-y-3 mb-6 flex-1">
                <div className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>All Premium TV</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>Premier League</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>All Movies</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>Ad-Free</span>
                </div>
              </div>

              <button
                onClick={() => handleSelectPlan(plan)}
                className={`w-full py-3 rounded-xl font-semibold transition-all ${
                  plan.popular
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:opacity-90"
                    : "glass hover:bg-white/10"
                }`}
              >
                Select Plan
              </button>
            </div>
          ))}
        </div>

        {/* Payment Dialog */}
        <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
          <DialogContent className="sm:max-w-[500px] bg-slate-900/95 backdrop-blur-xl border-slate-700/50 shadow-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-white">Complete Payment</DialogTitle>
              <DialogDescription className="text-slate-300">
                Enter your mobile money details to complete your subscription payment
              </DialogDescription>
            </DialogHeader>

            {selectedPlan && (
              <div className="space-y-6">
                {/* Selected Plan Info */}
                <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-300">Selected Plan</span>
                    <span className="font-bold text-white">{selectedPlan.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">Amount</span>
                    <span className="text-2xl font-bold text-white">UGX {selectedPlan.price.toLocaleString()}</span>
                  </div>
                </div>

                {/* Phone Number Input */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-white">Mobile Money Number</label>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={handlePhoneChange}
                        placeholder="0701234567 or 0751234567"
                        disabled={!!validatedName || loading || paymentStatus === "checking"}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/90 text-white placeholder:text-slate-400 border ${
                          phoneError && phoneNumber
                            ? "border-red-500/50 focus:border-red-500"
                            : isPhoneValid
                              ? "border-green-500/50 focus:border-green-500"
                              : "border-slate-600/50 focus:border-blue-500"
                        } focus:outline-none disabled:opacity-50 transition-colors`}
                      />
                      {phoneNumber && !validatedName && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          {isPhoneValid ? (
                            <Check className="w-5 h-5 text-green-500" />
                          ) : (
                            <span className="text-red-500 text-xl">×</span>
                          )}
                        </div>
                      )}
                    </div>
                    {!validatedName && (
                      <button
                        onClick={handleValidatePhone}
                        disabled={validating || !phoneNumber || !isPhoneValid}
                        className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap transition-colors"
                      >
                        {validating ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin inline mr-1" />
                            Validating...
                          </>
                        ) : (
                          "Validate"
                        )}
                      </button>
                    )}
                  </div>
                  {phoneError && phoneNumber && <p className="mt-2 text-sm text-red-400">✗ {phoneError}</p>}
                  {isPhoneValid && !validatedName && phoneNumber && (
                    <p className="mt-2 text-sm text-green-400">✓ Valid phone format</p>
                  )}
                  {validatedName && <p className="mt-2 text-sm text-green-400">✓ Validated: {validatedName}</p>}
                  <p className="mt-2 text-xs text-slate-400">MTN (077/078/076) or Airtel (070/075) Uganda</p>
                </div>

                {/* Payment Button */}
                <button
                  onClick={handlePayment}
                  disabled={!validatedName || loading || paymentStatus === "checking"}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                  {paymentStatus === "checking" && <Loader2 className="w-5 h-5 animate-spin" />}
                  {paymentStatus === "checking" ? "Verifying Payment..." : loading ? "Processing..." : "Pay Now"}
                </button>

                {paymentStatus === "checking" && (
                  <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-400" />
                    <p className="text-sm text-blue-300 font-semibold mb-1">Waiting for payment confirmation...</p>
                    <p className="text-xs text-blue-400">
                      Check your phone ({phoneNumber}) and enter your PIN to complete the payment.
                    </p>
                  </div>
                )}

                {/* Instructions */}
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
                  <h4 className="font-semibold mb-2 text-white">Payment Instructions:</h4>
                  <ol className="space-y-2 text-sm text-slate-300">
                    <li>1. Enter your MTN or Airtel mobile money number</li>
                    <li>2. Click "Validate" to verify your number</li>
                    <li>3. Click "Pay Now" to initiate payment</li>
                    <li>4. Check your phone and enter your PIN</li>
                    <li>5. Your subscription will activate automatically</li>
                  </ol>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
