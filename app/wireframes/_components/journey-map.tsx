"use client";

import { useState } from "react";
import { CheckIcon, LockIcon, PlayIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { regions, type MapNode } from "./journey-data";
import { WfLink } from "./wf";

const statusText: Record<MapNode["status"], string> = {
  done: "Done",
  current: "Today",
  locked: "Locked",
};

const kindText: Record<MapNode["kind"], string> = {
  lesson: "Lesson",
  review: "Review day",
  stage: "Stage",
};

function NodeMark({ node }: { node: MapNode }) {
  const size = node.kind === "stage" ? "size-16" : node.kind === "review" ? "size-13" : "size-11";
  const shape = node.kind === "lesson" ? "rounded-full" : node.kind === "review" ? "rounded-lg" : "rounded-xl";
  const Icon = node.status === "done" ? CheckIcon : node.status === "current" ? PlayIcon : LockIcon;
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center",
        size,
        shape,
        node.status === "done" && "bg-neutral-200 text-neutral-950",
        node.status === "current" && "border-4 border-neutral-50 bg-neutral-900 text-neutral-50",
        node.status === "locked" && "border-2 border-dashed border-neutral-600 bg-neutral-950 text-neutral-400",
      )}
    >
      <Icon className="size-5" />
    </span>
  );
}

export function JourneyMap() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4">
      {regions.map((region) => (
        <section key={region.id} aria-labelledby={`region-${region.id}`}>
          <h3 id={`region-${region.id}`} className="mb-2 font-mono text-xs text-neutral-400">
            {region.name}
          </h3>
          <ol className="relative flex flex-col gap-1 before:absolute before:top-4 before:bottom-4 before:left-[2.5rem] before:w-px before:bg-neutral-700">
            {region.nodes.map((node) => (
              <li key={node.id} className="relative">
                <button
                  type="button"
                  onClick={() => setSelected((cur) => (cur === node.id ? null : node.id))}
                  aria-expanded={selected === node.id}
                  className={cn(
                    "flex min-h-14 w-full items-center gap-3 rounded-md py-1 pr-2 pl-2 text-left",
                    selected === node.id ? "bg-neutral-800" : "hover:bg-neutral-900",
                  )}
                >
                  <span className="flex w-16 justify-center">
                    <NodeMark node={node} />
                  </span>
                  <span className="min-w-0">
                    <span className={cn("block", node.status === "locked" ? "text-neutral-300" : "font-medium text-neutral-50")}>
                      {node.title}
                    </span>
                    <span className="block text-xs text-neutral-400">
                      {kindText[node.kind]} · Day {node.day} · {statusText[node.status]}
                    </span>
                  </span>
                </button>
                {selected === node.id ? <NodeDetail node={node} /> : null}
              </li>
            ))}
          </ol>
        </section>
      ))}

    </div>
  );
}

function NodeDetail({ node }: { node: MapNode }) {
  return (
    <div className="relative z-[1] mt-1 mb-2 ml-18 rounded-lg border border-neutral-700 bg-neutral-950 p-3 text-sm">
      <p className="text-neutral-400">
        {kindText[node.kind]} · Day {node.day}
        {node.minutes ? ` · ${node.minutes} min` : ""} · {statusText[node.status]}
      </p>
      {node.status === "done" ? <p className="mt-1">{node.history}</p> : null}
      {node.status === "locked" ? (
        <p className="mt-1 text-neutral-300">Visible but locked. It opens when the path reaches it.</p>
      ) : null}
      {node.href ? (
        <WfLink href={node.href} variant={node.status === "current" ? "primary" : "secondary"} className="mt-3">
          {node.status === "current" ? "Start" : "Preview"}
        </WfLink>
      ) : null}
    </div>
  );
}
