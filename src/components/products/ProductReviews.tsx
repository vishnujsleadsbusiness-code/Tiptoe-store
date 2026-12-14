"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BadgeCheck, PenLine, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Rating } from "@/components/ui/misc";
import { getProductReviews, getRatingBreakdown } from "@/data/reviews";
import { cn, formatDate } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth-store";
import { toast } from "@/store/toast-store";
import type { Product, Review } from "@/types";

const reviewSchema = z.object({
  rating: z.number().min(1, "Please choose a rating").max(5),
  title: z.string().trim().min(3, "Add a short title").max(80),
  body: z.string().trim().min(15, "Tell us a bit more (at least 15 characters)").max(800),
  author: z.string().trim().min(2, "Enter your name"),
});
type ReviewForm = z.infer<typeof reviewSchema>;

function WriteReview({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (r: ReviewForm) => void }) {
  const user = useCurrentUser();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ReviewForm>({ resolver: zodResolver(reviewSchema), defaultValues: { rating: 0, title: "", body: "", author: user?.name ?? "" } });
  const rating = watch("rating");

  return (
    <Modal open={open} onClose={onClose} title="Write a review" description="Share your experience with other shoppers." size="md">
      <form
        className="space-y-5 p-6"
        onSubmit={handleSubmit((data) => {
          onSubmit(data);
          reset();
          onClose();
        })}
      >
        <div>
          <p className="mb-2 text-sm font-medium">Your rating</p>
          <div className="flex gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={rating === i}
                aria-label={`${i} star${i > 1 ? "s" : ""}`}
                onClick={() => setValue("rating", i, { shouldValidate: true })}
              >
                <Star className={cn("h-8 w-8 transition", i <= rating ? "text-lime" : "text-white/15")} fill="currentColor" strokeWidth={0} />
              </button>
            ))}
          </div>
          {errors.rating && <p className="mt-1 text-xs text-danger">{errors.rating.message}</p>}
        </div>
        <Input label="Your name" {...register("author")} error={errors.author?.message} required />
        <Input label="Review title" {...register("title")} error={errors.title?.message} required />
        <Textarea label="Your review" {...register("body")} error={errors.body?.message} required />
        <Button type="submit" className="w-full" size="lg">
          Submit review
        </Button>
      </form>
    </Modal>
  );
}

export function ProductReviews({ product }: { product: Product }) {
  const [reviews, setReviews] = useState<Review[]>(() => getProductReviews(product));
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<number | null>(null);
  const breakdown = getRatingBreakdown(product);
  const list = filter ? reviews.filter((r) => r.rating === filter) : reviews;

  return (
    <section id="reviews" className="scroll-mt-28">
      <div className="grid gap-10 lg:grid-cols-[340px_1fr]">
        <div className="h-fit rounded-3xl border border-line bg-card p-6 lg:sticky lg:top-28">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime">Customer reviews</p>
          <div className="mt-4 flex items-end gap-3">
            <span className="font-display text-6xl font-semibold">{product.rating.toFixed(1)}</span>
            <span className="pb-2 text-muted">/ 5</span>
          </div>
          <Rating value={product.rating} size="md" />
          <p className="mt-1 text-sm text-subtle">Based on {product.reviewCount + reviews.length - getProductReviews(product).length} reviews</p>
          <div className="mt-6 space-y-2">
            {breakdown.map((pct, i) => {
              const stars = 5 - i;
              return (
                <button
                  key={stars}
                  onClick={() => setFilter(filter === stars ? null : stars)}
                  className={cn("flex w-full items-center gap-3 rounded-lg px-1 py-0.5 text-sm transition hover:bg-white/5", filter === stars && "bg-white/5")}
                >
                  <span className="w-8 text-left text-muted">{stars}★</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                    <span className="block h-full rounded-full bg-lime" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="w-10 text-right text-subtle">{pct}%</span>
                </button>
              );
            })}
          </div>
          <Button variant="outline" className="mt-6 w-full" onClick={() => setOpen(true)} icon={<PenLine className="h-4 w-4" />}>
            Write a review
          </Button>
        </div>

        <div>
          {filter && (
            <p className="mb-4 text-sm text-muted">
              Showing {filter}-star reviews ·{" "}
              <button className="font-semibold text-lime hover:underline" onClick={() => setFilter(null)}>
                Show all
              </button>
            </p>
          )}
          {list.length === 0 && <p className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">No {filter}-star reviews yet.</p>}
          <ul className="space-y-4">
            {list.map((r) => (
              <li key={r.id} className="rounded-3xl border border-line bg-card/60 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Rating value={r.rating} />
                  <span className="text-xs text-subtle">{formatDate(r.date)}</span>
                </div>
                <h3 className="mt-3 font-semibold">{r.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{r.body}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-subtle">
                  <span className="font-medium text-white/80">{r.author}</span>
                  <span>{r.city}</span>
                  {r.size && <span>Size bought: {r.size}</span>}
                  {r.verified && (
                    <span className="flex items-center gap-1 text-lime">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified buyer
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <WriteReview
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={(data) => {
          setReviews((prev) => [
            {
              id: `local-${prev.length}`,
              productId: product.id,
              author: data.author,
              city: "Just now",
              rating: data.rating,
              title: data.title,
              body: data.body,
              date: new Date().toISOString(),
              verified: false,
            },
            ...prev,
          ]);
          toast.success("Thanks for your review!", { description: "Demo store — reviews are shown for this session only." });
        }}
      />
    </section>
  );
}
