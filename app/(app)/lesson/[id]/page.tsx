import { notFound } from "next/navigation";
import { PLAN, getLesson } from "@/lib/curriculum";
import { LessonRoute } from "../../_components/lesson-route";

export function generateStaticParams() {
  return PLAN.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/lesson/[id]">) {
  const { id } = await params;
  return { title: getLesson(id)?.title ?? "Lesson" };
}

export default async function LessonPage({ params }: PageProps<"/lesson/[id]">) {
  const { id } = await params;
  if (!getLesson(id)) notFound();
  return <LessonRoute id={id} />;
}
