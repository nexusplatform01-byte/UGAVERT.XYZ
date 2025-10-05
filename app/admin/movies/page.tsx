"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { addMovie, updateMovie, deleteMovie } from "@/lib/firebase-admin"
import { getMovies } from "@/lib/firebase-client"
import { Plus, Edit, Trash2, LinkIcon } from "lucide-react"

export default function AdminMoviesPage() {
  const { user, isAdminUser, loading } = useAuth()
  const router = useRouter()
  const [movies, setMovies] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingMovie, setEditingMovie] = useState<any>(null)
  const [uploading, setUploading] = useState(false)

  const [formData, setFormData] = useState({
    title: "",
    category: "english",
    posterUrl: "",
    videoUrl: "",
    description: "",
    year: "",
    rating: "",
    isSeries: false,
  })

  useEffect(() => {
    if (!loading && (!user || !isAdminUser)) {
      router.push("/login")
    }
  }, [user, isAdminUser, loading, router])

  useEffect(() => {
    loadMovies()
  }, [])

  const loadMovies = async () => {
    const data = await getMovies()
    setMovies(data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)

    try {
      if (editingMovie) {
        await updateMovie(editingMovie.id, formData)
      } else {
        await addMovie(formData)
      }
      await loadMovies()
      resetForm()
    } catch (error) {
      console.error("Error saving movie:", error)
      alert("Failed to save movie")
    } finally {
      setUploading(false)
    }
  }

  const handleEdit = (movie: any) => {
    setEditingMovie(movie)
    setFormData({
      title: movie.title,
      category: movie.category,
      posterUrl: movie.posterUrl,
      videoUrl: movie.videoUrl || "",
      description: movie.description || "",
      year: movie.year || "",
      rating: movie.rating || "",
      isSeries: movie.isSeries || false,
    })
    setShowForm(true)
  }

  const handleDelete = async (movieId: string) => {
    if (!confirm("Are you sure you want to delete this movie?")) return

    try {
      await deleteMovie(movieId)
      await loadMovies()
    } catch (error) {
      console.error("Error deleting movie:", error)
      alert("Failed to delete movie")
    }
  }

  const resetForm = () => {
    setFormData({
      title: "",
      category: "english",
      posterUrl: "",
      videoUrl: "",
      description: "",
      year: "",
      rating: "",
      isSeries: false,
    })
    setEditingMovie(null)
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
            <h1 className="text-4xl font-bold mb-2 gradient-text">Manage Movies</h1>
            <p className="text-muted-foreground">Upload and manage your movie library using links</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <Plus className="w-5 h-5" />
            Add Movie
          </button>
        </div>

        {showForm && (
          <div className="glass-card p-6 rounded-2xl mb-8">
            <h2 className="text-2xl font-bold mb-6">{editingMovie ? "Edit Movie" : "Add New Movie"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="luganda">Luganda</option>
                    <option value="luo">Luo</option>
                    <option value="english">English</option>
                    <option value="others">Others</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Year</label>
                  <input
                    type="text"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Rating</label>
                  <input
                    type="text"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="e.g., PG-13"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  rows={3}
                />
              </div>

              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isSeries}
                    onChange={(e) => setFormData({ ...formData, isSeries: e.target.checked })}
                    className="w-4 h-4 rounded border-border"
                  />
                  <span className="text-sm font-medium">This is a series</span>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                  Poster Image URL
                </label>
                <input
                  type="url"
                  value={formData.posterUrl}
                  onChange={(e) => setFormData({ ...formData, posterUrl: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="https://example.com/poster.jpg"
                  required
                />
                {formData.posterUrl && (
                  <div className="mt-3">
                    <img
                      src={formData.posterUrl || "/placeholder.svg"}
                      alt="Preview"
                      className="w-32 h-48 object-cover rounded-lg"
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
                  Video/Stream URL
                </label>
                <input
                  type="url"
                  value={formData.videoUrl}
                  onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="https://example.com/video.mp4 or streaming link"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {formData.isSeries ? "Leave empty if using episodes" : "Direct link to video file or streaming URL"}
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {uploading ? "Saving..." : editingMovie ? "Update Movie" : "Add Movie"}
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

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {movies.map((movie) => (
            <div key={movie.id} className="glass-card rounded-xl overflow-hidden group">
              <div className="aspect-[2/3] relative">
                <img
                  src={movie.posterUrl || "/placeholder.svg"}
                  alt={movie.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => handleEdit(movie)}
                    className="p-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(movie.id)}
                    className="p-2 rounded-lg bg-red-500 text-white hover:opacity-90"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-3">
                <h3 className="font-medium text-sm truncate">{movie.title}</h3>
                <p className="text-xs text-muted-foreground capitalize">{movie.category}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
