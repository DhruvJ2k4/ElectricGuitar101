import Link from "next/link";
import { PlayIcon } from "lucide-react";
import { FREE_LIBRARY_SONGS, SONGS } from "@/lib/curriculum";

/** The 3 Library songs anyone can play, any time (access.json). */
export function FreeSongs() {
  return (
    <section aria-labelledby="free-songs" className="mb-10">
      <h2 id="free-songs" className="t-head mb-3 text-[22px]">
        Free to play now
      </h2>
      <ul className="grid gap-3 sm:grid-cols-3">
        {FREE_LIBRARY_SONGS.map((id) => {
          const s = SONGS[id];
          return (
            <li key={id}>
              <Link
                href={`/song/${id}`}
                className="group flex min-h-24 items-center justify-between gap-4 rounded-[20px] border border-(--c-rule) bg-(--c-tolex)/60 p-5 hover:border-(--c-rule-strong)"
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[17px] font-semibold">{s.title}</span>
                  <span className="truncate text-[14px] text-(--c-muted)">{s.artist}</span>
                </span>
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-(--g-accent) text-(--c-ink)">
                  <PlayIcon aria-hidden className="ml-0.5 size-5 fill-current" />
                  <span className="sr-only">Play {s.title}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
