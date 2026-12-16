import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { CutHeading } from "@/components/cut-heading";
import ArrowFillButton from "@/components/ui/arrow-fill-button";
import { FLAVOURS, formatMoney } from "@/lib/flavours";

export const metadata = {
  title: "All Flavours · Burst!",
};

export default function FlavoursPage() {
  return (
    <div className="min-h-dvh bg-[#fffbef] text-[#251477] relative z-10">
      <SiteHeader activeRoute="flavours" />

      <main className="max-w-[1240px] mx-auto px-5 md:px-10 py-8 pb-20">
        <div className="max-w-2xl mb-10">
          <CutHeading phrase="ALL FLAVOURS" />
          <p className="text-[17px] leading-relaxed text-[#554879]">
            Five small-batch bars pressed from whole-fruit purée and wrapped in single-origin 70% dark chocolate.
            Pick a bar to inspect tasting notes, nutrition, and ingredients.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FLAVOURS.map(f => (
            <article
              key={f.id}
              style={{ backgroundColor: f.bg }}
              className="group relative rounded-3xl p-6 flex flex-col justify-between border-2 border-[#251477]/15 shadow-[0_10px_28px_rgba(37,20,119,0.08)] transition-transform duration-300 hover:-translate-y-1.5"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-extrabold tracking-widest uppercase mb-4">
                  <span>{f.indexLabel}</span>
                  {f.bestSeller && (
                    <span className="px-2.5 py-1 rounded-full bg-[#ff72ab] text-[#251477]">Best Seller</span>
                  )}
                  {f.soldOut && (
                    <span className="px-2.5 py-1 rounded-full border border-dashed border-[#251477]">Sold Out</span>
                  )}
                </div>

                <div className="relative h-52 flex items-center justify-center mb-4">
                  <img
                    src={`/assets/ice${f.id}.webp`}
                    alt={f.name}
                    className="max-h-48 w-auto object-contain drop-shadow-[0_14px_22px_rgba(37,20,119,0.18)] transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <h2 className="text-2xl font-black tracking-tight mb-2">{f.name}</h2>
                <p className="text-sm leading-relaxed text-[#251477]/85 mb-5">{f.desc}</p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#251477]/15">
                <span className="text-lg font-black">{formatMoney(f.price)}</span>
                <ArrowFillButton
                  btnText={f.soldOut ? "View batch" : "View bar"}
                  href={`/flavours/${f.slug}`}
                  bgColor="#251477"
                  textColor="#fffbef"
                  fillBgColor="#fffbef"
                  fillTextColor="#251477"
                  hoverFillBgColor="#fffbef"
                  hoverFillTextColor="#251477"
                  className="!h-[42px] !px-5 !pr-[50px] !text-[14px] !font-bold ![--icon-circle:30px] ![--icon-right:6px] max-[1025px]:!h-[42px] max-[1025px]:!px-5 max-[1025px]:!pr-[50px] max-[1025px]:!text-[14px] max-[1025px]:![--icon-circle:30px] max-[1025px]:![--icon-right:6px] max-md:!h-[42px] max-md:!px-5 max-md:!pr-[50px] max-md:!text-[14px] max-md:![--icon-circle:30px] max-md:![--icon-right:6px]"
                />
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
