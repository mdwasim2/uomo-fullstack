import { CrudPage } from "../../components/CrudPage";
import { Status, Thumb } from "../../components/ui";

type Partner = {
  _id: string;
  name: string;
  website?: string;
  logoUrl: string;
  displayOrder: number;
  isActive: boolean;
};

export default function Partners() {
  return (
    <CrudPage<Partner>
      live
      title="Partners"
      description="Logos for the partner section of the homepage and the about page"
      noun="partner"
      url="/partner-companies"
      listUrl="/partner-companies/admin/all"
      emptyText="Only add companies that agreed to be shown."
      newItem={{ name: "", displayOrder: 0, isActive: true }}
      toForm={(row) => ({
        name: row.name,
        website: row.website || "",
        logo: row.logoUrl,
        displayOrder: row.displayOrder,
        isActive: row.isActive,
      })}
      fields={[
        { name: "name", label: "Name", required: true },
        { name: "logo", label: "Logo", type: "image" },
        {
          name: "website",
          label: "Website",
          type: "url",
          placeholder: "https://",
        },
        {
          name: "displayOrder",
          label: "Position",
          type: "number",
          required: true,
        },
        { name: "isActive", label: "Show in the store", type: "switch" },
      ]}
      columns={[
        {
          key: "name",
          label: "Partner",
          render: (row) => (
            <span className="flex items-center gap-3">
              <Thumb src={row.logoUrl} />
              {row.name}
            </span>
          ),
        },
        { key: "site", label: "Website", render: (row) => row.website || "–" },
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
