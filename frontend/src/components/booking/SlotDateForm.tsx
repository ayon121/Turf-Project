"use client";

import Form from "next/form";

// Changing the date reloads the page with ?date=2026-12-23 (a GET form, so the date is in the URL).
// scroll={false} keeps the page where it is.
export default function SlotDateForm({ turfId, date, minDate, maxDate }: { turfId: string; date: string; minDate: string; maxDate: string }) {
  return (
    <Form action={`/turfs/${turfId}`} scroll={false} className="flex items-end gap-2">
      <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
        Date
        <input
          type="date"
          name="date"
          defaultValue={date}
          min={minDate}
          max={maxDate}
          onChange={(e) => e.currentTarget.form?.requestSubmit()}
          className="rounded-md border border-gray-300 px-3 py-2 font-normal"
        />
      </label>
      <button type="submit" className="rounded-md border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50">
        Show
      </button>
    </Form>
  );
}
