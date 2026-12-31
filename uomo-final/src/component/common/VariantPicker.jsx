"use client";

import { colorValue } from "@/lib/product";

const legendClass = "pb-3 texts_14_medium text-head";

/** Color swatches and size buttons for `useVariantSelection`. */
const VariantPicker = ({ selection, sizeAction }) => {
  const { variant, colors, sizes, sizeState, selectColor, selectSize } =
    selection;

  return (
    <div className="space-y-6">
      {colors.length > 0 && (
        <fieldset>
          <legend className={legendClass}>
            Color: <span className="font-normal">{variant?.color}</span>
          </legend>
          <div className="flex flex-wrap gap-3">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={color}
                aria-pressed={variant?.color === color}
                title={color}
                onClick={() => selectColor(color)}
                className={`h-9 w-9 rounded-full border border-black/20 bg-clip-content p-[3px] ${variant?.color === color ? "ring-2 ring-head" : "hover:ring-2 hover:ring-footer"}`}
              >
                <span
                  className="block h-full w-full rounded-full border border-black/10"
                  style={{ backgroundColor: colorValue(color) }}
                />
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {sizes.length > 0 && (
        <fieldset className="relative">
          <legend className={legendClass}>
            Size: <span className="font-normal">{variant?.size}</span>
          </legend>
          {sizeAction && (
            <div className="absolute right-0 top-0">{sizeAction}</div>
          )}
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const state = sizeState(size);
              const isSelected = variant?.size === size;
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={
                    state === "soldOut" ? `${size}, sold out` : undefined
                  }
                  disabled={state === "missing"}
                  onClick={() => selectSize(size)}
                  className={`h-11 min-w-11 border px-3 texts_14_medium disabled:cursor-not-allowed disabled:opacity-40 ${
                    isSelected
                      ? "border-head bg-head text-white"
                      : "border-[#8c8c8c] text-head hover:border-head"
                  } ${state === "available" ? "" : "line-through"}`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
    </div>
  );
};

export default VariantPicker;
