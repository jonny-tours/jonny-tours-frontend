import { useState } from "react";
import { Star } from "lucide-react";

const initialForm = { name: "", country: "", comment: "", rating: 0 };

export default function ReviewForm({ onSubmit, onCancel }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.rating) {
      setError("Please choose a star rating.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await onSubmit(form);
      setForm(initialForm);
    } catch (submitError) {
      setError(submitError.message || "Your review could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="review-form" onSubmit={submit}>
      <div className="review-form-heading">
        <div>
          <div className="eyebrow">SHARE YOUR EXPERIENCE</div>
          <h3>How was your journey?</h3>
        </div>
        <button type="button" className="review-form-cancel" onClick={onCancel}>Cancel</button>
      </div>
      <fieldset className="rating-picker">
        <legend>Your rating</legend>
        <div role="radiogroup" aria-label="Your rating">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button
              key={rating}
              type="button"
              role="radio"
              aria-checked={form.rating === rating}
              aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`}
              className={rating <= form.rating ? "selected" : ""}
              onClick={() => setForm((current) => ({ ...current, rating }))}
            >
              <Star size={25} fill={rating <= form.rating ? "currentColor" : "none"} />
            </button>
          ))}
        </div>
      </fieldset>
      <div className="review-form-fields">
        <label>Your name<input name="name" value={form.name} onChange={update} required maxLength={80} /></label>
        <label>Country<input name="country" value={form.country} onChange={update} required maxLength={80} /></label>
        <label className="review-comment-field">Your comment<textarea name="comment" value={form.comment} onChange={update} required minLength={8} maxLength={1200} rows={4} /></label>
      </div>
      {error && <p className="review-form-error" role="alert">{error}</p>}
      <button className="button gold" type="submit" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit your review"}
      </button>
    </form>
  );
}
