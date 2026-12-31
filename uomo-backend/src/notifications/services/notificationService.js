const Notification = require("../../models/notificationModel");
const { ALL_PERMISSIONS, hasPermission } = require("../../utils/permissions");

/** Record an event for the dashboard. Never fails the action that caused it. */
const notify = async (payload) => {
  try {
    await Notification.create(payload);
  } catch (error) {
    console.error("Notification failed:", error.message);
  }
};

const visibleTo = (user) => ({
  permission: {
    $in: ALL_PERMISSIONS.filter((key) => hasPermission(user, key)),
  },
});

const listNotifications = async (user, { limit = 20 } = {}) => {
  const filter = visibleTo(user);
  const [items, unread] = await Promise.all([
    Notification.find(filter).sort("-createdAt").limit(limit).lean(),
    Notification.countDocuments({ ...filter, readBy: { $ne: user.id } }),
  ]);
  return {
    items: items.map(({ readBy, ...item }) => ({
      ...item,
      isRead: readBy.some((id) => String(id) === String(user.id)),
    })),
    unread,
  };
};

const markRead = async (user, ids) =>
  Notification.updateMany(
    { ...visibleTo(user), ...(ids?.length ? { _id: { $in: ids } } : {}) },
    { $addToSet: { readBy: user.id } },
  );

module.exports = { notify, listNotifications, markRead };
