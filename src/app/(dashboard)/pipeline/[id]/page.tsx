import Link from "next/link";
import { notFound } from "next/navigation";
import { getEngagementById, getTimelineEvents } from "@/lib/pipeline/queries";
import { getEngagementImages, getImageCount } from "@/lib/images/queries";
import { getTransactions, getEngagementFinancials } from "@/lib/financials/queries";
import { getCurrentUser } from "@/lib/auth/roles";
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
  let images;
  let imageCount;
  let transactions;
  let financials;
  let user;

  try {
    [engagement, events, images, imageCount, transactions, financials, user] =
      await Promise.all([
        getEngagementById(id),
        getTimelineEvents(id),
        getEngagementImages(id),
        getImageCount(id),
        getTransactions(id),
        getEngagementFinancials(id),
        getCurrentUser(),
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

      <EngagementDetail
        engagement={engagement}
        events={events}
        images={images}
        imageCount={imageCount}
        transactions={transactions}
        financials={financials}
        userRole={user?.role ?? "team_member"}
      />
    </div>
  );
}
