import Container from "./Container";
import EmptyState from "./EmptyState";

const NotFoundPage = () => (
  <Container className="py-10 lg:py-16">
    <h1 className="text-center text-[96px] font-bold leading-none text-head lg:text-[160px]">
      404
    </h1>
    <EmptyState
      title="This page is not here"
      text="It may have moved, or the piece may have sold out for good."
      to="/shop"
      action="Shop all"
    />
  </Container>
);

export default NotFoundPage;
