import React, { useState } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Star, Heart, CheckCircle2, ArrowLeft, MessageSquare } from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { playSuccessFanfare } from '../utils/soundEffects';

export default function CustomerFeedbackPage() {
  const { restaurantSlug } = useParams();
  const [searchParams] = useSearchParams();
  const tableParam = searchParams.get('table') || 'T05';
  const orderId = searchParams.get('orderId');
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [overallRating, setOverallRating] = useState(5);
  const [foodRating, setFoodRating] = useState(5);
  const [serviceRating, setServiceRating] = useState(5);
  const [ambienceRating, setAmbienceRating] = useState(5);
  const [customerName, setCustomerName] = useState('Aarav Gupta');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/reviews', {
        restaurantSlug: restaurantSlug || 'zaika',
        tableNumber: tableParam,
        customerName,
        isAnonymous,
        overallRating,
        foodRating,
        serviceRating,
        ambienceRating,
        comments
      });

      if (res.data.success) {
        setSubmitted(true);
        playSuccessFanfare();
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.6 }
        });
        addToast({
          title: 'Thank You!',
          message: 'Your dining feedback has been recorded and shared with management.',
          type: 'success'
        });
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.response?.data?.message || 'Could not submit review.',
        type: 'error'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderStarSelector = (value, onChange, label) => (
    <div className="flex items-center justify-between py-2 border-b border-zinc-800/60 last:border-0">
      <span className="text-xs font-semibold text-zinc-300">{label}</span>
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onChange(s)}
            className="p-1 text-zinc-600 hover:text-amber-400 transition transform active:scale-125"
          >
            <Star
              className={`w-5 h-5 ${
                s <= value ? 'text-amber-400 fill-amber-400' : 'text-zinc-700'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800/80">
        <Link
          to={`/restaurant/${restaurantSlug || 'zaika'}/menu?table=${tableParam}`}
          className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Menu</span>
        </Link>
        <span className="text-xs font-bold text-amber-400">Guest Review</span>
      </div>

      {submitted ? (
        <div className="p-8 rounded-3xl bg-[#141414] border border-zinc-800 text-center space-y-4 py-16 animate-in zoom-in-95">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Review Submitted!</h3>
            <p className="text-xs text-zinc-400 mt-1">
              Thank you for helping us enhance our royal culinary experience.
            </p>
          </div>
          <Link
            to={`/restaurant/${restaurantSlug || 'zaika'}/menu?table=${tableParam}`}
            className="inline-block mt-3 px-4 py-2 rounded-lg bg-[#18181c] border border-[#27272f] text-zinc-200 font-medium text-xs hover:bg-[#232328] transition"
          >
            Return to Menu
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="p-5 rounded-3xl bg-[#141414] border border-zinc-800 space-y-4">
          <div className="text-center pb-2">
            <h3 className="text-lg font-black text-white">Rate Your Experience</h3>
            <p className="text-xs text-zinc-400 capitalize">{restaurantSlug ? restaurantSlug.replace(/-/g, ' ') : 'Restaurant'} • Table {tableParam}</p>
          </div>

          {/* Category Stars */}
          <div className="p-3 rounded-2xl bg-zinc-900 border border-zinc-800/80 divide-y divide-zinc-800">
            {renderStarSelector(overallRating, setOverallRating, 'Overall Rating')}
            {renderStarSelector(foodRating, setFoodRating, 'Food Quality & Taste')}
            {renderStarSelector(serviceRating, setServiceRating, 'Waiter & Floor Service')}
            {renderStarSelector(ambienceRating, setAmbienceRating, 'Restaurant Ambience')}
          </div>

          {/* Comments */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Written Comments
            </label>
            <textarea
              rows={3}
              placeholder="What dishes did you love most? Any suggestions for our chef?"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF642D] resize-none"
            />
          </div>

          {/* Anonymous toggle */}
          <div className="flex items-center gap-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              id="anon"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="rounded bg-zinc-800 border-zinc-700 text-[#FF642D] focus:ring-0"
            />
            <label htmlFor="anon" className="cursor-pointer">
              Post review anonymously
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs transition active:translate-y-px disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      )}
    </div>
  );
}
