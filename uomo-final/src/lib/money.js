/**
 * "BDT 1,250", or "-BDT 1,250". Written out because creating an
 * Intl.NumberFormat takes long enough on a phone to delay the first tap.
 */
export const formatBDT = (value) => {
  const amount = Number(value || 0);
  const digits = String(Math.round(Math.abs(amount))).replace(
    /\B(?=(\d{3})+$)/g,
    ",",
  );
  return `${amount < 0 ? "-" : ""}BDT\u00a0${digits}`;
};
