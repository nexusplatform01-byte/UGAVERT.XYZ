"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { AppHeader } from "@/components/app-header"
import { MovieGrid } from "@/components/movie-grid"

const categories = ["All", "Luganda", "Luo", "English", "Others"]

export default function MoviesPage() {
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [searchQuery, setSearchQuery] = useState("")

  return (
    <div className="min-h-screen pb-24">
      <AppHeader />

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 text-balance">Movies</h1>
          <p className="text-muted-foreground text-pretty">Discover thousands of movies in stunning quality</p>
        </div>

        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search movies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl glass focus:glass-strong outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
        </div>

        <div className="mb-8 overflow-x-auto scrollbar-hide">
          <div className="flex gap-3 min-w-max pb-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  selectedCategory === category
                    ? "glass-strong text-primary shadow-lg scale-105"
                    : "glass text-muted-foreground hover:text-foreground hover:scale-105"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <MovieGrid category={selectedCategory} searchQuery={searchQuery} />
      </main>

      <Navigation />
    </div>
  )
}
