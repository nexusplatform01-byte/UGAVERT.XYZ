"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { addEpisode, updateEpisode, deleteEpisode } from "@/lib/firebase-admin"
import { getMovies, getSeriesEpisodes } from "@/lib/firebase-client"
import { Plus, Edit, Trash2, LinkIcon } from "lucide-react"

export default function AdminEpisodesPage() {
  const { user, isAdminUser, loading } = useAuth()
  const router = useRouter()
  const [series, setSeries] = useState<any[]>([])
  const [selectedSeries, setSelectedSeries] = useState<string>("")
  const [episodes, setEpisodes] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingEpisode, setEditingEpisode] = useState<any>(null)
  const [uploading, setUploading] = useState(false)

  const [formData, setFormData] = useState({
    title: "",
    episodeNumber: 1,
    season: 1,
    description: "",
    videoUrl: "",
  })

  useEffect(() => {
    if (!loading && (!user || !isAdminUser)) {
      router.push("/login")
    }
  }, [user, isAdminUser, loading, router])

  useEffect(() => {
    loadSeries()
  }, [])

  useEffect(() => {
    if (selectedSeries) {
      loadEpisodes(selectedSeries)
    }
  }, [selectedSeries])

  const loadSeries = async () => {
    const data = await getMovies()
    const seriesOnly = data.filter((movie) => movie.isSeries)
    setSeries(seriesOnly)
  }

  const loadEpisodes = async (seriesId: string) => {
    const data = await getSeriesEpisodes(seriesId)
    setEpisodes(data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSeries) {
      alert("Please select a series first")
      return
    }

    setUploading(true)

    try {
      if (editingEpisode) {
        await updateEpisode(editingEpisode.id, formData)
      } else {
        await addEpisode(selectedSeries, formData)
      }
      await loadEpisodes(selectedSeries)
      resetForm()
    } catch (error) {
      console.error("Error saving episode:", error)
      alert("Failed to save episode")
    } finally {
      setUploading(false)
    }
  }

  const handleEdit = (episode: any) => {
    setEditingEpisode(episode)
    setFormData({
      title: episode.title,
      episodeNumber: episode.episodeNumber,
      season: episode.season,
      description: episode.description || "",
      videoUrl: episode.videoUrl || "",
    })
    setShowForm(true)
  }

  const handleDelete = async (episodeId: string) => {
    if (!confirm("Are you sure you want to delete this episode?")) return

    try {
      await deleteEpisode(episodeId)
      if (selectedSeries) {
        await loadEpisodes(selectedSeries)
      }
    } catch (error) {
      console.error("Error deleting episode:", error)
      alert("Failed to delete episode")
    }
  }

  const resetForm = () => {
    setFormData({
      title: "",
      episodeNumber: 1,
      season: 1,
      description: "",
      videoUrl: "",
    })
    setEditingEpisode(null)
    setShowForm(false)
  }

  if (loading || !user || !isAdminUser) {
    return null
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 gradient-text">Manage Episodes</h1>
          <p className="text-muted-foreground">Add episodes to your series using video links</p>
        </div>

        <div className="glass-card p-6 rounded-2xl mb-8">
          <label className="block text-sm font-medium mb-2">Select Series</label>
          <select
            value={selectedSeries}
            onChange={(e) => setSelectedSeries(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="">Choose a series...</option>
            {series.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        {selectedSeries && (
          <>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">Episodes</h2>
              <button
                onClick={() => setShowForm(!showForm)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
              >
                <Plus className="w-5 h-5" />
                Add Episode
              </button>
            </div>

            {showForm && (
              <div className="glass-card p-6 rounded-2xl mb-8">
                <h3 className="text-xl font-bold mb-6">{editingEpisode ? "Edit Episode" : "Add New Episode"}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Season</label>
                      <input
                        type="number"
                        min="1"
                        value={formData.season}
                        onChange={(e) => setFormData({ ...formData, season: Number.parseInt(e.target.value) })}
                        className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Episode Number</label>
                      <input
                        type="number"
                        min="1"
                        value={formData.episodeNumber}
                        onChange={(e) => setFormData({ ...formData, episodeNumber: Number.parseInt(e.target.value) })}
                        className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                        required
                      />
                    </div>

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
                    <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                      <LinkIcon className="w-4 h-4" />
                      Video URL
                    </label>
                    <input
                      type="url"
                      value={formData.videoUrl}
                      onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      placeholder="https://example.com/episode.mp4 or streaming link"
                      required
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Direct link to video file or streaming URL for this episode
                    </p>
                  </div>

                  <div className="flex gap-4">
                    <button
                      type="submit"
                      disabled={uploading}
                      className="px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                      {uploading ? "Saving..." : editingEpisode ? "Update Episode" : "Add Episode"}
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

            <div className="space-y-4">
              {episodes.map((episode) => (
                <div key={episode.id} className="glass-card p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">
                      S{episode.season}E{episode.episodeNumber}: {episode.title}
                    </h4>
                    {episode.description && <p className="text-sm text-muted-foreground mt-1">{episode.description}</p>}
                    {episode.videoUrl && (
                      <p className="text-xs text-muted-foreground mt-1 truncate max-w-md">Video: {episode.videoUrl}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(episode)}
                      className="p-2 rounded-lg bg-primary/20 text-primary hover:bg-primary/30"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(episode.id)}
                      className="p-2 rounded-lg bg-red-500/20 text-red-500 hover:bg-red-500/30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
