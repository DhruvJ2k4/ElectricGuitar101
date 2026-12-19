import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 bg-neutral-950 p-6 text-neutral-100">
      <h1 className="text-xl font-semibold">ElectricGuitar101 (working name)</h1>
      <p className="text-neutral-400">Phase 0: planning. No production app yet.</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/design"
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-neutral-50 px-5 font-semibold text-neutral-950 hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-50"
        >
          Open the design concept preview
        </Link>
        <Link
          href="/wireframes"
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-neutral-500 px-4 font-medium hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-50"
        >
          Open the low-fi wireframes
        </Link>
      </div>
    </main>
  );
}
