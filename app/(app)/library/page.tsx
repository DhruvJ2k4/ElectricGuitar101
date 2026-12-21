import type { Metadata } from "next";
import { LibraryIndex } from "../../design/library/library-index";
import { FreeSongs } from "../_components/free-songs";

export const metadata: Metadata = { title: "Library" };

export default function LibraryPage() {
  return <LibraryIndex base="" top={<FreeSongs />} />;
}
