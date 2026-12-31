import Container from "@/component/common/Container";
import StepIndicator from "./stepIndicators/StepIndicator";

const PageShell = ({ title, step, children }) => (
  <Container className="pb-16 pt-8 lg:pb-24 lg:pt-14">
    <h1 className="head_35_bold pb-6 text-head lg:pb-9">{title}</h1>
    {step !== undefined && <StepIndicator current={step} />}
    {children}
  </Container>
);

export default PageShell;
