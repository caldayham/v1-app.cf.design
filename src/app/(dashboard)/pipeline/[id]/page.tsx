import Link from "next/link";
import { notFound } from "next/navigation";
import { getEngagementById, getTimelineEvents } from "@/lib/pipeline/queries";
import { EngagementDetail } from "@/components/pipeline/engagement-detail";
import { ArrowLeft } from "lucide-react";

export default async function EngagementDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let engagement;
  let events;

  try {
    [engagement, events] = await Promise.all([
      getEngagementById(id),
      getTimelineEvents(id),
    ]);
  } catch {
    notFound();
  }

  return (
    <div>
      <Link
        href="/pipeline"
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Pipeline
      </Link>

      <EngagementDetail engagement={engagement} events={events} />
    </div>
  );
}
