import { useEffect, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { EventInput, DateSelectArg, EventClickArg } from "@fullcalendar/core";
import { Modal } from "../components/ui/modal";
import { useModal } from "../hooks/useModal";
import PageMeta from "../components/common/PageMeta";
import { eventsApi } from "../utils/apiClient";

interface CalendarEvent extends EventInput {
  id: string;
  description?: string;
  extendedProps: {
    calendar: string;
    description?: string;
    sourceEndDate?: string;
  };
}

type ApiCalendarEvent = {
  id: string;
  title: string;
  description?: string;
  start: string;
  end?: string;
  allDay?: boolean;
  extendedProps?: {
    calendar?: string;
    description?: string;
  };
};

const DEFAULT_EVENT_LEVEL = "Primary";

const formatDateOnly = (value?: string | Date | null) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getUTCFullYear();
  const month = `${date.getUTCMonth() + 1}`.padStart(2, "0");
  const day = `${date.getUTCDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const shiftDateByDays = (value: string, days: number) => {
  if (!value) {
    return "";
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);

  return formatDateOnly(date);
};

const toCalendarEvent = (event: ApiCalendarEvent): CalendarEvent => {
  const startDate = formatDateOnly(event.start);
  const sourceEndDate = formatDateOnly(event.end || event.start);

  return {
    id: event.id,
    title: event.title,
    start: startDate,
    end:
      event.allDay === false
        ? sourceEndDate
        : shiftDateByDays(sourceEndDate, 1),
    allDay: event.allDay !== false,
    description: event.description || "",
    extendedProps: {
      calendar: event.extendedProps?.calendar || DEFAULT_EVENT_LEVEL,
      description: event.extendedProps?.description || event.description || "",
      sourceEndDate,
    },
  };
};

const Calendar: React.FC = () => {
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(
    null,
  );
  const [eventTitle, setEventTitle] = useState("");
  const [eventStartDate, setEventStartDate] = useState("");
  const [eventEndDate, setEventEndDate] = useState("");
  const [eventLevel, setEventLevel] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const calendarRef = useRef<FullCalendar>(null);
  const { isOpen, openModal, closeModal } = useModal();

  const calendarsEvents = {
    Danger: "danger",
    Success: "success",
    Primary: "primary",
    Warning: "warning",
  };

  const loadEvents = async () => {
    try {
      setIsLoading(true);
      setError("");
      const result = await eventsApi.getAll({ limit: 500 });
      setEvents((result?.items ?? []).map(toCalendarEvent));
    } catch (err: any) {
      setError(err?.message || "Unable to load calendar events");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    if (!message && !error) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setMessage("");
      setError("");
    }, 3500);

    return () => window.clearTimeout(timeoutId);
  }, [message, error]);

  const handleCloseModal = () => {
    closeModal();
    resetModalFields();
  };

  const openCreateModal = () => {
    resetModalFields();
    openModal();
  };

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    resetModalFields();
    setEventStartDate(selectInfo.startStr);
    setEventEndDate(
      selectInfo.endStr
        ? shiftDateByDays(selectInfo.endStr, -1)
        : selectInfo.startStr,
    );
    openModal();
    selectInfo.view.calendar.unselect();
  };

  const handleEventClick = (clickInfo: EventClickArg) => {
    const event = clickInfo.event;
    setSelectedEvent(event as unknown as CalendarEvent);
    setEventTitle(event.title);
    setEventStartDate(formatDateOnly(event.start) || "");
    setEventEndDate(
      event.extendedProps.sourceEndDate ||
        shiftDateByDays(
          formatDateOnly(event.end) || formatDateOnly(event.start),
          -1,
        ) ||
        formatDateOnly(event.start) ||
        "",
    );
    setEventLevel(event.extendedProps.calendar || DEFAULT_EVENT_LEVEL);
    setEventDescription(event.extendedProps.description || "");
    openModal();
  };

  const handleAddOrUpdateEvent = async () => {
    if (!eventTitle.trim() || !eventStartDate || !eventEndDate || !eventLevel) {
      setError("Title, color, start date, and end date are required");
      return;
    }

    if (eventEndDate < eventStartDate) {
      setError("End date cannot be earlier than start date");
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      setMessage("");

      const payload = {
        title: eventTitle.trim(),
        description: eventDescription.trim(),
        startDate: eventStartDate,
        endDate: eventEndDate,
        color: eventLevel,
        allDay: true,
      };

      if (selectedEvent?.id) {
        await eventsApi.update(selectedEvent.id, payload);
        setMessage("Event updated successfully");
      } else {
        await eventsApi.create(payload);
        setMessage("Event created successfully");
      }

      await loadEvents();
      handleCloseModal();
    } catch (err: any) {
      setError(err?.message || "Failed to save event");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!selectedEvent?.id) {
      return;
    }

    try {
      const shouldDelete = window.confirm(
        `Delete event "${selectedEvent.title}"? This action cannot be undone.`,
      );

      if (!shouldDelete) {
        return;
      }

      setIsSaving(true);
      setError("");
      setMessage("");
      await eventsApi.delete(selectedEvent.id);
      setMessage("Event deleted successfully");
      await loadEvents();
      handleCloseModal();
    } catch (err: any) {
      setError(err?.message || "Failed to delete event");
    } finally {
      setIsSaving(false);
    }
  };

  const resetModalFields = () => {
    setEventTitle("");
    setEventStartDate("");
    setEventEndDate("");
    setEventLevel(DEFAULT_EVENT_LEVEL);
    setEventDescription("");
    setSelectedEvent(null);
  };

  return (
    <>
      <PageMeta
        title="Event Calendar | Uomo Dashboard"
        description="Create and manage dashboard events"
      />
      <div className="space-y-4">
        {message && (
          <div className="rounded-md bg-green-100 p-3 text-green-800">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-red-100 p-3 text-red-800">{error}</div>
        )}
      </div>
      <div className="rounded-2xl border  border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="custom-calendar">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: "prev,next addEventButton",
              center: "title",
              right: "dayGridMonth,timeGridWeek,timeGridDay",
            }}
            events={events}
            selectable={true}
            select={handleDateSelect}
            eventClick={handleEventClick}
            eventContent={renderEventContent}
            customButtons={{
              addEventButton: {
                text: "Add Event +",
                click: openCreateModal,
              },
            }}
          />
        </div>
        {isLoading && (
          <div className="border-t border-gray-200 px-6 py-3 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
            Loading events...
          </div>
        )}
        <Modal
          isOpen={isOpen}
          onClose={handleCloseModal}
          className="max-w-[700px] p-6 lg:p-10"
        >
          <div className="flex flex-col px-2 overflow-y-auto custom-scrollbar">
            <div>
              <h5 className="mb-2 font-semibold text-gray-800 modal-title text-theme-xl dark:text-white/90 lg:text-2xl">
                {selectedEvent ? "Edit Event" : "Add Event"}
              </h5>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Plan your next big moment: schedule or edit an event to stay on
                track
              </p>
              <div className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600 dark:bg-gray-900 dark:text-gray-300">
                {selectedEvent
                  ? "Update the event details below, then save your changes."
                  : "Pick a title, color, and date range to add a new event."}
              </div>
            </div>
            <div className="mt-8">
              <div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                    Event Title
                  </label>
                  <input
                    id="event-title"
                    type="text"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    placeholder="Enter event title"
                    className="dark:bg-dark-900 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                  />
                </div>
              </div>
              <div className="mt-6">
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                  Description
                </label>
                <textarea
                  id="event-description"
                  value={eventDescription}
                  onChange={(e) => setEventDescription(e.target.value)}
                  rows={3}
                  placeholder="Add notes or agenda for this event"
                  className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                />
              </div>
              <div className="mt-6">
                <label className="block mb-4 text-sm font-medium text-gray-700 dark:text-gray-400">
                  Event Color
                </label>
                <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                  {Object.entries(calendarsEvents).map(([key, value]) => (
                    <div key={key} className="n-chk">
                      <div
                        className={`form-check form-check-${value} form-check-inline`}
                      >
                        <label
                          className="flex items-center text-sm text-gray-700 form-check-label dark:text-gray-400"
                          htmlFor={`modal${key}`}
                        >
                          <span className="relative">
                            <input
                              className="sr-only form-check-input"
                              type="radio"
                              name="event-level"
                              value={key}
                              id={`modal${key}`}
                              checked={eventLevel === key}
                              onChange={() => setEventLevel(key)}
                            />
                            <span className="flex items-center justify-center w-5 h-5 mr-2 border border-gray-300 rounded-full box dark:border-gray-700">
                              <span
                                className={`h-2 w-2 rounded-full bg-white ${
                                  eventLevel === key ? "block" : "hidden"
                                }`}
                              ></span>
                            </span>
                          </span>
                          {key}
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                  Enter Start Date
                </label>
                <div className="relative">
                  <input
                    id="event-start-date"
                    type="date"
                    value={eventStartDate}
                    onChange={(e) => setEventStartDate(e.target.value)}
                    className="dark:bg-dark-900 h-11 w-full appearance-none rounded-lg border border-gray-300 bg-transparent bg-none px-4 py-2.5 pl-4 pr-11 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                  Enter End Date
                </label>
                <div className="relative">
                  <input
                    id="event-end-date"
                    type="date"
                    value={eventEndDate}
                    onChange={(e) => setEventEndDate(e.target.value)}
                    className="dark:bg-dark-900 h-11 w-full appearance-none rounded-lg border border-gray-300 bg-transparent bg-none px-4 py-2.5 pl-4 pr-11 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                  />
                </div>
              </div>
              <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
                {eventStartDate && eventEndDate
                  ? `Scheduled from ${eventStartDate} to ${eventEndDate}`
                  : "Choose a start and end date for this event."}
              </div>
            </div>
            <div className="flex items-center gap-3 mt-6 modal-footer sm:justify-end">
              <button
                onClick={handleCloseModal}
                type="button"
                disabled={isSaving}
                className="flex w-full justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] sm:w-auto"
              >
                Close
              </button>
              {selectedEvent && (
                <button
                  onClick={handleDeleteEvent}
                  type="button"
                  disabled={isSaving}
                  className="flex w-full justify-center rounded-lg bg-red-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-600 sm:w-auto"
                >
                  Delete Event
                </button>
              )}
              <button
                onClick={handleAddOrUpdateEvent}
                type="button"
                disabled={isSaving}
                className="btn btn-success btn-update-event flex w-full justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 sm:w-auto"
              >
                {isSaving
                  ? "Saving..."
                  : selectedEvent
                    ? "Update Changes"
                    : "Add Event"}
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </>
  );
};

const renderEventContent = (eventInfo: any) => {
  const colorClass = `fc-bg-${(eventInfo.event.extendedProps.calendar || "primary").toLowerCase()}`;
  return (
    <div
      className={`event-fc-color flex fc-event-main ${colorClass} p-1 rounded-sm`}
    >
      <div className="fc-daygrid-event-dot"></div>
      <div className="fc-event-time">{eventInfo.timeText}</div>
      <div className="fc-event-title">{eventInfo.event.title}</div>
    </div>
  );
};

export default Calendar;
