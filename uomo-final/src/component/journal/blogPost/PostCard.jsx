import { Link } from "react-router-dom";
import Images from "@/component/common/Images";
import { formatDate } from "@/lib/date";
import { toDescription } from "@/lib/seo";

const PostCard = ({ post, priority, headingLevel: Heading = "h3" }) => (
  <article>
    <Link
      to={`/journal/${post.slug}`}
      tabIndex={-1}
      aria-hidden="true"
      className="block aspect-[4/3] overflow-hidden bg-secondbg"
    >
      <Images
        imgSrc={post.coverImage}
        priority={priority}
        sizes="(min-width: 768px) 33vw, 100vw"
        className="h-full w-full object-cover"
      />
    </Link>
    <p className="pt-4 texts_14_regular text-second">
      {[post.category, formatDate(post.publishedAt || post.createdAt)]
        .filter(Boolean)
        .join(" · ")}
    </p>
    <Heading className="head_26_medium leading-tight text-head">
      <Link to={`/journal/${post.slug}`} className="hover:text-red">
        {post.title}
      </Link>
    </Heading>
    <p className="line-clamp-3 pt-2 texts_14_regular text-second">
      {post.excerpt || toDescription(post.content, 220)}
    </p>
  </article>
);

export default PostCard;
