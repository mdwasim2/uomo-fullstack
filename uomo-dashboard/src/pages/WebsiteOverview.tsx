import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { FilePlus2, Images, LayoutTemplate, PenLine } from "lucide-react";
import { ButtonLink, Card, LoadError, Skeleton } from "../components/ui";
import { api, errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import { ago, fileSize, number, plural } from "../lib/format";
import { METRICS, Rating, useVitals } from "./website/Speed";

/** Parts the person may not open are null. */
type Website = {
  pages: { total: number; published: number; waiting: number } | null;
  categories: { total: number; active: number } | null;
  posts: { total: number; published: number } | null;
  media: { total: number; size: number; withoutAlt: number } | null;
  home: { hasDraft: boolean; publishedAt: string | null } | null;
  recent: { type: string; title: string; link: string; updatedAt: string }[];
  activity:
    | {
        _id: string;
        userName: string;
        action: string;
        subject?: string;
        createdAt: string;
      }[]
    | null;
};

const QUICK = [
  {
    to: "/website/home",
    label: "Edit homepage",
    icon: LayoutTemplate,
    needs: "home.manage",
  },
  {
    to: "/website/pages/new",
    label: "Add page",
    icon: FilePlus2,
    needs: "pages.manage",
  },
  {
    to: "/website/journal/new",
    label: "Write a post",
    icon: PenLine,
    needs: "content.manage",
  },
  {
    to: "/website/media",
    label: "Media library",
    icon: Images,
    needs: "media.manage",
  },
];

const linkClass =
  "text-sm text-ink-2 underline underline-offset-4 hover:text-ink";

/** The state of the website, for anyone who works on it. */
export default function WebsiteOverview() {
  const { can } = useAuth();
  const { data, isError, error, refetch } = useQuery({
    queryKey: ["/analytics/website"],
    queryFn: () => api.get<Website>("/analytics/website"),
  });
  if (isError) {
    return (
      <Card title="Website">
        <LoadError message={errorMessage(error)} onRetry={() => refetch()} />
      </Card>
    );
  }
  if (!data) return <Skeleton className="h-60" />;

  const { pages, categories, posts, media, home, recent, activity } = data;
  const stats = [
    pages && {
      label: "Pages",
      value: pages.total,
      detail: pages.waiting
        ? `${number(pages.published)} published, ${pages.waiting} with changes waiting`
        : `${number(pages.published)} published`,
      to: "/website/pages",
    },
    categories && {
      label: "Categories",
      value: categories.total,
      detail: `${number(categories.active)} shown`,
      to: "/categories",
    },
    posts && {
      label: "Journal posts",
      value: posts.total,
      detail: `${number(posts.published)} published`,
      to: "/website/journal",
    },
    media && {
      label: "Media",
      value: media.total,
      detail: media.withoutAlt
        ? `${plural(media.withoutAlt, "picture")} without a description`
        : fileSize(media.size),
      to: media.withoutAlt ? "/website/media?missing=alt" : "/website/media",
    },
  ].filter((item) => item !== null);
  const quick = QUICK.filter((item) => can(item.needs));
  const canSeeSpeed = can("reports.view");
  if (!stats.length && !activity && !quick.length) return null;

  return (
    <>
      <Card
        title="Website"
        flush
        description={
          home?.hasDraft
            ? "Your homepage has a draft that is not published yet"
            : undefined
        }
        actions={
          <div className="flex flex-wrap gap-2">
            {quick.map((item) => (
              <ButtonLink key={item.to} small icon={item.icon} to={item.to}>
                {item.label}
              </ButtonLink>
            ))}
          </div>
        }
      >
        {stats.length > 0 && (
          <ul className="flex flex-wrap border-t border-line">
            {stats.map((item) => (
              <li key={item.label} className="min-w-40 flex-1">
                <Link
                  to={item.to}
                  className="block px-5 py-4 transition-colors hover:bg-ground"
                >
                  <span className="block text-ink-2">{item.label}</span>
                  <span className="block text-[28px] leading-9 font-medium tabular-nums">
                    {number(item.value)}
                  </span>
                  <span className="block text-sm text-muted">
                    {item.detail}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        {recent.length > 0 && (
          <Card title="Recently changed">
            <ul className="space-y-3">
              {recent.map((item) => (
                <li key={item.type + item.link + item.title}>
                  <Link
                    to={item.link}
                    className="block truncate underline-offset-4 hover:underline"
                  >
                    {item.title}
                  </Link>
                  <span className="text-sm text-muted">
                    {item.type}, {ago(item.updatedAt).toLowerCase()}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}
        {activity && (
          <Card
            title="Staff activity"
            actions={
              <Link to="/activity" className={linkClass}>
                All activity
              </Link>
            }
          >
            {activity.length ? (
              <ul className="space-y-3">
                {activity.map((item) => (
                  <li key={item._id}>
                    <span className="block truncate">
                      {item.action}
                      {item.subject && `: ${item.subject}`}
                    </span>
                    <span className="text-sm text-muted">
                      {item.userName}, {ago(item.createdAt).toLowerCase()}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-ink-2">Nothing yet</p>
            )}
          </Card>
        )}
        {canSeeSpeed && <SpeedCard />}
      </div>
    </>
  );
}

function SpeedCard() {
  const { data } = useVitals({});
  const rows = METRICS.slice(0, 3).filter(({ key }) => data?.all[key]);
  return (
    <Card
      title="Speed"
      description="For real visitors, last 28 days"
      actions={
        <Link to="/website/speed" className={linkClass}>
          Details
        </Link>
      }
    >
      {!data ? (
        <Skeleton className="h-28" />
      ) : rows.length ? (
        <ul className="space-y-3">
          {rows.map(({ key, label, format }) => (
            <li key={key} className="flex items-center justify-between gap-3">
              <span>{label}</span>
              <span className="flex items-center gap-2 tabular-nums">
                {format(data.all[key]!.value)}
                <Rating metric={data.all[key]!} />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-2">No visits measured yet</p>
      )}
    </Card>
  );
}
