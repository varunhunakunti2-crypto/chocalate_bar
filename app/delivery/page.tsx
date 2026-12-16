"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Snowflake, Truck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { CutHeading } from "@/components/cut-heading";
import ArrowFillButton from "@/components/ui/arrow-fill-button";

function formatDeliveryDate(daysAhead: number) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export default function DeliveryPage() {
  const [postcode, setPostcode] = useState("");
  const [checked, setChecked] = useState<string | null>(null);

  const checkPostcode = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = postcode.trim().toUpperCase();
    if (!clean) return;
    const isLocal = /^(SW|SE|E|N|W|NW|EC|WC|PIP)/.test(clean);
    setChecked(
      isLocal
        ? `${clean} qualifies for next-day Pipwick & London chilled van delivery (${formatDeliveryDate(1)}).`
        : `${clean} qualifies for tracked 24-hour temperature-controlled UK courier (${formatDeliveryDate(2)}).`
    );
  };

  return (
    <div className="min-h-dvh bg-[#a8f483] text-[#251477] relative z-10">
      <SiteHeader activeRoute="delivery" />

      <main className="max-w-[1040px] mx-auto px-5 md:px-10 py-8 pb-20">
        <CutHeading phrase="DELIVERY" />
        <p className="text-lg leading-relaxed max-w-2xl mb-8">
          Packed in insulated cocoa-husk cartons so every energy bar arrives crisp with a clean 70% chocolate snap.
        </p>

        <form onSubmit={checkPostcode} className="p-6 rounded-3xl bg-[#fffbef] border-[1.5px] border-[#251477]/15 mb-8">
          <label htmlFor="postcode" className="block text-sm font-extrabold uppercase tracking-wider mb-2">
            Check your postcode
          </label>
          <div className="flex flex-wrap gap-3">
            <input
              id="postcode"
              type="text"
              value={postcode}
              onChange={e => setPostcode(e.target.value)}
              placeholder="e.g. SW1A 1AA or M1 1AE"
              className="flex-1 min-w-[220px] h-12 px-4 rounded-full border-[1.5px] border-[#251477]/25 bg-white text-[#251477] font-semibold"
            />
            <button
              type="submit"
              className="h-12 px-6 rounded-full bg-[#251477] text-[#fffbef] font-bold cursor-pointer hover:bg-[#38259b]"
            >
              Check availability
            </button>
          </div>
          {checked && (
            <p className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#251477]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{checked}</span>
            </p>
          )}
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          <div className="p-6 rounded-3xl bg-[#fffbef] border-[1.5px] border-[#251477]/15">
            <Truck className="w-6 h-6 mb-3" />
            <h2 className="text-lg font-black mb-1">Next local dispatch · {formatDeliveryDate(1)}</h2>
            <p className="text-sm text-[#554879] leading-relaxed">
              Order before 16:00 for next-day chilled van delivery across Pipwick &amp; Greater London.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-[#fffbef] border-[1.5px] border-[#251477]/15">
            <Snowflake className="w-6 h-6 mb-3" />
            <h2 className="text-lg font-black mb-1">36-hour doorstep guarantee</h2>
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
      </main>
    </div>
  );
}
