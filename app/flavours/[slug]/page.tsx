import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { FlavourDetailClient } from "@/components/flavour-detail-client";
import { FLAVOURS, getFlavourBySlug } from "@/lib/flavours";

export function generateStaticParams() {
  return FLAVOURS.map(f => ({ slug: f.slug }));
}

export default async function FlavourDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const flavour = getFlavourBySlug(slug);
  if (!flavour) notFound();

  return (
    <div style={{ backgroundColor: flavour.bg }} className="min-h-dvh text-[#251477] relative z-10 transition-colors">
      <SiteHeader activeRoute="flavours" />
      <FlavourDetailClient flavour={flavour} />
    </div>
  );
}
