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

const quietly = async (action) => {
  try {
    await action();
  } catch (error) {
    console.error("Notification failed:", error.message);
  }
};

/** Notify again about the same thing: one notice, newest and unread. */
const renotify = (payload) =>
  quietly(async () => {
    await Notification.deleteMany({ key: payload.key });
    await Notification.create(payload);
  });

/** Correct a notice without making it unread again. */
const amendNotice = (key, changes) =>
  quietly(() => Notification.updateMany({ key }, { $set: changes }));

const removeNotice = (key) =>
  quietly(() => Notification.deleteMany({ key }));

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

module.exports = {
  notify,
  renotify,
  amendNotice,
  removeNotice,
  listNotifications,
  markRead,
};
