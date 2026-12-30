const KEY = "uomo-last-order";

/** The order just placed, kept for this tab so guests can see it too. */
export const saveLastOrder = (order) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(order));
  } catch {
    // The confirmation page then points to order tracking instead
  }
};

export const readLastOrder = () => {
  try {
    const order = JSON.parse(sessionStorage.getItem(KEY) || "null");
    return order?._id ? order : null;
  } catch {
    return null;
  }
};
