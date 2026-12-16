import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { CutHeading } from "@/components/cut-heading";
import ArrowFillButton from "@/components/ui/arrow-fill-button";

export const metadata = {
  title: "Our Story · Burst!",
};

export default function StoryPage() {
  return (
    <div className="min-h-dvh bg-[#fffbef] text-[#251477] relative z-10">
      <SiteHeader activeRoute="story" />

      <main className="max-w-[1040px] mx-auto px-5 md:px-10 py-8 pb-20">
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
            <h2 className="text-lg font-black mb-2">Pressed each morning</h2>
            <p className="text-sm leading-relaxed text-[#554879]">
              Every bar begins with whole-fruit purée, toasted oats, and a juicy seeded core — never concentrates or synthetic extracts.
            </p>
          </div>
          <div className="p-6 rounded-3xl border-[1.5px] border-[#251477]/15 bg-white/60">
            <div className="text-xs font-extrabold uppercase tracking-widest text-[#ff72ab] mb-2">02 · Dark Cocoa</div>
            <h2 className="text-lg font-black mb-2">70% wafer-thin snap</h2>
            <p className="text-sm leading-relaxed text-[#554879]">
              We temper single-origin 70% dark chocolate so it cracks cleanly on the first bite without overpowering the bright fruit centre.
            </p>
          </div>
          <div className="p-6 rounded-3xl border-[1.5px] border-[#251477]/15 bg-white/60">
            <div className="text-xs font-extrabold uppercase tracking-widest text-[#ff72ab] mb-2">03 · Small Batch</div>
            <h2 className="text-lg font-black mb-2">Seasonal harvests only</h2>
            <p className="text-sm leading-relaxed text-[#554879]">
              When a harvest batch sells out (like our Black Cherry reserve), we rest it until the next crate arrives from the orchard.
            </p>
          </div>
        </div>

        <ArrowFillButton
          btnText="Explore all 5 flavours"
          href="/"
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
