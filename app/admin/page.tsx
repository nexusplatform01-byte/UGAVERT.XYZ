"use client"

import { useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Film, Tv, ImageIcon, List, Crown } from "lucide-react"

export default function AdminDashboard() {
  const { user, isAdminUser, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || !isAdminUser)) {
      router.push("/login")
    }
  }, [user, isAdminUser, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!user || !isAdminUser) {
    return null
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 gradient-text">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage your streaming platform content</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/admin/movies" className="glass-card p-6 rounded-2xl hover:scale-105 transition-transform">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4">
              <Film className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Movies</h3>
            <p className="text-sm text-muted-foreground">Upload and manage movies</p>
          </Link>

          <Link href="/admin/live-tv" className="glass-card p-6 rounded-2xl hover:scale-105 transition-transform">
            <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center mb-4">
              <Tv className="w-6 h-6 text-accent" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Live TV</h3>
            <p className="text-sm text-muted-foreground">Manage live TV channels</p>
          </Link>

          <Link href="/admin/hero-slides" className="glass-card p-6 rounded-2xl hover:scale-105 transition-transform">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4">
              <ImageIcon className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Hero Slides</h3>
            <p className="text-sm text-muted-foreground">Upload header images</p>
          </Link>

          <Link href="/admin/episodes" className="glass-card p-6 rounded-2xl hover:scale-105 transition-transform">
            <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center mb-4">
              <List className="w-6 h-6 text-accent" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Episodes</h3>
            <p className="text-sm text-muted-foreground">Add series episodes</p>
          </Link>

          <Link href="/admin/subscriptions" className="glass-card p-6 rounded-2xl hover:scale-105 transition-transform">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mb-4">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Subscriptions</h3>
            <p className="text-sm text-muted-foreground">Manage user subscriptions</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
