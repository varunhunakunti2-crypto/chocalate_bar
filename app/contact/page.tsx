"use client";

import { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { CutHeading } from "@/components/cut-heading";

const FAQS = [
  {
    q: "Are all Fruup! bars dairy-free and vegan?",
    a: "Yes — every flavour is pressed from whole-fruit purée and dipped in dairy-free 70% dark chocolate. Our kitchen also handles tree nuts and soy.",
  },
  {
    q: "How should I store my Burst! energy bars?",
    a: "Keep them in a cool, dry cupboard (15–20 °C) for up to 6 months. In warm summer weather, pop them in the fridge for 10 minutes before unwrapping for maximum snap.",
  },
  {
    q: "Can I stock Burst! in my café or shop?",
    a: "Yes! Use the wholesale option below and Nell & Roo will send our trade counter display and tasting box details.",
  },
];

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("General question");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
  };

  return (
    <div className="min-h-dvh bg-[#ff82a7] text-[#251477] relative z-10">
      <SiteHeader activeRoute="contact" />

      <main className="max-w-[1040px] mx-auto px-5 md:px-10 py-8 pb-20">
        <CutHeading phrase="CONTACT" />
        <p className="text-lg leading-relaxed max-w-2xl mb-8">
          Questions about allergens, gifting, or stocking Burst! in your local shop? Drop us a note below.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="p-6 md:p-8 rounded-3xl bg-[#fffbef] border-[1.5px] border-[#251477]/15">
            {sent ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-emerald-600" />
                <h2 className="text-2xl font-black mb-2">Message received!</h2>
                <p className="text-sm text-[#554879] mb-6">
                  Thanks {name} — Nell &amp; Roo will reply to {email} within one working day. (Local preview — nothing was sent.)
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setMessage("");
                  }}
                  className="h-11 px-6 rounded-full bg-[#251477] text-[#fffbef] font-bold cursor-pointer"
                >
                  Send another note
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex items-center gap-2 font-black text-lg">
                  <Mail className="w-5 h-5" />
                  <span>Write to us</span>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">Your name</label>
                  <input
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full h-11 px-3.5 rounded-xl border-[1.5px] border-[#251477]/20 bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">Email</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full h-11 px-3.5 rounded-xl border-[1.5px] border-[#251477]/20 bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">Topic</label>
                  <select
                    value={topic}
                    onChange={e => setTopic(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border-[1.5px] border-[#251477]/20 bg-white font-semibold"
                  >
                    <option>General question</option>
                    <option>Order &amp; delivery</option>
                    <option>Wholesale &amp; stockists</option>
                    <option>Allergens &amp; nutrition</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">Message</label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    className="w-full p-3.5 rounded-xl border-[1.5px] border-[#251477]/20 bg-white font-medium"
                  />
                </div>

                <button
                  type="submit"
                  className="h-12 rounded-full bg-[#251477] text-[#fffbef] font-bold cursor-pointer hover:bg-[#38259b]"
                >
                  Send message
                </button>
              </form>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black">Frequently asked</h2>
            {FAQS.map(item => (
              <div key={item.q} className="p-5 rounded-3xl bg-[#fffbef] border-[1.5px] border-[#251477]/15">
                <h3 className="font-black text-base mb-1.5">{item.q}</h3>
                <p className="text-sm leading-relaxed text-[#554879]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
