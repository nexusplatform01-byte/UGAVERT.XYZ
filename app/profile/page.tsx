"use client"

import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  User,
  Crown,
  Calendar,
  Mail,
  LogOut,
  Sparkles,
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react"
import { signOut } from "firebase/auth"
import { auth, db } from "@/lib/firebase"
import { collection, query, where, orderBy, limit, onSnapshot, doc } from "firebase/firestore"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface WalletTransaction {
  id: string
  type: "deposit" | "withdrawal" | "subscription"
  amount: number
  status: "pending" | "completed" | "failed"
  createdAt: Date
  description?: string
}

export default function ProfilePage() {
  const { user, subscription } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [walletBalance, setWalletBalance] = useState(0)
  const [transactions, setTransactions] = useState<WalletTransaction[]>([])
  const [loadingWallet, setLoadingWallet] = useState(true)

  // Deposit state
  const [showDepositDialog, setShowDepositDialog] = useState(false)
  const [depositAmount, setDepositAmount] = useState("")
  const [depositPhone, setDepositPhone] = useState("")
  const [depositLoading, setDepositLoading] = useState(false)
  const [depositReference, setDepositReference] = useState<string | null>(null)

  // Withdraw state
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false)
  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [withdrawPhone, setWithdrawPhone] = useState("")
  const [withdrawLoading, setWithdrawLoading] = useState(false)

  // Subscription slider state
  const [selectedMinutes, setSelectedMinutes] = useState(30)
  const [subscriptionLoading, setSubscriptionLoading] = useState(false)

  // Price calculation: 500 UGX for 30 minutes = 16.67 UGX per minute
  const pricePerMinute = 500 / 30
  const calculatedPrice = Math.ceil(selectedMinutes * pricePerMinute)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }

    // Load wallet balance
    const walletRef = doc(db, "wallets", user.uid)
    const unsubscribeWallet = onSnapshot(walletRef, (doc) => {
      if (doc.exists()) {
        setWalletBalance(doc.data().balance || 0)
      } else {
        setWalletBalance(0)
      }
      setLoadingWallet(false)
    })

    // Load transactions
    const transactionsRef = collection(db, "walletTransactions")
    const q = query(transactionsRef, where("userId", "==", user.uid), orderBy("createdAt", "desc"), limit(10))
    const unsubscribeTransactions = onSnapshot(q, (snapshot) => {
      const txs: WalletTransaction[] = []
      snapshot.forEach((doc) => {
        const data = doc.data()
        txs.push({
          id: doc.id,
          type: data.type,
          amount: data.amount,
          status: data.status,
          createdAt: data.createdAt?.toDate() || new Date(),
          description: data.description,
        })
      })
      setTransactions(txs)
    })

    return () => {
      unsubscribeWallet()
      unsubscribeTransactions()
    }
  }, [user, router])

  const handleLogout = async () => {
    setLoading(true)
    try {
      await signOut(auth)
      router.push("/")
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeposit = async () => {
    if (!user || !depositAmount || !depositPhone) return

    setDepositLoading(true)
    try {
      const response = await fetch("/api/wallet/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.uid,
          amount: Number.parseInt(depositAmount),
          phoneNumber: depositPhone,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setDepositReference(data.internalReference)
        alert(`Deposit request sent! Please complete the payment on your phone. Reference: ${data.internalReference}`)

        // Start checking payment status
        setTimeout(() => checkDepositStatus(data.internalReference), 5000)
      } else {
        alert(`Deposit failed: ${data.error}`)
      }
    } catch (error) {
      console.error("Deposit error:", error)
      alert("Failed to process deposit")
    } finally {
      setDepositLoading(false)
    }
  }

  const checkDepositStatus = async (reference: string) => {
    try {
      const response = await fetch(`/api/wallet/check-deposit?reference=${reference}&userId=${user?.uid}`)
      const data = await response.json()

      if (data.status === "completed") {
        alert(`Deposit successful! ${data.amount} UGX added to your wallet.`)
        setShowDepositDialog(false)
        setDepositAmount("")
        setDepositPhone("")
        setDepositReference(null)
      } else if (data.status === "pending") {
        alert("Payment is still pending. Please complete it on your phone.")
      } else {
        alert("Payment failed or was cancelled.")
        setDepositReference(null)
      }
    } catch (error) {
      console.error("Check deposit error:", error)
    }
  }

  const handleWithdraw = async () => {
    if (!user || !withdrawAmount || !withdrawPhone) return

    const amount = Number.parseInt(withdrawAmount)
    if (amount > walletBalance) {
      alert("Insufficient balance!")
      return
    }

    setWithdrawLoading(true)
    try {
      const response = await fetch("/api/wallet/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.uid,
          amount,
          phoneNumber: withdrawPhone,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        alert(`Withdrawal successful! ${amount} UGX sent to ${withdrawPhone}`)
        setShowWithdrawDialog(false)
        setWithdrawAmount("")
        setWithdrawPhone("")
      } else {
        alert(`Withdrawal failed: ${data.error}`)
      }
    } catch (error) {
      console.error("Withdraw error:", error)
      alert("Failed to process withdrawal")
    } finally {
      setWithdrawLoading(false)
    }
  }

  const handleSubscribeWithWallet = async () => {
    if (!user || calculatedPrice > walletBalance) {
      alert("Insufficient wallet balance!")
      return
    }

    setSubscriptionLoading(true)
    try {
      const response = await fetch("/api/wallet/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.uid,
          minutes: selectedMinutes,
          amount: calculatedPrice,
        }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        alert(
          `✓ Subscription activated!\n\nYou now have ${selectedMinutes} minutes of access.\n\nExpires: ${new Date(data.expiryDate).toLocaleString()}`,
        )
        window.location.reload()
      } else {
        alert(`Failed to activate subscription: ${data.error || "Unknown error"}`)
      }
    } catch (error) {
      console.error("[v0] Subscription error:", error)
      alert("Failed to activate subscription. Please try again.")
    } finally {
      setSubscriptionLoading(false)
    }
  }

  if (!user) {
    return null
  }

  const isVIP = subscription?.isActive
  const expiryDate = subscription?.expiryDate ? new Date(subscription.expiryDate) : null

  return (
    <div className="min-h-screen pb-24 pt-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="glass rounded-2xl p-8 mb-6">
          <div className="flex items-start gap-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
              <User className="w-10 h-10 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-2">{user.displayName || "User"}</h1>
              <div className="flex items-center gap-2 text-muted-foreground mb-3">
                <Mail className="w-4 h-4" />
                <span className="text-sm">{user.email}</span>
              </div>
              {isVIP && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-semibold">
                  <Crown className="w-4 h-4" />
                  VIP Member
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-6 mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Wallet className="w-5 h-5 text-green-500" />
            My Wallet
          </h2>

          {/* Wallet Balance */}
          <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-6 mb-6">
            <p className="text-sm text-muted-foreground mb-2">Available Balance</p>
            <p className="text-4xl font-bold text-green-500">
              {loadingWallet ? "..." : `${walletBalance.toLocaleString()} UGX`}
            </p>
          </div>

          {/* Wallet Actions */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <button
              onClick={() => setShowDepositDialog(true)}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500/20 text-blue-500 hover:bg-blue-500/30 transition-colors"
            >
              <ArrowDownToLine className="w-5 h-5" />
              Deposit
            </button>
            <button
              onClick={() => setShowWithdrawDialog(true)}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-orange-500/20 text-orange-500 hover:bg-orange-500/30 transition-colors"
            >
              <ArrowUpFromLine className="w-5 h-5" />
              Withdraw
            </button>
          </div>

          {/* Recent Transactions */}
          <div>
            <h3 className="text-sm font-semibold mb-3 text-muted-foreground">Recent Transactions</h3>
            <div className="space-y-2">
              {transactions.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No transactions yet</p>
              ) : (
                transactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div className="flex items-center gap-3">
                      {tx.type === "deposit" && <ArrowDownToLine className="w-4 h-4 text-blue-500" />}
                      {tx.type === "withdrawal" && <ArrowUpFromLine className="w-4 h-4 text-orange-500" />}
                      {tx.type === "subscription" && <Crown className="w-4 h-4 text-amber-500" />}
                      <div>
                        <p className="text-sm font-medium capitalize">{tx.type}</p>
                        <p className="text-xs text-muted-foreground">{tx.createdAt.toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-sm font-semibold ${tx.type === "deposit" ? "text-green-500" : "text-red-500"}`}
                      >
                        {tx.type === "deposit" ? "+" : "-"}
                        {tx.amount.toLocaleString()} UGX
                      </p>
                      <div className="flex items-center gap-1 justify-end">
                        {tx.status === "completed" && <CheckCircle2 className="w-3 h-3 text-green-500" />}
                        {tx.status === "pending" && <Clock className="w-3 h-3 text-yellow-500" />}
                        {tx.status === "failed" && <XCircle className="w-3 h-3 text-red-500" />}
                        <span className="text-xs text-muted-foreground capitalize">{tx.status}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-6 mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-500" />
            Buy Subscription with Wallet
          </h2>

          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <Label className="text-white">Select Duration (Minutes)</Label>
                <span className="text-2xl font-bold text-amber-500">{selectedMinutes} min</span>
              </div>
              <Slider
                value={[selectedMinutes]}
                onValueChange={(value) => setSelectedMinutes(value[0])}
                min={30}
                max={100000}
                step={30}
                className="mb-2"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>30 min</span>
                <span>100,000 min</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-xl p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground">Price</span>
                <span className="text-3xl font-bold text-amber-500">{calculatedPrice.toLocaleString()} UGX</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Your Balance</span>
                <span className={walletBalance >= calculatedPrice ? "text-green-500" : "text-red-500"}>
                  {walletBalance.toLocaleString()} UGX
                </span>
              </div>
            </div>

            <button
              onClick={handleSubscribeWithWallet}
              disabled={subscriptionLoading || walletBalance < calculatedPrice}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {subscriptionLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Crown className="w-5 h-5" />
                  Pay from Wallet
                </>
              )}
            </button>

            {walletBalance < calculatedPrice && (
              <p className="text-sm text-red-500 text-center">Insufficient balance. Please deposit more funds.</p>
            )}
          </div>
        </div>

        {/* Subscription Status */}
        <div className="glass rounded-2xl p-6 mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Current Subscription
          </h2>
          {isVIP ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Plan</span>
                <span className="font-semibold">{subscription.planName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className="text-green-500 font-semibold">Active</span>
              </div>
              {expiryDate && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Expires</span>
                  <span className="font-semibold flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {expiryDate.toLocaleDateString()} {expiryDate.toLocaleTimeString()}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted-foreground">No active subscription</p>
            </div>
          )}
        </div>

        {/* Account Actions */}
        <div className="glass rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-4">Account</h2>
          <button
            onClick={handleLogout}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-red-500/20 text-red-500 hover:bg-red-500/30 transition-colors disabled:opacity-50"
          >
            <LogOut className="w-5 h-5" />
            {loading ? "Logging out..." : "Logout"}
          </button>
        </div>
      </div>

      <Dialog open={showDepositDialog} onOpenChange={setShowDepositDialog}>
        <DialogContent className="bg-slate-900/95 border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-white">Deposit to Wallet</DialogTitle>
            <DialogDescription className="text-slate-400">
              Add funds to your wallet using mobile money
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-white">Amount (UGX)</Label>
              <Input
                type="number"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                placeholder="Enter amount"
                className="bg-slate-800/90 border-slate-700 text-white placeholder:text-slate-400"
                min="500"
              />
            </div>
            <div>
              <Label className="text-white">Phone Number</Label>
              <Input
                type="tel"
                value={depositPhone}
                onChange={(e) => setDepositPhone(e.target.value)}
                placeholder="+256701234567"
                className="bg-slate-800/90 border-slate-700 text-white placeholder:text-slate-400"
              />
            </div>
            <button
              onClick={handleDeposit}
              disabled={depositLoading || !depositAmount || !depositPhone}
              className="w-full px-4 py-3 rounded-xl bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {depositLoading ? "Processing..." : "Deposit"}
            </button>
            {depositReference && (
              <button
                onClick={() => checkDepositStatus(depositReference)}
                className="w-full px-4 py-3 rounded-xl bg-green-500/20 text-green-500 font-semibold hover:bg-green-500/30 transition-colors"
              >
                Check Payment Status
              </button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showWithdrawDialog} onOpenChange={setShowWithdrawDialog}>
        <DialogContent className="bg-slate-900/95 border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-white">Withdraw from Wallet</DialogTitle>
            <DialogDescription className="text-slate-400">
              Send money from your wallet to mobile money
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-slate-800/50 rounded-lg p-3">
              <p className="text-sm text-slate-400">Available Balance</p>
              <p className="text-2xl font-bold text-green-500">{walletBalance.toLocaleString()} UGX</p>
            </div>
            <div>
              <Label className="text-white">Amount (UGX)</Label>
              <Input
                type="number"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="Enter amount"
                className="bg-slate-800/90 border-slate-700 text-white placeholder:text-slate-400"
                min="500"
                max={walletBalance}
              />
              {Number.parseInt(withdrawAmount) > walletBalance && (
                <p className="text-xs text-red-500 mt-1">Amount exceeds your balance</p>
              )}
            </div>
            <div>
              <Label className="text-white">Phone Number</Label>
              <Input
                type="tel"
                value={withdrawPhone}
                onChange={(e) => setWithdrawPhone(e.target.value)}
                placeholder="+256701234567"
                className="bg-slate-800/90 border-slate-700 text-white placeholder:text-slate-400"
              />
            </div>
            <button
              onClick={handleWithdraw}
              disabled={
                withdrawLoading || !withdrawAmount || !withdrawPhone || Number.parseInt(withdrawAmount) > walletBalance
              }
              className="w-full px-4 py-3 rounded-xl bg-orange-500 text-white font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {withdrawLoading ? "Processing..." : "Withdraw"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
