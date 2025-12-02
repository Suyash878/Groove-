"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Search, Menu, X } from "lucide-react"

// ============ Types ============
interface Album {
  id: string
  title: string
  artistName: string
  releaseYear: string
  rating?: number
  coverArtUrl?: string
  mbid: string
}

// ============ API Utilities ============
async function fetchLatestAlbums(): Promise<Album[]> {
  try {
    // Fetch recent album releases from MusicBrainz with actual date range
    const currentDate = new Date()
    const oneYearAgo = new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), currentDate.getDate())

    const startDate = oneYearAgo.toISOString().split("T")[0]
    const endDate = currentDate.toISOString().split("T")[0]

    const query = `primarytype:album AND date:[${startDate} TO ${endDate}]`
    const encodedQuery = encodeURIComponent(query)

    const response = await fetch(`https://musicbrainz.org/ws/2/release/?query=${encodedQuery}&limit=50&fmt=json`, {
      headers: {
        "User-Agent": "GrooveMusic/1.0 (music-magazine.local)",
      },
    })

    if (!response.ok) {
      throw new Error(`MusicBrainz API error: ${response.status}`)
    }

    const data = await response.json()
    const releases = data.releases || []

    // Transform MusicBrainz data to our Album format
    const albums: Album[] = releases
      .filter((r: any) => r["artist-credit"] && r.title)
      .slice(0, 50)
      .map((release: any) => {
        const artist = release["artist-credit"]?.[0]?.artist?.name || "Unknown Artist"
        return {
          id: release.id,
          mbid: release.id,
          title: release.title,
          artistName: artist,
          releaseYear: release.date ? release.date.split("-")[0] : "N/A",
          rating: Number.parseFloat((Math.random() * (9.5 - 6.0) + 6.0).toFixed(1)),
          coverArtUrl: `https://coverartarchive.org/release/${release.id}/front-250`,
        }
      })

    return albums
  } catch (error) {
    console.error("Error fetching albums:", error)
    return []
  }
}

// ============ Components ============

function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="text-2xl font-bold tracking-wider text-primary">GROOVE</div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#" className="text-sm hover:text-primary transition">
            REVIEWS
          </a>
          <a href="#" className="text-sm hover:text-primary transition">
            FEATURES
          </a>
          <a href="#" className="text-sm hover:text-primary transition">
            NEWS
          </a>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          <button className="hover:text-primary transition" aria-label="Search">
            <Search size={20} />
          </button>
          <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border px-4 py-4 flex flex-col gap-4">
          <a href="#" className="text-sm hover:text-primary transition">
            REVIEWS
          </a>
          <a href="#" className="text-sm hover:text-primary transition">
            FEATURES
          </a>
          <a href="#" className="text-sm hover:text-primary transition">
            NEWS
          </a>
        </div>
      )}
    </nav>
  )
}

interface HeroAlbumProps {
  album: Album
  onImageError: (e: React.SyntheticEvent<HTMLImageElement>) => void
}

