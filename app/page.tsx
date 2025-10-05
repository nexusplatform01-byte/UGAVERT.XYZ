import { Navigation } from "@/components/navigation"
import { AppHeader } from "@/components/app-header"
import { HeroSlider } from "@/components/hero-slider"
import { LiveTVGrid } from "@/components/live-tv-grid"
import { MovieGrid } from "@/components/movie-grid"

export default function HomePage() {
  return (
    <div className="min-h-screen pb-24">
      <AppHeader />

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Hero Slider */}
        <section>
          <HeroSlider />
        </section>

        {/* Live TV Channels */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl md:text-3xl font-bold text-balance">Live TV Channels</h2>
            <a href="/live-tv" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
              View All
            </a>
          </div>
          <LiveTVGrid limit={8} />
        </section>

        {/* Featured Movies */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl md:text-3xl font-bold text-balance">Featured Movies</h2>
            <a href="/movies" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
              View All
            </a>
          </div>
          <MovieGrid limit={16} />
        </section>
      </main>

      <Navigation />
    </div>
  )
}
