import Container from "./Container";
import PageHeader from "./PageHeader";
import PageSections from "./PageSections";

/** A page written in the dashboard. The API cleans its HTML when it is saved. */
const CmsPage = ({ page }) => {
  const hasBanner = Boolean(page.banner?.image);
  const hasSections = page.sections?.length > 0;
  const column = "mx-auto max-w-[760px]";

  return (
    <>
      <Container
        className={`pt-10 ${hasSections ? "" : "pb-16 lg:pb-24"} ${hasBanner ? "" : "lg:pt-16"}`}
      >
        <PageHeader
          page={page}
          className={`pb-6 lg:pb-10 ${hasBanner || !page.content ? "" : column}`}
        />
        {page.content && (
          <div
            className={`rich_text text-head ${column}`}
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
        )}
      </Container>
      <PageSections page={page} />
    </>
  );
};

export default CmsPage;
