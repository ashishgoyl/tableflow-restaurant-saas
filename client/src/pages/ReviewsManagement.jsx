import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, ThumbsUp, RefreshCw, Filter } from 'lucide-react';
import api from '../services/api';

export default function ReviewsManagement() {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const res = await api.get('/reviews');
      if (res.data.success) {
        setReviews(res.data.reviews);
        setStats(res.data.stats);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Star className="w-5 h-5 fill-amber-400" />
            </div>
            <h1 className="text-xl font-black text-white">Customer Reviews & Ratings</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Analyze diner ratings across food taste, floor service, and ambience</p>
        </div>

        <button
          onClick={fetchReviews}
          className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Ratings Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Overall Rating</span>
          <p className="text-3xl font-black text-amber-400 mt-2">⭐ {stats?.avgOverall || '4.9'}</p>
          <p className="text-[11px] text-zinc-500 mt-1">{stats?.totalReviews || reviews.length} verified dining reviews</p>
        </div>

        <div className="p-5 rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Food Quality</span>
          <p className="text-3xl font-black text-white mt-2">⭐ {stats?.avgFood || '5.0'}</p>
          <p className="text-[11px] text-emerald-400 mt-1">Exceptional taste scores</p>
        </div>

        <div className="p-5 rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Staff Service</span>
          <p className="text-3xl font-black text-white mt-2">⭐ {stats?.avgService || '4.8'}</p>
          <p className="text-[11px] text-zinc-400 mt-1">Waiter attentiveness</p>
        </div>

        <div className="p-5 rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Ambience</span>
          <p className="text-3xl font-black text-white mt-2">⭐ {stats?.avgAmbience || '4.7'}</p>
          <p className="text-[11px] text-zinc-400 mt-1">Lighting & royal music</p>
        </div>
      </div>

      {/* Reviews Feed */}
      <div className="p-6 rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl space-y-4">
        <h3 className="font-extrabold text-white text-base">Guest Feedback Stream</h3>

        <div className="space-y-3">
          {reviews.map(rev => (
            <div
              key={rev.id}
              className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-2 hover:border-zinc-700 transition"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-zinc-800 text-white font-bold text-xs flex items-center justify-center">
                    {rev.customerName ? rev.customerName[0] : 'G'}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-white">{rev.customerName}</h4>
                    <p className="text-[10px] text-zinc-500">{new Date(rev.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: rev.overallRating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
              </div>

              {rev.comments && (
                <p className="text-xs text-zinc-300 leading-relaxed italic">
                  "{rev.comments}"
                </p>
              )}

              {/* Sub-scores */}
              <div className="flex items-center gap-4 text-[11px] text-zinc-400 pt-1">
                {rev.foodRating && <span>Food: <strong className="text-zinc-200">{rev.foodRating}★</strong></span>}
                {rev.serviceRating && <span>Service: <strong className="text-zinc-200">{rev.serviceRating}★</strong></span>}
                {rev.ambienceRating && <span>Ambience: <strong className="text-zinc-200">{rev.ambienceRating}★</strong></span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
