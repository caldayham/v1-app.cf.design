"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { Pencil } from "lucide-react";
import { updateContact } from "@/app/(dashboard)/pipeline/actions";

interface ContactEditorProps {
  contact: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
  };
  engagementId: string;
}

interface InlineFieldProps {
  label: string;
  value: string | null;
  field: string;
  contactId: string;
  engagementId: string;
  placeholder: string;
}

function InlineField({
  label,
  value,
  field,
  contactId,
  engagementId,
  placeholder,
}: InlineFieldProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value ?? "");
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  function handleSave() {
    setEditing(false);
    if (draft !== (value ?? "")) {
      startTransition(async () => {
        await updateContact(contactId, engagementId, field, draft);
      });
    }
  }

  function handleCancel() {
    setDraft(value ?? "");
    setEditing(false);
  }

  return (
    <div className="border-b border-gray-100 py-2 last:border-b-0">
      <label className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </label>
      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={handleSave}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSave();
            if (e.key === "Escape") handleCancel();
          }}
          className="mt-0.5 block w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      ) : (
        <div
          className="group mt-0.5 flex cursor-pointer items-center gap-1"
          onClick={() => setEditing(true)}
        >
          <span className={`text-sm ${value ? "text-gray-700" : "text-gray-400 italic"}`}>
            {value || placeholder}
          </span>
          <Pencil className="h-3 w-3 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100" />
          {isPending && (
            <span className="text-xs text-gray-400">Saving...</span>
          )}
        </div>
      )}
    </div>
  );
}

export function ContactEditor({ contact, engagementId }: ContactEditorProps) {
  return (
    <div>
      <InlineField
        label="Name"
        value={contact.name}
        field="name"
        contactId={contact.id}
        engagementId={engagementId}
        placeholder="Add name..."
      />
      <InlineField
        label="Email"
        value={contact.email}
        field="email"
        contactId={contact.id}
        engagementId={engagementId}
        placeholder="Add email..."
      />
      <InlineField
        label="Phone"
        value={contact.phone}
        field="phone"
        contactId={contact.id}
        engagementId={engagementId}
        placeholder="Add phone..."
      />
      <InlineField
        label="Address"
        value={contact.address}
        field="address"
        contactId={contact.id}
        engagementId={engagementId}
        placeholder="Add address..."
      />
    </div>
  );
}
