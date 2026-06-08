import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function Home() {
  const [concert, setConcert] = useState(null);

  useEffect(() => {
    fetchConcert();
  }, []);

  const fetchConcert = async () => {
    try {
      const res = await api.get("/concerts");
      if (res.data.data.length > 0) {
        setConcert(res.data.data[0]);
      }
    } catch (error) {
      console.log(error);
    }
  };

  // Tunggu data konser siap dulu — kalau langsung render, concert.title dll akan error
  if (!concert) {
    return (
      <div className="bg-slate-950 text-white">
        <Navbar />
        <div className="min-h-screen bg-slate-950 text-white">
          <div className="text-center">
            <div className="w-14 h-14 border-4 border-red-900 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Loading concert...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 text-white">
      <Navbar />

      {/* HERO SECTION */}
      <section
        className="relative h-screen bg-cover bg-center"
        style={{ backgroundImage: `url(${concert.banner})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-red-950/80 via-red-900/60 to-transparent"></div>

        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-6 w-full">
            <p className="uppercase tracking-[6px] text-red-900 mb-4 text-sm">
              Live Concert Experience
            </p>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-6 leading-none max-w-4xl">
              {concert.title}
            </h1>

            <p className="text-lg md:text-xl text-gray-300 mb-8">
              {new Date(concert.concert_date).toLocaleDateString("en-US", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                to={`/concerts/${concert.id}`}
                className="bg-red-900 hover:bg-red-800 transition px-8 py-4 rounded-xl font-semibold"
              >
                Buy Tickets
              </Link>

              <Link
                to="/concerts"
                className="border border-white/30 hover:border-white px-8 py-4 rounded-xl font-semibold transition"
              >
                View Concerts
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED SECTION */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid lg:grid-cols-2 gap-14 items-center">
          <div>
            <img
              src={concert.banner}
              alt={concert.title}
              className="w-full rounded-3xl shadow-2xl"
            />
          </div>

          <div>
            <span className="text-red-900 uppercase tracking-widest text-sm">
              Featured Event
            </span>

            <h2 className="text-4xl md:text-5xl font-black mt-4 mb-6">
              {concert.title}
            </h2>

            <p className="text-gray-400 leading-8 mb-8">
              Experience one of the biggest music events of the year.
              Secure your ticket now and enjoy an unforgettable
              concert atmosphere with thousands of fans.
            </p>

            <Link
              to={`/concerts/${concert.id}`}
              className="inline-block bg-red-900 hover:bg-red-800 px-8 py-4 rounded-xl font-semibold transition"
            >
              View Detail
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-8 text-center text-gray-500">
          © 2026 Concert Ticketing System
        </div>
      </footer>
    </div>
  );
}
