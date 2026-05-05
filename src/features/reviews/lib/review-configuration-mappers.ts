import type {
  ReviewConfigurationResponse,
  ReviewConfigurationUpdateBody,
  ReviewGoogleReviewNested,
} from "@/features/reviews/types";

const DEFAULT_REMINDER: ReviewConfigurationUpdateBody["reminders"][number] = {
  message: "",
  day: 1,
  time: "16:00",
  primary: true,
};

/** Build PUT body from nested GET shape with safe defaults. */
export function reviewConfigurationToUpdateBody(
  config: ReviewConfigurationResponse | undefined
): ReviewConfigurationUpdateBody {
  const g: ReviewGoogleReviewNested | undefined = config?.review?.googleReview;
  const reminders = g?.reminders?.length
    ? g.reminders.map((r) => ({
        message: r.message ?? "",
        day: r.day ?? 1,
        time: r.time ?? "16:00",
        primary: Boolean(r.primary),
      }))
    : [
        { ...DEFAULT_REMINDER, primary: true },
        { ...DEFAULT_REMINDER, day: 2, primary: false },
      ];

  return {
    GRL: g?.GRL ?? "",
    review: g?.review ?? true,
    reviewReminder: g?.reviewReminder ?? true,
    autoleapRatingReview: g?.autoleapRatingReview ?? true,
    manualReviewRequest: g?.manualReviewRequest ?? false,
    minRating: g?.minRating ?? 1,
    reminders,
  };
}
