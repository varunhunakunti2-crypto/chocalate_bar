import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { CutHeading } from "@/components/cut-heading";
import ArrowFillButton from "@/components/ui/arrow-fill-button";

export default function NotFound() {
  return (
    <div className="min-h-dvh bg-[#ffdf18] text-[#251477] relative z-10 flex flex-col">
      <SiteHeader activeRoute="home" />
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16">
        <CutHeading phrase="404!" />
        <p className="text-lg font-semibold max-w-md mb-8 text-[#251477]/85">
          Looks like that bar already got eaten. Let&apos;s head back to the counter.
        </p>
        <Link href="/">
          <ArrowFillButton
            btnText="Back to Burst!"
            href="/"
            bgColor="#251477"
            textColor="#fffbef"
            fillBgColor="#fffbef"
            fillTextColor="#251477"
            hoverFillBgColor="#fffbef"
            hoverFillTextColor="#251477"
            className="!h-[52px] !px-7 !pr-[62px] !text-[15.5px] !font-bold ![--icon-circle:38px] ![--icon-right:7px] max-[1025px]:!h-[52px] max-[1025px]:!px-7 max-[1025px]:!pr-[62px] max-[1025px]:!text-[15.5px] max-[1025px]:![--icon-circle:38px] max-[1025px]:![--icon-right:7px] max-md:!h-[52px] max-md:!px-7 max-md:!pr-[62px] max-md:!text-[15.5px] max-md:![--icon-circle:38px] max-md:![--icon-right:7px]"
          />
        </Link>
      </main>
    </div>
  );
}
