import { CrudPage } from "../../components/CrudPage";
import { Status } from "../../components/ui";
import { plural } from "../../lib/format";

type Collection = {
  _id: string;
  title: string;
  description?: string;
  displayOrder: number;
  isHot: boolean;
  isActive: boolean;
  productIds: (string | { _id: string })[];
};
const ids = (row: Collection) =>
  row.productIds.map((item) => (typeof item === "string" ? item : item._id));

export default function Collections() {
  return (
    <CrudPage<Collection>
      live
      title="Collections"
      description="Groups of products shown on the collection page"
      noun="collection"
      url="/collection-sections"
      params={{ sort: "displayOrder" }}
      emptyText="Put products together for a season, a look or an occasion."
      newItem={{
        title: "",
        isActive: true,
        isHot: false,
        productIds: [],
        displayOrder: 0,
      }}
      toForm={(row) => ({
        title: row.title,
        description: row.description || "",
        productIds: ids(row),
        displayOrder: row.displayOrder,
        isHot: row.isHot,
        isActive: row.isActive,
      })}
      fields={[
        { name: "title", label: "Name", required: true },
        {
          name: "description",
          label: "Description",
          type: "textarea",
          required: false,
        },
        { name: "productIds", label: "Products", type: "products", max: 100 },
        {
          name: "displayOrder",
          label: "Position",
          type: "number",
          required: true,
          hint: "Lower numbers come first",
        },
        { name: "isHot", label: "Mark as popular", type: "switch" },
        { name: "isActive", label: "Show in the store", type: "switch" },
      ]}
      columns={[
        { key: "title", label: "Collection", render: (row) => row.title },
        {
          key: "products",
          label: "Products",
          render: (row) => plural(row.productIds.length, "product"),
        },
        {
          key: "order",
          label: "Position",
          desktopOnly: true,
          render: (row) => row.displayOrder,
        },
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
