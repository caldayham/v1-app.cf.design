"use client";

import { useState } from "react";
import { createCaseStudy } from "@/app/(dashboard)/case-studies/actions";
import { Button } from "@/components/ui/button";

interface CreateCaseStudyFormProps {
  engagements: { id: string; client_name: string }[];
}

export function CreateCaseStudyForm({
  engagements,
}: CreateCaseStudyFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const engagementId = formData.get("engagementId") as string;
    const title = formData.get("title") as string;

    if (!engagementId || !title) {
      setIsSubmitting(false);
      return;
    }

    try {
      await createCaseStudy(engagementId, title);
    } catch {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="engagementId"
          className="mb-1 block text-sm font-medium"
        >
          Engagement
        </label>
        <select
          id="engagementId"
          name="engagementId"
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Select an engagement...</option>
          {engagements.map((eng) => (
            <option key={eng.id} value={eng.id}>
              {eng.client_name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium">
          Case Study Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          placeholder="Case Study Title"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Creating..." : "Create Case Study"}
      </Button>
    </form>
  );
}
