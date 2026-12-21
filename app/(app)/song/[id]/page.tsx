import { notFound } from "next/navigation";
import { SONGS, songLesson } from "@/lib/curriculum";
import { SongRoute } from "../../_components/song-route";

export function generateStaticParams() {
  return Object.keys(SONGS).filter((id) => songLesson(id)).map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/song/[id]">) {
  const { id } = await params;
  return { title: SONGS[id]?.title ?? "Song" };
}

export default async function SongPage({ params }: PageProps<"/song/[id]">) {
  const { id } = await params;
  if (!songLesson(id)) notFound();
  return <SongRoute id={id} />;
}
