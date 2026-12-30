const asyncHandler = require("express-async-handler");
const eventService = require("../services/eventService");

const ensureEventOwnership = (event, user) => {
  if (!event) {
    return { status: 404, message: "Event not found" };
  }

  if (
    user.role !== "admin" &&
    event.createdBy &&
    event.createdBy._id.toString() !== user.id.toString()
  ) {
    return { status: 403, message: "Not authorized to access this event" };
  }

  return null;
};

const validateEventPayload = ({ title, startDate, endDate }) => {
  if (!title || !startDate || !endDate) {
    return "Title, start date, and end date are required";
  }

  if (new Date(endDate) < new Date(startDate)) {
    return "End date cannot be earlier than start date";
  }

  return null;
};

const toEventResponse = (event) => ({
  id: event._id,
  title: event.title,
  description: event.description,
  start: event.startDate,
  end: event.endDate,
  allDay: event.allDay,
  extendedProps: {
    calendar: event.color,
    description: event.description,
    createdBy: event.createdBy,
  },
});

const getEvents = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role !== "admin") {
    filter.createdBy = req.user.id;
  }

  const items = await eventService.listEvents(filter, {
    sort: req.query.sort || "startDate",
    limit: Number(req.query.limit) || 500,
  });

  res.json({ items: items.map(toEventResponse) });
});

const getEvent = asyncHandler(async (req, res) => {
  const event = await eventService.getEventById(req.params.id);
  const accessError = ensureEventOwnership(event, req.user);

  if (accessError) {
    res.status(accessError.status);
    throw new Error(accessError.message);
  }

  res.json(toEventResponse(event));
});

const createEvent = asyncHandler(async (req, res) => {
  const validationMessage = validateEventPayload(req.body);
  if (validationMessage) {
    res.status(400);
    throw new Error(validationMessage);
  }

  const created = await eventService.createEvent({
    title: req.body.title.trim(),
    description: req.body.description?.trim() || "",
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    color: req.body.color || "Primary",
    allDay: req.body.allDay !== false,
    createdBy: req.user.id,
  });

  const event = await eventService.getEventById(created._id);
  res.status(201).json(toEventResponse(event));
});

const updateEvent = asyncHandler(async (req, res) => {
  const existing = await eventService.getEventById(req.params.id);
  const accessError = ensureEventOwnership(existing, req.user);

  if (accessError) {
    res.status(accessError.status);
    throw new Error(accessError.message);
  }

  const nextPayload = {
    title: req.body.title ?? existing.title,
    startDate: req.body.startDate ?? existing.startDate,
    endDate: req.body.endDate ?? existing.endDate,
  };

  const validationMessage = validateEventPayload(nextPayload);
  if (validationMessage) {
    res.status(400);
    throw new Error(validationMessage);
  }

  const updated = await eventService.updateEvent(req.params.id, {
    title:
      typeof req.body.title === "string"
        ? req.body.title.trim()
        : existing.title,
    description:
      typeof req.body.description === "string"
        ? req.body.description.trim()
        : existing.description,
    startDate: nextPayload.startDate,
    endDate: nextPayload.endDate,
    color: req.body.color || existing.color,
    allDay:
      typeof req.body.allDay === "boolean" ? req.body.allDay : existing.allDay,
  });

  res.json(toEventResponse(updated));
});

const deleteEvent = asyncHandler(async (req, res) => {
  const existing = await eventService.getEventById(req.params.id);
  const accessError = ensureEventOwnership(existing, req.user);

  if (accessError) {
    res.status(accessError.status);
    throw new Error(accessError.message);
  }

  await eventService.deleteEvent(req.params.id);
  res.json({ message: "Event deleted successfully" });
});

module.exports = {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
};
