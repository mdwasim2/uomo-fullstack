import Container from "./Container";

/** The API cleans the HTML when the page is saved. */
const RichPage = ({ title, html, children }) => (
  <Container className="pb-16 pt-10 lg:pb-24 lg:pt-16">
    <div className="mx-auto max-w-[760px]">
      <h1 className="head_35_bold pb-6 leading-tight text-head lg:pb-10">
        {title}
      </h1>
      {html && (
        <div
          className="rich_text text-head"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
      {children}
    </div>
  </Container>
);

export default RichPage;
