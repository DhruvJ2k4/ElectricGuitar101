import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { WORLDS, WORLD_ORDER, isWorldId } from "../../../design/_theme/worlds";
import { PlaylistView } from "../../../design/library/[world]/playlist-view";

export function generateStaticParams() {
  return WORLD_ORDER.map((world) => ({ world }));
}

export async function generateMetadata({ params }: { params: Promise<{ world: string }> }): Promise<Metadata> {
  const { world } = await params;
  return { title: isWorldId(world) ? WORLDS[world].name : "Playlist" };
}

export default function WorldPage({ params }: { params: Promise<{ world: string }> }) {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <WorldContent params={params} />
    </Suspense>
  );
}

async function WorldContent({ params }: { params: Promise<{ world: string }> }) {
  const { world } = await params;
  if (!isWorldId(world)) notFound();
  return <PlaylistView world={world} />;
}
