"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, MapPin } from "lucide-react"

function SearchBarContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [searchQuery, setSearchQuery] = useState(searchParams?.get("q") || "")
  const [selectedCity, setSelectedCity] = useState(searchParams?.get("city") || "")
  const [selectedGenre, setSelectedGenre] = useState(searchParams?.get("genre") || "")

  useEffect(() => {
    setSearchQuery(searchParams?.get("q") || "")
    setSelectedCity(searchParams?.get("city") || "")
    setSelectedGenre(searchParams?.get("genre") || "")
  }, [searchParams])

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (searchQuery) params.set("q", searchQuery)
    if (selectedCity && selectedCity !== "all") params.set("city", selectedCity)
    if (selectedGenre && selectedGenre !== "all") params.set("genre", selectedGenre)
    
    router.push(`/?${params.toString()}`)
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4">
      {/* Search Input */}
      <div className="flex-1">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search for movies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12"
          />
        </div>
      </div>

      {/* City Filter */}
      <div className="lg:w-48">
        <Select value={selectedCity} onValueChange={setSelectedCity}>
          <SelectTrigger className="h-12">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <SelectValue placeholder="Select City" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Cities</SelectItem>
            <SelectItem value="new-york">New York</SelectItem>
            <SelectItem value="los-angeles">Los Angeles</SelectItem>
            <SelectItem value="chicago">Chicago</SelectItem>
            <SelectItem value="houston">Houston</SelectItem>
            <SelectItem value="phoenix">Phoenix</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Genre Filter */}
      <div className="lg:w-48">
        <Select value={selectedGenre} onValueChange={setSelectedGenre}>
          <SelectTrigger className="h-12">
            <SelectValue placeholder="Genre" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Genres</SelectItem>
            <SelectItem value="action">Action</SelectItem>
            <SelectItem value="adventure">Adventure</SelectItem>
            <SelectItem value="comedy">Comedy</SelectItem>
            <SelectItem value="drama">Drama</SelectItem>
            <SelectItem value="horror">Horror</SelectItem>
            <SelectItem value="sci-fi">Sci-Fi</SelectItem>
            <SelectItem value="thriller">Thriller</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Search Button */}
      <Button onClick={handleSearch} className="h-12 px-8 bg-red-600 hover:bg-red-700">
        Search
      </Button>
    </div>
  )
}

export function SearchBar() {
  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
      <Suspense fallback={<div className="h-12 w-full animate-pulse bg-muted rounded-md border border-border"></div>}>
        <SearchBarContent />
      </Suspense>
    </div>
  )
}
