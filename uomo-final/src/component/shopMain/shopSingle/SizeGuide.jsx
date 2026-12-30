"use client";

import { useRef } from "react";

// General body measurements in inches. Replace with the store's own chart.
const rows = [
  ["S", "34-36", "28-30"],
  ["M", "38-40", "32-34"],
  ["L", "42-44", "36-38"],
  ["XL", "46-48", "40-42"],
];

const SizeGuide = () => {
  const ref = useRef(null);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="cursor-pointer whitespace-nowrap border-b border-head texts_13_regular uppercase leading-4 text-head"
      >
        Size Guide
      </button>
      <dialog
        ref={ref}
        aria-label="Size guide"
        onClick={(event) => {
          if (event.target === ref.current) ref.current.close();
        }}
        className="m-auto w-[460px] max-w-[92vw] bg-white backdrop:bg-black/50"
      >
        <div className="p-7">
          <div className="flex items-center justify-between pb-5">
            <h2 className="texts_18_medium text-head">Size Guide</h2>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="cursor-pointer texts_14_medium text-head"
            >
              CLOSE
            </button>
          </div>
          <table className="w-full text-left texts_14_regular text-head">
            <thead>
              <tr className="border-b border-head">
                <th className="py-2">Size</th>
                <th>Chest (in)</th>
                <th>Waist (in)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([size, chest, waist]) => (
                <tr key={size} className="border-b border-footer">
                  <td className="py-2">{size}</td>
                  <td>{chest}</td>
                  <td>{waist}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="pt-4 texts_13_regular text-second">
            General guide only. Fit varies between styles.
          </p>
        </div>
      </dialog>
    </>
  );
};

export default SizeGuide;
