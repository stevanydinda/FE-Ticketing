import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function ConcertDetail() {
  // useParams → ambil :id dari URL, misal /concerts/5 → id = "5"
  const { id } = useParams();
  const navigate = useNavigate();

  const [concert, setConcert] = useState(null);
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    getConcert();
    getTickets();
  }, []);

  const getConcert = async () => {
    const res = await api.get(`/concerts/${id}`);
    setConcert(res.data.data);
  };

  const getTickets = async () => {
    const res = await api.get(`/tickets/concert/${id}`);
    setTickets(res.data.data);
  };

  const handleBooking = async (ticketId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    try {
      const res = await api.post("/bookings", { ticketId });
      alert(res.data.message);
      getTickets(); // Refresh tiket supaya status terupdate
    } catch (error) {
      alert(error.response?.data?.message || "Booking failed");
    }
  };

  // Guard: tunggu data siap, kalau concert null langsung akses .title dll akan error
  if (!concert)
    return (
      <div className="bg-slate-950 text-white min-h-screen">
        <Navbar />
        <div className="max-w-7xl mx-auto px-6 py-24 flex items-center justify-center">
          <div className="text-center">
            <div className="w-14 h-14 border-4 border-red-900 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Loading concert details...</p>
          </div>
        </div>
      </div>
    );

  return (
    <div className="bg-slate-950 text-white">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-16">
        <Link
          to="/concerts"
          className="text-red-600 hover:text-red-500 mb-8 inline-block font-semibold transition"
        >
          ← Back to Concerts
        </Link>

        <img
          src={concert.banner}
          alt={concert.title}
          className="w-full h-96 object-cover rounded-3xl shadow-2xl mb-8"
        />

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h1 className="text-5xl md:text-6xl font-black mb-4">
              {concert.title}
            </h1>

            <p className="text-red-900 uppercase tracking-widest text-sm mb-4">
              Concert Date
            </p>

            <p className="text-gray-300 text-lg mb-8">
              {new Date(concert.concert_date).toLocaleDateString("en-US", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
            <p className="text-red-900 uppercase tracking-widest text-sm mb-4">
              Concert Location
            </p>
            <p className="text-gray-300 text-lg mb-8">{concert.venue.location}</p>
             <p className="text-red-900 uppercase tracking-widest text-sm mb-4">
              Concert Capacity
            </p>
             <p className="text-gray-300 text-lg mb-8">{concert.venue.capacity} seats</p>

            <p className="text-gray-400 leading-8 mb-8 text-lg">
              Get your tickets now for this amazing concert experience. Limited
              seats available - secure yours before they're gone!
            </p>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-slate-900 rounded-2xl p-6 sticky top-24">
              <p className="text-gray-400 text-sm mb-2">Available Seats</p>
              <h3 className="text-3xl font-black text-red-600 mb-6">
                {tickets.filter((t) => t.status === "available").length}
              </h3>
              <Link
                to={`/concerts/${concert.id}`}
                className="w-full block text-center bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-semibold transition"
              >
                Book Now
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <h2 className="text-3xl font-black mb-8">Available Tickets</h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                className={`rounded-2xl p-6 transition ${
                  ticket.status === "available"
                    ? "bg-slate-900 border border-slate-800 hover:border-red-600/50"
                    : ticket.status === "reserved"
                    ? "bg-slate-900/80 border border-yellow-600/30 hover:border-yellow-600/50"
                    : "bg-slate-900/50 border border-slate-800/50"
                }`}
              >
                <h3 className="text-xl font-bold mb-2">
                  Seat {ticket.seat_number}
                </h3>

                <p className="text-2xl font-black text-red-600 mb-4">
                  Rp {Number(ticket.price).toLocaleString("id-ID")}
                </p>

                <p
                  className={`text-sm font-semibold mb-4 ${
                    ticket.status === "available"
                      ? "text-green-500"
                      : ticket.status === "reserved"
                      ? "text-yellow-500"
                      : "text-gray-500"
                  }`}
                >
                  {ticket.status === "available" 
                    ? "✓ Available" 
                    : ticket.status === "reserved"
                    ? "⏳ Reserved"
                    : "Sold Out"}
                </p>

                {/*
                  onClick pakai arrow function supaya handleBooking tidak dipanggil saat render,
                  tapi baru dipanggil waktu tombol diklik
                */}
                <button
                  onClick={() => handleBooking(ticket.id)}
                  disabled={ticket.status !== "available"}
                  className={`w-full px-6 py-3 rounded-xl font-semibold transition ${
                    ticket.status === "available"
                      ? "bg-red-600 hover:bg-red-700 text-white"
                      : ticket.status === "reserved"
                      ? "bg-yellow-600/20 text-yellow-400 cursor-not-allowed"
                      : "bg-gray-700 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  {ticket.status === "available" 
                    ? "Buy Ticket" 
                    : ticket.status === "reserved"
                    ? "Reserved"
                    : "Sold Out"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer className="border-t border-slate-800 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-8 text-center text-gray-500">
          © 2026 Concert Ticketing System
        </div>
      </footer>
    </div>
  );
}
