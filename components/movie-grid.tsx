"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getMovies } from "@/lib/firebase-client"

interface MovieGridProps {
  category?: string
  limit?: number
  searchQuery?: string
}

export function MovieGrid({ category = "All", limit, searchQuery }: MovieGridProps) {
  const router = useRouter()
  const [movies, setMovies] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchMovies() {
      try {
        const categoryFilter = category === "All" ? undefined : category.toLowerCase()
        const data = await getMovies(categoryFilter)

        let filteredMovies = data
        if (searchQuery && searchQuery.trim()) {
          const query = searchQuery.toLowerCase()
          filteredMovies = data.filter(
            (movie) =>
              movie.title.toLowerCase().includes(query) ||
              movie.description?.toLowerCase().includes(query) ||
              movie.genre?.toLowerCase().includes(query),
          )
        }

        const displayMovies = limit ? filteredMovies.slice(0, limit) : filteredMovies
        setMovies(displayMovies)
      } catch (error) {
        console.error("Error fetching movies:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchMovies()
  }, [category, limit, searchQuery])

  if (loading) {
    return (
      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
        {Array.from({ length: limit || 16 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[2/3] rounded-xl bg-muted animate-pulse" />
            <div className="h-4 bg-muted rounded animate-pulse" />
          </div>
        ))}
      </div>
    )
  }

  if (movies.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          {searchQuery ? `No movies found matching "${searchQuery}"` : "No movies found in this category."}
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
      {movies.map((movie) => (
        <div key={movie.id} className="group cursor-pointer" onClick={() => router.push(`/movie/${movie.id}`)}>
          <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-secondary mb-3 glass hover:glass-strong hover:shadow-xl transition-all hover:scale-[1.02]">
            <img
              src={movie.posterUrl || "/placeholder.svg?height=450&width=300"}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            {movie.rating && (
              <div className="absolute top-2 right-2 px-2 py-1 rounded-md glass-strong text-white text-xs font-semibold">
                {movie.rating}
              </div>
            )}
          </div>
          <h3 className="font-medium text-sm leading-tight text-balance group-hover:text-primary transition-colors">
            {movie.title}
          </h3>
          {movie.year && <p className="text-xs text-muted-foreground mt-1">{movie.year}</p>}
        </div>
      ))}
    </div>
  )
}
