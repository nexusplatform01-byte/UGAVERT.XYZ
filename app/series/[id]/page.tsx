"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { getMovie, getSeriesEpisodes } from "@/lib/firebase-client"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Play, Download } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { SubscriptionGuard } from "@/components/subscription-guard"

export default function SeriesPlayerPage() {
  const params = useParams()
  const router = useRouter()
  const [series, setSeries] = useState<any>(null)
  const [episodes, setEpisodes] = useState<any[]>([])
  const [selectedEpisode, setSelectedEpisode] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const seriesData = await getMovie(params.id as string)
        setSeries(seriesData)

        if (seriesData?.isSeries) {
          const episodesData = await getSeriesEpisodes(params.id as string)
          setEpisodes(episodesData)
          if (episodesData.length > 0) {
            setSelectedEpisode(episodesData[0])
          }
        }
      } catch (error) {
        console.error("Error fetching series:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [params.id])

  const handleDownload = () => {
    if (selectedEpisode?.videoUrl) {
      window.open(selectedEpisode.videoUrl, "_blank")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-10 w-32 mb-6" />
          <Skeleton className="aspect-video w-full rounded-xl mb-6" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!series) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Series not found</h2>
          <Button onClick={() => router.push("/movies")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Movies
          </Button>
        </div>
      </div>
    )
  }

  return (
    <SubscriptionGuard message="Subscribe to watch this series and access all episodes">
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <Button variant="ghost" onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            {selectedEpisode?.videoUrl && (
              <Button onClick={handleDownload} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Download Episode
              </Button>
            )}
          </div>

          <div className="max-w-7xl mx-auto">
            {/* Video Player */}
            <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black mb-6">
              {selectedEpisode?.videoUrl ? (
                <iframe
                  src={selectedEpisode.videoUrl}
                  className="absolute inset-0 w-full h-full border-0"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <Play className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">Select an episode to watch</p>
                  </div>
                </div>
              )}
            </div>

            {/* Series Info */}
            <div className="flex items-start gap-6 mb-8">
              {series.posterUrl && (
                <img
                  src={series.posterUrl || "/placeholder.svg"}
                  alt={series.title}
                  className="w-32 h-48 object-cover rounded-lg"
                />
              )}
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">{series.title}</h1>
                {selectedEpisode && (
                  <p className="text-lg text-muted-foreground mb-2">
                    Season {selectedEpisode.seasonNumber} Episode {selectedEpisode.episodeNumber}:{" "}
                    {selectedEpisode.title}
                  </p>
                )}
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  {series.year && <span>{series.year}</span>}
                  {series.rating && (
                    <span className="px-2 py-1 rounded bg-primary/10 text-primary font-semibold">{series.rating}</span>
                  )}
                  {series.category && <span className="capitalize">{series.category}</span>}
                </div>
                {series.description && <p className="text-muted-foreground leading-relaxed">{series.description}</p>}
              </div>
            </div>

            {/* Episodes Grid */}
            <div>
              <h2 className="text-2xl font-bold mb-4">Episodes</h2>
              {episodes.length === 0 ? (
                <div className="glass rounded-2xl p-12 text-center">
                  <p className="text-muted-foreground">No episodes available yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {episodes.map((episode) => (
                    <button
                      key={episode.id}
                      onClick={() => setSelectedEpisode(episode)}
                      className={`glass rounded-xl p-4 text-left hover:scale-105 transition-transform ${
                        selectedEpisode?.id === episode.id ? "ring-2 ring-primary" : ""
                      }`}
                    >
                      <div className="aspect-video bg-secondary rounded-lg mb-3 flex items-center justify-center relative overflow-hidden">
                        {episode.thumbnailUrl ? (
                          <img
                            src={episode.thumbnailUrl || "/placeholder.svg"}
                            alt={episode.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Play className="w-8 h-8 text-muted-foreground" />
                        )}
                        {selectedEpisode?.id === episode.id && (
                          <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                              <Play className="w-6 h-6 text-primary-foreground fill-current" />
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mb-1">
                        S{episode.seasonNumber} E{episode.episodeNumber}
                      </div>
                      <h3 className="font-semibold text-sm mb-1 line-clamp-2">{episode.title}</h3>
                      {episode.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">{episode.description}</p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </SubscriptionGuard>
  )
}
