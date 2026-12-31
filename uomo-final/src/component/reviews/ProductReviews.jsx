"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FaStar } from "react-icons/fa6";
import { createReviewApi } from "@/api/apiInstans";
import useProductReviews from "@/coustomHook/useProductReviews";
import useHydrated from "@/coustomHook/useHydrated";
import { errorMessage } from "@/api/axios";
import Field from "@/component/common/Field";
import { formatDate } from "@/lib/date";
import useAuthStore, { selectIsLoggedIn } from "@/store/authSlice";
import Stars from "./Stars";

const ReviewForm = ({ productId, productName }) => {
  const isLoggedIn = useAuthStore(selectIsLoggedIn);
  const isHydrated = useHydrated();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState("");

  const mutation = useMutation({
    mutationFn: () => createReviewApi(productId, { rating, comment }),
    onSuccess: () => {
      setRating(0);
      setComment("");
      queryClient.invalidateQueries({
        queryKey: ["product-reviews", productId],
      });
    },
  });

  if (!isHydrated || !isLoggedIn) {
    return (
      <p className="texts_14_regular text-head">
        <Link to="/login-register" className="underline">
          Log in
        </Link>{" "}
        to write a review.
      </p>
    );
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!rating) return setFormError("Choose a star rating");
    if (!comment.trim()) return setFormError("Write a few words first");
    setFormError("");
    mutation.mutate();
  };

  const error =
    formError ||
    (mutation.isError &&
      errorMessage(mutation.error, "Your review could not be saved."));

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h3 className="texts_18_medium text-head">Review “{productName}”</h3>
      <fieldset className="flex items-center gap-3">
        <legend className="float-left mr-3 texts_14_regular text-head">
          Your rating
        </legend>
        {[1, 2, 3, 4, 5].map((star) => (
          <label key={star} className="relative cursor-pointer">
            <input
              type="radio"
              name="rating"
              value={star}
              checked={rating === star}
              onChange={() => setRating(star)}
              className="peer sr-only"
            />
            <FaStar
              size={22}
              aria-hidden="true"
              className={`peer-focus-visible:outline-2 ${star <= rating ? "text-[#f5b301]" : "text-footer"}`}
            />
            <span className="sr-only">
              {star} {star === 1 ? "star" : "stars"}
            </span>
          </label>
        ))}
      </fieldset>
      <Field
        as="textarea"
        label="Your review"
        maxLength={2000}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />
      <button type="submit" disabled={mutation.isPending} className="btn">
        {mutation.isPending ? "Saving" : "Submit review"}
      </button>
      <p role="status" className="texts_14_regular">
        {error ? (
          <span className="text-red">{error}</span>
        ) : mutation.isSuccess ? (
          "Thanks for your review. Sending another one replaces it."
        ) : null}
      </p>
    </form>
  );
};

const ProductReviews = ({ product }) => {
  const productId = product?._id || product?.id;
  const { data, isLoading, isError } = useProductReviews(productId);
  const reviews = data?.items || [];

  return (
    <div className="space-y-10">
      <div>
        <div className="flex items-center gap-3 pb-6">
          <h2 className="texts_16_medium text-head">Reviews</h2>
          {data?.total > 0 && (
            <span className="flex items-center gap-2 texts_14_regular text-second">
              <Stars value={data.averageRating} /> {data.averageRating} from{" "}
              {data.total}
            </span>
          )}
        </div>
        {isLoading && (
          <p className="texts_14_regular text-second">Loading reviews</p>
        )}
        {isError && (
          <p className="texts_14_regular text-second">
            Reviews could not be loaded right now.
          </p>
        )}
        {data && reviews.length === 0 && (
          <p className="texts_14_regular text-second">
            No reviews yet. Be the first to write one.
          </p>
        )}
        <ul className="divide-y divide-footer">
          {reviews.map((review) => (
            <li key={review._id} className="py-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="texts_14_medium text-head">
                  {review.reviewerName}
                  {review.isVerifiedPurchase && (
                    <span className="ml-2 texts_13_regular text-second">
                      Verified purchase
                    </span>
                  )}
                </p>
                <Stars value={review.rating} />
              </div>
              <time
                dateTime={review.createdAt}
                className="texts_13_regular text-second"
              >
                {formatDate(review.createdAt)}
              </time>
              <p className="whitespace-pre-line pt-3 texts_14_regular text-head">
                {review.comment}
              </p>
              {review.reply && (
                <div className="mt-4 border-l-2 border-head pl-4 texts_14_regular text-head">
                  <p className="font-medium">Reply from the store</p>
                  <p className="whitespace-pre-line">{review.reply}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
      <ReviewForm productId={productId} productName={product?.title} />
    </div>
  );
};

export default ProductReviews;
