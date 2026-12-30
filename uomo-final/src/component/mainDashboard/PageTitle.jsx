const PageTitle = ({ title, text }) => (
  <header className="pb-6 lg:pb-8">
    <h1 className="head_26_medium leading-tight text-head">{title}</h1>
    {text && <p className="pt-2 texts_16_regular text-second">{text}</p>}
  </header>
);

export default PageTitle;
