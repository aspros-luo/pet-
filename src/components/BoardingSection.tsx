import React, { useState } from "react";
import { Pet, SitterProfile, BoardingBooking } from "../types";
import {
  Home,
  ShieldCheck,
  Star,
  MapPin,
  Calendar,
  Lock,
  MessageCircle,
  Plus,
  Wand2,
  Loader2,
  Check,
  CheckCircle2,
  Coins
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BoardingSectionProps {
  pets: Pet[];
  sitters: SitterProfile[];
  addSitter: (sitter: Omit<SitterProfile, "id" | "rating">) => SitterProfile;
  bookings: BoardingBooking[];
  addBoardingBooking: (booking: Omit<BoardingBooking, "id" | "status">) => BoardingBooking;
}

export default function BoardingSection({
  pets,
  sitters,
  addSitter,
  bookings,
  addBoardingBooking
}: BoardingSectionProps) {
  // Sitter select for booking
  const [activeSitterId, setActiveSitterId] = useState<string>(sitters[0]?.id || "");
  const selectedSitter = sitters.find((s) => s.id === activeSitterId);

  // Boarding booking form states
  const [selectedPetId, setSelectedPetId] = useState<string>(pets[0]?.id || "");
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [endDate, setEndDate] = useState(() => {
    const defaultEnd = new Date();
    defaultEnd.setDate(defaultEnd.getDate() + 3);
    return defaultEnd.toISOString().split("T")[0];
  });
  const [boardingNotes, setBoardingNotes] = useState("");
  const [justBooked, setJustBooked] = useState<BoardingBooking | null>(null);

  // Sitter apply form states
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [applyForm, setApplyForm] = useState({
    name: "",
    ratePerDay: "65",
    experience: "养宠3年，专职全天在岗",
    pitch: "自家环境宽敞通风，大阳台全阳采光，每天固定除尘除菌。性格温和有极佳的猫咪投喂技巧，备有猫薄荷玩具与充足零食..."
  });

  // Sitter AI assistant bio generation
  const [generatingBio, setGeneratingBio] = useState(false);
  const [aiBioOutput, setAiBioOutput] = useState<{ biography: string; trustBadges: string[] } | null>(null);
  const [aiBioError, setAiBioError] = useState("");

  const calculateDays = () => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays || 1;
  };

  const handleBookBoarding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPetId || !activeSitterId || !selectedSitter) return;

    const days = calculateDays();
    const totalPrice = days * selectedSitter.ratePerDay;

    const b = addBoardingBooking({
      petId: selectedPetId,
      sitterId: activeSitterId,
      startDate,
      endDate,
      totalPrice,
      notes: boardingNotes
    });

    setJustBooked(b);
    setBoardingNotes("");
    setTimeout(() => {
      setJustBooked(null);
    }, 4500);
  };

  const handlePolishSitterBio = async () => {
    if (!applyForm.name) {
      setAiBioError("请填写您的昵称或真实称呼。");
      return;
    }
    setGeneratingBio(true);
    setAiBioError("");
    setAiBioOutput(null);

    try {
      const response = await fetch("/api/gemini/sitter-intro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: applyForm.name,
          rate: applyForm.ratePerDay,
          services: ["boarding", "feeding"],
          experience: applyForm.experience,
          petLoverPitch: applyForm.pitch
        })
      });

      if (!response.ok) {
        throw new Error("AI美化服务网络不给力，请重试撰写。");
      }

      const advice = await response.json();
      setAiBioOutput(advice);
    } catch (err: any) {
      setAiBioError(err.message || "未能对接AI美化师。");
    } finally {
      setGeneratingBio(false);
    }
  };

  const handleRegisterSitter = () => {
    if (!applyForm.name || !selectedSitter) return;

    const defaultBio = `自营 neighborhood 宠物宿营看护，养狗经验达 ${applyForm.experience}。环境明朗，热情好客。`;
    const finalBio = aiBioOutput?.biography || defaultBio;

    // Use a lovely avatar
    const avatar = "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=200";

    addSitter({
      name: applyForm.name,
      avatar,
      bio: finalBio,
      ratePerDay: Number(applyForm.ratePerDay) || 60,
      ratePerVisit: 35,
      address: "幸福阳光小区 B栋 702 (邻居身份测试)",
      services: ["boarding", "feeding"],
      experience: applyForm.experience
    });

    // Reset Apply States
    setApplyForm({
      name: "",
      ratePerDay: "65",
      experience: "养宠3年",
      pitch: ""
    });
    setAiBioOutput(null);
    setShowApplyForm(false);
  };

  const getPetName = (id: string) => {
    return pets.find((p) => p.id === id)?.name || "爱宠";
  };

  const getSitterName = (id: string) => {
    return sitters.find((s) => s.id === id)?.name || "热星邻居";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="boarding-section-container">
      {/* Left Columns (8 cols): Neighbor boarder list & Sitter apply portal */}
      <div className="lg:col-span-8 space-y-6">
        {/* Neighborhood introduction banner */}
        <div className="bg-slate-900 rounded-3xl p-6 text-white border border-slate-800 relative overflow-hidden shadow-md">
          <div className="absolute top-1/2 right-4 transform -translate-y-1/2 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl opacity-60 pointer-events-none" />

          <div className="flex justify-between items-center relative z-10 flex-wrap gap-4">
            <div>
              <span className="text-[10px] font-bold text-indigo-400 bg-white/10 uppercase tracking-widest px-3 py-1 rounded-full border border-white/10 inline-block mb-2">
                邻里互助寄养
              </span>
              <h2 className="text-xl font-bold">不出远门的本地宠宝民宿</h2>
              <p className="text-xs text-slate-300 mt-1 max-w-lg leading-normal">
                精选同一小区的爱宠邻家，为您的爱宠提供零寂寞、舒适安全、全天带玩喂水的暖心假期生活。
              </p>
            </div>
            <button
              onClick={() => setShowApplyForm(!showApplyForm)}
              className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-full flex items-center gap-1.5 transition-all shadow-sm shrink-0"
              id="apply-helper-sitter-btn"
            >
              <Plus className="w-4 h-4" /> 成为看护邻居
            </button>
          </div>
        </div>

        {/* Join Sitter Form */}
        <AnimatePresence>
          {showApplyForm && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4"
            >
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-indigo-600" />
                入驻邻里寄养看护员 (AI 写手辅助)
              </h3>
              <p className="text-xs text-slate-400">
                输入您的基础技能特征与看护口号，使用AI润色一键排版写出高信任度社区简历。
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">您的邻里称呼 *</label>
                    <input
                      type="text"
                      required
                      placeholder="例如: 陈阿姨 或 小王"
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                      value={applyForm.name}
                      onChange={(e) => setApplyForm({ ...applyForm, name: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">寄养单价 (元/天)</label>
                      <input
                        type="number"
                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                        value={applyForm.ratePerDay}
                        onChange={(e) => setApplyForm({ ...applyForm, ratePerDay: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">看护经验/工龄</label>
                      <input
                        type="text"
                        placeholder="例如: 养猫4年/多猫家庭"
                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                        value={applyForm.experience}
                        onChange={(e) => setApplyForm({ ...applyForm, experience: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">看护宣言 & 居家配置 *</label>
                    <textarea
                      rows={3}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3"
                      placeholder="描述自家的空间、喂饭习惯、陪伴度..."
                      value={applyForm.pitch}
                      onChange={(e) => setApplyForm({ ...applyForm, pitch: e.target.value })}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handlePolishSitterBio}
                    disabled={generatingBio || !applyForm.pitch}
                    className="w-full py-2.5 bg-indigo-50 hover:bg-indigo-100 disabled:bg-slate-100 text-indigo-600 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {generatingBio ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                    使用 Gemini 精巧润色我的简历
                  </button>
                  {aiBioError && <div className="text-xs text-rose-600 font-medium">{aiBioError}</div>}
                </div>

                {/* AI Bio response display logic */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/50 flex flex-col justify-between">
                  {aiBioOutput ? (
                    <div className="space-y-4">
                      <div>
                        <span className="text-[9px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">
                          AI 润色文案
                        </span>
                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">{aiBioOutput.biography}</p>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-sky-700 bg-sky-50 border border-sky-100 px-2 py-0.5 rounded-full">
                          获取信任徽章
                        </span>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {aiBioOutput.trustBadges.map((badge, i) => (
                            <span key={i} className="text-[10px] text-slate-500 bg-white border border-slate-200 rounded px-1.5 py-0.5">
                              ⭐ {badge}
                            </span>
                          ))}
                        </div>
                      </div>
                      <button
                        onClick={handleRegisterSitter}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all"
                      >
                        <Check className="w-4 h-4" /> 采用 AI 文案并入驻上线
                      </button>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                      <Home className="w-10 h-10 text-slate-300 stroke-1 mb-2" />
                      <p className="text-xs">填写左侧内容并点击[一键润色]，AI将在此生成让人安心、暖化的宿主简介！</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sitters Cards list */}
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-800 text-lg flex items-center gap-2">
            <Home className="w-5 h-5 text-indigo-600" />
            附近小区宿家列表 ({sitters.length})
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sitters.map((s) => (
              <div
                key={s.id}
                onClick={() => {
                  setActiveSitterId(s.id);
                  if (pets.length > 0) setSelectedPetId(pets[0].id);
                }}
                className={`p-5 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between ${
                  s.id === activeSitterId
                    ? "bg-indigo-50/20 border-indigo-200 shadow-2xs"
                    : "bg-white border-slate-100 hover:border-slate-200"
                }`}
                id={`sitter-card-${s.id}`}
              >
                <div className="flex gap-4">
                  <img
                    referrerPolicy="no-referrer"
                    src={s.avatar}
                    alt={s.name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-slate-800 text-sm">{s.name}</h4>
                      <span className="text-[10px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded font-mono font-bold flex items-center gap-0.5 shrink-0">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        {s.rating}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium mt-1 truncate">
                      <MapPin className="w-3 h-3" />
                      <span>{s.address}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                      看护资质: <span className="text-slate-600 font-sans font-medium">{s.experience}</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-500 mt-3 line-clamp-3 leading-normal bg-slate-50/50 p-2.5 rounded-xl border border-slate-100/50">
                  {s.bio}
                </p>

                <div className="flex justify-between items-center mt-4 pt-3.5 border-t border-slate-100">
                  <div className="flex gap-1.5">
                    {s.services.includes("boarding") && (
                      <span className="text-[9px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100/30 rounded-full px-2.5 py-0.5">
                        寄养 ¥{s.ratePerDay}/天
                      </span>
                    )}
                    {s.services.includes("feeding") && (
                      <span className="text-[9px] font-bold text-sky-700 bg-sky-50 border border-sky-100/30 rounded-full px-2.5 py-0.5">
                        上门 ¥{s.ratePerVisit}/起
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> 第三方护航
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column (4 cols): Reservation pane & history stays */}
      <div className="lg:col-span-4 space-y-6">
        {/* Booking Form drawer */}
        {selectedSitter ? (
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs">
            <h3 className="font-semibold text-slate-800 text-base flex items-center gap-2 mb-4">
              <Home className="w-5 h-5 text-indigo-600" />
              向爱伴宿主发起预约
            </h3>

            <div className="mb-4 flex items-center gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <img
                referrerPolicy="no-referrer"
                src={selectedSitter.avatar}
                alt={selectedSitter.name}
                className="w-9 h-9 rounded-full object-cover"
              />
              <div>
                <h4 className="text-xs font-bold text-slate-800">{selectedSitter.name}</h4>
                <p className="text-[10px] text-slate-400">宿主日均价: ¥{selectedSitter.ratePerDay}/天</p>
              </div>
            </div>

            <form onSubmit={handleBookBoarding} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">托付宿营的小可爱</label>
                <select
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                  value={selectedPetId}
                  onChange={(e) => setSelectedPetId(e.target.value)}
                >
                  {pets.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">入住时间</label>
                  <input
                    type="date"
                    required
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">接走时间</label>
                  <input
                    type="date"
                    required
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">给邻家看护人的嘱咐 / 零食习惯</label>
                <textarea
                  rows={2}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                  placeholder="如: 会带好自己的狗窝和小被子，比较亲猫，每天习惯傍晚出门尿尿..."
                  value={boardingNotes}
                  onChange={(e) => setBoardingNotes(e.target.value)}
                />
              </div>

              <div className="p-3.5 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 flex justify-between items-center text-xs">
                <div>
                  <span className="text-slate-500">入住总天数:</span>
                  <span className="font-mono font-bold text-slate-700 ml-1">{calculateDays()} 天</span>
                </div>
                <div className="flex items-center gap-1 font-mono font-bold text-indigo-700">
                  <Coins className="w-4 h-4 text-emerald-500" />
                  <span>¥{calculateDays() * selectedSitter.ratePerDay}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={pets.length === 0}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold rounded-xl text-xs transition-colors shadow-xs cursor-pointer"
              >
                签署邻里寄养协议 & 预定
              </button>
            </form>

            <AnimatePresence>
              {justBooked && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-4 p-3 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-start gap-2 text-xs text-emerald-800"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">寄养预约发出并自动确认!</span>
                    <p className="text-[11px] text-emerald-700/80 leading-normal mt-0.5">
                      宿主 {getSitterName(justBooked.sitterId)} 已接单。总额 ¥{justBooked.totalPrice} 会被担保，看护结束完成交接后再行结算。
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className="p-6 text-center text-slate-400 bg-white border border-slate-100 rounded-3xl">
            请选择左侧合适宿主以开启看护日落预约单。
          </div>
        )}

        {/* Booked Stay history */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs">
          <h3 className="font-semibold text-slate-800 text-base flex items-center gap-2 mb-4">
            <Lock className="w-4 h-4 text-indigo-600" />
            我的历次社区看护行程 ({bookings.length})
          </h3>

          <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 text-xs">
            {bookings.length === 0 ? (
              <p className="text-slate-400 text-center py-6">暂无社区托付纪事。</p>
            ) : (
              bookings.map((b) => (
                <div key={b.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 relative">
                  <span className="absolute top-3 right-3 text-[10px] font-bold text-indigo-600 font-mono">
                    ¥{b.totalPrice}
                  </span>
                  <div className="font-semibold text-slate-800 pr-10">
                     {getPetName(b.petId)} 托付给 {getSitterName(b.sitterId)}
                  </div>
                  <div className="flex gap-1.5 items-center text-[10px] text-slate-400 mt-2.5 pt-2 border-t border-slate-200/40">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>自 {b.startDate} 至 {b.endDate}</span>
                    <span className="ml-auto bg-emerald-50 text-emerald-600 border border-emerald-100 rounded px-1 shrink-0">
                      已排期
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
