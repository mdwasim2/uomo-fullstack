import { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import { Dialog } from "../components/Dialog";
import {
  Button,
  Card,
  Input,
  PageHeader,
  Select,
  Textarea,
} from "../components/ui";
import { api } from "../lib/api";
import { useAction, useList } from "../lib/hooks";

type ApiEvent = {
  id: string;
  title: string;
  description?: string;
  start: string;
  end?: string;
  extendedProps?: { calendar?: string };
};
type Form = {
  id?: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  color: string;
};

const COLORS: Record<
  string,
  [label: string, background: string, text: string]
> = {
  Primary: ["Neutral", "var(--raised)", "var(--ink)"],
  Success: ["Green", "var(--good-soft)", "var(--good)"],
  Warning: ["Amber", "var(--warn-soft)", "var(--warn)"],
  Danger: ["Red", "var(--bad-soft)", "var(--bad)"],
};
const day = (value: string) => value.slice(0, 10);
/** FullCalendar treats the end of an all-day event as the day after it. */
const shift = (value: string, days: number) =>
  new Date(Date.parse(day(value)) + days * 86400000).toISOString().slice(0, 10);

export default function Calendar() {
  const query = useList<ApiEvent & { _id: string }>("/events", { limit: 500 });
  const [form, setForm] = useState<Form | null>(null);
  const options = { refresh: ["/events"], onDone: () => setForm(null) };
  const save = useAction(
    ({ id, ...body }: Form) =>
      id
        ? api.put(`/events/${id}`, body)
        : api.post("/events", { ...body, allDay: true }),
    { ...options, done: "Event saved" },
  );
  const remove = useAction((id: string) => api.delete(`/events/${id}`), {
    ...options,
    done: "Event deleted",
  });
  const blank = (start: string, end = start): Form => ({
    title: "",
    description: "",
    startDate: start,
    endDate: end,
    color: "Primary",
  });
  const today = new Date();
  const isSmall = window.innerWidth < 640;

  return (
    <>
      <PageHeader
        title="Calendar"
        description="Sales, launches and deliveries to plan around"
        actions={
          <Button
            variant="primary"
            onClick={() =>
              setForm(
                blank(
                  new Date(today.getTime() - today.getTimezoneOffset() * 60000)
                    .toISOString()
                    .slice(0, 10),
                ),
              )
            }
          >
            Add event
          </Button>
        }
      />
      <Card>
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin, listPlugin]}
          initialView={isSmall ? "listMonth" : "dayGridMonth"}
          height="auto"
          selectable
          dayMaxEvents={3}
          headerToolbar={{
            left: "title",
            right: "today prev,next dayGridMonth,listMonth",
          }}
          buttonText={{ today: "Today", month: "Month", list: "List" }}
          noEventsText="Nothing planned this month"
          events={(query.data?.items || []).map((item) => {
            const [, backgroundColor, textColor] =
              COLORS[item.extendedProps?.calendar || "Primary"] ||
              COLORS.Primary;
            return {
              id: item.id,
              title: item.title,
              start: day(item.start),
              end: shift(item.end || item.start, 1),
              allDay: true,
              backgroundColor,
              borderColor: backgroundColor,
              textColor,
            };
          })}
          select={({ startStr, endStr }) =>
            setForm(blank(startStr, shift(endStr, -1)))
          }
          eventClick={({ event }) => {
            const item = query.data?.items.find(
              (other) => other.id === event.id,
            );
            if (!item) return;
            setForm({
              id: item.id,
              title: item.title,
              description: item.description || "",
              startDate: day(item.start),
              endDate: day(item.end || item.start),
              color: item.extendedProps?.calendar || "Primary",
            });
          }}
        />
      </Card>
      {form && (
        <Dialog
          title={form.id ? "Edit event" : "Add event"}
          onClose={() => setForm(null)}
          onSubmit={() => save.mutate(form)}
          footer={
            <>
              {form.id && (
                <Button
                  variant="danger"
                  className="mr-auto"
                  busy={remove.isPending}
                  onClick={() => remove.mutate(form.id!)}
                >
                  Delete
                </Button>
              )}
              <Button onClick={() => setForm(null)}>Cancel</Button>
              <Button type="submit" variant="primary" busy={save.isPending}>
                Save
              </Button>
            </>
          }
        >
          <div className="grid grid-cols-2 gap-x-3 gap-y-4">
            <Input
              label="Title"
              className="col-span-2"
              required
              value={form.title}
              onChange={(event) =>
                setForm({ ...form, title: event.target.value })
              }
            />
            <Input
              label="First day"
              type="date"
              required
              value={form.startDate}
              onChange={(event) =>
                setForm({ ...form, startDate: event.target.value })
              }
            />
            <Input
              label="Last day"
              type="date"
              required
              min={form.startDate}
              value={form.endDate}
              onChange={(event) =>
                setForm({ ...form, endDate: event.target.value })
              }
            />
            <Select
              label="Color"
              className="col-span-2"
              value={form.color}
              onChange={(event) =>
                setForm({ ...form, color: event.target.value })
              }
              options={Object.entries(COLORS).map(([value, [name]]) => ({
                value,
                label: name,
              }))}
            />
            <Textarea
              label="Notes"
              className="col-span-2"
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
            />
          </div>
        </Dialog>
      )}
    </>
  );
}
