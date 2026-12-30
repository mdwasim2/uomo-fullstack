"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FaStar } from "react-icons/fa6";
import { createReviewApi } from "@/api/apiInstans";
import useProductReviews from "@/coustomHook/useProductReviews";
import useAuthStore from "@/store/authSlice";
import Stars from "./Stars";

const ReviewForm = ({ productId, productName }) => {
  const isLoggedIn = useAuthStore((state) =>
    Boolean(state.accessToken && state.user),
  );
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

  if (!isLoggedIn) {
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
      (mutation.error?.response?.data?.message ||
        "Could not save your review. Please try again."));

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h3 className="texts_18_medium text-head">Review “{productName}”</h3>
      <fieldset className="flex items-center gap-3">
        <legend className="float-left mr-3 texts_14_regular text-head">
          Your rating *
        </legend>
        {[1, 2, 3, 4, 5].map((star) => (
          <label key={star} className="cursor-pointer">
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
      <div className="textarea-container w-full">
        <textarea
          id="review-comment"
          placeholder=" "
          maxLength={2000}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          className="textarea"
        />
        <label htmlFor="review-comment" className="textarea-label">
          Your Review *
        </label>
      </div>
      <button
        type="submit"
        disabled={mutation.isPending}
        className="h-12 cursor-pointer bg-head px-10 texts_14_medium text-white disabled:opacity-50 lg:h-[60px] lg:w-[280px]"
      >
        {mutation.isPending ? "SAVING..." : "SUBMIT"}
      </button>
      <p role="status" className="texts_14_regular">
        {error ? (
          <span className="text-red">{error}</span>
        ) : mutation.isSuccess ? (
          "Thanks, your review is live. Submitting again updates it."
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
          <h4 className="texts_16_medium text-head">Reviews</h4>
          {data?.total > 0 && (
            <span className="flex items-center gap-2 texts_14_regular text-second">
              <Stars value={data.averageRating} /> {data.averageRating} from{" "}
              {data.total}
            </span>
          )}
        </div>
        {isLoading && (
          <p className="texts_14_regular text-second">Loading reviews...</p>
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
                {new Date(review.createdAt).toLocaleDateString("en-US", {
                  dateStyle: "long",
                })}
              </time>
              <p className="whitespace-pre-line pt-3 texts_14_regular text-head">
                {review.comment}
              </p>
            </li>
          ))}
        </ul>
      </div>
      <ReviewForm productId={productId} productName={product?.title} />
    </div>
  );
};

export default ProductReviews;