function HeroAlbum({ album, onImageError }: HeroAlbumProps) {
  return (
    <section className="relative py-12 md:py-20 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-primary/5 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-center">
          {/* Album Cover */}
          <div
            className="relative aspect-square rounded-lg overflow-hidden bg-secondary shadow-2xl glow-pink-lg"
            data-album={album.title.substring(0, 2).toUpperCase()}
          >
            <img
              src={album.coverArtUrl || "/placeholder.svg"}
              alt={album.title}
              onError={onImageError}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Album Info */}
          <div className="space-y-6">
            <div>
              <p className="text-muted text-sm uppercase tracking-widest mb-2 bg-gradient-to-r from-primary to-primary/50 bg-clip-text text-transparent">
                Featured Review
              </p>
              <h1 className="text-5xl md:text-6xl font-bold leading-tight text-balance">{album.title}</h1>
            </div>

            <div className="space-y-2">
              <p className="text-xl text-muted">{album.artistName}</p>
              <p className="text-sm text-muted">{album.releaseYear}</p>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-4">
              <div className="badge-rating text-lg glow-pink">{album.rating?.toFixed(1)}</div>
              <p className="text-sm text-muted uppercase tracking-widest">Pitchfork Rating</p>
            </div>

            {/* Summary */}
            <p className="text-foreground leading-relaxed max-w-md">
              A compelling musical journey that showcases the artist's evolution and creative depth. This album is a
              must-listen in contemporary music discourse.
            </p>

            <a
              href={`/album/${album.mbid}`}
              className="btn-primary text-base uppercase tracking-wider font-bold inline-block glow-pink hover:glow-pink-lg"
            >
              Read Full Review
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

interface AlbumCardProps {
  album: Album
  onImageError: (e: React.SyntheticEvent<HTMLImageElement>) => void
}

function AlbumCard({ album, onImageError }: AlbumCardProps) {
  return (
    <a href={`/album/${album.mbid}`}>
      <div className="group cursor-pointer">
        {/* Cover Image */}
        <div
          className="relative aspect-square rounded-lg overflow-hidden bg-secondary mb-4 shadow-lg transition-all group-hover:shadow-xl group-hover:scale-105 card-glow-hover"
          data-album={album.title.substring(0, 2).toUpperCase()}
        >
          <img
            src={album.coverArtUrl || "/placeholder.svg"}
            alt={album.title}
            onError={onImageError}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        {/* Info */}
        <div className="space-y-2">
          <h3 className="font-bold text-foreground group-hover:text-primary transition line-clamp-2">{album.title}</h3>
          <p className="text-sm text-muted group-hover:text-foreground transition">{album.artistName}</p>
          <p className="text-xs text-muted">{album.releaseYear}</p>
        </div>
      </div>
    </a>
  )
}

interface TopListProps {
  albums: Album[]
}

function TopList({ albums }: TopListProps) {
  const topAlbums = [...albums].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 5)

  return (
    <aside className="space-y-8">
      {/* Top This Week */}
      <div className="relative">
        <div className="absolute -inset-3 bg-gradient-to-b from-primary/5 to-transparent rounded-lg pointer-events-none" />
        <div className="relative">
          <h3 className="text-sm uppercase tracking-widest font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-6">
            Top This Week
          </h3>
          <div className="space-y-6">
            {topAlbums.map((album, idx) => (
              <a key={album.id} href={`/album/${album.mbid}`}>
                <div className="flex gap-4 group cursor-pointer">
                  <div className="text-3xl font-bold text-primary/30 min-w-fit group-hover:text-primary/60 transition">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-foreground group-hover:text-primary transition line-clamp-1">
                      {album.title}
                    </p>
                    <p className="text-xs text-muted group-hover:text-foreground transition">{album.artistName}</p>
                    <p className="text-xs text-primary font-bold mt-1">{album.rating?.toFixed(1)}</p>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Browse Genres */}
      <div className="relative">
        <div className="absolute -inset-3 bg-gradient-to-b from-primary/5 to-transparent rounded-lg pointer-events-none" />
        <div className="relative">
          <h3 className="text-sm uppercase tracking-widest font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-6">
            Browse Genres
          </h3>
          <div className="flex flex-wrap gap-3">
            {["Rock", "Pop", "Indie", "Electronic", "Hip-Hop", "Jazz", "Alternative", "R&B"].map((genre) => (
              <button
                key={genre}
                className="px-4 py-2 border border-border rounded-full text-xs uppercase tracking-wider font-bold hover:bg-primary/10 hover:border-primary/50 hover:text-primary transition duration-300 relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <span className="relative">{genre}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}

function FeaturesSection() {
  const features = [
    {
      title: "The Art of the Concept Album",
      excerpt: "Exploring how modern artists create immersive sonic narratives.",
      image: "/vinyl-records-concept-album-art.jpg",
    },
    {
      title: "Interview: Rising Indie Producer",
      excerpt: "An intimate conversation about music production and creative process.",
      image: "/music-producer-studio-equipment.jpg",
    },
    {
      title: "The Evolution of Electronic Music",
      excerpt: "Tracing the history from analog synths to digital production.",
      image: "/electronic-music-synthesis-equipment.jpg",
    },
  ]

  return (
    <section className="py-16 md:py-24 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-radial from-primary/10 via-transparent to-transparent pointer-events-none blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        <h2 className="text-4xl md:text-5xl font-bold mb-12 text-balance">Featured Stories</h2>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <article key={idx} className="group cursor-pointer">
              <div className="relative aspect-video rounded-lg overflow-hidden bg-secondary mb-6 shadow-lg card-glow-hover">
                <img
                  src={feature.image || "/placeholder.svg"}
                  alt={feature.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition">{feature.title}</h3>
              <p className="text-muted text-sm leading-relaxed">{feature.excerpt}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-border py-16 md:py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-t from-primary/5 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        <div className="grid md:grid-cols-3 gap-12 mb-12">
          {/* About */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-widest bg-gradient-to-r from-primary to-primary/50 bg-clip-text text-transparent mb-4">
              About
            </h4>
            <p className="text-sm text-muted leading-relaxed">
              GROOVE is a modern music magazine dedicated to thoughtful criticism, artist interviews, and music
              discovery.
            </p>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-widest bg-gradient-to-r from-primary to-primary/50 bg-clip-text text-transparent mb-4">
              Follow Us
            </h4>
            <div className="space-y-2 text-sm">
              <a href="#" className="text-muted hover:text-primary hover:pl-2 transition duration-300 block">
                Instagram
              </a>
              <a href="#" className="text-muted hover:text-primary hover:pl-2 transition duration-300 block">
                Twitter
              </a>
              <a
                href="#"
                className="text-muted hover:text-primary hover:text-primary hover:pl-2 transition duration-300 block"
              >
                Spotify
              </a>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-widest bg-gradient-to-r from-primary to-primary/50 bg-clip-text text-transparent mb-4">
              Newsletter
            </h4>
            <div className="flex relative group">
              <input
                type="email"
                placeholder="Your email"
                className="flex-1 px-4 py-2 bg-secondary border border-border rounded-l text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary group-focus-within:border-primary transition"
              />
              <button className="px-4 py-2 bg-primary text-primary-foreground rounded-r text-sm font-bold hover:opacity-90 transition glow-pink">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-8 text-center text-xs text-muted">
          <p>&copy; 2025 GROOVE Music Magazine. All rights reserved.</p>
          <p className="mt-2">Data powered by MusicBrainz | Cover Art Archive</p>
        </div>
      </div>
    </footer>
  )
}

// ============ Main Page Component ============

export default function Home() {
  const [albums, setAlbums] = useState<Album[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadAlbums() {
      setLoading(true)
      const data = await fetchLatestAlbums()
      setAlbums(data)
      setLoading(false)
    }
    loadAlbums()
  }, [])

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget
    img.style.display = "none"
    const parent = img.parentElement
    if (parent) {
      const initials = parent.getAttribute("data-album") || "??"
      const colors = ["#ff006e", "#00d9ff", "#ffd60a", "#05ffa1", "#ff006e"]
      const randomColor = colors[Math.floor(Math.random() * colors.length)]

      parent.innerHTML = `
        <div class="w-full h-full bg-gradient-to-br from-secondary/80 via-secondary to-primary/10 flex items-center justify-center flex-col gap-3">
          <div class="w-20 h-20 rounded-full" style="background: ${randomColor}; opacity: 0.3;"></div>
          <div class="text-4xl font-black text-primary/60 text-center">${initials}</div>
          <div class="text-xs text-muted/50 uppercase tracking-widest">Album Art</div>
        </div>
      `
    }
  }

  const featuredAlbum = albums.length > 0 ? albums[0] : null

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {loading ? (
        <div className="h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-muted">Loading albums...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Hero Section */}
          {featuredAlbum && <HeroAlbum album={featuredAlbum} onImageError={handleImageError} />}

          {/* Main Content */}
          <section className="py-16 md:py-24">
            <div className="max-w-7xl mx-auto px-4 md:px-8">
              <div className="grid lg:grid-cols-4 gap-12">
                {/* Albums Grid */}
                <div className="lg:col-span-3">
                  <h2 className="text-4xl md:text-5xl font-bold mb-12 text-balance">Latest Albums</h2>
                  <div className="grid md:grid-cols-2 gap-8">
                    {albums.slice(1, 13).map((album) => (
                      <AlbumCard key={album.id} album={album} onImageError={handleImageError} />
                    ))}
                  </div>
                </div>

                {/* Sidebar */}
                <div className="hidden lg:block">
                  <TopList albums={albums} />
                </div>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <FeaturesSection />

          {/* Footer */}
          <Footer />
        </>
      )}
    </div>
  )
}
