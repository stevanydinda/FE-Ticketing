import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function ConcertList() {
  const [concerts, setConcerts] = useState([]);

  useEffect(() => {
    fetchConcerts();
  }, []);

  const fetchConcerts = async () => {
    try {
      const res = await api.get("/concerts");
      setConcerts(res.data.data);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="bg-slate-950 text-white">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="mb-16">
          <p className="uppercase tracking-[6px] text-red-900 mb-4 text-sm">Live Events</p>
          <h1 className="text-6xl md:text-7xl font-black mb-4">Upcoming Concerts</h1>
          <p className="text-gray-400 text-lg max-w-2xl">
            Discover the hottest concerts happening near you. Book your tickets 
            now and don't miss out on incredible live music experiences.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {concerts.map((concert) => (
            <Link
              key={concert.id}
              to={`/concerts/${concert.id}`}
              className="group bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 hover:border-red-600/50 transition duration-300"
            >
              <div className="relative overflow-hidden h-64">
                <img
                  src={concert.banner}
                  alt={concert.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
              </div>

              <div className="p-6">
                <span className="text-red-900 uppercase tracking-widest text-xs">Featured Event</span>

                <h2 className="text-2xl font-black mt-3 mb-3 group-hover:text-red-500 transition">
                  {concert.title}
                </h2>

                <p className="text-gray-400 text-sm mb-4">
                  {new Date(concert.concert_date).toLocaleDateString("en-US", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>

                <div className="flex items-center text-red-600 font-semibold group-hover:text-red-500 transition">
                  View Details →
                </div>
              </div>
            </Link>
          ))}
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
