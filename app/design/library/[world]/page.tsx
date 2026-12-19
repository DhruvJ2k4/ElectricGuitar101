import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { WORLDS, WORLD_ORDER, isWorldId } from "../../_theme/worlds";
import { PlaylistView } from "./playlist-view";

export function generateStaticParams() {
  return WORLD_ORDER.map((world) => ({ world }));
}

export async function generateMetadata({ params }: PageProps<"/design/library/[world]">): Promise<Metadata> {
  const { world } = await params;
  return { title: isWorldId(world) ? WORLDS[world].name : "Playlist" };
}

export default function WorldPage({ params }: PageProps<"/design/library/[world]">) {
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
