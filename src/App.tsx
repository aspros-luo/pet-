/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { usePetData } from "./hooks/usePetData";
import HealthSection from "./components/HealthSection";
import GroomingSection from "./components/GroomingSection";
import BoardingSection from "./components/BoardingSection";
import FeedingSection from "./components/FeedingSection";
import CommunitySection from "./components/CommunitySection";
import { loginWithGoogle, logoutUser } from "./firebase";
import {
  Activity,
  Scissors,
  Home,
  Utensils,
  MessageCircle,
  Heart,
  Menu,
  X,
  LogIn,
  LogOut,
  Database,
  Lock,
  CloudLightning,
  Sparkles,
  Plus,
  Award,
  ShieldCheck,
  Star,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"health" | "grooming" | "boarding" | "feeding" | "community">("health");

  // Hook up full centralized state
  const data = usePetData();

  // Smooth scroll to the main content section when switching tabs
  const handleTabChange = (tabId: "health" | "grooming" | "boarding" | "feeding" | "community") => {
    setActiveTab(tabId);
    
    // Give state a brief window to update, then scroll smoothly
    setTimeout(() => {
      const viewer = document.getElementById("main-frame-viewer");
      if (viewer) {
        const headerOffset = 85; 
        const elementPosition = viewer.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }
    }, 60);
  };

  const [authError, setAuthError] = useState<string | null>(null);

  const handleLogin = async () => {
    try {
      setAuthError(null);
      await loginWithGoogle();
    } catch (err: any) {
      console.error("Login caught in App component:", err);
      let msg = "登录遭遇异常，云端接入暂缓 (Login encountered an issue)";
      if (err?.code === "auth/popup-closed-by-user" || err?.message?.includes("popup-closed-by-user")) {
        msg = "由于浏览器安全防护或弹窗中途关闭，云端认证未完成。请在新标签页中单独打开访问以绕开该 iframe 限制。 (Popup closed or blocked by browser/user)";
      } else if (err?.code === "auth/popup-blocked" || err?.message?.includes("popup-blocked")) {
        msg = "浏览器安全规则拦截了授权登录窗口，请设为允许该网站弹出窗。 (Popup blocked by browser)";
      } else if (err?.message) {
        msg = `${err.message} (${err.code || "unknown-code"})`;
      }
      setAuthError(msg);
    }
  };

  const navigationItems = [
    { id: "health", label: "健康追踪 & AI诊疗", shortLabel: "AI诊疗", icon: Activity, desc: "宠物电子档案、接种日志及AI医疗指导咨询" },
    { id: "grooming", label: "专属美容预约", shortLabel: "美容预约", icon: Scissors, desc: "配对高级美容师、一键AI定制毛发SPA提案" },
    { id: "boarding", label: "邻里家庭寄养", shortLabel: "家庭寄养", icon: Home, desc: "查看本地邻舍寄养、日期定制预订、AI入驻" },
    { id: "feeding", label: "外出上门喂食", shortLabel: "上门喂食", icon: Utensils, desc: "委托邻里上门喂食、铲屎，可实时模拟进度遥测快报" },
    { id: "community", label: "小区萌爪社区", shortLabel: "萌爪社区", icon: MessageCircle, desc: "#美容洗护、#上门喂食心得，与同区铲屎官闲聊点赞" }
  ] as const;

  const activeItem = navigationItems.find((n) => n.id === activeTab);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900 pb-16 md:pb-0">
      {/* 🐾 Premium Top Header Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center justify-between w-full sm:w-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-slate-900 tracking-tight text-base sm:text-lg flex items-center gap-1.5 leading-none">
                PetPulse <span className="text-indigo-600">宠友互助空间</span>
              </h1>
              <p className="text-[10px] text-slate-400 mt-1 font-medium font-mono">
                COMPREHENSIVE PET CARE & SOCIAL HUB
              </p>
            </div>
          </div>
        </div>

        {/* Desktop Top center brief */}
        <div className="hidden md:flex items-center gap-6 text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-1.5 bg-slate-50 p-2 px-3 rounded-full border border-slate-150">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>就诊AI助手：24h 护航</span>
          </div>
          <div className="flex items-center gap-1">
            <span>在线邻里看护员:</span>
            <span className="font-bold text-indigo-600 font-mono">{data.sitters.length} 名</span>
          </div>
        </div>

        {/* Firebase Authentication & Cloud State Panel */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          {data.authLoading ? (
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-slate-300 border-t-indigo-600 rounded-full animate-spin" />
              <span>正在连接云服务...</span>
            </div>
          ) : data.currentUser ? (
            <div className="flex items-center gap-3 bg-indigo-50/60 p-1.5 pl-3 pr-2.5 rounded-2xl border border-indigo-100/50">
              <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-[11px] font-bold text-slate-800 leading-tight">
                  {data.currentUser.displayName || "宠友用户"}
                </span>
                <span className="text-[9px] text-emerald-600 font-extrabold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  已接入云端数据库
                </span>
              </div>
              {data.currentUser.photoURL ? (
                <img
                  src={data.currentUser.photoURL}
                  alt="avatar"
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full border-2 border-white shadow-xs"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold font-mono">
                  {(data.currentUser.displayName || "P").substring(0, 1).toUpperCase()}
                </div>
              )}
              <button
                onClick={logoutUser}
                title="退出云空间(Logout)"
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-white rounded-lg transition-all"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 w-full sm:w-auto">
              {/* Optional Prompt Info */}
              <span className="text-[10px] text-slate-400 hidden lg:inline-flex items-center gap-1 bg-slate-100/80 px-2 py-1 rounded-md">
                <Lock className="w-3 h-3 text-slate-400" />
                当前为单机沙盒模式
              </span>
              <button
                onClick={handleLogin}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 text-xs font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-2xl shadow-md shadow-indigo-100 hover:shadow-lg hover:shadow-indigo-200 transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>授权登录云空间</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* 📱 Premium iOS-style Persistent Bottom Navigation Bar for Mobile/App View */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur-xl border-t border-slate-150/60 flex justify-around items-center px-3 py-1.5 pb-safe md:hidden shadow-[0_-5px_20px_rgba(0,0,0,0.03)]">
        {navigationItems.map((n) => {
          const Icon = n.icon;
          const isSelected = n.id === activeTab;
          return (
            <button
              key={n.id}
              onClick={() => handleTabChange(n.id)}
              className="flex flex-col items-center justify-center py-1.5 px-2.5 min-w-[60px] rounded-xl relative transition-all active:scale-95 cursor-pointer"
              id={`mobile-tab-${n.id}`}
            >
              {isSelected && (
                <motion.div
                  layoutId="activeMobileTabIndicator"
                  className="absolute inset-[2px] bg-indigo-50/65 rounded-2xl -z-10"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <div className={`transition-all duration-200 ${isSelected ? "text-indigo-600 scale-110" : "text-slate-400 hover:text-slate-600"}`}>
                <Icon className="w-5 h-5 stroke-[2.2]" />
              </div>
              <span className={`text-[10px] font-bold mt-1 tracking-tight transition-all truncate ${isSelected ? "text-indigo-600 font-extrabold" : "text-slate-500 font-semibold"}`}>
                {n.shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6" id="app-workspace-flow">
        {/* 🌟 PREMIUM BENTO DASHBOARD & REALTIME NEIGHBORHOOD HUD */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 bg-white/60 p-5 rounded-3xl border border-slate-100/80 backdrop-blur-sm shadow-[0_8px_30px_rgb(0,0,0,0.02)]">
          {/* Greeting Hero & Community Bulletin Info (7 cols) */}
          <div className="md:col-span-7 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black tracking-wider text-indigo-700 bg-indigo-50/80 px-2.5 py-1 rounded-full uppercase font-mono flex items-center gap-1 border border-indigo-150/20 shadow-2xs">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  社区温暖互助云空间正安全运行
                </span>
                <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1 border border-emerald-100/50 font-mono">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                  活跃领居: {data.sitters.length} 名
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-3.5 leading-snug">
                爱宠的专属数字港湾 <span className="text-indigo-600 block sm:inline">与邻里关爱之家</span>
              </h2>
              <p className="text-xs text-slate-550 mt-2.5 leading-relaxed">
                宠友互助空间是专为社区打造的综合养宠微服务枢纽。您可以使用 24 小时 AI 智能诊疗与定制洗护，在要出差、加班时一键委托经过认证的邻里看护，在线监控喂食打卡；或在发布广场记录分享每一次与毛孩子的快乐时光！
              </p>
            </div>

            {/* Bulletins marquee/sticker */}
            <div className="flex items-center gap-2.5 bg-slate-50/70 border border-slate-100 p-3 rounded-2xl text-xs text-slate-600 mt-2">
              <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                <Info className="w-3.5 h-3.5 shrink-0" />
              </span>
              <div className="truncate font-medium text-slate-600">
                <span className="font-extrabold text-slate-900">[社区广播]</span> 
                 今晨 09:30 已完成公用草坪与萌宠乐园深度驱虫消杀，备用简易医药箱已补给至社区前台。
              </div>
            </div>
          </div>

          {/* Quick Pet Hub Row - Live Status indicators (5 cols) */}
          <div className="md:col-span-5 bg-gradient-to-br from-indigo-50/40 via-purple-50/20 to-indigo-50/20 p-5 rounded-2.5xl border border-indigo-100/50 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-indigo-100/30">
                <span className="text-xs font-black text-indigo-950 flex items-center gap-1.5 uppercase tracking-wide">
                  <Heart className="w-4 h-4 text-indigo-600 fill-indigo-600 animate-pulse" />
                  在线档案爱宠 ({data.pets.length})
                </span>
                <button
                  onClick={() => setActiveTab("health")}
                  className="text-[10px] font-extrabold text-indigo-700 hover:text-indigo-950 flex items-center gap-0.5 bg-white px-2 py-0.5 rounded-lg shadow-2xs hover:shadow-1xs active:scale-95 transition-all cursor-pointer border border-indigo-100/30"
                >
                  <Plus className="w-3 h-3" />
                  <span>添加/管理</span>
                </button>
              </div>

              {/* Dynamic Pet Row List */}
              <div className="mt-3.5 space-y-2">
                {data.pets.map((p) => {
                  const hasVaccCheck = data.healthLogs.some(log => log.petId === p.id && log.type === "vaccination");
                  return (
                    <div key={p.id} className="flex items-center justify-between bg-white/75 hover:bg-white p-2 rounded-xl border border-indigo-100/10 shadow-2xs transition-all">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={p.avatar}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full border border-indigo-100 object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-slate-900 truncate leading-tight">{p.name}</p>
                          <p className="text-[9px] text-slate-400 font-medium truncate mt-0.5">{p.breed}</p>
                        </div>
                      </div>
                      
                      <div className="text-right shrink-0">
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full inline-block ${
                          hasVaccCheck 
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100/50" 
                            : "bg-amber-50 text-amber-700 border border-amber-100/50"
                        }`}>
                          {hasVaccCheck ? "接种正常" : "建议检查"}
                        </span>
                        <p className="text-[8px] text-slate-400 mt-1 font-mono">{p.age} 岁 • {p.weight} kg</p>
                      </div>
                    </div>
                  );
                })}
                {data.pets.length === 0 && (
                  <div className="py-6 text-center text-xs text-slate-400 font-medium">
                    暂无绑定爱宠。请在健康助理中添加档案 🐾
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Stats Panel */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-indigo-100/35 text-center">
              <div className="bg-white/45 p-2 rounded-xl border border-indigo-150/10">
                <span className="block text-xs font-black text-indigo-950 font-mono leading-none">{data.healthLogs.length}</span>
                <span className="text-[8px] text-slate-450 font-bold block mt-1">医疗病志</span>
              </div>
              <div className="bg-white/45 p-2 rounded-xl border border-indigo-150/10">
                <span className="block text-xs font-black text-indigo-950 font-mono leading-none">
                  {data.feedingRequests.length + data.groomingBookings.length}
                </span>
                <span className="text-[8px] text-slate-450 font-bold block mt-1">预约看护</span>
              </div>
              <div className="bg-white/45 p-2 rounded-xl border border-indigo-150/10">
                <span className="block text-xs font-black text-indigo-950 font-mono leading-none">{data.communityPosts.length}</span>
                <span className="text-[8px] text-slate-450 font-bold block mt-1">社区瞬间</span>
              </div>
            </div>
          </div>
        </div>

        {/* Responsive Desktop Side Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start flex-1">
          {/* Left Column Tab bar (3 cols) */}
          <nav className="hidden md:block md:col-span-3 space-y-2 bg-white p-4 rounded-3xl border border-slate-100 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase px-3 block mb-4">
              主导航板块
            </span>

            {navigationItems.map((n) => {
              const Icon = n.icon;
              const isSelected = n.id === activeTab;

              return (
                <div
                  key={n.id}
                  onClick={() => handleTabChange(n.id)}
                  className={`group p-3 rounded-2xl cursor-pointer flex items-start gap-3 border.2 transition-all ${
                    isSelected
                      ? "bg-indigo-600 text-white shadow-sm ring-4 ring-indigo-50"
                      : "bg-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50/70"
                  }`}
                  id={`nav-link-${n.id}`}
                >
                  <div className={`mt-0.5 p-2 rounded-xl shrink-0 ${
                    isSelected ? "bg-white/15 text-white" : "bg-slate-50 text-slate-500 group-hover:bg-slate-100"
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className={`font-bold text-sm tracking-wide block ${
                      isSelected ? "text-white" : "text-slate-800"
                    }`}>
                      {n.label}
                    </span>
                    <span className={`text-[10px] mt-0.5 block leading-normal line-clamp-2 ${
                      isSelected ? "text-indigo-100/80 font-medium" : "text-slate-400"
                    }`}>
                      {n.desc}
                    </span>
                  </div>
                </div>
              );
            })}
          </nav>

          {/* Right main viewing area (9 cols) */}
          <main className="col-span-1 md:col-span-9 flex flex-col" id="main-frame-viewer">
            {/* active tab header description details */}
            {activeItem && (
              <div className="mb-6 pb-4 border-b border-slate-100/60">
                <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  {React.createElement(activeItem.icon, { className: "w-6 h-6 md:w-7 md:h-7 text-indigo-600 stroke-[2.5]" })}
                  {activeItem.label}
                </h2>
                <p className="text-[11px] md:text-xs text-slate-450 mt-1.5 font-medium leading-relaxed">
                  {activeItem.desc} — 您的贴心伴宠社区帮手。
                </p>
              </div>
            )}

            {/* Sub Section rendering router details */}
            <div className="flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeTab === "health" && (
                    <HealthSection
                      pets={data.pets}
                      addPet={data.addPet}
                      healthLogs={data.healthLogs}
                      addHealthLog={data.addHealthLog}
                    />
                  )}
                  {activeTab === "grooming" && (
                    <GroomingSection
                      pets={data.pets}
                      stylists={data.stylists}
                      packages={data.packages}
                      bookings={data.groomingBookings}
                      addBooking={data.addGroomingBooking}
                    />
                  )}
                  {activeTab === "boarding" && (
                    <BoardingSection
                      pets={data.pets}
                      sitters={data.sitters}
                      addSitter={data.addSitterProfile}
                      bookings={data.boardingBookings}
                      addBoardingBooking={data.addBoardingBooking}
                    />
                  )}
                  {activeTab === "feeding" && (
                    <FeedingSection
                      pets={data.pets}
                      sitters={data.sitters}
                      feedingRequests={data.feedingRequests}
                      addFeedingRequest={data.addFeedingRequest}
                      assignSitterToFeeding={data.assignSitterToFeeding}
                      addFeedingReportChunk={data.addFeedingReportChunk}
                    />
                  )}
                  {activeTab === "community" && (
                    <CommunitySection
                      pets={data.pets}
                      posts={data.communityPosts}
                      addPost={data.addCommunityPost}
                      toggleLike={data.toggleLikePost}
                      addReply={data.addCommunityReply}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </div>
      </div>

      {/* 🐾 Simple Human footer */}
      <footer className="bg-white border-t border-slate-100 py-6 text-xs text-slate-400 text-center mt-auto font-mono">
        <p>© 2026 PetPulse Care & Community Hub. Built with full stack capabilities.</p>
      </footer>

      {/* 🔐 Auth Error Modal explaining popup-closed and redirect options */}
      <AnimatePresence>
        {authError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-100 shadow-2xl relative overflow-hidden text-left"
            >
              {/* Decorative top bar */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-600" />
              
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/50 flex items-center justify-center text-amber-500 shrink-0">
                  <Lock className="w-6 h-6 animate-pulse" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-extrabold text-slate-900 tracking-tight leading-snug">
                    授权弹窗异常说明 <span className="text-amber-600 block sm:inline text-xs font-mono font-bold sm:ml-2">[Auth Notice]</span>
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">
                    IFRAME PRIVACY & POPUP SECURITY GATE
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4 text-slate-600">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100/80 text-xs">
                  <p className="font-bold text-slate-800">错误描述 / Error details:</p>
                  <p className="text-slate-600 mt-1.5 font-mono bg-white p-2.5 rounded-xl border border-slate-200/50 break-words">
                    {authError}
                  </p>
                </div>

                <div className="text-xs space-y-2.5">
                  <p className="font-bold text-slate-800">💡 为什么会这样？ (Why this happens)</p>
                  <p className="leading-relaxed text-slate-500">
                    由于浏览器在 <strong>Iframe 框架内（如 AI Studio 预览机制）</strong> 中实施了第三方权限与跨域隔离策略，点击登录弹窗可能被拦截，或是认证凭证无法回传。
                  </p>
                  
                  <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100/50 space-y-2 text-indigo-950">
                    <p className="font-bold text-xs flex items-center gap-1.5 text-indigo-900">
                      <Sparkles className="w-4 h-4 text-indigo-600 animate-spin-slow" />
                      极速解决途径 / Recommended Action:
                    </p>
                    <p className="text-indigo-800 leading-relaxed font-semibold">
                      点击右上角的 <strong>“在新标签页打开 (Open in a New Tab)”</strong> ↗ 按钮独立运行，限制便会消除，即可一键完成云数据库同步！
                    </p>
                    <div className="mt-2.5">
                      <p className="text-[10px] text-indigo-600 font-bold mb-1">专属直连极速网址:</p>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={window.location.href}
                          onClick={(e) => (e.target as HTMLInputElement).select()}
                          className="font-mono text-[10px] bg-white text-indigo-900 p-2 rounded-lg border border-indigo-200/80 flex-1 select-all cursor-pointer"
                        />
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(window.location.href);
                          }}
                          className="px-2.5 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white rounded-lg text-[10px] font-extrabold transition-all"
                        >
                          复制网址
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setAuthError(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3 px-4 rounded-2xl active:scale-95 transition-all text-center"
                >
                  继续本地沙盒使用 (Stay Offline)
                </button>
                <button
                  onClick={() => {
                    setAuthError(null);
                    window.open(window.location.href, "_blank");
                  }}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center gap-1.5 text-white font-extrabold text-xs py-3 px-4 rounded-2xl shadow-md shadow-indigo-150 hover:shadow-lg active:scale-95 transition-all cursor-pointer text-center"
                >
                  <CloudLightning className="w-3.5 h-3.5" />
                  新窗口访问并登录
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
