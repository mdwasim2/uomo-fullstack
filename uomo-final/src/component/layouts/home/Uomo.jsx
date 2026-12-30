import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import React from "react";
import usePartnerCompanies from "@/coustomHook/usePartnerCompanies";
import PartnerLogoSkeleton from "@/component/common/PartnerLogoSkeleton";
import NotFoundPage from "@/component/common/NotFoundPage";

const Uomo = () => {
  const {
    data: partnerCompanies = [],
    isLoading: partnerCompaniesLoading,
    isError: partnerCompaniesError,
  } = usePartnerCompanies();

  if (partnerCompaniesLoading) {
    return (
      <section className="mt-[80px] lg:mt-[115px]">
        <Container>
          <div className=" grid grid-cols-3 lg:grid-cols-6 gap-[15px]  lg:gap-[6px]">
            {Array.from({ length: 6 }).map((_, index) => {
              return <PartnerLogoSkeleton key={index} index={index} />;
            })}
          </div>
        </Container>
      </section>
    );
  }

  if (partnerCompaniesError) {
    return <NotFoundPage />;
  }

  return (
    <>
      <section className="mt-[50px] lg:mt-[81px]">
        <Container>
          <div className="">
            <h2 className="head_35_regular text-bold text-center">@UOMO</h2>
            <div className="mt-8.5 grid grid-cols-3 lg:grid-cols-6 gap-[15px]  lg:gap-[6px]">
              {partnerCompanies.map((items, index) => {
                return (
                  <figure key={index}>
                    <Images
                      imgSrc={items?.logoUrl}
                      imgAlt={items?.name}
                      className={"w-full rounded"}
                    />
                  </figure>
                );
              })}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
};

export default Uomo;
