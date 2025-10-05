"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { collection, getDocs, query, orderBy, doc, updateDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { Crown, Calendar, DollarSign, User, CheckCircle, XCircle } from "lucide-react"

interface Subscription {
  id: string
  userId: string
  planName: string
  price: number
  startDate: any
  expiryDate: string
  status: string
}

export default function AdminSubscriptionsPage() {
  const { isAdminUser, loading: authLoading } = useAuth()
  const router = useRouter()
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && !isAdminUser) {
      router.push("/")
    }
  }, [isAdminUser, authLoading, router])

  useEffect(() => {
    fetchSubscriptions()
  }, [])

  const fetchSubscriptions = async () => {
    try {
      const subscriptionsRef = collection(db, "subscriptions")
      const q = query(subscriptionsRef, orderBy("createdAt", "desc"))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Subscription[]
      setSubscriptions(data)
    } catch (error) {
      console.error("Error fetching subscriptions:", error)
    } finally {
      setLoading(false)
    }
  }

  const toggleSubscriptionStatus = async (subscriptionId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === "active" ? "cancelled" : "active"
      const subscriptionRef = doc(db, "subscriptions", subscriptionId)
      await updateDoc(subscriptionRef, { status: newStatus })
      fetchSubscriptions()
    } catch (error) {
      console.error("Error updating subscription:", error)
      alert("Failed to update subscription status")
    }
  }

  if (authLoading || !isAdminUser) {
    return null
  }

  return (
    <div className="min-h-screen pb-24 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Manage Subscriptions</h1>
            <p className="text-muted-foreground">View and manage all user subscriptions</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center">
            <Crown className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">No subscriptions yet</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {subscriptions.map((subscription) => {
              const expiryDate = new Date(subscription.expiryDate)
              const isExpired = expiryDate < new Date()
              const isActive = subscription.status === "active" && !isExpired

              return (
                <div key={subscription.id} className="glass rounded-2xl p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            isActive ? "bg-green-500/20" : "bg-red-500/20"
                          }`}
                        >
                          {isActive ? (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-500" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold">{subscription.planName}</h3>
                          <p className="text-sm text-muted-foreground">
                            {isActive ? "Active" : isExpired ? "Expired" : "Cancelled"}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">User ID:</span>
                          <span className="font-mono text-xs">{subscription.userId.slice(0, 8)}...</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Price:</span>
                          <span className="font-semibold">UGX {subscription.price.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Expires:</span>
                          <span>{expiryDate.toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleSubscriptionStatus(subscription.id, subscription.status)}
                      className="px-4 py-2 rounded-xl glass hover:bg-white/10 transition-colors text-sm font-medium"
                    >
                      {subscription.status === "active" ? "Cancel" : "Activate"}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
