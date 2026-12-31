import Container from "./Container";

/** A narrow column of text under a heading. */
const RichPage = ({ title, children }) => (
  <Container className="pb-16 pt-10 lg:pb-24 lg:pt-16">
    <div className="mx-auto max-w-[760px]">
      <h1 className="head_35_bold pb-6 leading-tight text-head lg:pb-10">
        {title}
      </h1>
      {children}
    </div>
  </Container>
);

export default RichPage;
