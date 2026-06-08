import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import {
  CreditCard,
  Wallet,
  Landmark,
  Copy,
  Check,
  ShieldCheck,
  Loader2,
} from "lucide-react";

export default function MyBooking() {
  // useState([]) → state untuk nyimpan array semua booking milik user
  const [bookings, setBookings] = useState([]);

  // useState(null) → booking mana yang sedang dibayar
  // null = tidak ada modal terbuka | diisi objek booking = modal terbuka
  const [activeBookingForPayment, setActiveBookingForPayment] = useState(null);

  // useState → state untuk pilihan metode pembayaran
  const [paymentMethod, setPaymentMethod] = useState("Virtual Account");

  // useState → step proses pembayaran
  // "select" = pilih metode | "processing" = sedang proses | "success" = berhasil
  const [paymentStep, setPaymentStep] = useState("select");

  // useState → teks yang ditampilkan saat animasi loading payment
  const [processingText, setProcessingText] = useState(
    "Connecting to gateway...",
  );

  // useState → bank yang dipilih untuk Virtual Account
  const [vaBank, setVaBank] = useState("Mandiri");

  // useState → status apakah nomor VA sudah dicopy
  const [copied, setCopied] = useState(false);

  // useState → data kartu kredit (dummy / simulasi)
  const [cardNumber, setCardNumber] = useState("4532 7182 9381 0293");
  const [cardExpiry, setCardExpiry] = useState("12/29");
  const [cardCvv, setCardCvv] = useState("382");

  // Buka modal payment, set booking yang dipilih ke state
  const handlePay = (booking) => {
    setActiveBookingForPayment(booking); // Simpan booking yang mau dibayar
    setPaymentMethod("Virtual Account"); // Reset ke metode default
    setPaymentStep("select"); // Reset ke step pertama
    setCopied(false);
  };

  // Proses pembayaran: simulasi delay gateway, lalu kirim ke API
  const confirmPayment = async () => {
    if (!activeBookingForPayment) return;
    setPaymentStep("processing"); // Pindah ke step loading

    // setTimeout dibungkus Promise supaya bisa await (ditunggu selesai dulu)
    setProcessingText("Securing gateway connection...");
    await new Promise((r) => setTimeout(r, 600)); // Tunggu 600ms
    setProcessingText("Authorizing funds with bank...");
    await new Promise((r) => setTimeout(r, 600));
    setProcessingText("Finalizing ticket reservation...");
    await new Promise((r) => setTimeout(r, 600));

    try {
      // Kirim request pembayaran ke API
      await api.post("/payments", {
        bookingId: activeBookingForPayment.id,
        // Kalau VA, sertakan nama bank juga
        paymentMethod:
          paymentMethod === "Virtual Account" ? `VA ${vaBank}` : paymentMethod,
      });

      setPaymentStep("success"); // Tampilkan animasi success
      await new Promise((r) => setTimeout(r, 1200)); // Tunggu 1.2 detik

      setActiveBookingForPayment(null); // Tutup modal
      getMyBookings(); // Refresh daftar booking
    } catch (error) {
      alert(error.response?.data?.message || "Payment failed");
      setPaymentStep("select"); // Balik ke step pilih metode
    }
  };

  // Salin teks ke clipboard, tampilkan icon centang sementara
  const handleCopy = (text) => {
    // navigator.clipboard.writeText → Web API bawaan browser untuk copy ke clipboard
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500); // Reset setelah 1.5 detik
  };

  // useEffect → fetch booking waktu komponen pertama muncul
  // [] = jalan sekali saja
  useEffect(() => {
    getMyBookings();
  }, []);

  // Ambil semua booking milik user yang sedang login
  const getMyBookings = async () => {
    try {
      const res = await api.get("/bookings/my-bookings");
      // res.data.data = array booking dari backend
      setBookings(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  // Kembalikan nomor VA dummy berdasarkan bank yang dipilih
  const getVaNumber = () => {
    if (vaBank === "BCA") return "1029 8839 1823 4812";
    if (vaBank === "Mandiri") return "8830 1283 9128 3982";
    return "9880 7712 3981 0293"; // BNI sebagai default
  };

  return (
    <div className="bg-slate-950 text-white min-h-screen relative">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-24">
        <p className="uppercase tracking-[6px] text-red-900 mb-4 text-sm">
          My Concert Tickets
        </p>

        <h1 className="text-5xl font-black mb-3">My Bookings</h1>

        <p className="text-gray-400 mb-10">
          View all your booked concert tickets.
        </p>

        {/* Conditional rendering: kalau bookings kosong tampilkan pesan, kalau ada tampilkan grid */}
        {bookings.length === 0 ? (
          <div className="bg-slate-900 rounded-3xl p-10 border border-slate-800 text-center">
            <p className="text-gray-400">You don't have any bookings yet.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {/*
              bookings.map() → looping array bookings, tiap item jadi satu card
              booking = satu objek booking dari array
              key={booking.id} → wajib ada untuk performa React
            */}
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden hover:border-red-900 transition flex flex-col justify-between"
              >
                <div>
                  <div className="h-2 bg-red-900"></div>

                  <div className="p-6">
                    {/* booking.ticket?.concert?.title → optional chaining */}
                    {/* Kalau booking.ticket null → tidak error, hasilnya undefined */}
                    <h2 className="text-2xl font-bold mb-4">
                      {booking.ticket?.concert?.title || "Concert"}
                    </h2>

                    <p className="text-gray-300 mb-2">
                      🎫 Seat: {booking.ticket?.seat_number}
                    </p>

                    <p className="text-gray-300 mb-2">
                      {/* Number() → konversi string harga ke number untuk toLocaleString */}
                      Rp {Number(booking.ticket?.price).toLocaleString("id-ID")}
                    </p>

                    <div className="mt-4">
                      {/* Badge status booking */}
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          booking.status === "confirmed"
                            ? "bg-green-900/50 text-green-300 border border-green-800"
                            : "bg-yellow-900/50 text-yellow-300 border border-yellow-800"
                        }`}
                      >
                        Booking: {booking.status}
                      </span>
                      {/* Badge status tiket */}
                      <span
                        className={`ml-2 px-3 py-1 rounded-full text-xs font-semibold ${
                          booking.ticket?.status === "sold"
                            ? "bg-red-900/50 text-red-300 border border-red-800"
                            : "bg-blue-900/50 text-blue-300 border border-blue-800"
                        }`}
                      >
                        Ticket: {booking.ticket?.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  {/* Tombol Pay Now hanya muncul kalau status booking masih "pending" */}
                  {booking.status === "pending" && (
                    <button
                      onClick={() => handlePay(booking)}
                      // Kirim seluruh objek booking ke handlePay supaya tahu booking mana yang dibayar
                      className="w-full bg-red-600 hover:bg-red-700 px-5 py-2.5 rounded-xl font-semibold transition"
                    >
                      Pay Now
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ===== PAYMENT MODAL ===== */}
      {/* Hanya render kalau activeBookingForPayment tidak null */}
      {activeBookingForPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-slate-950/80 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-md w-full shadow-2xl relative overflow-hidden transition-all duration-300">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-6 bg-emerald-950/50 border border-emerald-900 px-3.5 py-1.5 rounded-full w-max mx-auto">
              <ShieldCheck size={14} />
              Secure Payment Gateway
            </div>

            {/* Conditional rendering berdasarkan paymentStep */}

            {/* STEP 1: Pilih metode */}
            {paymentStep === "select" && (
              <div>
                <h3 className="text-2xl font-bold text-center mb-1">
                  Select Payment
                </h3>
                <p className="text-gray-400 text-xs text-center mb-6">
                  {activeBookingForPayment.ticket?.concert?.title} - Seat{" "}
                  {activeBookingForPayment.ticket?.seat_number}
                </p>

                <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800/80 mb-6 flex justify-between items-center">
                  <span className="text-gray-400 text-sm">Total Price:</span>
                  <span className="text-xl font-black text-white">
                    Rp{" "}
                    {Number(
                      activeBookingForPayment.ticket?.price,
                    ).toLocaleString("id-ID")}
                  </span>
                </div>

                {/* Radio button untuk pilih metode pembayaran */}
                <div className="space-y-3 mb-6">
                  {/* Metode Virtual Account */}
                  <label
                    className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition ${
                      paymentMethod === "Virtual Account"
                        ? "border-red-600 bg-red-950/10"
                        : "border-slate-800 bg-slate-950/40 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Landmark
                        size={20}
                        className={
                          paymentMethod === "Virtual Account"
                            ? "text-red-500"
                            : "text-gray-400"
                        }
                      />
                      <div>
                        <p className="font-semibold text-sm">
                          Virtual Account (VA)
                        </p>
                        <p className="text-xs text-gray-400">
                          Direct bank transfer
                        </p>
                      </div>
                    </div>
                    {/*
                      checked={paymentMethod === "Virtual Account"}
                      → radio aktif kalau paymentMethod state sama dengan "Virtual Account"
                      onChange={() => setPaymentMethod("Virtual Account")}
                      → update state saat dipilih
                    */}
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "Virtual Account"}
                      onChange={() => setPaymentMethod("Virtual Account")}
                      className="accent-red-600"
                    />
                  </label>

                  {/* Metode Credit Card */}
                  <label
                    className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition ${
                      paymentMethod === "Credit Card"
                        ? "border-red-600 bg-red-950/10"
                        : "border-slate-800 bg-slate-950/40 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <CreditCard
                        size={20}
                        className={
                          paymentMethod === "Credit Card"
                            ? "text-red-500"
                            : "text-gray-400"
                        }
                      />
                      <div>
                        <p className="font-semibold text-sm">
                          Credit / Debit Card
                        </p>
                        <p className="text-xs text-gray-400">
                          Visa, Mastercard, JCB
                        </p>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "Credit Card"}
                      onChange={() => setPaymentMethod("Credit Card")}
                      className="accent-red-600"
                    />
                  </label>

                  {/* Metode E-Wallet */}
                  <label
                    className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition ${
                      paymentMethod === "E-Wallet"
                        ? "border-red-600 bg-red-950/10"
                        : "border-slate-800 bg-slate-950/40 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Wallet
                        size={20}
                        className={
                          paymentMethod === "E-Wallet"
                            ? "text-red-500"
                            : "text-gray-400"
                        }
                      />
                      <div>
                        <p className="font-semibold text-sm">E-Wallet</p>
                        <p className="text-xs text-gray-400">
                          OVO, GoPay, ShopeePay
                        </p>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "E-Wallet"}
                      onChange={() => setPaymentMethod("E-Wallet")}
                      className="accent-red-600"
                    />
                  </label>
                </div>

                {/* Sub-panel berubah sesuai metode yang dipilih */}
                {paymentMethod === "Virtual Account" && (
                  <div className="bg-slate-950 rounded-2xl p-4 border border-slate-850 mb-6 animate-fade-in">
                    <p className="text-xs text-gray-400 mb-2 font-semibold uppercase tracking-wider">
                      Select Bank
                    </p>
                    {/* map untuk render tombol pilih bank */}
                    <div className="flex gap-2 mb-4">
                      {["Mandiri", "BCA", "BNI"].map((bank) => (
                        <button
                          key={bank}
                          onClick={() => setVaBank(bank)} // Update state vaBank
                          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition ${
                            vaBank === bank
                              ? "bg-red-950/40 border-red-600 text-red-400"
                              : "border-slate-800 text-gray-400 hover:border-slate-750"
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>

                    <div className="bg-slate-900 rounded-xl p-3 border border-slate-800 flex justify-between items-center">
                      <div>
                        <p className="text-[10px] text-gray-400">
                          Virtual Account Number
                        </p>
                        <p className="font-mono text-sm tracking-wider font-bold text-white">
                          {getVaNumber()}{" "}
                          {/* Panggil fungsi → dapat nomor VA sesuai bank */}
                        </p>
                      </div>
                      {/* Tombol copy: .replace(/\s/g, "") → hapus spasi sebelum dicopy */}
                      <button
                        onClick={() =>
                          handleCopy(getVaNumber().replace(/\s/g, ""))
                        }
                        className="p-2 text-gray-400 hover:text-white transition"
                      >
                        {/* Conditional render icon: Check kalau sudah copy, Copy kalau belum */}
                        {copied ? (
                          <Check size={16} className="text-emerald-500" />
                        ) : (
                          <Copy size={16} />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {paymentMethod === "Credit Card" && (
                  <div className="bg-slate-950 rounded-2xl p-4 border border-slate-850 mb-6 space-y-3 animate-fade-in">
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">
                        Card Number
                      </label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono mt-1 focus:outline-none focus:border-red-600 text-white"
                      />
                    </div>
                    <div className="flex gap-3">
                      <div className="flex-1">
                        <label className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">
                          Expiry
                        </label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono mt-1 text-center focus:outline-none focus:border-red-600 text-white"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">
                          CVV
                        </label>
                        <input
                          type="password"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          maxLength={3}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono mt-1 text-center focus:outline-none focus:border-red-600 text-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === "E-Wallet" && (
                  <div className="bg-slate-950 rounded-2xl p-4 border border-slate-850 mb-6 flex flex-col items-center justify-center text-center animate-fade-in">
                    <p className="text-xs text-gray-400 mb-3">
                      Scan the simulated QR code using your e-wallet app
                    </p>
                    <div className="w-28 h-28 bg-white p-2 rounded-xl border border-slate-800 flex flex-wrap items-center justify-center gap-1.5 relative overflow-hidden">
                      <div className="absolute inset-0 bg-slate-100 flex items-center justify-center flex-col p-1.5">
                        <div className="w-full h-full border-2 border-slate-900 border-dashed rounded flex items-center justify-center font-bold text-slate-900 text-xs">
                          MOCK QR
                        </div>
                      </div>
                    </div>
                    <p className="text-[10px] text-emerald-400 mt-2 font-mono uppercase tracking-wider">
                      QR Code matches total price
                    </p>
                  </div>
                )}

                <div className="flex gap-3 mt-4">
                  {/* Tutup modal dengan set activeBookingForPayment kembali ke null */}
                  <button
                    onClick={() => setActiveBookingForPayment(null)}
                    className="flex-1 border border-slate-800 hover:border-slate-700 py-3 rounded-xl font-semibold text-sm transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmPayment}
                    className="flex-1 bg-red-600 hover:bg-red-700 py-3 rounded-xl font-semibold text-sm transition shadow-lg shadow-red-900/30"
                  >
                    Confirm Payment
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Processing */}
            {paymentStep === "processing" && (
              <div className="py-12 flex flex-col items-center justify-center text-center min-h-[300px]">
                <Loader2 className="animate-spin text-red-600 mb-6" size={56} />
                <h4 className="text-lg font-bold text-white mb-2">
                  Processing Payment
                </h4>
                {/* processingText berubah setiap 600ms selama proses */}
                <p className="text-gray-400 text-sm">{processingText}</p>
              </div>
            )}

            {/* STEP 3: Success */}
            {paymentStep === "success" && (
              <div className="py-12 flex flex-col items-center justify-center text-center min-h-[300px] animate-scale-up">
                <div className="w-16 h-16 bg-emerald-950/50 border border-emerald-500 rounded-full flex items-center justify-center mb-6 text-emerald-400 shadow-lg shadow-emerald-950/40">
                  <Check size={36} />
                </div>
                <h4 className="text-2xl font-black text-white mb-2">
                  Payment Successful!
                </h4>
                <p className="text-gray-400 text-sm max-w-xs mx-auto">
                  Your ticket is now confirmed. Enjoy your concert!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
