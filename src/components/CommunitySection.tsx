import React, { useState } from "react";
import { Pet, CommunityPost } from "../types";
import {
  Plus,
  Compass,
  Tags,
  Send
} from "lucide-react";
import { motion } from "motion/react";
import CommunityPostCard from "./CommunityPostCard";

interface CommunitySectionProps {
  pets: Pet[];
  posts: CommunityPost[];
  addPost: (content: string, petName?: string, tags?: string[]) => void;
  toggleLike: (postId: string) => void;
  addReply: (postId: string, content: string) => void;
}

export default function CommunitySection({
  pets,
  posts,
  addPost,
  toggleLike,
  addReply
}: CommunitySectionProps) {
  const [newPostContent, setNewPostContent] = useState("");
  const [selectedPetName, setSelectedPetName] = useState("");
  const [selectedTag, setSelectedTag] = useState("社区日常");

  // Filter tags
  const [activeFilterTag, setActiveFilterTag] = useState<string | null>(null);

  // active reply states map (postId -> current typing reply text)
  const [replyInputMap, setReplyInputMap] = useState<Record<string, string>>({});

  const handleCreatePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    addPost(newPostContent, selectedPetName || undefined, [selectedTag]);
    setNewPostContent("");
    setSelectedPetName("");
  };

  const handleReplySubmit = (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const txt = replyInputMap[postId];
    if (!txt || !txt.trim()) return;

    addReply(postId, txt);
    // Clear typing input
    setReplyInputMap((prev) => ({
      ...prev,
      [postId]: ""
    }));
  };

  const getTagsCount = () => {
    const allTags = posts.flatMap((p) => p.tags);
    const counts: Record<string, number> = {};
    allTags.forEach((t) => {
      counts[t] = (counts[t] || 0) + 1;
    });
    return counts;
  };

  const filteredPosts = activeFilterTag
    ? posts.filter((p) => p.tags.includes(activeFilterTag))
    : posts;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="community-section-container">
      {/* Left Column (8 cols): Post publisher & timeline list */}
      <div className="lg:col-span-8 space-y-6">
        {/* Post Publisher Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs">
          <form onSubmit={handleCreatePostSubmit} className="space-y-4">
            <div className="flex gap-4 items-start">
              <img
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150"
                alt="My Avatar"
                className="w-10 h-10 rounded-full object-cover shrink-0"
              />
              <textarea
                className="w-full text-sm bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-2xl p-3.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[90px]"
                placeholder="记录爱宠憨态，吐槽上门铲屎糗事，或者向领区征集寄养伙伴..."
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-3 flex-wrap">
                {/* Pet tag tagger */}
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="font-medium text-slate-500">带上自家毛孩:</span>
                  <select
                    className="bg-slate-50 border border-slate-250 rounded-lg p-1 text-xs"
                    value={selectedPetName}
                    onChange={(e) => setSelectedPetName(e.target.value)}
                  >
                    <option value="">（不绑定）</option>
                    {pets.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Subtopic Tagger */}
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="font-medium">版块专区:</span>
                  <select
                    className="bg-slate-50 border border-slate-255 rounded-lg p-1 text-xs"
                    value={selectedTag}
                    onChange={(e) => setSelectedTag(e.target.value)}
                  >
                    <option value="社区日常">🏠 社区日常</option>
                    <option value="美容预约">✂️ 秀一秀洗完澡的香香</option>
                    <option value="邻里寄养">🏡 求助寄养邻居</option>
                    <option value="上门喂食">🍲 上门打卡快报</option>
                    <option value="铲屎经验">🐾 养宠秘籍</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={!newPostContent.trim()}
                className="py-1.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-xs font-semibold rounded-full flex items-center gap-1 transition-colors"
              >
                <Send className="w-3.5 h-3.5" /> 发帖分享
              </button>
            </div>
          </form>
        </div>

        {/* Timeline Posts List */}
        <div className="space-y-5">
          {filteredPosts.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-12">暂无该专区的发帖。可以在上面发布第一条动态！</p>
          ) : (
            filteredPosts.map((post) => (
              <CommunityPostCard
                key={post.id}
                post={post}
                pets={pets}
                toggleLike={toggleLike}
                addReply={addReply}
              />
            ))
          )}
        </div>
      </div>

      {/* Right Column (4 cols): Tag aggregates & sidebars */}
      <div className="lg:col-span-4 space-y-6">
        {/* Hot Subtopics Tags cloud */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs">
          <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2 mb-4">
            <Tags className="w-4 h-4 text-indigo-600" />
            热点小区专区专栏
          </h3>

          <div className="space-y-2 text-xs">
            {/* Reset All filter */}
            <div
              onClick={() => setActiveFilterTag(null)}
              className={`p-2.5 rounded-2xl cursor-pointer flex justify-between items-center transition-all ${
                activeFilterTag === null
                  ? "bg-indigo-600 text-white font-bold"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span>🌐 全部话题</span>
              <span>{posts.length} 条</span>
            </div>

            {Object.entries(getTagsCount()).map(([tag, count]) => (
              <div
                key={tag}
                onClick={() => setActiveFilterTag(tag)}
                className={`p-2.5 rounded-2xl cursor-pointer flex justify-between items-center transition-all ${
                  activeFilterTag === tag
                    ? "bg-indigo-600 text-white font-bold"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span># {tag}</span>
                <span className="font-mono text-[10px] bg-black/10 px-1.5 py-0.5 rounded">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Community Guidelines card */}
        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-3xl p-6 text-white border border-slate-800 relative overflow-hidden">
          <div className="mt-1 flex items-start gap-3">
            <Compass className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-sm">邻居友好条约</h4>
              <p className="text-[11px] text-slate-300 mt-1 lines-normal leading-relaxed">
                小区铲屎官是一家。禁止发布攻击、辱骂及不实就医言论。进行邻宿托付、寄养及喂养时，请签署《邻里看护雇佣免责守则》。
              </p>
              <div className="flex gap-2 mt-4 text-[10px] tracking-wide text-indigo-200">
                <span className="bg-white/10 px-2 py-0.5 rounded"># 社区互保</span>
                <span className="bg-white/10 px-2 py-0.5 rounded"># 急救演习</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
