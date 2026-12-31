import { CrudPage } from "../../components/CrudPage";
import type { FieldDef } from "../../components/Fields";
import { Status } from "../../components/ui";
import { useAuth } from "../../lib/auth";

type Store = {
  _id: string;
  name: string;
  address: string;
  city?: string;
  country?: string;
  phone?: string;
  isActive: boolean;
  isFeatured?: boolean;
  coordinates?: { lat?: number; lng?: number };
} & Record<string, unknown>;

const FIELDS: FieldDef[] = [
  { name: "name", label: "Name", required: true },
  { name: "address", label: "Address", required: true },
  { name: "city", label: "City", half: true },
  { name: "country", label: "Country", half: true },
  { name: "phone", label: "Phone", half: true },
  { name: "email", label: "Email", type: "email", half: true },
  {
    name: "workingHours",
    label: "Opening hours",
    placeholder: "10:00 to 20:00",
  },
  {
    name: "mapLink",
    label: "Map link",
    type: "url",
    placeholder: "https://maps.google.com/",
  },
  {
    name: "mapEmbedUrl",
    label: "Map embed address",
    type: "url",
    placeholder: "https://www.google.com/maps/embed",
    hint: "In Google Maps: Share, Embed a map, then the address inside src",
  },
  { name: "lat", label: "Latitude", half: true },
  { name: "lng", label: "Longitude", half: true },
  { name: "isActive", label: "Show in the store", type: "switch" },
];

export default function Stores() {
  const { isMerchant } = useAuth();
  return (
    <CrudPage<Store>
      live
      title="Store locations"
      description="Shown in the store finder"
      noun="location"
      url="/branches"
      listUrl={isMerchant ? "/branches/merchant/my-branches" : "/branches"}
      emptyText="Add the places customers can visit."
      newItem={{ name: "", address: "", country: "Bangladesh", isActive: true }}
      fields={FIELDS}
      toForm={(row) => ({
        ...Object.fromEntries(
          FIELDS.map(({ name }) => [name, row[name] ?? ""]),
        ),
        lat: row.coordinates?.lat ?? "",
        lng: row.coordinates?.lng ?? "",
      })}
      toBody={({ lat, lng, ...rest }) => ({
        ...rest,
        ...(lat && lng
          ? { coordinates: { lat: Number(lat), lng: Number(lng) } }
          : {}),
      })}
      columns={[
        { key: "name", label: "Location", render: (row) => row.name },
        {
          key: "address",
          label: "Address",
          render: (row) => [row.address, row.city].filter(Boolean).join(", "),
        },
        { key: "phone", label: "Phone", render: (row) => row.phone || "–" },
        {
          key: "status",
          label: "Status",
          render: (row) => (
            <Status value={row.isActive ? "published" : "draft"}>
              {row.isActive ? "Shown" : "Hidden"}
            </Status>
          ),
        },
      ]}
    />
  );
}
