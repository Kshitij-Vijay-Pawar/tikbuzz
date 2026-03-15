"use client"

import { useEffect, useState } from "react"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, Download, Share2, Calendar, Clock, MapPin, Ticket, Mail, Smartphone, Home } from "lucide-react"
import Link from "next/link"
import { useBooking } from "@/context/BookingContext"
import { useAuth } from "@/context/AuthContext"
import { formatPrice } from "@/lib/utils"
import { notFound } from "next/navigation"
import jsPDF from "jspdf"
import { toPng } from "html-to-image"

interface ConfirmationClientProps {
  bookingId: string
}

export function ConfirmationClient({ bookingId }: ConfirmationClientProps) {
  const { state, dispatch } = useBooking()
  const { user } = useAuth()
  const [userName, setUserName] = useState(user?.name || "")
  const [isGeneratingTicket, setIsGeneratingTicket] = useState(false)

  // Redirect if no booking data
  useEffect(() => {
    if (!state.bookingId || state.bookingId !== bookingId) {
      if (!state.selectedMovie || !state.selectedShowtime || state.selectedSeats.length === 0) {
        notFound()
      }
    }
  }, [bookingId, state])

  if (!state.selectedMovie || !state.selectedShowtime || !state.selectedTheater || state.selectedSeats.length === 0) {
    notFound()
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":")
    const hour = Number.parseInt(hours)
    const ampm = hour >= 12 ? "PM" : "AM"
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minutes} ${ampm}`
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    })
  }

  const handleNewBooking = () => {
    dispatch({ type: "RESET_BOOKING" })
  }

  const handleDownloadTicket = async () => {
    if (!userName.trim()) {
      alert("Please enter your name for the ticket.")
      return
    }

    setIsGeneratingTicket(true)
    try {
      const ticketElement = document.getElementById("ticket-container")
      if (!ticketElement) return

      const imgData = await toPng(ticketElement, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      })

      const pdf = new jsPDF("p", "mm", "a4")

      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (ticketElement.offsetHeight * pdfWidth) / ticketElement.offsetWidth

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight)
      pdf.save(`TickBuzz_Ticket_${bookingId}.pdf`)
    } catch (error) {
      console.error("Error generating PDF:", error)
      alert("Failed to generate ticket. Please try again.")
    } finally {
      setIsGeneratingTicket(false)
    }
  }

  const handleShareBooking = () => {
    if (navigator.share) {
      navigator.share({
        title: `TickBuzz - ${state.selectedMovie.title}`,
        text: `I just booked tickets for ${state.selectedMovie.title}!`,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert("Booking link copied to clipboard!")
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        <div className="container max-w-4xl mx-auto px-4 py-8">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Booking Confirmed!</h1>
            <p className="text-muted-foreground">Your movie tickets have been successfully booked</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Booking Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Movie & Show Info */}
              <Card className="border-border/50">
                <CardHeader>
                  <CardTitle>Booking Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Movie Info */}
                  <div className="flex gap-4">
                    <div className="h-24 w-16 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={state.selectedMovie.poster || "/placeholder.svg"}
                        alt={state.selectedMovie.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-foreground mb-1">{state.selectedMovie.title}</h3>
                      <p className="text-muted-foreground mb-2">{state.selectedMovie.genre.join(", ")}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <Badge variant="secondary">{state.selectedMovie.rating}</Badge>
                        <span className="text-muted-foreground">{state.selectedMovie.duration} minutes</span>
                        <span className="text-muted-foreground">{state.selectedMovie.language}</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Show Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-foreground">{state.selectedTheater.name}</p>
                          <p className="text-sm text-muted-foreground">{state.selectedTheater.location}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-foreground">{formatDate(state.selectedShowtime.date)}</p>
                          <p className="text-sm text-muted-foreground">Show Date</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-foreground">{formatTime(state.selectedShowtime.time)}</p>
                          <p className="text-sm text-muted-foreground">Show Time</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Ticket className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-foreground">
                            {state.selectedSeats.map((seat) => `${seat.row}${seat.number}`).join(", ")}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {state.selectedSeats.length} Seat{state.selectedSeats.length !== 1 ? "s" : ""}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Enter Name for Ticket */}
              <Card className="border-border/50">
                <CardHeader>
                  <CardTitle>Ticket Personalization</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label htmlFor="name" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        Enter your name to generate the ticket
                      </label>
                      <input
                        type="text"
                        id="name"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="John Doe"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Hidden Ticket Container for PDF */}
              <div style={{ position: "absolute", top: "-9999px", left: "-9999px" }}>
                <div id="ticket-container" className="bg-white text-black w-[800px] p-8 border-2 border-dashed border-gray-300 rounded-xl font-sans">
                  {/* Ticket Header */}
                  <div className="flex justify-between items-center border-b-2 border-black pb-6 mb-6">
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 rounded-lg bg-red-600 flex items-center justify-center">
                        <span className="text-white font-bold text-xl">TB</span>
                      </div>
                      <h1 className="text-3xl font-bold tracking-tighter">TickBuzz</h1>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500 uppercase tracking-widest">Booking ID</p>
                      <p className="font-mono text-xl font-bold">{bookingId}</p>
                    </div>
                  </div>

                  {/* Main Ticket Content */}
                  <div className="flex gap-8 mb-8">
                    {/* Movie Poster */}
                    <div className="w-1/3">
                      <img
                        src={state.selectedMovie.poster || "/placeholder.svg"}
                        alt={state.selectedMovie.title}
                        className="w-full rounded-lg shadow-lg border border-gray-200"
                        crossOrigin="anonymous"
                      />
                    </div>

                    {/* Movie Details */}
                    <div className="w-2/3 flex flex-col justify-between py-2">
                      <div>
                        <h2 className="text-4xl font-extrabold mb-2 leading-tight text-gray-900">{state.selectedMovie.title}</h2>
                        <span className="inline-block bg-gray-200 text-gray-800 px-3 py-1 rounded-full text-sm font-semibold mb-6">
                          {state.selectedMovie.genre.join(", ")} • {state.selectedMovie.duration} mins
                        </span>

                        <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                          <div>
                            <p className="text-sm text-gray-500 uppercase tracking-wide mb-1 flex items-center gap-2"><MapPin size={16} /> Theater</p>
                            <p className="font-bold text-lg text-gray-900">{state.selectedTheater.name}</p>
                            <p className="text-sm text-gray-600 truncate">{state.selectedTheater.location}</p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500 uppercase tracking-wide mb-1 flex items-center gap-2"><Ticket size={16} /> Seats ({state.selectedSeats.length})</p>
                            <p className="font-bold text-xl text-red-600">
                              {state.selectedSeats.map((seat) => `${seat.row}${seat.number}`).join(", ")}
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500 uppercase tracking-wide mb-1 flex items-center gap-2"><Calendar size={16} /> Date</p>
                            <p className="font-bold text-lg text-gray-900">{formatDate(state.selectedShowtime.date)}</p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500 uppercase tracking-wide mb-1 flex items-center gap-2"><Clock size={16} /> Time</p>
                            <p className="font-bold text-lg text-gray-900">{formatTime(state.selectedShowtime.time)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Ticket Footer / User Details */}
                  <div className="border-t-2 border-dashed border-gray-300 pt-6 mt-6 flex justify-between items-end">
                    <div>
                      <p className="text-sm text-gray-500 uppercase tracking-wide mb-1">Ticket Holder</p>
                      <p className="font-bold text-2xl text-gray-900">{userName || "Guest"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500 uppercase tracking-wide mb-1">Total Paid</p>
                      <p className="font-bold text-3xl text-gray-900">{formatPrice(state.totalPrice)}</p>
                    </div>
                  </div>

                  {/* Decorative Barcode placeholder */}
                  <div className="mt-8 flex justify-center opacity-60">
                    <div className="h-16 w-full flex justify-between gap-1 overflow-hidden" aria-hidden="true">
                      {Array.from({ length: 150 }).map((_, i) => (
                        <div key={i} className="bg-black h-full" style={{ width: `${Math.max(1, Math.random() * 6)}px` }}></div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Important Information */}
              <Card className="border-border/50">
                <CardHeader>
                  <CardTitle>Important Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <h4 className="font-medium text-foreground">Before You Go</h4>
                      <ul className="space-y-1 text-muted-foreground">
                        <li>• Arrive 15 minutes before showtime</li>
                        <li>• Bring a valid ID for verification</li>
                        <li>• No outside food or drinks allowed</li>
                        <li>• Mobile tickets accepted</li>
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium text-foreground">Cancellation Policy</h4>
                      <ul className="space-y-1 text-muted-foreground">
                        <li>• Free cancellation up to 2 hours before show</li>
                        <li>• Refunds processed within 3-5 business days</li>
                        <li>• Contact support for assistance</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Booking Summary & Actions */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                {/* Booking Summary */}
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle>Booking Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Booking ID</span>
                        <span className="font-mono text-foreground">{bookingId}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Booking Date</span>
                        <span className="text-foreground">{new Date().toLocaleDateString()}</span>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      {state.selectedSeats.map((seat) => (
                        <div key={seat.id} className="flex justify-between text-sm">
                          <span className="text-foreground">
                            Seat {seat.row}
                            {seat.number}
                          </span>
                          <span className="text-foreground">{formatPrice(seat.price)}</span>
                        </div>
                      ))}
                    </div>

                    <Separator />

                    <div className="flex justify-between font-semibold">
                      <span className="text-foreground">Total Paid</span>
                      <span className="text-foreground">{formatPrice(state.totalPrice)}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Button onClick={handleDownloadTicket} disabled={isGeneratingTicket} className="w-full bg-red-600 hover:bg-red-700">
                    <Download className="h-4 w-4 mr-2" />
                    {isGeneratingTicket ? "Generating PDF..." : "Download Tickets"}
                  </Button>

                  <Button onClick={handleShareBooking} variant="outline" className="w-full bg-transparent">
                    <Share2 className="h-4 w-4 mr-2" />
                    Share Booking
                  </Button>

                  <div className="grid grid-cols-2 gap-2">
                    <Link href="/" onClick={handleNewBooking}>
                      <Button variant="outline" className="w-full bg-transparent">
                        <Home className="h-4 w-4 mr-2" />
                        Home
                      </Button>
                    </Link>
                    <Link href="/movies" onClick={handleNewBooking}>
                      <Button variant="outline" className="w-full bg-transparent">
                        <Ticket className="h-4 w-4 mr-2" />
                        Book More
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Contact Info */}
                <Card className="border-border/50">
                  <CardContent className="p-4">
                    <h4 className="font-medium text-foreground mb-3">Need Help?</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">support@tickbuzz.com</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Smartphone className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">1-800-TICKBUZZ</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
