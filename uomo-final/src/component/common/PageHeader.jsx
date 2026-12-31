import { BUILT_IN_PAGES } from "@/lib/builtInPages";
import Images from "./Images";

/**
 * The heading of a page, on its banner when it has one, followed by the text
 * written for it. `slug` names a built-in page, for the heading it has until
 * someone edits it.
 */
const PageHeader = ({ page, slug, className = "pb-8 lg:pb-12", center }) => {
  const title = page?.title || BUILT_IN_PAGES[slug]?.title;
  const { image, text, textColor } = page?.banner || {};
  const isLight = textColor === "light";

  return (
    <div className={`${className} ${center && !image ? "text-center" : ""}`}>
      {image ? (
        <div
          className={`relative flex min-h-[260px] items-end overflow-hidden lg:min-h-[420px] ${isLight ? "bg-head text-white" : "bg-secondbg text-head"}`}
        >
          <Images
            imgSrc={image}
            imgAlt={page.alts?.[image]}
            priority
            sizes="(min-width: 1410px) 1380px, 100vw"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* Keeps the text readable on busy photos */}
          <div
            className={`absolute inset-0 bg-gradient-to-tr via-50% to-transparent ${isLight ? "from-black/70 via-black/20" : "from-white/90 via-white/30"}`}
          />
          <div className="relative max-w-[760px] p-6 lg:p-12">
            <h1 className="head_35_bold leading-tight">{title}</h1>
            {text && (
              <p className="whitespace-pre-line pt-2 leading-7! texts_18_medium">
                {text}
              </p>
            )}
          </div>
        </div>
      ) : (
        <>
          <h1 className="head_35_bold leading-tight text-head">{title}</h1>
          {text && (
            <p className="max-w-[760px] whitespace-pre-line pt-3 leading-7! texts_18_medium text-second">
              {text}
            </p>
          )}
        </>
      )}
      {slug && page?.content && (
        <div
          className="rich_text max-w-[760px] pt-6 text-head"
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      )}
    </div>
  );
};

export default PageHeader;
