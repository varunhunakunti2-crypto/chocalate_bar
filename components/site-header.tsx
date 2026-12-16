"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Box, Menu, X } from "lucide-react";
import { STORAGE_KEY } from "@/lib/flavours";

export function SiteHeader({ activeRoute }: { activeRoute: "home" | "flavours" | "story" | "delivery" | "contact" | "checkout" }) {
  const [count, setCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          setCount(0);
          return;
        }
        const parsed = JSON.parse(raw);
        setCount(Array.isArray(parsed.items) ? parsed.items.length : 0);
      } catch {
        setCount(0);
      }
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("fruup-box-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("fruup-box-change", sync);
    };
  }, []);

  const navItems: Array<{ label: string; href: string; key: typeof activeRoute }> = [
    { label: "Flavours", href: "/flavours", key: "flavours" },
    { label: "Our story", href: "/story", key: "story" },
    { label: "Delivery", href: "/delivery", key: "delivery" },
    { label: "Contact", href: "/contact", key: "contact" },
  ];

  return (
    <header className="relative z-10 w-full max-w-[1240px] mx-auto px-5 md:px-10 pt-6 pb-4">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <Link href="/" className="justify-self-start inline-flex items-center transition-transform hover:scale-105 hover:-rotate-1" aria-label="Burst! home">
          <img src="/assets/mark.svg" alt="Burst!" className="h-9 w-auto block" />
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          {navItems.map(item => (
            <Link
              key={item.key}
              href={item.href}
              className="relative text-base font-semibold py-1.5 text-[#251477] hover:opacity-75 transition-opacity"
            >
              <span>{item.label}</span>
              {activeRoute === item.key && (
                <svg className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-[72px] h-[9px] text-[#251477]" viewBox="0 0 88 10" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M2 5c5.5-5 10.5 5 16 0s10.5 5 16 0 10.5 5 16 0 10.5 5 16 0 10.5 5 16 0" />
                </svg>
              )}
            </Link>
          ))}
        </nav>

        <div className="justify-self-end flex items-center gap-2.5">
          <Link
            href="/checkout"
            className="inline-flex items-center gap-2.5 bg-[#251477] text-[#fffbef] py-2 pr-3 pl-4 rounded-full text-[15px] font-semibold shadow-[0_6px_18px_rgba(37,20,119,0.16)] transition-all hover:bg-[#38259b] hover:-translate-y-0.5"
          >
            <Box className="w-5 h-5" />
            <span>My box</span>
            <span className="inline-flex items-center justify-center min-w-7 h-7 px-1.5 rounded-full bg-[var(--bg)] text-[#251477] text-sm font-extrabold">
              {count}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Toggle navigation menu"
            className="md:hidden inline-flex w-[42px] h-[42px] rounded-full border-[1.5px] border-[#251477]/30 items-center justify-center cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="md:hidden mt-3 p-4 rounded-2xl bg-[#fffbef] border-[1.5px] border-[#251477]/15 flex flex-col gap-2 shadow-lg">
          {navItems.map(item => (
            <Link
              key={item.key}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className={`py-2 px-3 rounded-xl font-bold ${activeRoute === item.key ? "bg-[#251477] text-[#fffbef]" : "text-[#251477]"}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
