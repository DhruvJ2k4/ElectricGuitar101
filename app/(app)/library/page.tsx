import type { Metadata } from "next";
import { FreeSongs } from "../_components/free-songs";

export const metadata: Metadata = { title: "Library" };

/** Only songs that open and play. The five genre playlists stay in the /design preview until their songs exist. */
export default function LibraryPage() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pt-5 pb-12 sm:px-6 lg:px-10 lg:pt-10">
      <h1 className="t-display mb-6 text-[48px] sm:text-[72px] lg:mb-8">Library</h1>
      <FreeSongs />
    </div>
  );
}
