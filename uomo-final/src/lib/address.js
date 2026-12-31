import { z } from "zod";

export const DISTRICTS = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chapainawabganj",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokati",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
];

const text = z.string().trim();

export const addressSchema = z.object({
  firstName: text.min(1, "Enter a first name"),
  lastName: text,
  company: text,
  streetAddress: text.min(1, "Enter the house, road and area"),
  streetAddress2: text,
  city: text,
  province: text.min(1, "Choose a district"),
  postcode: text,
  phone: text.regex(/^\+?[\d\s-]{8,16}$/, "Enter a full phone number"),
  email: z.union([z.literal(""), z.email("Check this email address")]),
});

const district = (value) =>
  DISTRICTS.find((name) => name.toLowerCase() === value?.toLowerCase()) || "";

/** Saved addresses say state and postalCode where orders say province and postcode. */
export const fromSavedAddress = (saved, user) => ({
  firstName: saved?.firstName || user?.name?.split(" ")[0] || "",
  lastName: saved?.lastName || user?.name?.split(" ").slice(1).join(" ") || "",
  company: saved?.company || "",
  streetAddress: saved?.streetAddress || user?.addressLine1 || "",
  streetAddress2: saved?.streetAddress2 || user?.addressLine2 || "",
  city: saved?.city || user?.city || "",
  province: district(saved?.state || user?.state),
  postcode: saved?.postalCode || user?.postalCode || "",
  phone: saved?.phone || user?.phone || "",
  email: saved?.email || user?.email || "",
});

export const toSavedAddress = ({ province, postcode, ...address }) => ({
  ...address,
  state: province,
  postalCode: postcode,
  country: "BD",
});

/** Printed lines of an order's or a saved address. */
export const addressLines = (address) =>
  [
    [address?.firstName, address?.lastName].filter(Boolean).join(" "),
    address?.company,
    [address?.streetAddress, address?.streetAddress2]
      .filter(Boolean)
      .join(", "),
    [
      address?.city,
      address?.province || address?.state,
      address?.postcode || address?.postalCode,
    ]
      .filter(Boolean)
      .join(", "),
    address?.phone,
    address?.email,
  ].filter(Boolean);
