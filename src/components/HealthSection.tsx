import React, { useState } from "react";
import { Pet, HealthLog } from "../types";
import {
  Plus,
  Activity,
  Calendar,
  Weight,
  Thermometer,
  Sparkles,
  ShieldAlert,
  Loader2,
  Trash,
  Check,
  CircleCheck,
  Dumbbell
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface HealthSectionProps {
  pets: Pet[];
  addPet: (pet: Omit<Pet, "id">) => Pet;
  healthLogs: HealthLog[];
  addHealthLog: (log: Omit<HealthLog, "id">) => HealthLog;
}

export default function HealthSection({
  pets,
  addPet,
  healthLogs,
  addHealthLog
}: HealthSectionProps) {
  // Navigation / active pet tabs
  const [selectedPetId, setSelectedPetId] = useState<string>(pets[0]?.id || "");
  const activePet = pets.find((p) => p.id === selectedPetId);

  // Forms states
  const [showAddPet, setShowAddPet] = useState(false);
  const [petForm, setPetForm] = useState({
    name: "",
    type: "dog" as "dog" | "cat" | "other",
    breed: "",
    age: "",
    weight: "",
    gender: "male" as "male" | "female",
    avatar: ""
  });

  const [logForm, setLogForm] = useState({
    type: "vaccination" as HealthLog["type"],
    title: "",
    notes: ""
  });

  // AI Symptoms states
  const [symptomsInput, setSymptomsInput] = useState("");
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<{
    assessment: string;
    nextSteps: string[];
    warningSigns: string[];
    recommendations: string;
  } | null>(null);
  const [adviceError, setAdviceError] = useState("");

  const handleCreatePet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!petForm.name || !petForm.breed) return;

    // Use a lovely default pet photo from unsplash if custom url is missing
    const defaultAvatars: Record<string, string> = {
      dog: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=300",
      cat: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=300",
      other: "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&q=80&w=300"
    };

    const pet = addPet({
      name: petForm.name,
      type: petForm.type,
      breed: petForm.breed,
      age: Number(petForm.age) || 1,
      weight: Number(petForm.weight) || 5,
      gender: petForm.gender,
      avatar: petForm.avatar || defaultAvatars[petForm.type]
    });

    setSelectedPetId(pet.id);
    setShowAddPet(false);
    setPetForm({
      name: "",
      type: "dog",
      breed: "",
      age: "",
      weight: "",
      gender: "male",
      avatar: ""
    });
  };

  const handleCreateLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPetId || !logForm.title) return;

    const todayStr = new Date().toISOString().split("T")[0];
    addHealthLog({
      petId: selectedPetId,
      date: todayStr,
      type: logForm.type,
      title: logForm.title,
      notes: logForm.notes,
      status: "completed"
    });

    setLogForm({
      type: "vaccination",
      title: "",
      notes: ""
    });
  };

  // Contact Express-Gemini route for Vet analysis
  const handleQueryAI = async () => {
    if (!symptomsInput.trim() || !activePet) return;
    setLoadingAdvice(true);
    setAdviceError("");
    setAiAdvice(null);

    const relevantLogs = healthLogs.filter((l) => l.petId === activePet.id);

    try {
      const response = await fetch("/api/gemini/health-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          petName: activePet.name,
          type: activePet.type,
          breed: activePet.breed,
          age: activePet.age,
          weight: activePet.weight,
          symptoms: symptomsInput,
          logs: relevantLogs.map((rl) => ({ title: rl.title, date: rl.date, type: rl.type }))
        })
      });

      if (!response.ok) {
        throw new Error("诊断咨询服务器故障，请重试。");
      }

      const advice = await response.json();
      setAiAdvice(advice);
    } catch (err: any) {
      setAdviceError(err.message || "未能连线AI导师");
    } finally {
      setLoadingAdvice(false);
    }
  };

  const getLogTypeBadgeClass = (type: HealthLog["type"]) => {
    switch (type) {
      case "vaccination":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "weight":
        return "bg-sky-50 text-sky-700 border-sky-100";
      case "medication":
        return "bg-indigo-50 text-indigo-700 border-indigo-100";
      case "symptom":
        return "bg-amber-50 text-amber-700 border-amber-100";
      default:
        return "bg-gray-50 text-gray-700 border-gray-100";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="health-section-container">
      {/* Left Column: Pet Profile Swapper & Bio (4 cols) */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs">
          <div className="flex justify-between items-center mb-5">
            <h3 className="font-semibold text-slate-800 text-lg flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-600" />
              爱宠健康档案
            </h3>
            <button
              onClick={() => setShowAddPet(!showAddPet)}
              className="p-1 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-full text-xs font-semibold flex items-center gap-1 transition-colors"
              id="btn-add-pet"
            >
              <Plus className="w-4 h-4" /> 新增
            </button>
          </div>

          {/* Add Pet Form */}
          <AnimatePresence>
            {showAddPet && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3 shrink-0"
                onSubmit={handleCreatePet}
              >
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">宝贝昵称 *</label>
                  <input
                    type="text"
                    required
                    placeholder="例如: 奶油"
                    className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={petForm.name}
                    onChange={(e) => setPetForm({ ...petForm, name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">类型</label>
                    <select
                      className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={petForm.type}
                      onChange={(e) => setPetForm({ ...petForm, type: e.target.value as any })}
                    >
                      <option value="dog">狗狗</option>
                      <option value="cat">猫猫</option>
                      <option value="other">其他</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">品种 *</label>
                    <input
                      type="text"
                      required
                      placeholder="例如: 金毛"
                      className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={petForm.breed}
                      onChange={(e) => setPetForm({ ...petForm, breed: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">年龄 (岁)</label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      placeholder="如: 2"
                      className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={petForm.age}
                      onChange={(e) => setPetForm({ ...petForm, age: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">体重 (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="如: 12.5"
                      className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={petForm.weight}
                      onChange={(e) => setPetForm({ ...petForm, weight: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex gap-4 pt-1">
                  <span className="text-xs font-medium text-slate-500 flex items-center">性别:</span>
                  <label className="inline-flex items-center text-sm gap-1">
                    <input
                      type="radio"
                      name="gender"
                      checked={petForm.gender === "male"}
                      onChange={() => setPetForm({ ...petForm, gender: "male" })}
                    />
                    男生
                  </label>
                  <label className="inline-flex items-center text-sm gap-1">
                    <input
                      type="radio"
                      name="gender"
                      checked={petForm.gender === "female"}
                      onChange={() => setPetForm({ ...petForm, gender: "female" })}
                    />
                    女生
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all"
                >
                  确认保存档案
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Tiny Horizontal/Vertical select item tabs */}
          {pets.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">暂无登记爱宠，点击上方[新增]建档</p>
          ) : (
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {pets.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    setSelectedPetId(p.id);
                    setAiAdvice(null);
                    setSymptomsInput("");
                  }}
                  className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer border transition-all ${
                    p.id === selectedPetId
                      ? "bg-indigo-50/70 border-indigo-200 ring-2 ring-indigo-50"
                      : "bg-slate-50/40 hover:bg-slate-50 border-transparent text-slate-600"
                  }`}
                  id={`pet-tab-${p.id}`}
                >
                  <img
                    referrerPolicy="no-referrer"
                    src={p.avatar}
                    alt={p.name}
                    className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 text-sm truncate">{p.name}</span>
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 bg-slate-200/60 rounded text-slate-500">
                        {p.type === "dog" ? "狗狗 🐶" : p.type === "cat" ? "猫猫 🐱" : "其它 🐾"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-1 truncate">
                      <span>{p.breed}</span>
                      <span>•</span>
                      <span>{p.age}岁</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected Pet Bio Card */}
        {activePet && (
          <motion.div
            layout
            className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-3xl p-6 text-white shadow-md relative overflow-hidden"
          >
            {/* Background design glow */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl" />
            <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-violet-500/20 rounded-full blur-xl" />

            <div className="flex gap-4 items-start relative z-10">
              <img
                referrerPolicy="no-referrer"
                src={activePet.avatar}
                alt={activePet.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-white/20 shadow-lg shrink-0"
              />
              <div>
                <h4 className="text-xl font-bold tracking-tight">{activePet.name}</h4>
                <p className="text-xs text-indigo-200 font-medium tracking-wide mt-1">专属健康状态报告</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 text-xs font-mono text-indigo-100">
                  <div className="flex items-center gap-1.5 bg-white/10 p-1.5 px-2.5 rounded-xl">
                    <Weight className="w-3.5 h-3.5 text-indigo-300" />
                    <span>{activePet.weight} kg</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/10 p-1.5 px-2.5 rounded-xl">
                    <Calendar className="w-3.5 h-3.5 text-indigo-300" />
                    <span>{activePet.age} 岁</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/10 p-1.5 px-2.5 rounded-xl">
                    <Thermometer className="w-3.5 h-3.5 text-indigo-300" />
                    <span>38.7 °C (常态)</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/10 p-1.5 px-2.5 rounded-xl">
                    <Dumbbell className="w-3.5 h-3.5 text-indigo-300" />
                    <span>精力: 旺盛</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Right Column: Health Timeline Logging & AI Vet Consultant (8 cols) */}
      <div className="lg:col-span-8 space-y-6">
        {/* Section 1: AI Vet Consultation Desk */}
        {activePet ? (
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs">
            <h3 className="font-semibold text-slate-800 text-lg flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
              AI 宠物健康导师诊疗室
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              向AI提出当前有关 <b>{activePet.name}</b> 的行为反常、拉薄、呕吐类似健康之忧。医生将针对其品种体重、历史就诊数据进行综合解答。
            </p>

            <div className="space-y-4">
              <div className="relative">
                <textarea
                  className="w-full text-sm bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 pr-12 min-h-[90px]"
                  placeholder={`例如: 我家的 ${activePet.name} 今天有些拉肚子，精神略有委靡不愿动，也没吃干净早饭，昨晚上出去遛弯啃了垃圾桶旁边的泥土... 请问该怎么办？`}
                  value={symptomsInput}
                  onChange={(e) => setSymptomsInput(e.target.value)}
                />
                <button
                  onClick={handleQueryAI}
                  disabled={loadingAdvice || !symptomsInput.trim()}
                  className="absolute bottom-4 right-4 p-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-xl shadow-md transition-colors"
                  id="query-health-ai-btn"
                  title="询问AI"
                >
                  {loadingAdvice ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                </button>
              </div>

              {/* Error block */}
              {adviceError && <div className="text-xs p-3.5 bg-rose-50 text-rose-700 rounded-xl border border-rose-100">{adviceError}</div>}

              {/* Diagnosis Output Grid */}
              <AnimatePresence>
                {aiAdvice && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-4"
                  >
                    <div>
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded-full">
                        AI 专业智能评估
                      </span>
                      <p className="text-sm text-slate-700 mt-2 leading-relaxed">{aiAdvice.assessment}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200/60">
                      <div>
                        <h5 className="text-xs font-semibold text-slate-800 flex items-center gap-1.5 mb-2">
                          <CircleCheck className="w-4 h-4 text-emerald-500" />
                          舒缓护理方案
                        </h5>
                        <ul className="text-xs text-slate-600 space-y-1.5">
                          {aiAdvice.nextSteps.map((step, idx) => (
                            <li key={idx} className="flex gap-1.5 items-start">
                              <span className="font-mono font-bold text-indigo-500 shrink-0">{idx + 1}.</span>
                              <span className="leading-normal">{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h5 className="text-xs font-semibold text-rose-800 flex items-center gap-1.5 mb-2">
                          <ShieldAlert className="w-4 h-4 text-rose-500" />
                          重度危险信号 (需送医)
                        </h5>
                        <ul className="text-xs text-rose-700/90 space-y-1.5 bg-rose-50/50 p-2.5 rounded-xl border border-rose-100">
                          {aiAdvice.warningSigns.map((sign, idx) => (
                            <li key={idx} className="flex gap-1.5 items-start">
                              <span className="font-mono font-semibold text-rose-500 shrink-0">⚠️</span>
                              <span className="leading-normal">{sign}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {aiAdvice.recommendations && (
                      <div className="p-3.5 bg-indigo-50/40 rounded-xl border border-indigo-100/40 text-xs">
                        <span className="font-bold text-indigo-800">饮食及关怀调整建议：</span>
                        <span className="text-slate-600 leading-normal">{aiAdvice.recommendations}</span>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center bg-slate-50 border border-slate-100 rounded-3xl text-slate-400">
            请在左侧登记或选择您的爱宠，以解锁专属AI诊疗室及病理分析。
          </div>
        )}

        {/* Section 2: Health Logs list & append log form */}
        {activePet && (
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs">
            <h3 className="font-semibold text-slate-800 text-lg flex items-center gap-2 mb-5">
              <Calendar className="w-5 h-5 text-indigo-600" />
              日常健康与疗程日志
            </h3>

            {/* Quick Logging Input Form */}
            <form onSubmit={handleCreateLog} className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-6 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
              <div className="md:col-span-3">
                <select
                  className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-9.5"
                  value={logForm.type}
                  onChange={(e) => setLogForm({ ...logForm, type: e.target.value as any })}
                >
                  <option value="vaccination">💉 疫苗驱虫</option>
                  <option value="weight">⚖️ 体重监测</option>
                  <option value="medication">💊 药品喂服</option>
                  <option value="symptom">🌡️ 异常症状</option>
                  <option value="general">🐾 日常记录</option>
                </select>
              </div>
              <div className="md:col-span-4">
                <input
                  type="text"
                  required
                  placeholder="日志标题 (如: 疫苗第三针)"
                  className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-9.5"
                  value={logForm.title}
                  onChange={(e) => setLogForm({ ...logForm, title: e.target.value })}
                />
              </div>
              <div className="md:col-span-4">
                <input
                  type="text"
                  placeholder="补充说明 (可选)"
                  className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-9.5"
                  value={logForm.notes}
                  onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })}
                />
              </div>
              <div className="md:col-span-1">
                <button
                  type="submit"
                  className="w-full h-9.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center transition-all shadow-xs"
                >
                  记录
                </button>
              </div>
            </form>

            {/* Rendered Logs list (filtered by active pet) */}
            <div className="space-y-3.5">
              {healthLogs.filter((l) => l.petId === activePet.id).length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">暂无该爱宠的健康日志，可在上面快速输入第一条日志。</div>
              ) : (
                healthLogs
                  .filter((l) => l.petId === activePet.id)
                  .map((log) => (
                    <motion.div
                      layout
                      key={log.id}
                      className="p-4 rounded-2xl bg-white border border-slate-100 hover:border-slate-200 flex justify-between items-start transition-all shadow-2xs"
                    >
                      <div className="flex gap-3 min-w-0">
                        <div className="mt-1.5 shrink-0">
                          <span className={`text-[10px] font-semibold border rounded-lg px-2 py-1 leading-none inline-block uppercase text-center shrink-0 ${getLogTypeBadgeClass(log.type)}`}>
                            {log.type === "vaccination" && "接种"}
                            {log.type === "weight" && "称量"}
                            {log.type === "medication" && "用药"}
                            {log.type === "symptom" && "监测"}
                            {log.type === "general" && "常规"}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold text-slate-800 leading-tight">{log.title}</h4>
                          {log.notes && <p className="text-xs text-slate-500 mt-1 leading-relaxed">{log.notes}</p>}
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono mt-1.5">
                            <Calendar className="w-3 h-3" />
                            <span>{log.date}</span>
                            {log.status && <span className="bg-emerald-50 text-emerald-600 border border-emerald-100/50 rounded px-1">{log.status}</span>}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
