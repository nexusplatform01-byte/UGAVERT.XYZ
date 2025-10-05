"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { doc, getDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Tv } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { SubscriptionGuard } from "@/components/subscription-guard"

export default function LiveTVPlayerPage() {
  const params = useParams()
  const router = useRouter()
  const [channel, setChannel] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchChannel() {
      try {
        const channelRef = doc(db, "liveTV", params.id as string)
        const snapshot = await getDoc(channelRef)
        if (snapshot.exists()) {
          setChannel({ id: snapshot.id, ...snapshot.data() })
        }
      } catch (error) {
        console.error("Error fetching channel:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchChannel()
  }, [params.id])

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-10 w-32 mb-6" />
          <Skeleton className="aspect-video w-full rounded-xl mb-6" />
          <Skeleton className="h-8 w-3/4 mb-4" />
        </div>
      </div>
    )
  }

  if (!channel) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Channel not found</h2>
          <Button onClick={() => router.push("/live-tv")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Live TV
          </Button>
        </div>
      </div>
    )
  }

  // Extract iframe from embedCode if it exists
  const renderPlayer = () => {
    if (channel.embedCode) {
      return (
        <div className="absolute inset-0">
          <div
            className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:absolute [&>iframe]:inset-0"
            dangerouslySetInnerHTML={{ __html: channel.embedCode }}
          />
        </div>
      )
    } else if (channel.streamUrl) {
      // Fallback to streamUrl
      return (
        <iframe
          src={channel.streamUrl}
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      )
    } else {
      return (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white">
            <Tv className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg">No stream available</p>
          </div>
        </div>
      )
    }
  }

  return (
    <SubscriptionGuard message="Subscribe to watch live TV channels and access premium sports content">
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Button variant="ghost" onClick={() => router.back()} className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <div className="max-w-6xl mx-auto">
            {/* Live Stream Player */}
            <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black mb-6">
              {renderPlayer()}
            </div>

            {/* Channel Info */}
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500 text-white text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                LIVE
              </div>
              <h1 className="text-3xl font-bold">{channel.name}</h1>
            </div>

            <div className="flex items-start gap-6">
              {channel.logoUrl && (
                <img
                  src={channel.logoUrl || "/placeholder.svg"}
                  alt={channel.name}
                  className="w-24 h-24 object-contain rounded-lg bg-secondary p-2"
                />
              )}
              <div className="flex-1">
                {channel.category && (
                  <p className="text-sm text-muted-foreground mb-2 capitalize">{channel.category}</p>
                )}
                {channel.description && <p className="text-muted-foreground leading-relaxed">{channel.description}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </SubscriptionGuard>
  )
}
