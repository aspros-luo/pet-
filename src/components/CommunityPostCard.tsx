import React, { useState } from "react";
import { Pet, CommunityPost } from "../types";
import {
  MessageCircle,
  Send,
  Smile,
  Share2,
  Heart
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CommunityPostCardProps {
  key?: string | number;
  post: CommunityPost;
  pets: Pet[];
  toggleLike: (postId: string) => void;
  addReply: (postId: string, content: string) => void;
}

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
}

export default function CommunityPostCard({
  post,
  pets,
  toggleLike,
  addReply
}: CommunityPostCardProps) {
  const [replyText, setReplyText] = useState("");
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeart[]>([]);
  const [heartCount, setHeartCount] = useState(0);

  const handleLikeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Call external state toggle
    toggleLike(post.id);

    // If toggled on (meaning it was not liked, or they are liking again)
    // generate delightful floating hearts at cursor position or centered
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newHeart: FloatingHeart = {
      id: Date.now() + Math.random(),
      x: x || 40,
      y: y || -10
    };

    setFloatingHearts((prev) => [...prev, newHeart]);
    // Auto-cleanup floating hearts
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => h.id !== newHeart.id));
    }, 1200);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    addReply(post.id, replyText);
    setReplyText("");
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-4 relative overflow-hidden"
    >
      {/* Absolute floating particles of love */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        <AnimatePresence>
          {floatingHearts.map((heart) => (
            <motion.div
              key={heart.id}
              initial={{ opacity: 1, y: heart.y, x: heart.x, scale: 0.8 }}
              animate={{
                opacity: 0,
                y: heart.y - 120,
                x: heart.x + (Math.random() * 80 - 40),
                scale: [1, 1.5, 0.6],
                rotate: Math.random() * 40 - 20
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="absolute text-rose-500 font-black text-lg select-none"
            >
              💖
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header author info */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <img
            src={post.authorAvatar}
            alt={post.authorName}
            referrerPolicy="no-referrer"
            className="w-11 h-11 rounded-full object-cover border-2 border-slate-100 shadow-3xs"
          />
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-extrabold text-slate-850 text-sm leading-none">{post.authorName}</span>
              {post.petName && (
                <span className="text-[10px] bg-indigo-50 border border-indigo-100/50 text-indigo-700 font-extrabold px-2 py-0.5 rounded-full shadow-2xs">
                  宠宝: {post.petName}
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-405 block mt-1 leading-none font-medium">{post.timestamp}</span>
          </div>
        </div>

        {/* Right Tags */}
        <div className="flex gap-1 flex-wrap shrink-0">
          {post.tags.map((t, idx) => (
            <span
              key={idx}
              className="text-[9px] font-extrabold text-indigo-600 bg-indigo-50/60 px-2.5 py-1 rounded-full tracking-wide shadow-3xs border border-indigo-100/10"
            >
              #{t}
            </span>
          ))}
        </div>
      </div>

      {/* Post body */}
      <p className="text-sm text-slate-700 leading-relaxed pr-2 whitespace-pre-wrap font-medium">
        {post.content}
      </p>

      {/* Likes / comments feedback bar */}
      <div className="flex items-center gap-6 pt-3 border-t border-slate-100 text-xs font-semibold text-slate-500 flex-wrap">
        <button
          onClick={handleLikeClick}
          className={`flex items-center gap-1.5 transition-all cursor-pointer relative group px-2 py-1.5 rounded-xl hover:bg-rose-50/50 select-none whitespace-nowrap ${
            post.hasLiked ? "text-rose-600 font-bold" : "text-slate-500 hover:text-rose-600"
          }`}
          id={`post-like-btn-${post.id}`}
        >
          {/* Beating Heart Icon container using motion */}
          <motion.div
            animate={
              post.hasLiked
                ? {
                    scale: [1, 1.45, 0.9, 1.25, 1],
                    rotate: [0, -12, 12, -6, 0]
                  }
                : { scale: 1, rotate: 0 }
            }
            transition={{
              duration: 0.5,
              ease: "easeOut"
            }}
          >
            <Heart
              className={`w-4.5 h-4.5 transition-all stroke-[2.5] ${
                post.hasLiked
                  ? "fill-rose-500 text-rose-500 filter drop-shadow-[0_2px_4px_rgba(244,63,94,0.3)] scale-110"
                  : "text-slate-400 group-hover:text-rose-400 group-hover:scale-110"
              }`}
            />
          </motion.div>

          {/* Realtime numerical counter */}
          <span className="font-bold flex items-center font-mono whitespace-nowrap select-none">
            <span>点赞</span>
            <span className="mx-1 font-bold text-slate-200">|</span>
            <motion.span
              key={post.likes}
              initial={{ scale: 0.6, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 15 }}
              className={`inline-block ${post.hasLiked ? "text-rose-600 font-black" : "text-slate-600 font-bold"}`}
            >
              {post.likes}
            </motion.span>
          </span>
        </button>

        <div className="flex items-center gap-1.5 select-none text-slate-500 py-1 px-2 rounded-xl whitespace-nowrap">
          <MessageCircle className="w-4 h-4 text-slate-400 stroke-[2.2]" />
          <span>评论区 ({post.replies.length})</span>
        </div>

        <button className="flex items-center gap-1.5 ml-auto hover:text-indigo-600 py-1.5 px-3 rounded-xl hover:bg-indigo-50/55 transition-colors cursor-pointer text-slate-500 whitespace-nowrap">
          <Share2 className="w-4 h-4 text-slate-400 stroke-[2.2]" />
          <span>转发分享</span>
        </button>
      </div>

      {/* Comments block list */}
      {post.replies.length > 0 && (
        <div className="bg-slate-50/70 p-4 rounded-2.5xl border border-slate-100/50 space-y-3.5 shadow-3xs">
          {post.replies.map((reply) => (
            <div key={reply.id} className="text-xs">
              <div className="flex items-baseline gap-1.5 leading-normal">
                <span className="font-extrabold text-slate-800 shrink-0">{reply.authorName}:</span>
                <span className="text-slate-600 font-medium whitespace-pre-wrap">{reply.content}</span>
              </div>
              <span className="text-[9px] text-slate-400 font-mono scale-95 origin-left block mt-1.5">
                {reply.timestamp}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Reply Form field */}
      <form
        onSubmit={handleFormSubmit}
        className="flex gap-2.5 items-center bg-slate-50/75 border border-slate-200/50 p-2 rounded-2xl focus-within:ring-2 focus-within:ring-indigo-500 focus-within:bg-white focus-within:border-indigo-200 transition-all shadow-3xs"
      >
        <Smile className="w-4.5 h-4.5 text-slate-400 shrink-0 ml-1.5" />
        <input
          type="text"
          required
          placeholder="说句暖心友善的铲屎话..."
          className="w-full text-xs bg-transparent border-none outline-none focus:outline-none focus:ring-0 p-1 font-medium text-slate-700"
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
        />
        <button
          type="submit"
          className="p-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white rounded-xl transition-all font-semibold shrink-0 cursor-pointer shadow-sm shadow-indigo-100 hover:shadow-indigo-200 flex items-center justify-center"
          title="发送"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </motion.div>
  );
}
