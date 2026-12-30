const Container = ({ children, className = "" }) => {
  return (
    <div className={`max-w-[1410px] mx-auto px-[15px] ${className}`}>
      {children}
    </div>
  );
};

export default Container;
