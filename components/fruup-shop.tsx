"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Box, CheckCircle2, Mail, Menu, Minus, Pencil, Plus, RotateCcw, Snowflake, Sparkles, Star, Truck, X } from "lucide-react";
import ArrowFillButton from "@/components/ui/arrow-fill-button";
import { SlideTabs } from "@/components/ui/slide-tabs";
import { buildCutSvg } from "@/lib/cut";
import { BOX_SIZES, FLAVOURS, GIFT_PRESETS, formatMoney } from "@/lib/flavours";

type SheetName = "flavours" | "story" | "delivery" | "ingredients" | "box-ingredients" | "box";
interface Sheet {
  name: SheetName;
  id?: number;
}

const STORAGE_KEY = "fruup_box_v1";

function CutHeading({ phrase }: { phrase: string }) {
  const { width, items } = buildCutSvg(phrase);
  return (
    <div className="my-1 mb-3.5">
      <svg aria-hidden="true" className="block h-11 w-auto max-w-full text-[#251477]" viewBox={`0 0 ${width} 110`} fill="currentColor" fillRule="evenodd">
        <g>{items.map((it, idx) => <path key={idx} transform={`translate(${it.x} 4)`} d={it.d} />)}</g>
      </svg>
    </div>
  );
}

function formatDeliveryDate(daysAhead: number) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export default function FruupShop() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [boxSize, setBoxSize] = useState<number>(6);
  const [items, setItems] = useState<number[]>([]);
  const [giftNote, setGiftNote] = useState("");
  const [history, setHistory] = useState<Array<{ boxSize: number; items: number[]; giftNote: string }>>([]);
  const [sheetStack, setSheetStack] = useState<Sheet[]>([]);
  const [toast, setToast] = useState<{ msg: string; undo: boolean } | null>(null);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notified, setNotified] = useState(false);
  const [postcode, setPostcode] = useState("");
  const [postcodeMsg, setPostcodeMsg] = useState<string | null>(null);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactTopic, setContactTopic] = useState("General question");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSent, setContactSent] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const basketRef = useRef<HTMLAnchorElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const pictureRef = useRef<HTMLDivElement>(null);
  const addWrapRef = useRef<HTMLDivElement>(null);
  const lastIdxRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  const active = FLAVOURS[activeIndex];

  // Hydrate from localStorage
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
      if (typeof parsed.giftNote === "string") setGiftNote(parsed.giftNote.slice(0, 80));
    } catch {}
  }, []);

  // Sync background color & persist box
  useEffect(() => {
    document.body.style.setProperty("--bg", active.bg);
  }, [active.bg]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ boxSize, items, giftNote }));
    } catch {}
  }, [boxSize, items, giftNote]);

  // Slide hero picture horizontally when flavour changes
  useEffect(() => {
    const pic = pictureRef.current;
    if (!pic || activeIndex === lastIdxRef.current) return;
    const dir = activeIndex > lastIdxRef.current ? 1 : -1;
    pic.style.transition = "none";
    pic.style.left = `${dir * 38}px`;
    requestAnimationFrame(() => {
      pic.style.transition = "";
      pic.style.left = "0px";
    });
    lastIdxRef.current = activeIndex;
  }, [activeIndex]);

  // Auto-cycle flavours every 3 seconds in a loop (pauses on hover/drawer/reduced-motion)
  useEffect(() => {
    if (paused || sheetStack.length > 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setActiveIndex(i => (i + 1) % FLAVOURS.length);
      setQty(1);
    }, 3000);
    return () => window.clearInterval(id);
  }, [paused, sheetStack.length, activeIndex]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sheetStack.length > 0) return;
      if (e.key === "ArrowLeft") setActiveIndex(i => (i + FLAVOURS.length - 1) % FLAVOURS.length);
      if (e.key === "ArrowRight") setActiveIndex(i => (i + 1) % FLAVOURS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetStack.length]);

  const snapshot = () => {
    setHistory(h => [...h.slice(-31), { boxSize, items: [...items], giftNote }]);
  };

  const showToast = (msg: string, undo = false) => {
    setToast({ msg, undo });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3600);
  };

  const pulseBadge = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    badgeRef.current?.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.36)" }, { transform: "scale(1)" }],
      { duration: 320, easing: "cubic-bezier(.2,.86,.31,1.09)" }
    );
  };

  const flyPacket = (flavourId: number) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pulseBadge();
      return;
    }
    const start = addWrapRef.current?.getBoundingClientRect();
    const end = basketRef.current?.getBoundingClientRect();
    if (!start || !end) return;

    const clone = document.createElement("img");
    clone.src = `/assets/foil${flavourId}.webp`;
    clone.alt = "";
    clone.className = "flying";
    clone.style.width = "46px";
    clone.style.height = "82px";
    clone.style.left = `${start.left + start.width / 2 - 23}px`;
    clone.style.top = `${start.top + start.height / 2 - 41}px`;
    document.body.appendChild(clone);

    const dx = end.left + end.width / 2 - (start.left + start.width / 2);
    const dy = end.top + end.height / 2 - (start.top + start.height / 2);

    const anim = clone.animate(
      [
        { transform: "translate(0, 0) scale(1) rotate(-8deg)", opacity: 1 },
        { transform: `translate(${dx * 0.45}px, ${dy - 60}px) scale(.85) rotate(8deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(.3) rotate(16deg)`, opacity: 0 },
      ],
      { duration: 520, easing: "cubic-bezier(.2,.75,.24,1)" }
    );
    anim.onfinish = () => {
      clone.remove();
      pulseBadge();
    };
  };

  const addFlavour = (id: number, count = 1) => {
    const f = FLAVOURS[id];
    if (!f || f.soldOut) return 0;
    snapshot();
    let nextSize = boxSize;
    const needed = items.length + count;
    if (needed > nextSize) {
      nextSize = BOX_SIZES.find(s => s >= needed) ?? 18;
      setBoxSize(nextSize);
    }
    const space = nextSize - items.length;
    const added = Math.min(count, space);
    if (added > 0) {
      setItems(prev => [...prev, ...Array(added).fill(id)]);
    }
    return added;
  };

  const undo = () => {
    setHistory(h => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      setBoxSize(prev.boxSize);
      setItems(prev.items);
      setGiftNote(prev.giftNote);
      return h.slice(0, -1);
    });
    setToast(null);
  };

  const openDrawer = (name: SheetName, id?: number) => {
    setSheetStack([{ name, id }]);
    document.body.classList.add("drawer-open");
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  };

  const pushDrawer = (name: SheetName, id?: number) => {
    setSheetStack(s => [...s, { name, id }]);
  };

  const closeDrawer = () => {
    document.body.classList.remove("drawer-open");
    if (dialogRef.current?.open) dialogRef.current.close();
    setSheetStack([]);
  };

  const pickFlavour = (idx: number) => {
    setActiveIndex(((idx % FLAVOURS.length) + FLAVOURS.length) % FLAVOURS.length);
    setQty(1);
  };

  const counts = FLAVOURS.map(f => items.filter(id => id === f.id).length);
  const totalPrice = items.reduce((sum, id) => sum + FLAVOURS[id].price, 0);
  const currentSheet = sheetStack[sheetStack.length - 1];

  return (
    <>
      <div className="shop-shell" id="flavours">
        <header className="mast">
          <a
            href="#0"
            onClick={e => {
              e.preventDefault();
              pickFlavour(0);
              closeDrawer();
            }}
            className="justify-self-start inline-flex items-center transition-transform hover:scale-105 hover:-rotate-1"
            aria-label="Burst! home"
          >
            <img src="/assets/mark.svg" alt="Burst!" className="h-9 w-auto block" />
          </a>

          <nav className="hidden md:block" aria-label="Main navigation">
            <SlideTabs
              items={[
                { label: "Flavours", href: "#flavours", active: true },
                { label: "Our story", href: "#story" },
                { label: "Delivery", href: "#delivery" },
                { label: "Contact", href: "#contact" },
              ]}
            />
          </nav>

          <div className="justify-self-end flex items-center gap-2.5">
            <Link
              ref={basketRef}
              href="/checkout"
              className="inline-flex items-center gap-2.5 bg-[#251477] text-[#fffbef] py-2 pr-3 pl-4 rounded-full text-[15px] font-semibold shadow-[0_6px_18px_rgba(37,20,119,0.16)] cursor-pointer transition-all hover:bg-[#38259b] hover:-translate-y-0.5"
            >
              <Box className="w-5 h-5" />
              <span>My box</span>
              <span
                ref={badgeRef}
                className="inline-flex items-center justify-center min-w-7 h-7 px-1.5 rounded-full bg-[var(--bg)] text-[#251477] text-sm font-extrabold transition-colors duration-500"
              >
                {items.length}
              </span>
            </Link>
            <Link
              href="/"
              aria-label="Open flavours home"
              className="md:hidden inline-flex w-[42px] h-[42px] rounded-full border-[1.5px] border-[#251477]/30 items-center justify-center cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </Link>
          </div>
        </header>

        <main className="counter">
          <section className="info" aria-live="polite">
            <div className="inline-flex items-center gap-2.5 text-[13px] font-bold tracking-[0.12em] uppercase mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ENERGY BAR</span>
              <span className="w-8 h-[1.5px] bg-current opacity-55" aria-hidden="true" />
              <span>{active.indexLabel}</span>
            </div>

            <div className="relative mb-4 block w-full max-w-[416px]">
              <h1 className="sr-only">{active.name}</h1>
              <img src={`/assets/name${active.id}.svg`} alt="" className="hidden md:block w-full h-auto max-h-[245px] object-contain object-left" />
              <img src={`/assets/line${active.id}.svg`} alt="" className="block md:hidden w-full h-auto max-h-[245px] object-contain object-left" />
              {active.bestSeller && (
                <img src="/assets/seal.svg" alt="Best seller" className="absolute right-2 bottom-2 w-20 md:w-24 h-20 md:h-24 rotate-10 pointer-events-none" />
              )}
            </div>

            <p className="text-[17px] leading-[1.48] max-w-[400px] mb-3 text-[#251477]">{active.desc}</p>

            <div className="flex flex-wrap items-center gap-2 mb-3.5">
              <Link
                href={`/flavours/${active.slug}#reviews`}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fffbef]/90 text-xs font-extrabold text-[#251477] hover:scale-105 transition-transform"
              >
                <Star className="w-3.5 h-3.5 fill-[#251477]" />
                <span>{active.rating.toFixed(1)}</span>
                <span className="text-[#554879] font-semibold">({active.reviewCount} reviews)</span>
              </Link>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#251477]/12 text-xs font-bold text-[#251477]">
                {active.recommendedFor}
              </span>
            </div>

            <button
              type="button"
              onClick={() => openDrawer("ingredients", active.id)}
              className="inline-flex items-center gap-1.5 text-sm font-bold py-0.5 border-b-[1.5px] border-current mb-6 cursor-pointer hover:opacity-70"
            >
              <span>Ingredients &amp; allergens</span>
              <span aria-hidden="true">+</span>
            </button>

            <div className="min-h-14">
              {!active.soldOut ? (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center h-[52px] border-[1.6px] border-[#251477]/35 rounded-full px-2 gap-2" role="group" aria-label="Quantity">
                    <button
                      type="button"
                      onClick={() => setQty(q => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-[34px] h-[34px] rounded-full inline-flex items-center justify-center cursor-pointer hover:bg-[#251477]/10"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="min-w-6 text-center text-base font-bold">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty(q => Math.min(18, q + 1))}
                      aria-label="Increase quantity"
                      className="w-[34px] h-[34px] rounded-full inline-flex items-center justify-center cursor-pointer hover:bg-[#251477]/10"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div ref={addWrapRef}>
                    <ArrowFillButton
                      btnText={`Add to box · ${formatMoney(active.price * qty)}`}
                      href="#add-to-box"
                      bgColor="#251477"
                      textColor="#fffbef"
                      fillBgColor="#fffbef"
                      fillTextColor="#251477"
                      hoverFillBgColor="#fffbef"
                      hoverFillTextColor="#251477"
                      className="!h-[52px] !px-7 !pr-[62px] !text-[15.5px] !font-bold ![--icon-circle:38px] ![--icon-right:7px] max-[1025px]:!h-[52px] max-[1025px]:!px-7 max-[1025px]:!pr-[62px] max-[1025px]:!text-[15.5px] max-[1025px]:![--icon-circle:38px] max-[1025px]:![--icon-right:7px] max-md:!h-[52px] max-md:!px-7 max-md:!pr-[62px] max-md:!text-[15.5px] max-md:![--icon-circle:38px] max-md:![--icon-right:7px] shadow-[0_10px_24px_rgba(37,20,119,0.18)]"
                      onClick={e => {
                        e.preventDefault();
                        const added = addFlavour(active.id, qty);
                        if (added > 0) {
                          flyPacket(active.id);
                          showToast(`Added ${added} × ${active.name} to your box`, true);
                          setQty(1);
                        } else {
                          showToast("Your box is full (18 bars max)", false);
                        }
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-3.5">
                    <div className="inline-flex items-center gap-2 h-12 px-4 rounded-full border-[1.6px] border-dashed border-[#251477]/45 text-sm font-extrabold tracking-wider uppercase">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Sold out</span>
                    </div>
                    <ArrowFillButton
                      btnText="Try Wild Berry"
                      href="#wild-berry"
                      bgColor="#251477"
                      textColor="#fffbef"
                      fillBgColor="#fffbef"
                      fillTextColor="#251477"
                      hoverFillBgColor="#fffbef"
                      hoverFillTextColor="#251477"
                      className="!h-[48px] !px-7 !pr-[62px] !text-[15px] !font-bold ![--icon-circle:34px] ![--icon-right:7px] max-[1025px]:!h-[48px] max-[1025px]:!px-7 max-[1025px]:!pr-[62px] max-[1025px]:!text-[15px] max-[1025px]:![--icon-circle:34px] max-[1025px]:![--icon-right:7px] max-md:!h-[48px] max-md:!px-7 max-md:!pr-[62px] max-md:!text-[15px] max-md:![--icon-circle:34px] max-md:![--icon-right:7px] shadow-[0_8px_20px_rgba(37,20,119,0.16)]"
                      onClick={e => {
                        e.preventDefault();
                        pickFlavour(1);
                      }}
                    />
                  </div>

                  {notified ? (
                    <p className="text-sm font-bold text-[#251477]">
                      ✓ We&apos;ll email {notifyEmail} as soon as Black Cherry is back!
                    </p>
                  ) : (
                    <form
                      onSubmit={e => {
                        e.preventDefault();
                        if (!notifyEmail.trim()) return;
                        try {
                          localStorage.setItem("burst_restock_email", notifyEmail.trim());
                        } catch {}
                        setNotified(true);
                        setPaused(false);
                        showToast("Restock alert saved for Black Cherry!", false);
                      }}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <input
                        type="email"
                        required
                        value={notifyEmail}
                        onFocus={() => setPaused(true)}
                        onBlur={() => setPaused(false)}
                        onChange={e => setNotifyEmail(e.target.value)}
                        placeholder="Notify me when it's back (email)"
                        className="h-10 px-4 rounded-full border-[1.5px] border-[#251477]/35 bg-[#fffbef]/90 text-sm text-[#251477] placeholder:text-[#554879] min-w-[230px]"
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
            </div>
          </section>

          <section
            className="stage"
            aria-label="Product showcase"
            onMouseMove={e => {
              const r = e.currentTarget.getBoundingClientRect();
              const x = (e.clientX - r.left) / r.width - 0.5;
              const y = (e.clientY - r.top) / r.height - 0.5;
              setTilt({ rx: -y * 10, ry: x * 12 });
            }}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
          >
            <div
              className="picture"
              ref={pictureRef}
              style={{
                transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: tilt.rx === 0 && tilt.ry === 0 ? "transform 0.45s var(--spring), left .54s var(--slide)" : "transform 0.12s ease-out, left .54s var(--slide)",
              }}
            >
              {FLAVOURS.map(f => (
                <img
                  key={f.id}
                  src={`/assets/ice${f.id}.webp`}
                  alt={`${f.name} energy bar`}
                  className={`ice ${f.id === active.id ? "shown" : ""}`}
                />
              ))}
            </div>
            <div className="ground" aria-hidden="true" />
          </section>

          <nav
            className="lineup"
            aria-label="Flavour switcher"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <button
              type="button"
              onClick={() => pickFlavour(activeIndex - 1)}
              aria-label="Previous flavour"
              className="w-11 h-11 rounded-full border-[1.5px] border-[#251477]/35 inline-flex items-center justify-center cursor-pointer hover:bg-[#251477]/10 transition-transform hover:scale-105"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-end gap-2 md:gap-3.5">
              {FLAVOURS.map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => pickFlavour(f.id)}
                  style={{ "--rot": `${f.rot}deg` } as CSSProperties}
                  aria-label={f.soldOut ? `${f.name} (Sold out)` : f.name}
                  className={`packet ${f.id === active.id ? "active" : ""}`}
                >
                  <img src={`/assets/foil${f.id}.webp`} alt="" />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => pickFlavour(activeIndex + 1)}
              aria-label="Next flavour"
              className="w-11 h-11 rounded-full border-[1.5px] border-[#251477]/35 inline-flex items-center justify-center cursor-pointer hover:bg-[#251477]/10 transition-transform hover:scale-105"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </nav>
        </main>
      </div>

      {/* Section 2: Our Story */}
      <motion.section
        id="story"
        initial={{ opacity: 0, y: 44 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-[2] bg-[#fffbef] text-[#251477] py-20 px-5 md:px-10"
      >
        <div className="max-w-[1040px] mx-auto">
          <CutHeading phrase="OUR STORY" />

          <div className="rounded-3xl bg-[#ffdf18] p-8 md:p-12 flex flex-wrap items-center justify-center gap-4 md:gap-7 mb-8 border-2 border-[#251477]/10">
            <img src="/assets/foil0.webp" alt="Passion Fruit" className="h-28 md:h-40 w-auto object-contain -rotate-10 drop-shadow-lg" />
            <img src="/assets/foil1.webp" alt="Wild Berry" className="h-28 md:h-40 w-auto object-contain -rotate-5 -translate-y-1.5 drop-shadow-lg" />
            <img src="/assets/foil2.webp" alt="Lime Mint" className="h-32 md:h-44 w-auto object-contain -translate-y-3 drop-shadow-lg" />
            <img src="/assets/foil3.webp" alt="Mango Crunch" className="h-28 md:h-40 w-auto object-contain rotate-5 -translate-y-1.5 drop-shadow-lg" />
            <img src="/assets/foil4.webp" alt="Black Cherry" className="h-28 md:h-40 w-auto object-contain rotate-10 drop-shadow-lg" />
          </div>

          <p className="text-xl md:text-2xl font-bold leading-snug mb-8 max-w-3xl">
            Two sisters. One tempering room. Nell &amp; Roo started Burst! in a converted Pipwick dairy with a single borrowed marble slab and a crate of bruised passion fruit.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
            <div className="p-6 rounded-3xl border-[1.5px] border-[#251477]/15 bg-white/60">
              <div className="text-xs font-extrabold uppercase tracking-widest text-[#ff72ab] mb-2">01 · Real Fruit</div>
              <h3 className="text-lg font-black mb-2">Pressed each morning</h3>
              <p className="text-sm leading-relaxed text-[#554879]">
                Every bar begins with whole-fruit purée, toasted oats, and a juicy seeded core — never concentrates or synthetic extracts.
              </p>
            </div>
            <div className="p-6 rounded-3xl border-[1.5px] border-[#251477]/15 bg-white/60">
              <div className="text-xs font-extrabold uppercase tracking-widest text-[#ff72ab] mb-2">02 · Dark Cocoa</div>
              <h3 className="text-lg font-black mb-2">70% wafer-thin snap</h3>
              <p className="text-sm leading-relaxed text-[#554879]">
                We temper single-origin 70% dark chocolate so it cracks cleanly on the first bite without overpowering the bright fruit centre.
              </p>
            </div>
            <div className="p-6 rounded-3xl border-[1.5px] border-[#251477]/15 bg-white/60">
              <div className="text-xs font-extrabold uppercase tracking-widest text-[#ff72ab] mb-2">03 · Small Batch</div>
              <h3 className="text-lg font-black mb-2">Seasonal harvests only</h3>
              <p className="text-sm leading-relaxed text-[#554879]">
                When a harvest batch sells out (like our Black Cherry reserve), we rest it until the next crate arrives from the orchard.
              </p>
            </div>
          </div>

          <ArrowFillButton
            btnText="Explore all 5 flavours"
            href="#flavours"
            bgColor="#251477"
            textColor="#fffbef"
            fillBgColor="#fffbef"
            fillTextColor="#251477"
            hoverFillBgColor="#fffbef"
            hoverFillTextColor="#251477"
            className="!h-[52px] !px-7 !pr-[62px] !text-[15.5px] !font-bold ![--icon-circle:38px] ![--icon-right:7px] max-[1025px]:!h-[52px] max-[1025px]:!px-7 max-[1025px]:!pr-[62px] max-[1025px]:!text-[15.5px] max-[1025px]:![--icon-circle:38px] max-[1025px]:![--icon-right:7px] max-md:!h-[52px] max-md:!px-7 max-md:!pr-[62px] max-md:!text-[15.5px] max-md:![--icon-circle:38px] max-md:![--icon-right:7px]"
          />
        </div>
      </motion.section>

      {/* Section 3: Delivery */}
      <motion.section
        id="delivery"
        initial={{ opacity: 0, y: 44 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-[2] bg-[#a8f483] text-[#251477] py-20 px-5 md:px-10"
      >
        <div className="max-w-[1040px] mx-auto">
          <CutHeading phrase="DELIVERY" />
          <p className="text-lg leading-relaxed max-w-2xl mb-8">
            Packed in insulated cocoa-husk cartons so every energy bar arrives crisp with a clean 70% chocolate snap.
          </p>

          <form
            onSubmit={e => {
              e.preventDefault();
              const clean = postcode.trim().toUpperCase();
              if (!clean) return;
              const isLocal = /^(SW|SE|E|N|W|NW|EC|WC|PIP)/.test(clean);
              setPostcodeMsg(
                isLocal
                  ? `${clean} qualifies for next-day Pipwick & London chilled van delivery (${formatDeliveryDate(1)}).`
                  : `${clean} qualifies for tracked 24-hour temperature-controlled UK courier (${formatDeliveryDate(2)}).`
              );
            }}
            className="p-6 rounded-3xl bg-[#fffbef] border-[1.5px] border-[#251477]/15 mb-8"
          >
            <label htmlFor="home-postcode" className="block text-sm font-extrabold uppercase tracking-wider mb-2">
              Check your postcode
            </label>
            <div className="flex flex-wrap gap-3">
              <input
                id="home-postcode"
                type="text"
                suppressHydrationWarning
                value={postcode}
                onChange={e => setPostcode(e.target.value)}
                placeholder="e.g. SW1A 1AA or M1 1AE"
                className="flex-1 min-w-[220px] h-12 px-4 rounded-full border-[1.5px] border-[#251477]/25 bg-white text-[#251477] font-semibold"
              />
              <button
                type="submit"
                suppressHydrationWarning
                className="h-12 px-6 rounded-full bg-[#251477] text-[#fffbef] font-bold cursor-pointer hover:bg-[#38259b]"
              >
                Check availability
              </button>
            </div>
            {postcodeMsg && (
              <p className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#251477]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{postcodeMsg}</span>
              </p>
            )}
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            <div className="p-6 rounded-3xl bg-[#fffbef] border-[1.5px] border-[#251477]/15">
              <Truck className="w-6 h-6 mb-3" />
              <h3 className="text-lg font-black mb-1">Next local dispatch · {formatDeliveryDate(1)}</h3>
              <p className="text-sm text-[#554879] leading-relaxed">
                Order before 16:00 for next-day chilled van delivery across Pipwick &amp; Greater London.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-[#fffbef] border-[1.5px] border-[#251477]/15">
              <Snowflake className="w-6 h-6 mb-3" />
              <h3 className="text-lg font-black mb-1">36-hour doorstep guarantee</h3>
              <p className="text-sm text-[#554879] leading-relaxed">
                Not home when the courier arrives? Our insulated packs keep your bars cool and bloom-free for up to 36 hours. Free UK shipping on 12-bar and 18-bar boxes.
              </p>
            </div>
          </div>

          <ArrowFillButton
            btnText="Go to my box"
            href="/checkout"
            bgColor="#251477"
            textColor="#fffbef"
            fillBgColor="#fffbef"
            fillTextColor="#251477"
            hoverFillBgColor="#fffbef"
            hoverFillTextColor="#251477"
            className="!h-[52px] !px-7 !pr-[62px] !text-[15.5px] !font-bold ![--icon-circle:38px] ![--icon-right:7px] max-[1025px]:!h-[52px] max-[1025px]:!px-7 max-[1025px]:!pr-[62px] max-[1025px]:!text-[15.5px] max-[1025px]:![--icon-circle:38px] max-[1025px]:![--icon-right:7px] max-md:!h-[52px] max-md:!px-7 max-md:!pr-[62px] max-md:!text-[15.5px] max-md:![--icon-circle:38px] max-md:![--icon-right:7px]"
          />
        </div>
      </motion.section>

      {/* Section 4: Contact & FAQs */}
      <motion.section
        id="contact"
        initial={{ opacity: 0, y: 44 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-[2] bg-[#ff82a7] text-[#251477] py-20 px-5 md:px-10"
      >
        <div className="max-w-[1040px] mx-auto">
          <CutHeading phrase="CONTACT" />
          <p className="text-lg leading-relaxed max-w-2xl mb-8">
            Questions about allergens, gifting, or stocking Burst! in your local shop? Drop us a note below.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="p-6 md:p-8 rounded-3xl bg-[#fffbef] border-[1.5px] border-[#251477]/15">
              {contactSent ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-emerald-600" />
                  <h3 className="text-2xl font-black mb-2">Message received!</h3>
                  <p className="text-sm text-[#554879] mb-6">
                    Thanks {contactName} — Nell &amp; Roo will reply to {contactEmail} within one working day. (Local preview — nothing was sent.)
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setContactSent(false);
                      setContactMessage("");
                    }}
                    className="h-11 px-6 rounded-full bg-[#251477] text-[#fffbef] font-bold cursor-pointer"
                  >
                    Send another note
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;
                    setContactSent(true);
                  }}
                  className="flex flex-col gap-4"
                >
                  <div className="flex items-center gap-2 font-black text-lg">
                    <Mail className="w-5 h-5" />
                    <span>Write to us</span>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">Your name</label>
                    <input
                      required
                      suppressHydrationWarning
                      value={contactName}
                      onChange={e => setContactName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="w-full h-11 px-3.5 rounded-xl border-[1.5px] border-[#251477]/20 bg-white font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">Email</label>
                    <input
                      required
                      type="email"
                      suppressHydrationWarning
                      value={contactEmail}
                      onChange={e => setContactEmail(e.target.value)}
                      placeholder="alex@example.com"
                      className="w-full h-11 px-3.5 rounded-xl border-[1.5px] border-[#251477]/20 bg-white font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">Topic</label>
                    <select
                      suppressHydrationWarning
                      value={contactTopic}
                      onChange={e => setContactTopic(e.target.value)}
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
                      suppressHydrationWarning
                      value={contactMessage}
                      onChange={e => setContactMessage(e.target.value)}
                      placeholder="Tell us how we can help..."
                      className="w-full p-3.5 rounded-xl border-[1.5px] border-[#251477]/20 bg-white font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    suppressHydrationWarning
                    className="h-12 rounded-full bg-[#251477] text-[#fffbef] font-bold cursor-pointer hover:bg-[#38259b]"
                  >
                    Send message
                  </button>
                </form>
              )}
            </div>

            <div className="flex flex-col gap-4">
              <h3 className="text-xl font-black">Frequently asked</h3>
              {[
                {
                  q: "Are all Burst! bars dairy-free and vegan?",
                  a: "Yes — every flavour is pressed from whole-fruit purée and dipped in dairy-free 70% dark chocolate. Our kitchen also handles tree nuts and soy.",
                },
                {
                  q: "How should I store my Burst! energy bars?",
                  a: "Keep them in a cool, dry cupboard (15–20 °C) for up to 6 months. In warm summer weather, pop them in the fridge for 10 minutes before unwrapping for maximum snap.",
                },
                {
                  q: "Can I stock Burst! in my café or shop?",
                  a: "Yes! Use the wholesale option and Nell & Roo will send our trade counter display and tasting box details.",
                },
              ].map(item => (
                <div key={item.q} className="p-5 rounded-3xl bg-[#fffbef] border-[1.5px] border-[#251477]/15">
                  <h4 className="font-black text-base mb-1.5">{item.q}</h4>
                  <p className="text-sm leading-relaxed text-[#554879]">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* Slide-over Drawer */}
      <dialog
        ref={dialogRef}
        className="drawer"
        aria-label="Menu and box drawer"
        onClick={e => {
          if (e.target === dialogRef.current) closeDrawer();
        }}
        onCancel={e => {
          e.preventDefault();
          closeDrawer();
        }}
      >
        <div className="flex flex-col w-full h-full">
          <div className="flex items-center px-6 pt-4 pb-2.5 gap-2.5 shrink-0">
            {sheetStack.length > 1 && (
              <button
                type="button"
                onClick={() => setSheetStack(s => s.slice(0, -1))}
                className="inline-flex items-center gap-1.5 text-sm font-bold py-1.5 px-3 rounded-full border-[1.5px] border-[#251477]/20 cursor-pointer hover:bg-[#251477]/5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            )}
            <div className="flex-1" />
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close drawer"
              className="w-10 h-10 rounded-full inline-flex items-center justify-center border-[1.5px] border-[#251477]/20 cursor-pointer hover:bg-[#251477]/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 pb-7">
            {currentSheet?.name === "flavours" && (
              <div className="sheet">
                <CutHeading phrase="FLAVOURS" />
                <p className="text-[15.5px] leading-relaxed text-[#554879] mb-5">
                  Five small-batch fruit ices, churned with real purée and dipped in 70% dark chocolate.
                </p>
                <div className="flex flex-col gap-2.5">
                  {FLAVOURS.map(f => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        pickFlavour(f.id);
                        closeDrawer();
                      }}
                      className={`grid grid-cols-[44px_1fr_auto] items-center gap-3.5 p-3 rounded-2xl border-[1.5px] text-left cursor-pointer transition-all hover:border-[#251477] ${
                        f.id === active.id ? "bg-[#251477]/5 border-[#251477]" : "border-[#251477]/15"
                      }`}
                    >
                      <img src={`/assets/foil${f.id}.webp`} alt="" className="w-8.5 h-15.5 object-contain justify-self-center" />
                      <span>
                        <strong className="block text-base mb-0.5">{f.name}</strong>
                        <small className="block text-[13px] text-[#554879]">{f.soldOut ? "Small batch resting" : f.desc}</small>
                      </span>
                      <span className="text-[13.5px] font-bold py-1 px-2.5 rounded-full bg-[#251477]/10">
                        {f.soldOut ? "Sold out" : formatMoney(f.price)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentSheet?.name === "story" && (
              <div className="sheet">
                <CutHeading phrase="OUR STORY" />
                <div className="flex items-center justify-center gap-1.5 p-4 rounded-2xl bg-[#ffdf18] mb-4" aria-hidden="true">
                  <img src="/assets/foil0.webp" alt="" className="h-28 w-auto object-contain -rotate-10 drop-shadow-md" />
                  <img src="/assets/foil1.webp" alt="" className="h-28 w-auto object-contain -translate-y-1.5 drop-shadow-md" />
                  <img src="/assets/foil2.webp" alt="" className="h-28 w-auto object-contain rotate-10 drop-shadow-md" />
                </div>
                <p className="text-[15.5px] leading-relaxed text-[#554879] mb-4">
                  <strong className="text-[#251477]">Two sisters. One freezer.</strong> Nell &amp; Roo started Burst! in a converted Pipwick dairy with a single borrowed batch-freezer and a crate of bruised passion fruit.
                </p>
                <div className="p-4 rounded-2xl border-[1.5px] border-[#251477]/15 mb-3">
                  <h3 className="font-bold text-[15px] mb-1">Real fruit, zero fluff</h3>
                  <p className="text-sm text-[#554879] leading-relaxed">
                    Every bar is pressed from whole-fruit purée, set around a juicy core, and dipped in a razor-thin coat of single-origin 70% dark chocolate.
                  </p>
                </div>
                <div className="p-4 rounded-2xl border-[1.5px] border-[#251477]/15 mb-3">
                  <h3 className="font-bold text-[15px] mb-1">Small batches only</h3>
                  <p className="text-sm text-[#554879] leading-relaxed">
                    When a batch sells out, we wait for the next harvest rather than swapping in concentrates or artificial flavourings.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openDrawer("flavours")}
                  className="w-full h-12 rounded-full bg-[#251477] text-[#fffbef] text-[15px] font-bold inline-flex items-center justify-center gap-2 mt-2 cursor-pointer hover:bg-[#38259b]"
                >
                  <span>Meet the flavours</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {currentSheet?.name === "delivery" && (
              <div className="sheet">
                <CutHeading phrase="DELIVERY" />
                <p className="text-[15.5px] leading-relaxed text-[#554879] mb-5">
                  Packed frozen in sheep&apos;s-wool insulated cartons with dry ice so every bar arrives rock-solid.
                </p>
                <div className="p-4 rounded-2xl border-[1.5px] border-[#251477]/15 mb-3">
                  <h3 className="font-bold text-[15px] mb-1">Next local dispatch · {formatDeliveryDate(1)}</h3>
                  <p className="text-sm text-[#554879] leading-relaxed">
                    Order before 16:00 for next-day chilled van delivery across Pipwick &amp; London.
                  </p>
                </div>
                <div className="p-4 rounded-2xl border-[1.5px] border-[#251477]/15 mb-3">
                  <h3 className="font-bold text-[15px] mb-1">Nationwide frozen courier · {formatDeliveryDate(3)}</h3>
                  <p className="text-sm text-[#554879] leading-relaxed">
                    Tracked 24-hour dry-ice box delivery across the UK. Free on 12-bar and 18-bar boxes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openDrawer("box")}
                  className="w-full h-12 rounded-full bg-[#251477] text-[#fffbef] text-[15px] font-bold inline-flex items-center justify-center gap-2 mt-2 cursor-pointer hover:bg-[#38259b]"
                >
                  <span>Build your box</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {currentSheet?.name === "ingredients" && (() => {
              const f = FLAVOURS[currentSheet.id ?? activeIndex] ?? active;
              return (
                <div className="sheet">
                  <CutHeading phrase={f.name} />
                  <p className="text-[15.5px] text-[#554879] mb-4">
                    Per bar: <strong className="text-[#251477]">{f.volume}</strong> · {formatMoney(f.price)}
                  </p>
                  <div className="p-4 rounded-2xl border-[1.5px] border-[#251477]/15 mb-3">
                    <h3 className="font-bold text-[15px] mb-1">Ingredients</h3>
                    <p className="text-sm text-[#554879] leading-relaxed">{f.ingredients}</p>
                  </div>
                  <div className="p-4 rounded-2xl border-[1.5px] border-[#251477]/15 mb-3">
                    <h3 className="font-bold text-[15px] mb-1">Allergens &amp; dietary</h3>
                    <p className="text-sm text-[#554879] leading-relaxed">{f.allergens}</p>
                  </div>
                  <Link
                    href={`/flavours/${f.slug}`}
                    onClick={closeDrawer}
                    className="w-full h-11 rounded-full border-[1.5px] border-[#251477]/30 text-sm font-bold inline-flex items-center justify-center mt-2 cursor-pointer hover:bg-[#251477]/5"
                  >
                    Full nutrition &amp; pairing notes →
                  </Link>
                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={() => pushDrawer("box-ingredients")}
                      className="w-full h-11 rounded-full border-[1.5px] border-[#251477]/30 text-sm font-bold inline-flex items-center justify-center mt-2 cursor-pointer hover:bg-[#251477]/5"
                    >
                      View all ingredients in your box ({items.length})
                    </button>
                  )}
                  {!f.soldOut && (
                    <button
                      type="button"
                      onClick={() => {
                        const added = addFlavour(f.id, 1);
                        if (added > 0) showToast(`Added ${f.name} to your box`, true);
                        openDrawer("box");
                      }}
                      className="w-full h-12 rounded-full bg-[#251477] text-[#fffbef] text-[15px] font-bold inline-flex items-center justify-center mt-2.5 cursor-pointer hover:bg-[#38259b]"
                    >
                      Add {f.name} to box · {formatMoney(f.price)}
                    </button>
                  )}
                </div>
              );
            })()}

            {currentSheet?.name === "box-ingredients" && (
              <div className="sheet">
                <CutHeading phrase="BOX RECIPE" />
                <p className="text-[15.5px] text-[#554879] mb-4">
                  Full ingredient breakdown for every bar currently packed in your box.
                </p>
                {FLAVOURS.filter(f => counts[f.id] > 0).map(f => (
                  <div key={f.id} className="p-4 rounded-2xl border-[1.5px] border-[#251477]/15 mb-3">
                    <h3 className="font-bold text-[15px] mb-1">{f.name} (×{counts[f.id]})</h3>
                    <p className="text-sm text-[#554879] leading-relaxed">{f.ingredients}</p>
                  </div>
                ))}
              </div>
            )}

            {currentSheet?.name === "box" && (
              <div className="sheet">
                <CutHeading phrase="MY BOX" />
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {BOX_SIZES.map(sz => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        if (sz === boxSize) return;
                        snapshot();
                        setBoxSize(sz);
                        setItems(prev => prev.slice(0, sz));
                      }}
                      className={`py-2.5 px-2 rounded-xl border-[1.5px] text-[13.5px] font-bold cursor-pointer ${
                        sz === boxSize ? "bg-[#251477] text-[#fffbef] border-[#251477]" : "border-[#251477]/20"
                      }`}
                    >
                      {sz} bars
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 md:grid-cols-6 gap-2 p-3.5 rounded-2xl bg-[#251477]/5 border-[1.5px] border-dashed border-[#251477]/20 mb-3.5">
                  {Array.from({ length: boxSize }, (_, i) => {
                    const id = items[i];
                    if (id !== undefined) {
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            snapshot();
                            setItems(prev => prev.filter((_, idx) => idx !== i));
                          }}
                          title={`Remove ${FLAVOURS[id].name}`}
                          className="aspect-[1/1.55] rounded-[10px] border-[1.5px] border-[#251477]/20 bg-white flex items-center justify-center cursor-pointer hover:-translate-y-0.5 hover:border-[#251477]"
                        >
                          <img src={`/assets/foil${id}.webp`} alt={FLAVOURS[id].name} className="w-[82%] h-[86%] object-contain" />
                        </button>
                      );
                    }
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          if (!active.soldOut) addFlavour(active.id, 1);
                          else openDrawer("flavours");
                        }}
                        aria-label="Add active flavour to slot"
                        className="aspect-[1/1.55] rounded-[10px] border-[1.5px] border-dashed border-[#251477]/25 bg-white/45 flex items-center justify-center cursor-pointer hover:-translate-y-0.5 hover:border-[#251477]"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {boxSize - items.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        const available = FLAVOURS.filter(f => !f.soldOut).map(f => f.id);
                        const rem = boxSize - items.length;
                        snapshot();
                        setItems(prev => [...prev, ...Array.from({ length: rem }, (_, i) => available[i % available.length])]);
                      }}
                      className="inline-flex items-center gap-1.5 py-2 px-3 rounded-full border-[1.5px] border-[#251477]/20 text-[13px] font-bold cursor-pointer hover:bg-[#251477]/5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Mix in {boxSize - items.length} bar{boxSize - items.length === 1 ? "" : "s"}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const available = FLAVOURS.filter(f => !f.soldOut).map(f => f.id);
                        snapshot();
                        setItems(Array.from({ length: boxSize }, () => available[Math.floor(Math.random() * available.length)]));
                      }}
                      className="inline-flex items-center gap-1.5 py-2 px-3 rounded-full border-[1.5px] border-[#251477]/20 text-[13px] font-bold cursor-pointer hover:bg-[#251477]/5"
                    >
                      Remix
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={history.length === 0}
                    onClick={undo}
                    className="inline-flex items-center gap-1.5 py-2 px-3 rounded-full border-[1.5px] border-[#251477]/20 text-[13px] font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Undo</span>
                  </button>

                  <button
                    type="button"
                    disabled={items.length === 0}
                    onClick={() => {
                      snapshot();
                      setItems([]);
                    }}
                    className="inline-flex items-center gap-1.5 py-2 px-3 rounded-full border-[1.5px] border-[#251477]/20 text-[13px] font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Empty box
                  </button>
                </div>

                <div className="flex flex-col gap-2 mb-4">
                  {FLAVOURS.filter(f => !f.soldOut).map(f => (
                    <div key={f.id} className="grid grid-cols-[32px_1fr_auto] items-center gap-2.5 py-2 px-2.5 rounded-xl border border-[#251477]/10">
                      <img src={`/assets/foil${f.id}.webp`} alt="" className="w-6 h-10 object-contain" />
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
                            snapshot();
                            setItems(prev => prev.filter((_, i) => i !== idx));
                          }}
                          className="w-7 h-7 rounded-full border-[1.4px] border-[#251477]/25 inline-flex items-center justify-center font-bold cursor-pointer hover:bg-[#251477]/10"
                        >
                          -
                        </button>
                        <span className="min-w-4.5 text-center font-bold">{counts[f.id]}</span>
                        <button
                          type="button"
                          onClick={() => addFlavour(f.id, 1)}
                          className="w-7 h-7 rounded-full border-[1.4px] border-[#251477]/25 inline-flex items-center justify-center font-bold cursor-pointer hover:bg-[#251477]/10"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-2xl border-[1.5px] border-[#251477]/15 mb-4">
                  <div className="flex items-center gap-1.5 text-[13.5px] font-bold">
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Gift note (optional)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {GIFT_PRESETS.map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setGiftNote(p)}
                        className={`py-1 px-2.5 rounded-full text-xs font-semibold cursor-pointer ${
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
                    onChange={e => setGiftNote(e.target.value)}
                    placeholder="Write a short note..."
                    className="w-full mt-2 py-2 px-2.5 rounded-[10px] border-[1.5px] border-[#251477]/20 text-sm bg-white text-[#251477]"
                  />
                </div>

                <div className="flex justify-between items-center text-base font-extrabold pt-3 pb-1 border-t-[1.5px] border-[#251477]/15">
                  <span>{items.length} / {boxSize} bars</span>
                  <span>{formatMoney(totalPrice)}</span>
                </div>

                <Link
                  href="/checkout"
                  onClick={closeDrawer}
                  className="w-full h-12 rounded-full bg-[#251477] text-[#fffbef] text-[15px] font-bold inline-flex items-center justify-center mt-2.5 hover:bg-[#38259b]"
                >
                  Go to full checkout · {formatMoney(totalPrice)}
                </Link>
                <p className="text-center text-xs text-[#554879] mt-2.5">Local preview · Nothing will be charged or sent</p>
              </div>
            )}
          </div>
        </div>
      </dialog>

      {/* Toast */}
      {toast && (
        <div role="status" aria-live="polite" className="fixed left-1/2 bottom-6 -translate-x-1/2 z-50 bg-[#251477] text-[#fffbef] py-2.5 px-4 rounded-full inline-flex items-center gap-3 text-sm font-semibold shadow-[0_10px_28px_rgba(37,20,119,0.24)]">
          <span>{toast.msg}</span>
          {toast.undo && history.length > 0 && (
            <button
              type="button"
              onClick={undo}
              className="py-1 px-2.5 rounded-full bg-[var(--bg)] text-[#251477] font-extrabold text-xs cursor-pointer"
            >
              Undo
            </button>
          )}
        </div>
      )}
    </>
  );
}
