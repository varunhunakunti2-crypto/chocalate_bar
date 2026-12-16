"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Minus, Plus, Sparkles, Star } from "lucide-react";
import ArrowFillButton from "@/components/ui/arrow-fill-button";
import { CutHeading } from "@/components/cut-heading";
import { BOX_SIZES, FLAVOURS, STORAGE_KEY, formatMoney, type Flavour } from "@/lib/flavours";

export function FlavourDetailClient({ flavour }: { flavour: Flavour }) {
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState<string | null>(null);
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notified, setNotified] = useState(false);
  const [reviews, setReviews] = useState(flavour.reviews);
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    document.body.style.setProperty("--bg", flavour.bg);
  }, [flavour.bg]);

  const addToBox = () => {
    if (flavour.soldOut) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : { boxSize: 6, items: [], giftNote: "" };
      let boxSize: number = BOX_SIZES.includes(parsed.boxSize) ? parsed.boxSize : 6;
      const items: number[] = Array.isArray(parsed.items) ? [...parsed.items] : [];
      const needed = items.length + qty;
      if (needed > boxSize) {
        boxSize = BOX_SIZES.find(s => s >= needed) ?? 18;
      }
      const added = Math.min(qty, boxSize - items.length);
      if (added > 0) {
        items.push(...Array(added).fill(flavour.id));
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ boxSize, items, giftNote: parsed.giftNote || "" }));
        window.dispatchEvent(new Event("fruup-box-change"));
        setToast(`Added ${added} × ${flavour.name} to your box`);
        setQty(1);
      } else {
        setToast("Your box is full (18 bars max)");
      }
    } catch {
      setToast("Could not update box");
    }
    setTimeout(() => setToast(null), 3200);
  };

  return (
    <main className="max-w-[1240px] mx-auto px-5 md:px-10 py-6 pb-20">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold mb-6 hover:opacity-75">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to all flavours</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="flex flex-col justify-center">
          <div className="inline-flex items-center gap-2.5 text-[13px] font-bold tracking-[0.12em] uppercase mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{flavour.indexLabel}</span>
            {flavour.bestSeller && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#ff72ab] text-[#251477] text-[11px]">Best Seller</span>
            )}
          </div>

          <CutHeading phrase={flavour.name} />

          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fffbef]/90 text-xs font-extrabold">
              <Star className="w-3.5 h-3.5 fill-[#251477]" />
              <span>{flavour.rating.toFixed(1)}</span>
              <span className="text-[#554879] font-semibold">({flavour.reviewCount + (reviews.length - flavour.reviews.length)} reviews)</span>
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#251477] text-[#fffbef] text-xs font-bold">
              Recommended for: {flavour.recommendedFor}
            </span>
          </div>

          <p className="text-[17px] leading-relaxed mb-6 max-w-lg">{flavour.desc}</p>

          {!flavour.soldOut ? (
            <div className="flex flex-wrap items-center gap-3 mb-8">
              <div className="inline-flex items-center h-[52px] border-[1.6px] border-[#251477]/35 rounded-full px-2 gap-2">
                <button
                  type="button"
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-[34px] h-[34px] rounded-full inline-flex items-center justify-center cursor-pointer hover:bg-[#251477]/10"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="min-w-6 text-center font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty(q => Math.min(18, q + 1))}
                  className="w-[34px] h-[34px] rounded-full inline-flex items-center justify-center cursor-pointer hover:bg-[#251477]/10"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <ArrowFillButton
                btnText={`Add to box · ${formatMoney(flavour.price * qty)}`}
                href="#add"
                bgColor="#251477"
                textColor="#fffbef"
                fillBgColor="#fffbef"
                fillTextColor="#251477"
                hoverFillBgColor="#fffbef"
                hoverFillTextColor="#251477"
                className="!h-[52px] !px-7 !pr-[62px] !text-[15.5px] !font-bold ![--icon-circle:38px] ![--icon-right:7px] max-[1025px]:!h-[52px] max-[1025px]:!px-7 max-[1025px]:!pr-[62px] max-[1025px]:!text-[15.5px] max-[1025px]:![--icon-circle:38px] max-[1025px]:![--icon-right:7px] max-md:!h-[52px] max-md:!px-7 max-md:!pr-[62px] max-md:!text-[15.5px] max-md:![--icon-circle:38px] max-md:![--icon-right:7px]"
                onClick={e => {
                  e.preventDefault();
                  addToBox();
                }}
              />
            </div>
          ) : (
            <div className="flex flex-col gap-3 mb-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 h-12 px-4 rounded-full border-[1.6px] border-dashed border-[#251477]/45 text-sm font-extrabold uppercase">
                  <Sparkles className="w-3.5 h-3.5" />
                  Sold out
                </span>
                <Link href={`/flavours/${FLAVOURS[1].slug}`}>
                  <ArrowFillButton
                    btnText="Try Wild Berry"
                    href={`/flavours/${FLAVOURS[1].slug}`}
                    bgColor="#251477"
                    textColor="#fffbef"
                    fillBgColor="#fffbef"
                    fillTextColor="#251477"
                    hoverFillBgColor="#fffbef"
                    hoverFillTextColor="#251477"
                    className="!h-[48px] !px-7 !pr-[62px] !text-[15px] !font-bold ![--icon-circle:34px] ![--icon-right:7px] max-[1025px]:!h-[48px] max-[1025px]:!px-7 max-[1025px]:!pr-[62px] max-[1025px]:!text-[15px] max-[1025px]:![--icon-circle:34px] max-[1025px]:![--icon-right:7px] max-md:!h-[48px] max-md:!px-7 max-md:!pr-[62px] max-md:!text-[15px] max-md:![--icon-circle:34px] max-md:![--icon-right:7px]"
                  />
                </Link>
              </div>
              {notified ? (
                <p className="inline-flex items-center gap-1.5 text-sm font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>We&apos;ll email {notifyEmail} when Black Cherry is back!</span>
                </p>
              ) : (
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    if (!notifyEmail.trim()) return;
                    setNotified(true);
                  }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <input
                    type="email"
                    required
                    value={notifyEmail}
                    onChange={e => setNotifyEmail(e.target.value)}
                    placeholder="Notify me when it's back (email)"
                    className="h-10 px-4 rounded-full border-[1.5px] border-[#251477]/35 bg-[#fffbef]/90 text-sm text-[#251477] min-w-[230px]"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-full bg-[#251477] text-[#fffbef] text-xs font-extrabold uppercase tracking-wider cursor-pointer hover:bg-[#38259b]"
                  >
                    Notify me
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-[#fffbef]/85 border border-[#251477]/15">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#554879] mb-1">Cacao Origin</div>
              <div className="text-sm font-bold">{flavour.cacaoOrigin}</div>
            </div>
            <div className="p-4 rounded-2xl bg-[#fffbef]/85 border border-[#251477]/15">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#554879] mb-1">Best Paired With</div>
              <div className="text-sm font-bold">{flavour.pairing}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <img
            src={`/assets/ice${flavour.id}.webp`}
            alt={flavour.name}
            className="max-h-[460px] w-auto object-contain drop-shadow-[0_22px_32px_rgba(37,20,119,0.2)]"
          />
        </div>
      </div>

      <section className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-[#fffbef] border border-[#251477]/15">
          <h2 className="text-lg font-black mb-3">Ingredients &amp; Allergens ({flavour.volume})</h2>
          <p className="text-sm leading-relaxed text-[#554879] mb-3">{flavour.ingredients}</p>
          <p className="text-sm font-semibold text-[#251477]">{flavour.allergens}</p>
        </div>

        <div className="p-6 rounded-3xl bg-[#fffbef] border border-[#251477]/15">
          <h2 className="text-lg font-black mb-3">Nutrition per bar ({flavour.volume})</h2>
          <div className="grid grid-cols-5 gap-2 text-center">
            {[
              ["Energy", `${flavour.nutrition.kcal} kcal`],
              ["Fat", flavour.nutrition.fat],
              ["Carbs", flavour.nutrition.carbs],
              ["Sugars", flavour.nutrition.sugar],
              ["Protein", flavour.nutrition.protein],
            ].map(([label, val]) => (
              <div key={label} className="p-3 rounded-2xl bg-[#251477]/5">
                <div className="text-[11px] font-bold uppercase text-[#554879]">{label}</div>
                <div className="text-sm font-black mt-1">{val}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="reviews" className="mt-8 p-6 rounded-3xl bg-[#fffbef] border border-[#251477]/15">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <h2 className="text-lg font-black">Verified Customer Reviews</h2>
          <span className="inline-flex items-center gap-1.5 text-sm font-extrabold">
            <Star className="w-4 h-4 fill-[#251477]" />
            <span>{flavour.rating.toFixed(1)} / 5.0</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {reviews.map((rev, i) => (
            <div key={i} className="p-4 rounded-2xl bg-[#251477]/5 border border-[#251477]/10">
              <div className="flex items-center justify-between mb-1.5">
                <strong className="text-sm">{rev.author}</strong>
                <span className="text-xs text-[#554879]">{rev.date}</span>
              </div>
              <div className="flex gap-0.5 mb-2">
                {Array.from({ length: rev.rating }, (_, s) => (
                  <Star key={s} className="w-3.5 h-3.5 fill-[#251477]" />
                ))}
              </div>
              <p className="text-sm text-[#251477]/85 leading-relaxed">{rev.comment}</p>
            </div>
          ))}
        </div>

        <form
          onSubmit={e => {
            e.preventDefault();
            if (!reviewAuthor.trim() || !reviewComment.trim()) return;
            setReviews(prev => [
              { author: reviewAuthor.trim(), rating: 5, date: "Just now", comment: reviewComment.trim() },
              ...prev,
            ]);
            setReviewAuthor("");
            setReviewComment("");
          }}
          className="flex flex-wrap gap-2.5 pt-4 border-t border-[#251477]/15"
        >
          <input
            type="text"
            required
            value={reviewAuthor}
            onChange={e => setReviewAuthor(e.target.value)}
            placeholder="Your name"
            className="h-10 px-3.5 rounded-xl border border-[#251477]/20 bg-white text-sm"
          />
          <input
            type="text"
            required
            value={reviewComment}
            onChange={e => setReviewComment(e.target.value)}
            placeholder={`Review ${flavour.name}...`}
            className="flex-1 min-w-[200px] h-10 px-3.5 rounded-xl border border-[#251477]/20 bg-white text-sm"
          />
          <button
            type="submit"
            className="h-10 px-5 rounded-full bg-[#251477] text-[#fffbef] text-sm font-bold cursor-pointer hover:bg-[#38259b]"
          >
            Post review
          </button>
        </form>
      </section>

      {toast && (
        <div className="fixed left-1/2 bottom-6 -translate-x-1/2 z-50 bg-[#251477] text-[#fffbef] py-2.5 px-5 rounded-full text-sm font-bold shadow-xl">
          {toast}
        </div>
      )}
    </main>
  );
}
