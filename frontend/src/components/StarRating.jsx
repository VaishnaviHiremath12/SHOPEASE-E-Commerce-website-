import { useEffect, useState } from "react";

const getToken = () => localStorage.getItem("token");

function StarRating({ orderId, productId, showToast }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewId, setReviewId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [editing, setEditing] = useState(false);

  // 🔹 LOAD EXISTING REVIEW
  useEffect(() => {
    const token = getToken();
    if (!token) return;

    fetch("http://127.0.0.1:8000/reviews", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        const existing = data.find(
          (r) =>
            r.order_id === orderId &&
            r.product_id === productId
        );

        if (existing) {
          setReviewId(existing.id);
          setRating(existing.rating);
          setComment(existing.comment || "");
          setSubmitted(true);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [orderId, productId]);

  // 🔹 SAVE / UPDATE REVIEW (UNCHANGED)
  const saveReviewToDB = async (
    newRating = rating,
    newComment = comment
  ) => {
    const token = getToken();
    if (!token) return;

    const payload = {
      order_id: orderId,
      product_id: productId,
      rating: newRating,
      comment: newComment,
    };

    const url = reviewId
      ? `http://127.0.0.1:8000/reviews/${reviewId}`
      : "http://127.0.0.1:8000/reviews";

    const method = reviewId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (res.ok && !reviewId) {
      const saved = await res.json();
      setReviewId(saved.id);
    }
  };

  // ⭐ STAR CLICK
  const handleStarClick = (star) => {
    if (submitted && !editing) return;
    setRating(star);
  };

  // ✅ SUBMIT / SAVE
  const handleSubmit = async () => {
    if (rating === 0) return;
    setSubmitting(true);
    try {
      await saveReviewToDB(rating, comment);
      setSubmitted(true);
      setEditing(false);
      if (showToast) showToast("Review submitted successfully! 🌟", "success");
    } catch (err) {
      console.error(err);
      if (showToast) showToast("Failed to save review. Please try again.", "error");
      else alert("Failed to save review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return null;

  return (
    <div className="mt-4 animate-fadeIn">
      {/* ⭐ STARS */}
      <div className="flex gap-2 items-center mb-4">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`
              text-3xl transition-all duration-300
              ${star <= rating
                ? "text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.3)] scale-110"
                : "text-pastel-grey/80"
              }
              ${submitted && !editing
                ? "cursor-not-allowed opacity-80"
                : "cursor-pointer hover:scale-125 active:scale-95"
              }
            `}
            onClick={() => handleStarClick(star)}
          >
            ★
          </span>
        ))}
        {rating > 0 && !submitted && (
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2 animate-fadeIn">
            Excellent Choice
          </span>
        )}
      </div>

      {/* ✅ COMMENT DISPLAY */}
      {submitted && !editing && comment && (
        <div className="relative pl-6 py-2">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-pastel-lavender/30 rounded-full" />
          <p className="text-sm font-medium text-gray-500 italic leading-relaxed">
            "{comment}"
          </p>
        </div>
      )}

      {/* ✏️ COMMENT BOX */}
      {(editing || !submitted) && (
        <div className="relative">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us what you loved about it..."
            className="
              w-full min-h-[60px] p-4 rounded-none
              bg-pastel-grey/30 border border-transparent
              text-gray-800 font-medium text-sm placeholder-gray-400
              transition-all duration-300
              focus:bg-white focus:border-pastel-lavender focus:ring-4 focus:ring-pastel-lavender/10
              outline-none
            "
          />
        </div>
      )}

      {/* ✅ ACTION BUTTONS */}
      <div className="flex items-center gap-4 mt-4">
        {!submitted && (
          <button
            onClick={handleSubmit}
            disabled={rating === 0 || submitting}
            className={`
              px-8 py-3 rounded-full font-black text-[10px] uppercase tracking-widest transition-all duration-300
              ${rating === 0
                ? "bg-pastel-grey/50 text-gray-300 cursor-not-allowed border border-pastel-lavender/10"
                : "bg-gray-900 text-white shadow-lg shadow-black/5 hover:bg-gray-800 active:scale-95"
              }
            `}
          >
            {submitting ? "Publishing..." : "Submit Review"}
          </button>
        )}

        {submitted && !editing && (
          <button
            onClick={() => setEditing(true)}
            className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] hover:text-gray-900 transition-all border-b border-transparent hover:border-gray-900"
          >
            Review Details — Edit
          </button>
        )}

        {editing && (
          <div className="flex gap-4">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-8 py-3 bg-gray-900 text-white rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-gray-800 transition-all active:scale-95 shadow-lg shadow-black/5"
            >
              {submitting ? "Saving..." : "Save Changes"}
            </button>
            <button
              onClick={() => {
                setEditing(false);
                // Optionally reset to previous state if wanted, but standard logic keeps current
              }}
              className="px-8 py-3 bg-white text-gray-400 border border-pastel-lavender/30 rounded-full font-black text-[10px] uppercase tracking-widest hover:border-gray-900 hover:text-gray-900 transition-all"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* ✅ STATUS */}
      {submitted && !editing && (
        <div className="mt-4 flex items-center gap-2 animate-fadeIn">
          <div className="flex items-center gap-2 bg-emerald-50/50 border border-emerald-100 px-3 py-1.5 rounded-full">
            <span className="text-emerald-600 text-[10px] font-black">✔</span>
            <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">
              Review Published Successfully
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default StarRating;