"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { getMovie } from "@/lib/firebase-client"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Play, Download } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { SubscriptionGuard } from "@/components/subscription-guard"

export default function MoviePlayerPage() {
  const params = useParams()
  const router = useRouter()
  const [movie, setMovie] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchMovie() {
      try {
        const data = await getMovie(params.id as string)
        setMovie(data)
      } catch (error) {
        console.error("Error fetching movie:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchMovie()
  }, [params.id])

  const handleDownload = () => {
    if (movie?.videoUrl) {
      window.open(movie.videoUrl, "_blank")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-10 w-32 mb-6" />
          <Skeleton className="aspect-video w-full rounded-xl mb-6" />
          <Skeleton className="h-8 w-3/4 mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Movie not found</h2>
          <Button onClick={() => router.push("/movies")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Movies
          </Button>
        </div>
      </div>
    )
  }

  return (
    <SubscriptionGuard message="Subscribe to watch this movie and access unlimited premium content">
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <Button variant="ghost" onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            {movie.videoUrl && (
              <Button onClick={handleDownload} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            )}
          </div>

          <div className="max-w-6xl mx-auto">
            {/* Video Player */}
            <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black mb-6">
              {movie.videoUrl ? (
                <iframe
                  src={movie.videoUrl}
                  className="absolute inset-0 w-full h-full border-0"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <Play className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">No video available</p>
                  </div>
                </div>
              )}
            </div>

            {/* Movie Info */}
            <div className="space-y-4">
              <div className="flex items-start gap-6">
                {movie.posterUrl && (
                  <img
                    src={movie.posterUrl || "/placeholder.svg"}
                    alt={movie.title}
                    className="w-32 h-48 object-cover rounded-lg"
                  />
                )}
                <div className="flex-1">
                  <h1 className="text-3xl font-bold mb-2">{movie.title}</h1>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    {movie.year && <span>{movie.year}</span>}
                    {movie.rating && (
                      <span className="px-2 py-1 rounded bg-primary/10 text-primary font-semibold">{movie.rating}</span>
                    )}
                    {movie.category && <span className="capitalize">{movie.category}</span>}
                  </div>
                  {movie.description && <p className="text-muted-foreground leading-relaxed">{movie.description}</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SubscriptionGuard>
  )
}
