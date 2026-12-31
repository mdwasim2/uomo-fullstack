import { useState } from "react";
import { Star } from "lucide-react";
import { DataTable, Filter, SearchBox, Toolbar } from "../components/DataTable";
import { Dialog, useConfirm } from "../components/Dialog";
import {
  Button,
  Card,
  Empty,
  PageHeader,
  Status,
  Switch,
  Tabs,
  Textarea,
  Thumb,
} from "../components/ui";
import { api } from "../lib/api";
import { date } from "../lib/format";
import { useAction, useList, useListState } from "../lib/hooks";

type Review = {
  _id: string;
  product?: { _id: string; name: string; images: string[] };
  reviewerName: string;
  rating: number;
  comment: string;
  isVerifiedPurchase?: boolean;
  isHidden?: boolean;
  isFeatured?: boolean;
  reply?: string;
  createdAt: string;
};

const Stars = ({ value }: { value: number }) => (
  <span role="img" aria-label={`${value} out of 5`} className="inline-flex">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        size={14}
        aria-hidden
        className={star <= value ? "fill-ink text-ink" : "text-line-strong"}
      />
    ))}
  </span>
);

export default function Reviews() {
  const { values, set, page } = useListState();
  const query = useList<Review>("/reviews", {
    state: values.state,
    rating: values.rating,
    search: values.search,
    page,
  });
  const [openId, setOpenId] = useState<string | null>(null);
  const open = query.data?.items.find(
    (row) => row._id === (openId || values.open),
  );
  return (
    <>
      <PageHeader title="Reviews" />
      <Card flush>
        <Tabs
          label="Reviews"
          value={values.state || ""}
          onChange={(state) => set({ state })}
          items={[
            { value: "", label: "All" },
            { value: "unanswered", label: "No reply yet" },
            { value: "featured", label: "On the homepage" },
            { value: "hidden", label: "Hidden" },
          ]}
        />
        <Toolbar>
          <SearchBox
            label="Search name or text"
            value={values.search || ""}
            onChange={(search) => set({ search })}
          />
          <Filter
            label="Any rating"
            value={values.rating || ""}
            onChange={(rating) => set({ rating })}
            options={[5, 4, 3, 2, 1].map((value) => ({
              value: String(value),
              label: value === 1 ? "1 star" : `${value} stars`,
            }))}
          />
        </Toolbar>
        <DataTable
          label="Reviews"
          query={query}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          onRowClick={(row) => setOpenId(row._id)}
          columns={[
            {
              key: "review",
              label: "Review",
              render: (row) => (
                <button
                  type="button"
                  className="text-left"
                  onClick={() => setOpenId(row._id)}
                >
                  <Stars value={row.rating} />
                  <span className="line-clamp-2 max-w-md">{row.comment}</span>
                </button>
              ),
            },
            {
              key: "product",
              label: "Product",
              render: (row) => (
                <span className="flex items-center gap-2">
                  <Thumb src={row.product?.images?.[0]} size={32} />
                  {row.product?.name || "Deleted product"}
                </span>
              ),
            },
            {
              key: "name",
              label: "Customer",
              render: (row) => row.reviewerName,
            },
            {
              key: "date",
              label: "Written",
              render: (row) => date(row.createdAt),
            },
            {
              key: "state",
              label: "",
              render: (row) =>
                row.isHidden ? (
                  <Status value="hidden" />
                ) : row.isFeatured ? (
                  <Status value="featured">On the homepage</Status>
                ) : null,
            },
          ]}
          empty={
            <Empty title="No reviews here">
              Customers review products they bought.
            </Empty>
          }
        />
      </Card>
      {open && (
        <ReviewDrawer
          key={open._id}
          review={open}
          onClose={() => {
            setOpenId(null);
            set({ open: "", page: String(page) });
          }}
        />
      )}
    </>
  );
}

function ReviewDrawer({
  review,
  onClose,
}: {
  review: Review;
  onClose: () => void;
}) {
  const [reply, setReply] = useState(review.reply || "");
  const [isHidden, setIsHidden] = useState(Boolean(review.isHidden));
  const [isFeatured, setIsFeatured] = useState(Boolean(review.isFeatured));
  const confirm = useConfirm();
  const refresh = ["/reviews", "/products", "/analytics"];
  const save = useAction(
    () => api.put(`/reviews/${review._id}`, { reply, isHidden, isFeatured }),
    { refresh, done: "Review saved", onDone: onClose },
  );
  const remove = useAction(() => api.delete(`/reviews/${review._id}`), {
    refresh,
    done: "Review deleted",
    onDone: onClose,
  });
  return (
    <Dialog
      drawer
      title={`Review by ${review.reviewerName}`}
      onClose={onClose}
      onSubmit={() => save.mutate()}
      footer={
        <>
          <Button
            variant="danger"
            className="mr-auto"
            onClick={async () => {
              if (
                await confirm({
                  title: "Delete this review?",
                  body: "Hide it instead if you may want it back.",
                  confirm: "Delete",
                  danger: true,
                })
              ) {
                remove.mutate();
              }
            }}
          >
            Delete
          </Button>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" busy={save.isPending}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div>
          <Stars value={review.rating} />
          <p className="mt-1 whitespace-pre-wrap">{review.comment}</p>
          <p className="mt-1 text-sm text-muted">
            {[
              review.product?.name,
              date(review.createdAt),
              review.isVerifiedPurchase && "Bought this product",
            ]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
        <Textarea
          label="Public reply"
          hint="Shown under the review on the product page"
          maxLength={1000}
          value={reply}
          onChange={(event) => setReply(event.target.value)}
        />
        <Switch
          label="Show on the homepage"
          hint="For homepages with a reviews section"
          checked={isFeatured}
          onChange={setIsFeatured}
        />
        <Switch
          label="Hide from the store"
          hint="It also stops counting towards the rating"
          checked={isHidden}
          onChange={setIsHidden}
        />
      </div>
    </Dialog>
  );
}
