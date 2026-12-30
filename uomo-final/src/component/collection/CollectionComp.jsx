"use client";

import React from "react";
import useCollectionSections from "@/coustomHook/useCollectionSections";
import Container from "../common/Container";
import CollectionSlider from "../common/CollectionSlider";

const CollectionComp = () => {
  const {
    data: collectionSections,
    isLoading,
    isError,
  } = useCollectionSections();

  const sections = Array.isArray(collectionSections) ? collectionSections : [];

  return (
    <section className="mt-[85px] py-[50px] lg:py-[100px] ">
      <Container>
        <div>
          <div>
            <h1 className="head_70_bold  text-head text-center">
              Discover Timeless Elegance
            </h1>
            <p className="text-second mx-auto text-center max-w-[700px]  texts_16_regular mt-5 lg:mt-7">
              Explore our curated collection of premium menswear designed for
              the contemporary gentleman. From tailored classics to modern
              essentials, each piece is crafted with attention to detail and
              uncompromising quality. Elevate your style with uomo-ui.
            </p>
          </div>
          <div className="mt-[60px] lg:mt-[100px] space-y-10 lg:space-y-25">
            {isLoading ? (
              <div className="rounded-sm border border-dashed border-footer px-5 py-10 text-center texts_16_regular text-second">
                Loading collections...
              </div>
            ) : isError ? (
              <div className="rounded-sm border border-dashed border-footer px-5 py-10 text-center texts_16_regular text-second">
                Unable to load collection sections right now.
              </div>
            ) : sections.length === 0 ? (
              <div className="rounded-sm border border-dashed border-footer px-5 py-10 text-center texts_16_regular text-second">
                No collection sections are configured yet.
              </div>
            ) : (
              sections.map((section, index) => (
                <div key={section?._id || section?.slug || index}>
                  <CollectionSlider
                    collectionHeading={section?.title || "Collection"}
                    description={section?.description || ""}
                    isHot={Boolean(section?.isHot)}
                    prevButton={`prev-${section?.slug || index}-button`}
                    nextButton={`next-${section?.slug || index}-button`}
                    products={section?.productIds || []}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </Container>
    </section>
  );
};

export default CollectionComp;
