"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { addLiveTVChannel, updateLiveTVChannel, deleteLiveTVChannel } from "@/lib/firebase-admin"
import { getLiveTVChannels } from "@/lib/firebase-client"
import { Plus, Edit, Trash2, LinkIcon, Code } from "lucide-react"

export default function AdminLiveTVPage() {
  const { user, isAdminUser, loading } = useAuth()
  const router = useRouter()
  const [channels, setChannels] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingChannel, setEditingChannel] = useState<any>(null)
  const [uploading, setUploading] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    logoUrl: "",
    streamUrl: "",
    embedCode: "",
    category: "",
  })

  useEffect(() => {
    if (!loading && (!user || !isAdminUser)) {
      router.push("/login")
    }
  }, [user, isAdminUser, loading, router])

  useEffect(() => {
    loadChannels()
  }, [])

  const loadChannels = async () => {
    const data = await getLiveTVChannels()
    setChannels(data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)

    try {
      if (editingChannel) {
        await updateLiveTVChannel(editingChannel.id, formData)
      } else {
        await addLiveTVChannel(formData)
      }
      await loadChannels()
      resetForm()
    } catch (error) {
      console.error("Error saving channel:", error)
      alert("Failed to save channel")
    } finally {
      setUploading(false)
    }
  }

  const handleEdit = (channel: any) => {
    setEditingChannel(channel)
    setFormData({
      name: channel.name,
      logoUrl: channel.logoUrl,
      streamUrl: channel.streamUrl || "",
      embedCode: channel.embedCode || "",
      category: channel.category || "",
    })
    setShowForm(true)
  }

  const handleDelete = async (channelId: string) => {
    if (!confirm("Are you sure you want to delete this channel?")) return

    try {
      await deleteLiveTVChannel(channelId)
      await loadChannels()
    } catch (error) {
      console.error("Error deleting channel:", error)
      alert("Failed to delete channel")
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      logoUrl: "",
      streamUrl: "",
      embedCode: "",
      category: "",
    })
    setEditingChannel(null)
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
            <h1 className="text-4xl font-bold mb-2 gradient-text">Manage Live TV</h1>
            <p className="text-muted-foreground">Upload and manage live TV channels using embed codes</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <Plus className="w-5 h-5" />
            Add Channel
          </button>
        </div>

        {showForm && (
          <div className="glass-card p-6 rounded-2xl mb-8">
            <h2 className="text-2xl font-bold mb-6">{editingChannel ? "Edit Channel" : "Add New Channel"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Channel Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="e.g., Sports, News, Entertainment"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                  Channel Logo URL
                </label>
                <input
                  type="url"
                  value={formData.logoUrl}
                  onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="https://example.com/logo.png"
                />
                {formData.logoUrl && (
                  <div className="mt-3">
                    <img
                      src={formData.logoUrl || "/placeholder.svg"}
                      alt="Preview"
                      className="w-20 h-20 object-contain rounded-lg bg-background/50 p-2"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder.svg"
                      }}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <Code className="w-4 h-4" />
                  Embed Code (iframe)
                </label>
                <textarea
                  value={formData.embedCode}
                  onChange={(e) => setFormData({ ...formData, embedCode: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono text-sm"
                  rows={4}
                  placeholder='<iframe src="..." frameborder="0" allow="encrypted-media" allowFullScreen></iframe>'
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Paste the complete iframe embed code for the live stream
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                  Stream URL (Optional)
                </label>
                <input
                  type="url"
                  value={formData.streamUrl}
                  onChange={(e) => setFormData({ ...formData, streamUrl: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="https://... (if not using embed code)"
                />
                <p className="text-xs text-muted-foreground mt-1">Direct stream URL - use this OR embed code above</p>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {uploading ? "Saving..." : editingChannel ? "Update Channel" : "Add Channel"}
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
          {channels.map((channel) => (
            <div key={channel.id} className="glass-card rounded-xl overflow-hidden group">
              <div className="aspect-square relative bg-background/50 flex items-center justify-center p-4">
                <img
                  src={channel.logoUrl || "/placeholder.svg"}
                  alt={channel.name}
                  className="w-full h-full object-contain"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => handleEdit(channel)}
                    className="p-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(channel.id)}
                    className="p-2 rounded-lg bg-red-500 text-white hover:opacity-90"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-3">
                <h3 className="font-medium text-sm truncate">{channel.name}</h3>
                {channel.category && <p className="text-xs text-muted-foreground">{channel.category}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
