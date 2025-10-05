"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { getHeroSlides } from "@/lib/firebase-client"
import Link from "next/link"

const slidesDefault = [
  {
    id: "1",
    title: "Featured Content",
    description: "Watch the latest and greatest shows",
    image: "/cinematic-movie-scene-dark-blue.jpg",
  },
  {
    id: "2",
    title: "Live Sports",
    description: "Never miss a moment of the action",
    image: "/sports-stadium-lights.jpg",
  },
  {
    id: "3",
    title: "Premium Movies",
    description: "Stream blockbusters in stunning quality",
    image: "/movie-theater-screen.jpg",
  },
]

export function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [slides, setSlides] = useState<any[]>(slidesDefault)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchSlides() {
      try {
        const data = await getHeroSlides()
        if (data.length > 0) {
          setSlides(data)
        } else {
          // Fallback to default slides if none in database
          setSlides(slidesDefault)
        }
      } catch (error) {
        console.error("Error fetching slides:", error)
        // Use fallback slides on error
        setSlides(slidesDefault)
      } finally {
        setLoading(false)
      }
    }
    fetchSlides()
  }, [])

  useEffect(() => {
    if (slides.length === 0) return
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [slides.length])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
  }

  if (loading) {
    return <div className="relative w-full h-[250px] md:h-[350px] overflow-hidden rounded-2xl bg-muted animate-pulse" />
  }

  return (
    <div className="relative w-full h-[250px] md:h-[350px] overflow-hidden rounded-2xl">
      {slides.map((slide, index) => {
        const slideContent = (
          <>
            <img
              src={slide.image || "/placeholder.svg"}
              alt={slide.title}
              className="w-full h-full object-cover"
              loading={index === 0 ? "eager" : "lazy"}
            />
            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
              <h2 className="text-4xl md:text-6xl font-bold text-white mb-4 text-balance">{slide.title}</h2>
              <p className="text-lg md:text-xl text-white/90 max-w-2xl text-pretty">{slide.description}</p>
            </div>
          </>
        )

        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ${
              index === currentSlide ? "opacity-100" : "opacity-0"
            }`}
          >
            {slide.link ? (
              <Link href={slide.link} className="block w-full h-full cursor-pointer">
                {slideContent}
              </Link>
            ) : (
              <div className="w-full h-full">{slideContent}</div>
            )}
          </div>
        )
      })}

      {/* Navigation Buttons */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors z-10"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors z-10"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentSlide ? "bg-white w-8" : "bg-white/50 hover:bg-white/75"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
