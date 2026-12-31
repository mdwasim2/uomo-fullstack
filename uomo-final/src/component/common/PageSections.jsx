import HomeSections from "@/component/layouts/home/HomeSections";

/** The sections added to a page in the dashboard. */
const PageSections = ({ page }) =>
  page?.sections?.length > 0 && (
    <div className="pb-16 lg:pb-24">
      <HomeSections sections={page.sections} alts={page.alts} hasHeading />
    </div>
  );

export default PageSections;
