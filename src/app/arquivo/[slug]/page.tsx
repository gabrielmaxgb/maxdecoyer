import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageShell } from "@/components/page-shell";
import { PhotoView } from "@/components/photo-view";
import { catalogLabel, galleryPhotos, photoPath, photoSlug, photoTitle } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return galleryPhotos.map((photo) => ({ slug: photoSlug(photo) }));
}

async function indexFrom(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  return galleryPhotos.findIndex((photo) => photoSlug(photo) === slug);
}

export async function generateMetadata({
  params,
}: PageProps<"/arquivo/[slug]">): Promise<Metadata> {
  const photo = galleryPhotos[await indexFrom(params)];
  if (!photo) return {};
  return pageMetadata({
    path: photoPath(photo),
    title: photo.catalog ? catalogLabel(photo.catalog) : photoTitle(photo),
    description: `${photo.alt.pt}. ${photo.haiku.join(" ")}`,
    image: { url: photo.src, width: photo.width, height: photo.height, alt: photo.alt.pt },
  });
}

export default async function Page({ params }: PageProps<"/arquivo/[slug]">) {
  const index = await indexFrom(params);
  if (index < 0) notFound();
  return (
    <PageShell>
      <PhotoView index={index} />
    </PageShell>
  );
}
