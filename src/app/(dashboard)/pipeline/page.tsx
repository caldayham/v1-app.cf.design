import { getEngagementsWithContacts } from "@/lib/pipeline/queries";
import { KanbanBoard } from "@/components/pipeline/kanban-board";

export default async function PipelinePage() {
  const engagements = await getEngagementsWithContacts();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Pipeline</h1>
      <KanbanBoard engagements={engagements} />
    </div>
  );
}
