/**
 * Outlines for the pages most stores need. The parts in brackets are for the
 * owner to fill in; nothing here states a policy on their behalf.
 */
const ask = (heading: string, prompt: string) =>
  `<h2>${heading}</h2><p>[${prompt}]</p>`;

export const TEMPLATES = [
  {
    slug: "about",
    title: "About us",
    content:
      ask("Our story", "How and why the store started") +
      ask("What we make", "What you sell and what makes it different") +
      ask("Who we are", "The people behind the store"),
  },
  {
    slug: "privacy",
    title: "Privacy policy",
    content:
      ask(
        "What we collect",
        "For example name, phone, email, address and order history",
      ) +
      ask("Why we collect it", "How each kind of information is used") +
      ask(
        "Who we share it with",
        "Couriers, payment providers and any others by name",
      ) +
      ask("How long we keep it", "Your retention period") +
      ask(
        "Your choices",
        "How customers can see, correct or delete their information",
      ) +
      ask("Contact", "Who to write to about privacy"),
  },
  {
    slug: "terms",
    title: "Terms and conditions",
    content:
      ask("Orders", "When an order is accepted, and when you may cancel it") +
      ask(
        "Prices and payment",
        "Currency, taxes and accepted payment methods",
      ) +
      ask("Delivery", "Link to your shipping policy") +
      ask("Returns", "Link to your returns policy") +
      ask("Liability and law", "Ask a lawyer to complete this part"),
  },
  {
    slug: "shipping",
    title: "Shipping policy",
    content:
      ask("Where we deliver", "Areas you serve") +
      ask("Delivery time", "Days inside and outside Dhaka") +
      ask("Delivery charge", "Your charges and any free delivery threshold") +
      ask("Late or missing parcels", "What the customer should do"),
  },
  {
    slug: "returns",
    title: "Returns and refunds",
    content:
      ask("What can be returned", "Conditions and any exceptions") +
      ask("How long you have", "Number of days after delivery") +
      ask(
        "How to return an item",
        "Steps to follow and who pays for delivery",
      ) +
      ask("Refunds", "How and when money is returned"),
  },
];
