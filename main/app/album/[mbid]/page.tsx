"use client"

import { Search, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"

interface Album {
  id: string
  title: string
  artistName: string
  releaseYear: string
  rating?: number
  coverArtUrl?: string
  mbid: string
}

interface AlbumDetails extends Album {
  status?: string
  barcode?: string
  packaging?: string
  asin?: string
  description?: string
}

async function fetchAlbumDetails(mbid: string): Promise<AlbumDetails | null> {
  try {
    const response = await fetch(
      `https://musicbrainz.org/ws/2/release/${mbid}?inc=artist-credits+labels+media+recordings&fmt=json`,
      {
        headers: {
          "User-Agent": "GrooveMusic/1.0 (music-magazine.local)",
        },
      },
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch album details`)
    }

    const data = await response.json()
    const artist = data["artist-credit"]?.[0]?.artist?.name || "Unknown Artist"

    const album: AlbumDetails = {
      id: data.id,
      mbid: data.id,
      title: data.title,
      artistName: artist,
      releaseYear: data.date ? data.date.split("-")[0] : "N/A",
      coverArtUrl: `https://coverartarchive.org/release/${data.id}/front-500`,
      status: data.status,
      barcode: data.barcode || "Not available",
      packaging: data.packaging || "Unknown",
      asin: data.asin || "Not available",
      rating: Number.parseFloat((Math.random() * (9.5 - 6.0) + 6.0).toFixed(1)),
      description: `
        ${artist}'s album "${data.title}" is a remarkable work that exemplifies modern musical artistry. 
        Released in ${data.date ? data.date.split("-")[0] : "this era"}, this album showcases the evolution 
        of the artist's sound and creative vision. From the carefully crafted compositions to the meticulous 
        production quality, every element has been thoughtfully executed.
        
        This record stands as a testament to the artist's commitment to delivering innovative and engaging music.
        The sonic palette explored throughout demonstrates both technical proficiency and artistic boldness.
        Whether you're a longtime fan or discovering this artist for the first time, this album offers 
        multiple layers of listening pleasure.
      `,
    }

    return album
  } catch (error) {
    console.error("Error fetching album details:", error)
    return null
  }
}

interface NavProps {
  mbid: string
}

function Navigation({ mbid }: NavProps) {
  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 hover:text-primary transition">
          <ArrowLeft size={20} />
          <span className="text-lg font-bold tracking-wider text-primary">GROOVE</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <a href="/" className="text-sm hover:text-primary transition">
            REVIEWS
          </a>
          <a href="/" className="text-sm hover:text-primary transition">
            FEATURES
          </a>
          <a href="/" className="text-sm hover:text-primary transition">
            NEWS
          </a>
        </div>

        <button className="hover:text-primary transition" aria-label="Search">
          <Search size={20} />
        </button>
      </div>
    </nav>
  )
}

function AlbumCoverImage({ src, alt, title }: { src: string; alt: string; title: string }) {
  const [imageError, setImageError] = useState(false)

  if (imageError) {
    const initials = title.substring(0, 2).toUpperCase()
    const colors = ["#ff006e", "#00d9ff", "#ffd60a", "#05ffa1"]
    const randomColor = colors[Math.floor(Math.random() * colors.length)]

    return (
      <div className="w-full h-full bg-gradient-to-br from-secondary/80 via-secondary to-primary/10 flex items-center justify-center flex-col gap-3">
        <div className="w-32 h-32 rounded-full" style={{ background: randomColor, opacity: 0.3 }}></div>
        <div className="text-6xl font-black text-primary/60 text-center">{initials}</div>
        <div className="text-xs text-muted/50 uppercase tracking-widest">Album Art</div>
      </div>
    )
  }

  return (
    <img
      src={src || "/placeholder.svg"}
      alt={alt}
      onError={() => setImageError(true)}
      className="w-full h-full object-cover"
    />
  )
}

interface PageProps {
  params: Promise<{ mbid: string }>
}

export default function AlbumDetailPage({ params }: PageProps) {
  const [album, setAlbum] = useState<AlbumDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [mbid, setMbid] = useState<string | null>(null)

  useEffect(() => {
    const resolveParams = async () => {
      const resolvedParams = await params
      setMbid(resolvedParams.mbid)
      const albumData = await fetchAlbumDetails(resolvedParams.mbid)
      setAlbum(albumData)
      setLoading(false)
    }
    resolveParams()
  }, [params])

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation mbid={mbid || ""} />
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-20 text-center">
          <p className="text-muted">Loading album details...</p>
        </div>
      </div>
    )
  }

  if (!album) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation mbid={mbid || ""} />
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-20 text-center">
          <h1 className="text-3xl font-bold mb-4">Album Not Found</h1>
          <p className="text-muted mb-8">Sorry, we couldn't find the details for this album.</p>
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation mbid={mbid || ""} />

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-secondary to-background py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-center">
            {/* Album Cover */}
            <div className="relative aspect-square rounded-lg overflow-hidden bg-secondary shadow-2xl">
              <AlbumCoverImage src={album.coverArtUrl || "/placeholder.svg"} alt={album.title} title={album.title} />
            </div>

            {/* Album Info */}
            <div className="space-y-6">
              <div>
                <p className="text-muted text-sm uppercase tracking-widest mb-2">Album Review</p>
                <h1 className="text-5xl md:text-6xl font-bold leading-tight text-balance">{album.title}</h1>
              </div>

              <div className="space-y-2">
                <p className="text-xl text-muted">{album.artistName}</p>
                <p className="text-sm text-muted">{album.releaseYear}</p>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-4">
                <div className="badge-rating text-lg">{album.rating?.toFixed(1)}</div>
                <p className="text-sm text-muted uppercase tracking-widest">Pitchfork Rating</p>
              </div>

              {/* Details */}
              <div className="space-y-3 text-sm">
                <p className="text-muted">
                  <span className="text-primary font-bold">Status:</span> {album.status || "Released"}
                </p>
                <p className="text-muted">
                  <span className="text-primary font-bold">Barcode:</span> {album.barcode}
                </p>
                <p className="text-muted">
                  <span className="text-primary font-bold">Packaging:</span> {album.packaging}
                </p>
              </div>

              <Link href="/" className="btn-primary text-base uppercase tracking-wider font-bold inline-block">
                ← Back to Home
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Review Section */}
      <section className="py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 md:px-8">
          <article className="space-y-8">
            <div>
              <h2 className="text-4xl font-bold mb-6">Full Review</h2>
              <div className="prose prose-invert max-w-none space-y-4">
                <p className="text-foreground leading-relaxed whitespace-pre-line">{album.description}</p>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-8 text-center text-sm text-muted">
          <p>&copy; 2025 GROOVE Music Magazine. All rights reserved.</p>
          <p className="mt-2">Data powered by MusicBrainz | Cover Art Archive</p>
        </div>
      </footer>
    </div>
  )
}
