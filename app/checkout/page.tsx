"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Minus, Plus, Trash2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { CutHeading } from "@/components/cut-heading";
import { BOX_SIZES, FLAVOURS, GIFT_PRESETS, STORAGE_KEY, formatMoney } from "@/lib/flavours";

export default function CheckoutPage() {
  const [boxSize, setBoxSize] = useState<number>(6);
  const [items, setItems] = useState<number[]>([]);
  const [giftNote, setGiftNote] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [orderDone, setOrderDone] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const sz = BOX_SIZES.includes(parsed.boxSize) ? parsed.boxSize : 6;
      setBoxSize(sz);
      if (Array.isArray(parsed.items)) {
        setItems(parsed.items.filter((id: number) => FLAVOURS[id] && !FLAVOURS[id].soldOut).slice(0, sz));
      }
      if (typeof parsed.giftNote === "string") setGiftNote(parsed.giftNote);
    } catch {}
  }, []);

  const persist = (nextSize: number, nextItems: number[], nextNote: string) => {
    setBoxSize(nextSize);
    setItems(nextItems);
    setGiftNote(nextNote);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ boxSize: nextSize, items: nextItems, giftNote: nextNote }));
      window.dispatchEvent(new Event("fruup-box-change"));
    } catch {}
  };

  const counts = FLAVOURS.map(f => items.filter(id => id === f.id).length);
  const subtotal = items.reduce((sum, id) => sum + FLAVOURS[id].price, 0);
  const discountRate = boxSize === 18 ? 0.15 : boxSize === 12 ? 0.1 : 0;
  const discount = subtotal * discountRate;
  const shipping = items.length === 0 ? 0 : boxSize >= 12 ? 0 : 4.5;
  const total = subtotal - discount + shipping;

  const completeOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setOrderDone(true);
    persist(6, [], "");
  };

  return (
    <div className="min-h-dvh bg-[#fffbef] text-[#251477] relative z-10">
      <SiteHeader activeRoute="checkout" />

      <main className="max-w-[1140px] mx-auto px-5 md:px-10 py-8 pb-20">
        <CutHeading phrase="CHECKOUT" />

        {orderDone ? (
          <div className="p-10 rounded-3xl bg-[#ffdf18] border-2 border-[#251477]/15 text-center max-w-xl mx-auto mt-6">
            <CheckCircle2 className="w-14 h-14 mx-auto mb-4 text-[#251477]" />
            <h2 className="text-3xl font-black mb-2">Preview order confirmed!</h2>
            <p className="text-base text-[#251477]/85 mb-6">
              Thanks {name || "friend"}! Your dry-ice carton is scheduled for {postcode || "your address"}. (Local preview — nothing was charged or sent.)
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center h-12 px-7 rounded-full bg-[#251477] text-[#fffbef] font-bold hover:bg-[#38259b]"
            >
              Build another box
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 mt-4">
            <section className="p-6 rounded-3xl border-[1.5px] border-[#251477]/15 bg-white/70">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-xl font-black">Your box ({items.length} / {boxSize} bars)</h2>
                <div className="flex gap-2">
                  {BOX_SIZES.map(sz => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => persist(sz, items.slice(0, sz), giftNote)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                        sz === boxSize ? "bg-[#251477] text-[#fffbef] border-[#251477]" : "border-[#251477]/20"
                      }`}
                    >
                      {sz} bars{sz === 12 ? " · 10% off" : sz === 18 ? " · 15% off" : ""}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 mb-6">
                {FLAVOURS.filter(f => !f.soldOut).map(f => (
                  <div key={f.id} className="grid grid-cols-[42px_1fr_auto] items-center gap-3 p-3 rounded-2xl border border-[#251477]/12 bg-[#fffbef]">
                    <img src={`/assets/foil${f.id}.webp`} alt="" className="w-8 h-12 object-contain justify-self-center" />
                    <div>
                      <strong className="block text-sm">{f.name}</strong>
                      <span className="text-xs text-[#554879]">{formatMoney(f.price)}</span>
                    </div>
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const idx = items.lastIndexOf(f.id);
                          if (idx === -1) return;
                          persist(boxSize, items.filter((_, i) => i !== idx), giftNote);
                        }}
                        className="w-8 h-8 rounded-full border border-[#251477]/25 inline-flex items-center justify-center cursor-pointer hover:bg-[#251477]/10"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="min-w-5 text-center font-bold">{counts[f.id]}</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (items.length >= boxSize) return;
                          persist(boxSize, [...items, f.id], giftNote);
                        }}
                        className="w-8 h-8 rounded-full border border-[#251477]/25 inline-flex items-center justify-center cursor-pointer hover:bg-[#251477]/10"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => persist(boxSize, [], giftNote)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#554879] hover:text-[#251477] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear box</span>
                </button>
              )}

              <div className="mt-6 pt-5 border-t border-[#251477]/15">
                <div className="text-sm font-bold mb-2">Gift note</div>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {GIFT_PRESETS.map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => persist(boxSize, items, p)}
                      className={`py-1 px-3 rounded-full text-xs font-semibold cursor-pointer ${
                        giftNote === p ? "bg-[#251477] text-[#fffbef]" : "bg-[#251477]/10"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  maxLength={80}
                  value={giftNote}
                  onChange={e => persist(boxSize, items, e.target.value)}
                  placeholder="Write a personal note..."
                  className="w-full h-10 px-3 rounded-xl border-[1.5px] border-[#251477]/20 bg-white text-sm"
                />
              </div>
            </section>

            <form onSubmit={completeOrder} className="p-6 rounded-3xl border-[1.5px] border-[#251477]/15 bg-white/70 flex flex-col gap-4 h-fit">
              <h2 className="text-xl font-black">Delivery details</h2>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">Full name</label>
                <input
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Nell Pipwick"
                  className="w-full h-11 px-3.5 rounded-xl border-[1.5px] border-[#251477]/20 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">Street address</label>
                <input
                  required
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="14 Dairy Lane"
                  className="w-full h-11 px-3.5 rounded-xl border-[1.5px] border-[#251477]/20 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">Postcode</label>
                <input
                  required
                  value={postcode}
                  onChange={e => setPostcode(e.target.value)}
                  placeholder="SW1A 1AA"
                  className="w-full h-11 px-3.5 rounded-xl border-[1.5px] border-[#251477]/20 bg-white"
                />
              </div>

              <div className="pt-3 border-t border-[#251477]/15 flex flex-col gap-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#554879]">Bars subtotal</span>
                  <span className="font-bold">{formatMoney(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span className="font-semibold">Box bundle discount ({Math.round(discountRate * 100)}% off)</span>
                    <span className="font-bold">-{formatMoney(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#554879]">Chilled shipping</span>
                  <span className="font-bold">{shipping === 0 ? "Free" : formatMoney(shipping)}</span>
                </div>
                <div className="flex justify-between text-lg font-black pt-2 border-t border-[#251477]/15">
                  <span>Total</span>
                  <span>{formatMoney(total)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={items.length === 0}
                className="h-12 rounded-full bg-[#251477] text-[#fffbef] font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed hover:bg-[#38259b]"
              >
                Complete preview order · {formatMoney(total)}
              </button>
              <p className="text-center text-xs text-[#554879]">Local preview · Nothing will be charged or sent</p>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
