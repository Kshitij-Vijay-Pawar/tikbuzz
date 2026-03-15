import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { HeroBanner } from "@/components/HeroBanner"
import { SearchBar } from "@/components/SearchBar"
import { MovieGrid } from "@/components/MovieGrid"
import moviesData from "@/data/movies.json"

interface HomePageProps {
  searchParams: { [key: string]: string | string[] | undefined }
}

export default function HomePage({ searchParams }: HomePageProps) {
  const allMovies = moviesData // All movies for hero banner carousel
  
  const q = typeof searchParams.q === "string" ? searchParams.q.toLowerCase() : ""
  const genre = typeof searchParams.genre === "string" ? searchParams.genre.toLowerCase() : ""
  
  let filteredMovies = moviesData

  if (q) {
    filteredMovies = filteredMovies.filter((movie) => 
      movie.title.toLowerCase().includes(q) || movie.description.toLowerCase().includes(q)
    )
  }

  if (genre && genre !== "all") {
    filteredMovies = filteredMovies.filter((movie) => 
      movie.genre.some((g) => g.toLowerCase() === genre)
    )
  }

  // City filtering requires theaters and showings, which is complex for the simple moviesData.
  // We'll focus on genre and search query for the movie grid.

  const upcomingMovies = filteredMovies.slice(0, 8) // Show up to 8 filtered movies

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        <HeroBanner movies={allMovies} />
        <div className="container max-w-screen-2xl px-4 py-8 space-y-12 mx-auto">
          <SearchBar />
          <section>
            <h2 className="text-2xl font-bold text-foreground mb-6">Now Showing</h2>
            <MovieGrid movies={upcomingMovies} />
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}
