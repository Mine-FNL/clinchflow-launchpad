"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/confirm-button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/toast";
import { formatDate } from "@/lib/utils";

import {
  addTagsToContactsBulk,
  deleteContact,
  deleteContactsBulk,
  setContactTags,
} from "./actions";

interface ContactRow {
  id: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  status: string;
  tags: string[] | null;
  created_at: string;
}

export function ContactsTable({ rows }: { rows: ContactRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [tagDraft, setTagDraft] = useState("");
  const [tagPending, setTagPending] = useState(false);

  const allSelected = useMemo(
    () => rows.length > 0 && rows.every((r) => selected.has(r.id)),
    [rows, selected],
  );
  const someSelected = !allSelected && selected.size > 0;
  const selectedCount = selected.size;

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(rows.map((r) => r.id)));
    }
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleBulkDelete() {
    const ids = Array.from(selected);
    if (ids.length === 0) return { ok: false, error: "Nothing selected." };
    const formData = new FormData();
    for (const id of ids) formData.append("ids", id);
    const result = await deleteContactsBulk(formData);
    if (result.ok) {
      toast({ description: `Deleted ${result.inserted ?? ids.length} contacts.` });
      setSelected(new Set());
      router.refresh();
    }
    return result;
  }

  async function handleBulkTag() {
    const ids = Array.from(selected);
    if (ids.length === 0 || tagDraft.trim() === "") return;
    setTagPending(true);
    const formData = new FormData();
    for (const id of ids) formData.append("ids", id);
    formData.set("tags", tagDraft);
    const result = await addTagsToContactsBulk(formData);
    setTagPending(false);
    if (!result.ok) {
      toast({
        description: result.error ?? "Couldn't add tags.",
        variant: "destructive",
      });
      return;
    }
    toast({
      description: `Tagged ${result.inserted ?? ids.length} ${
        (result.inserted ?? ids.length) === 1 ? "contact" : "contacts"
      }.`,
    });
    setTagDraft("");
    setSelected(new Set());
    router.refresh();
  }

  async function handleSingleDelete(id: string) {
    const formData = new FormData();
    formData.set("id", id);
    const result = await deleteContact(formData);
    if (result.ok) {
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      router.refresh();
    }
    return result;
  }

  return (
    <div className="space-y-2">
      {selectedCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border bg-card px-4 py-2 text-sm">
          <span>
            {selectedCount} {selectedCount === 1 ? "contact" : "contacts"} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              value={tagDraft}
              onChange={(event) => setTagDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !tagPending) {
                  event.preventDefault();
                  void handleBulkTag();
                }
              }}
              placeholder="vip, qatar"
              disabled={tagPending}
              className="h-8 w-40 text-xs"
              aria-label="Tags to add to selected contacts"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={handleBulkTag}
              disabled={tagPending || tagDraft.trim() === ""}
            >
              {tagPending ? "Tagging…" : "Add tags"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
              Clear
            </Button>
            <ConfirmButton
              label={`Delete ${selectedCount}`}
              confirmLabel="Confirm bulk delete"
              pendingLabel="Deleting…"
              variant="destructive"
              onConfirm={handleBulkDelete}
            />
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-lg border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  aria-label="Select all on this page"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected;
                  }}
                  onChange={toggleAll}
                  className="h-4 w-4 cursor-pointer accent-primary"
                />
              </th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Tags</th>
              <th className="px-4 py-3">Added</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((c) => {
              const isSelected = selected.has(c.id);
              return (
                <tr key={c.id} className={isSelected ? "bg-primary/5" : undefined}>
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Select ${c.email ?? c.id}`}
                      checked={isSelected}
                      onChange={() => toggleOne(c.id)}
                      className="h-4 w-4 cursor-pointer accent-primary"
                    />
                  </td>
                  <td className="px-4 py-3 font-medium">{c.email ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {[c.first_name, c.last_name].filter(Boolean).join(" ") || "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{c.company ?? "—"}</td>
                  <td className="px-4 py-3 capitalize text-muted-foreground">{c.status}</td>
                  <td className="px-4 py-3">
                    <TagCell contactId={c.id} initialTags={c.tags ?? []} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(c.created_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <ConfirmButton
                      label="Delete"
                      confirmLabel="Confirm delete"
                      pendingLabel="…"
                      onConfirm={() => handleSingleDelete(c.id)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TagCell({ contactId, initialTags }: { contactId: string; initialTags: string[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [tags, setTagsState] = useState(initialTags);
  const [pending, setPending] = useState(false);

  async function save(raw: string) {
    setPending(true);
    const formData = new FormData();
    formData.set("id", contactId);
    formData.set("tags", raw);
    const result = await setContactTags(formData);
    setPending(false);
    if (!result.ok) {
      toast({
        description: result.error ?? "Couldn't save tags.",
        variant: "destructive",
      });
      return;
    }
    setTagsState(
      Array.from(
        new Set(
          raw
            .split(/[,\s]+/)
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean),
        ),
      ),
    );
    setEditing(false);
    router.refresh();
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="flex flex-wrap items-center gap-1 rounded-md text-start text-xs text-muted-foreground hover:text-foreground"
      >
        {tags.length === 0 ? (
          <span className="italic">add tags</span>
        ) : (
          tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground"
            >
              {tag}
            </span>
          ))
        )}
      </button>
    );
  }

  return (
    <Input
      autoFocus
      defaultValue={tags.join(", ")}
      placeholder="vip, qatar"
      disabled={pending}
      className="h-8 text-xs"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setEditing(false);
        }
      }}
      onBlur={(event) => {
        if (pending) return;
        void save(event.currentTarget.value);
      }}
    />
  );
}
