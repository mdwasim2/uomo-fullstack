"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { requestReturnApi } from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";
import Field from "@/component/common/Field";
import QuantityInput from "@/component/common/QuantityInput";
import Sheet from "@/component/common/Sheet";
import { RETURN_REASONS } from "@/lib/orders";
import { toast } from "@/store/toast";

const ReturnForm = ({ order, onClose }) => {
  const queryClient = useQueryClient();
  const [quantities, setQuantities] = useState({});
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const items = Object.entries(quantities)
    .filter(([, quantity]) => quantity > 0)
    .map(([orderItem, quantity]) => ({ orderItem, quantity }));

  const mutation = useMutation({
    mutationFn: () =>
      requestReturnApi({ orderId: order._id, items, reason, details }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-returns"] });
      toast("Your return request is sent");
      onClose();
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        mutation.mutate();
      }}
      className="space-y-6 p-6"
    >
      <fieldset>
        <legend className="pb-3 texts_16_medium text-head">
          What would you like to return?
        </legend>
        <div className="divide-y divide-footer border-y border-footer">
          {order.items.map((item) => {
            const quantity = quantities[item._id] || 0;
            const setQuantity = (value) =>
              setQuantities({ ...quantities, [item._id]: value });
            return (
              <div
                key={item._id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <label className="flex cursor-pointer items-center gap-3 texts_16_regular text-head">
                  <input
                    type="checkbox"
                    className="h-4 w-4 shrink-0 accent-head"
                    checked={quantity > 0}
                    onChange={() => setQuantity(quantity ? 0 : 1)}
                  />
                  <span>
                    {item.productName}
                    <span className="block texts_14_regular text-second">
                      {[item.color, item.size].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </label>
                {quantity > 0 && item.quantity > 1 && (
                  <QuantityInput
                    value={quantity}
                    max={item.quantity}
                    label={item.productName}
                    onChange={setQuantity}
                  />
                )}
              </div>
            );
          })}
        </div>
      </fieldset>
      <Field
        as="select"
        label="Reason"
        required
        value={reason}
        onChange={(event) => setReason(event.target.value)}
      >
        <option value="">Choose a reason</option>
        {Object.entries(RETURN_REASONS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Field>
      <Field
        as="textarea"
        label="Anything we should know"
        maxLength={1000}
        value={details}
        onChange={(event) => setDetails(event.target.value)}
      />
      {mutation.isError && (
        <p role="alert" className="texts_14_regular text-red">
          {errorMessage(mutation.error, "Your request could not be sent.")}
        </p>
      )}
      <button
        type="submit"
        disabled={!items.length || !reason || mutation.isPending}
        className="btn w-full"
      >
        Send request
      </button>
    </form>
  );
};

const ReturnRequest = ({ order, open, onClose }) => (
  <Sheet open={open} onClose={onClose} title="Return items">
    <ReturnForm order={order} onClose={onClose} />
  </Sheet>
);

export default ReturnRequest;
