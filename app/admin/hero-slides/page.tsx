"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { addHeroSlide, updateHeroSlide, deleteHeroSlide } from "@/lib/firebase-admin"
import { getHeroSlides } from "@/lib/firebase-client"
import { Plus, Edit, Trash2, LinkIcon } from "lucide-react"

export default function AdminHeroSlidesPage() {
  const { user, isAdminUser, loading } = useAuth()
  const router = useRouter()
  const [slides, setSlides] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingSlide, setEditingSlide] = useState<any>(null)
  const [uploading, setUploading] = useState(false)

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    image: "",
    link: "", // Added link field for clickable slides
  })

  useEffect(() => {
    if (!loading && (!user || !isAdminUser)) {
      router.push("/login")
    }
  }, [user, isAdminUser, loading, router])

  useEffect(() => {
    loadSlides()
  }, [])

  const loadSlides = async () => {
    const data = await getHeroSlides()
    setSlides(data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)

    try {
      if (editingSlide) {
        await updateHeroSlide(editingSlide.id, formData)
      } else {
        await addHeroSlide(formData)
      }
      await loadSlides()
      resetForm()
    } catch (error) {
      console.error("Error saving slide:", error)
      alert("Failed to save slide")
    } finally {
      setUploading(false)
    }
  }

  const handleEdit = (slide: any) => {
    setEditingSlide(slide)
    setFormData({
      title: slide.title,
      description: slide.description,
      image: slide.image,
      link: slide.link || "", // Include link in edit form
    })
    setShowForm(true)
  }

  const handleDelete = async (slideId: string) => {
    if (!confirm("Are you sure you want to delete this slide?")) return

    try {
      await deleteHeroSlide(slideId)
      await loadSlides()
    } catch (error) {
      console.error("Error deleting slide:", error)
      alert("Failed to delete slide")
    }
  }

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      image: "",
      link: "", // Reset link field
    })
    setEditingSlide(null)
    setShowForm(false)
  }

  if (loading || !user || !isAdminUser) {
    return null
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2 gradient-text">Manage Hero Slides</h1>
            <p className="text-muted-foreground">Upload and manage homepage header images using links</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <Plus className="w-5 h-5" />
            Add Slide
          </button>
        </div>

        {showForm && (
          <div className="glass-card p-6 rounded-2xl mb-8">
            <h2 className="text-2xl font-bold mb-6">{editingSlide ? "Edit Slide" : "Add New Slide"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  rows={3}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                  Hero Image URL
                </label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="https://example.com/hero-image.jpg"
                  required
                />
                {formData.image && (
                  <div className="mt-3">
                    <img
                      src={formData.image || "/placeholder.svg"}
                      alt="Preview"
                      className="w-full max-w-2xl h-48 object-cover rounded-xl"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder.svg"
                      }}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                  Link URL (Optional)
                </label>
                <input
                  type="text"
                  value={formData.link}
                  onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="/movies or https://example.com"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Add a link to make the slide clickable (e.g., /movies, /series/123, or external URL)
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {uploading ? "Saving..." : editingSlide ? "Update Slide" : "Add Slide"}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-3 rounded-xl bg-background/50 border border-border hover:bg-background transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {slides.map((slide) => (
            <div key={slide.id} className="glass-card rounded-xl overflow-hidden group">
              <div className="aspect-video relative">
                <img src={slide.image || "/placeholder.svg"} alt={slide.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => handleEdit(slide)}
                    className="p-3 rounded-lg bg-primary text-primary-foreground hover:opacity-90"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(slide.id)}
                    className="p-3 rounded-lg bg-red-500 text-white hover:opacity-90"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-1">{slide.title}</h3>
                <p className="text-sm text-muted-foreground">{slide.description}</p>
                {slide.link && (
                  <p className="text-xs text-primary mt-2 flex items-center gap-1">
                    <LinkIcon className="w-3 h-3" />
                    {slide.link}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
