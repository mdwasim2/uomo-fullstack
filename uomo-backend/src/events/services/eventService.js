const Event = require("../../models/eventModel");

const listEvents = async (filter = {}, options = {}) => {
  const { sort = "startDate", limit = 500 } = options;

  return Event.find(filter)
    .sort(sort)
    .limit(limit)
    .populate("createdBy", "name email role")
    .lean();
};

const getEventById = async (id) =>
  Event.findById(id).populate("createdBy", "name email role").lean();

const createEvent = async (payload) => Event.create(payload);

const updateEvent = async (id, payload) =>
  Event.findByIdAndUpdate(id, payload, {
    returnDocument: "after",
    runValidators: true,
  })
    .populate("createdBy", "name email role")
    .lean();

const deleteEvent = async (id) => Event.findByIdAndDelete(id).lean();

module.exports = {
  listEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
};
