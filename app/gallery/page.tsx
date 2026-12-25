"use client"

import { parseLocalDate } from "@/lib/utils"
import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { PageHero } from "@/components/page-hero"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Camera, ArrowRight, Filter, Play } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { AlbumViewer } from "@/components/album-viewer"
import { VideoGallery } from "@/components/video-gallery"
import { VideoViewer } from "@/components/video-viewer"
import { getShownVideos, type Video } from "@/lib/api/videos"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Album {
  id: string
  title: string
  description: string
  date: string
  category?: string
  image_url?: string | null
  image_count?: number
  created_at: string
}

export default function GalleryPage() {
  const [albums, setAlbums] = useState<Album[]>([])
  const [filteredAlbums, setFilteredAlbums] = useState<Album[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [videos, setVideos] = useState<Video[] | null>(null)
  const [opened, setOpened] = useState<{ kind: "album" | "video"; id: string } | null>(null)
  const openedHere = useRef(false)

  // The address carries the open album or video, so it can be shared and the Back button closes it.
  useEffect(() => {
    const read = () => {
      const query = new URLSearchParams(window.location.search)
      const album = query.get("album")
      const video = query.get("video")
      if (!album && !video) openedHere.current = false
      setOpened(album ? { kind: "album", id: album } : video ? { kind: "video", id: video } : null)
    }
    read()
    window.addEventListener("popstate", read)
    return () => window.removeEventListener("popstate", read)
  }, [])

  const open = (kind: "album" | "video", id: string | number) => {
    window.history.pushState(null, "", `/gallery?${kind}=${id}`)
    openedHere.current = true
    setOpened({ kind, id: String(id) })
  }

  const close = useCallback(() => {
    if (openedHere.current) {
      window.history.back()
    } else {
      window.history.replaceState(null, "", "/gallery")
      setOpened(null)
    }
  }, [])

  const openedAlbum = opened?.kind === "album" ? albums.find((album) => String(album.id) === opened.id) : undefined
  const openedVideo = opened?.kind === "video" ? videos?.find((video) => String(video.id) === opened.id) : undefined

  // A link to an album or video that is no longer there simply shows the gallery.
  useEffect(() => {
    if (!opened) return
    const gone = opened.kind === "album" ? !isLoading && albums.length > 0 && !openedAlbum : videos !== null && !openedVideo
    if (gone) {
      window.history.replaceState(null, "", "/gallery")
      setOpened(null)
    }
  }, [opened, isLoading, albums, videos, openedAlbum, openedVideo])

  useEffect(() => {
    getShownVideos().then(setVideos)
  }, [])

  useEffect(() => {
    loadAlbums()
  }, [])

  useEffect(() => {
    filterAlbums()
  }, [albums, selectedCategory])

  const loadAlbums = async () => {
    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .from("albums")
        .select("id, title, description, date, category, image_url, image_count, created_at")
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Supabase error:", error)
        throw error
      }
      
      setAlbums(data || [])
    } catch (err) {
      console.error("Failed to fetch albums:", err)
      setAlbums([])
    } finally {
      setIsLoading(false)
    }
  }

  const filterAlbums = () => {
    if (selectedCategory === "all") {
      setFilteredAlbums(albums)
    } else {
      setFilteredAlbums(albums.filter(album => album.category === selectedCategory))
    }
  }

  const formatDate = (value: string) => {
    const d = parseLocalDate(value)
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
  }

  const getCategoryDisplayName = (category: string) => {
    const categoryMap: { [key: string]: string } = {
      events: "Events",
      services: "Services", 
      community: "Community",
      festivals: "Festivals",
      other: "Other"
    }
    return categoryMap[category] || category
  }

  const categories = ["all", "events", "services", "community", "festivals", "other"]

  return (
    <div className="min-h-screen bg-[#f8f4ef]">
      
      {/* Hero Section */}
      <PageHero
        page="gallery"
        slides={isLoading ? null : albums.flatMap((album) => album.image_url || []).slice(0, 5)}
        label="Church Memories"
        title="Gallery"
        text="A glimpse of our church life: worship, fellowship, and community moments captured in faith and love."
      />

      {/* Albums Section */}
      <section id="albums" className="scroll-mt-14 py-16">
        <div className="container mx-auto px-4 md:px-8">
          {videos && videos.length > 0 && (
            <nav aria-label="Gallery sections" className="mb-12 flex justify-center gap-3">
              <Button asChild variant="parish" size="site">
                <a href="#albums">
                  <Camera className="mr-2 h-4 w-4" />
                  Photos
                </a>
              </Button>
              <Button asChild variant="parishOutline" size="site">
                <a href="#videos">
                  <Play className="mr-2 h-4 w-4" />
                  Videos
                </a>
              </Button>
            </nav>
          )}
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-[2.5rem] font-bold text-gray-900 mb-4">
              Our Photo Albums
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Browse through our collection of memories from church services, community events, and special celebrations
            </p>
          </div>

          {/* Filter Section */}
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-4 bg-white rounded-lg shadow-sm p-4">
              <Filter className="w-5 h-5 text-gray-500" />
              <span className="text-gray-700 font-medium">Filter by:</span>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Albums</SelectItem>
                  <SelectItem value="events">Events</SelectItem>
                  <SelectItem value="services">Services</SelectItem>
                  <SelectItem value="community">Community</SelectItem>
                  <SelectItem value="festivals">Festivals</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Albums Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-lg shadow overflow-hidden animate-pulse">
                  <div className="h-64 bg-gray-200" />
                  <div className="p-6">
                    <div className="h-6 w-3/4 bg-gray-200 rounded mb-3" />
                    <div className="h-4 w-1/2 bg-gray-200 rounded mb-2" />
                    <div className="h-4 w-full bg-gray-200 rounded mb-2" />
                    <div className="h-4 w-2/3 bg-gray-200 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredAlbums.length === 0 ? (
            <div className="text-center py-16">
              <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {selectedCategory === "all" ? "No albums found" : `No ${getCategoryDisplayName(selectedCategory).toLowerCase()} albums found`}
              </h3>
              <p className="text-gray-600">
                {selectedCategory === "all" 
                  ? "Check back soon for new photo albums!" 
                  : "Try selecting a different category or view all albums."
                }
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredAlbums.map((album) => (
                <Card key={album.id} className="group overflow-hidden rounded-[20px] hover:shadow-lg transition-shadow duration-300">
                  <div
                    className="relative h-64 bg-gray-100 overflow-hidden cursor-pointer"
                    onClick={() => open("album", album.id)}
                  >
                    {album.image_url ? (
                      <Image 
                        src={album.image_url} 
                        alt={album.title} 
                        fill 
                        className="object-cover group-hover:scale-105 transition-transform duration-300" 
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Camera className="w-12 h-12 text-gray-400" />
                      </div>
                    )}
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-black/70 text-white backdrop-blur-sm">
                        {album.image_count || 0} {album.image_count === 1 ? "photo" : "photos"}
                      </Badge>
                    </div>
                    {album.category && (
                      <div className="absolute top-4 left-4">
                        <Badge variant="secondary" className="bg-white/90 text-gray-800">
                          {getCategoryDisplayName(album.category)}
                        </Badge>
                      </div>
                    )}
                  </div>
                  
                  <CardHeader className="pb-3">
                    <CardTitle className="text-xl text-gray-900 line-clamp-2 group-hover:text-[#8B6F47] transition-colors">
                      {album.title}
                    </CardTitle>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(album.date || album.created_at)}</span>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <p className="text-gray-600 line-clamp-3 mb-4">
                      {album.description}
                    </p>
                    <Button
                      variant="parish"
                      size="site"
                      className="w-full"
                      onClick={() => open("album", album.id)}
                      aria-haspopup="dialog"
                      aria-label={`View album: ${album.title}`}
                    >
                      View Album
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

       
        </div>
      </section>

      <VideoGallery videos={videos ?? []} onOpen={(video) => open("video", video.id)} />

      {openedAlbum && <AlbumViewer key={openedAlbum.id} album={openedAlbum} onClose={close} />}
      {openedVideo && <VideoViewer key={openedVideo.id} video={openedVideo} onClose={close} />}
    </div>
  )
}
