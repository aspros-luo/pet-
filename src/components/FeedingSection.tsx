import React, { useState } from "react";
import { Pet, SitterProfile, FeedingRequest, FeedingReport } from "../types";
import {
  Utensils,
  Camera,
  Play,
  CheckCircle2,
  Lock,
  Plus,
  Compass,
  FileSpreadsheet,
  AlertCircle,
  Eye,
  Activity,
  Award
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface FeedingSectionProps {
  pets: Pet[];
  sitters: SitterProfile[];
  feedingRequests: FeedingRequest[];
  addFeedingRequest: (req: Omit<FeedingRequest, "id" | "status">) => FeedingRequest;
  assignSitterToFeeding: (requestId: string, sitterId: string) => void;
  addFeedingReportChunk: (requestId: string, report: Omit<FeedingReport, "id" | "timestamp">) => void;
}

export default function FeedingSection({
  pets,
  sitters,
  feedingRequests,
  addFeedingRequest,
  assignSitterToFeeding,
  addFeedingReportChunk
}: FeedingSectionProps) {
  // Sitter lookup for upper limit feeding helpers
  const feedingSitters = sitters.filter((s) => s.services.includes("feeding"));

  // active selected request to view details or simulate
  const [activeRequestId, setActiveRequestId] = useState<string>(feedingRequests[0]?.id || "");
  const activeRequest = feedingRequests.find((r) => r.id === activeRequestId);

  // feeding booking form states
  const [selectedPetId, setSelectedPetId] = useState<string>(pets[0]?.id || "");
  const [visitDate, setVisitDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [timeSlot, setTimeSlot] = useState<"morning" | "noon" | "evening">("evening");
  const [kibbleGrams, setKibbleGrams] = useState(50);
  const [waterRefill, setWaterRefill] = useState(true);
  const [litterClean, setLitterClean] = useState(true);
  const [customInstructions, setCustomInstructions] = useState("");

  // Caregiver simulator state notes
  const [simulatorNote, setSimulatorNote] = useState("");

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPetId) return;

    // Pick a random feeding sitter to handle it initially
    const randomSitter = feedingSitters[Math.floor(Math.random() * feedingSitters.length)];

    const req = addFeedingRequest({
      petId: selectedPetId,
      sitterId: randomSitter?.id,
      date: visitDate,
      timeSlot,
      instructions: {
        kibbleGrams,
        waterRefill,
        litterClean,
        additionalNotes: customInstructions
      }
    });

    setActiveRequestId(req.id);
    setCustomInstructions("");
    setKibbleGrams(50);
  };

  const getPet = (id: string) => {
    return pets.find((p) => p.id === id);
  };

  const getSitter = (id?: string) => {
    return sitters.find((s) => s.id === id);
  };

  // caregiver simulated reporting triggers
  const triggerSimulationStep = (stepType: "started" | "fed" | "finished") => {
    if (!activeRequest) return;

    let notes = "";
    let photoUrl: string | undefined = undefined;

    const petName = getPet(activeRequest.petId)?.name || "毛毛";

    if (stepType === "started") {
      notes = simulatorNote.trim() || `[邻居护士打卡] 我已顺利刷卡进入房间。准备核对饭盆。听到声音 ${petName} 过来蹭蹭啦，一切安全健全。`;
    } else if (stepType === "fed") {
      notes = simulatorNote.trim() || `[已完成饭食补给] 已将备好的猫饭/狗粮按分量称出加入饭碗内，清洁冷开水已灌满。这是现场餐照哦！`;
      // Pick a random lovely feeding unsplash image depending on pet type
      const isDog = getPet(activeRequest.petId)?.type === "dog";
      photoUrl = isDog
        ? "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=400"
        : "https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?auto=format&fit=crop&q=80&w=400";
    } else if (stepType === "finished") {
      notes = simulatorNote.trim() || `[离开房间落锁] 饭盆收拾归位，猫砂已完全产干净。检查门锁、窗户，水电无异，现关门落锁完毕！主人请完全放心。`;
    }

    addFeedingReportChunk(activeRequest.id, {
      status: stepType,
      notes,
      photoUrl
    });

    setSimulatorNote("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="feeding-section-container">
      {/* Left Column Area (5 cols): Schedules database & booking form */}
      <div className="lg:col-span-5 space-y-6">
        {/* Create upper request form */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs">
          <h3 className="font-semibold text-slate-800 text-lg flex items-center gap-2 mb-4">
            <Utensils className="w-5 h-5 text-indigo-600" />
            预约邻里上门喂食
          </h3>

          <form onSubmit={handleCreateRequest} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">选择等待喂养的爱宠</label>
              <select
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={selectedPetId}
                onChange={(e) => setSelectedPetId(e.target.value)}
              >
                {pets.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.breed})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">上门日期</label>
                <input
                  type="date"
                  required
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">时间频次 (时段)</label>
                <select
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2 h-[34px]"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value as any)}
                >
                  <option value="morning">清晨巡航 (07:00 - 09:00)</option>
                  <option value="noon">中午加餐 (11:30 - 13:30)</option>
                  <option value="evening">傍晚晚餐 (17:30 - 19:30)</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-150">
              <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                🍽规格与工作细则
              </span>

              {/* Kibble portion weight slider */}
              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>干粮/冻干称重:</span>
                  <span className="font-mono font-bold text-indigo-600">{kibbleGrams} 克 (g)</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="200"
                  step="5"
                  className="w-full accent-indigo-600"
                  value={kibbleGrams}
                  onChange={(e) => setKibbleGrams(Number(e.target.value))}
                />
              </div>

              <div className="flex gap-4 pt-1 flex-wrap">
                <label className="inline-flex items-center text-xs text-slate-600 gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    checked={waterRefill}
                    onChange={(e) => setWaterRefill(e.target.checked)}
                  />
                  换净水
                </label>
                <label className="inline-flex items-center text-xs text-slate-600 gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    checked={litterClean}
                    onChange={(e) => setLitterClean(e.target.checked)}
                  />
                  铲屎清理猫砂
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">其他保密交代 (如密码锁、粮在何处) *</label>
              <textarea
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                rows={2}
                required
                placeholder="粮在电视柜左数第一个抽屉，零食可以喂两枚。大门指纹锁临时开锁码密码为 *120# ..."
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={pets.length === 0}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold rounded-xl text-xs transition-colors shadow-xs cursor-pointer"
            >
              签署信任协议并下单
            </button>
          </form>
        </div>

        {/* Feeding History Lists */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs">
          <h3 className="font-semibold text-slate-800 text-base mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
              我不在家时的喂食日程 ({feedingRequests.length})
            </span>
          </h3>

          <div className="space-y-3.5 max-h-[290px] overflow-y-auto pr-1">
            {feedingRequests.map((r) => {
              const pet = getPet(r.petId);
              const sitter = getSitter(r.sitterId);
              const isSelected = r.id === activeRequestId;

              return (
                <div
                  key={r.id}
                  onClick={() => setActiveRequestId(r.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected ? "bg-indigo-50/20 border-indigo-200 ring-2 ring-indigo-50" : "bg-slate-50 border-transparent hover:border-slate-100"
                  }`}
                  id={`feeding-card-${r.id}`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs">
                        上门看护: {pet?.name || "爱宠"}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-1">
                        日期: {r.date} | {r.timeSlot === "morning" && "清晨袋"}
                        {r.timeSlot === "noon" && "艳阳中午"}
                        {r.timeSlot === "evening" && "傍晚袋"}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                        r.status === "completed"
                          ? "bg-emerald-50 border border-emerald-100 text-emerald-700"
                          : r.status === "assigned"
                          ? "bg-sky-50 border border-sky-100 text-sky-700"
                          : "bg-amber-50 border border-amber-100 text-amber-700"
                      }`}
                    >
                      {r.status === "completed" && "打卡完成"}
                      {r.status === "assigned" && "已指派邻里"}
                      {r.status === "pending" && "待邻里接单"}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-slate-400 border-t border-slate-200/50 mt-3.5 pt-2 font-mono">
                    <span>
                      护航客: <span className="text-slate-600 font-sans font-medium">{sitter?.name || "等待响应"}</span>
                    </span>
                    <span className="text-indigo-600 hover:underline flex items-center gap-1">
                      查阅详情与报告 →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Column Area (7 cols): Telemetry logger & Caretaker Simulation Deck */}
      <div className="lg:col-span-7 space-y-6">
        {activeRequest ? (
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs space-y-6">
            {/* Header brief */}
            <div className="pb-4 border-b border-slate-100 flex justify-between items-start flex-wrap gap-2">
              <div>
                <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  上门喂养精细遥测卡
                </span>
                <h3 className="text-lg font-bold text-slate-800 mt-1">
                   {getPet(activeRequest.petId)?.name} 的喂食要求书
                </h3>
              </div>
              <div className="flex items-center gap-2 text-xs bg-slate-50 p-1 px-3 rounded-full border border-slate-200">
                <Compass className="w-3.5 h-3.5 text-indigo-500" />
                <span>时段: {activeRequest.timeSlot}</span>
              </div>
            </div>

            {/* Instruction specs brief */}
            <div className="p-4 rounded-2xl bg-indigo-50/10 border border-indigo-100/30 text-xs text-slate-600 grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <span className="text-slate-400 block mb-0.5">粮食配比量：</span>
                <span className="font-semibold text-slate-700 font-mono">{activeRequest.instructions.kibbleGrams} 克</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">净水要求：</span>
                <span className="font-semibold text-slate-700">
                  {activeRequest.instructions.waterRefill ? "✅ 清洗食盆并灌满温开水" : "✖ 无需理会"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">猫砂/大便处理：</span>
                <span className="font-semibold text-slate-700">
                  {activeRequest.instructions.litterClean ? "✅ 产清并更换打包带走" : "✖ 无需理会"}
                </span>
              </div>
              <div className="md:col-span-3 pt-2.5 border-t border-indigo-100/20">
                <span className="font-bold text-slate-800">🔑 钥匙口令/保密嘱托：</span>
                <p className="mt-1 leading-normal bg-white p-2.5 rounded-xl border border-slate-200/50">
                  {activeRequest.instructions.additionalNotes || "暂无特别备注"}
                </p>
              </div>
            </div>

            {/* Simulated Live Report section */}
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-500 shrink-0" />
                看护流程遥测快报 ({activeRequest.reports?.length || 0})
              </h4>

              {/* Progress timeline items */}
              <div className="relative border-l-2 border-dashed border-indigo-100 ml-3 pl-6 space-y-4 pt-2">
                {(!activeRequest.reports || activeRequest.reports.length === 0) ? (
                  <p className="text-xs text-slate-400 italic py-2 pl-2">
                    暂时还未收到看护人的出门打卡发报，您可在下方[邻里看护仿真台]模拟其上门的完整发报过程！
                  </p>
                ) : (
                  activeRequest.reports.map((rep, idx) => (
                    <div key={rep.id} className="relative">
                      {/* Timeline dot */}
                      <span className="absolute -left-[31px] top-1.5 w-4 h-4 bg-white border-2 border-indigo-500 rounded-full flex items-center justify-center">
                        <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                      </span>

                      <div className="p-3.5 bg-slate-50/70 border border-slate-100 rounded-2xl">
                        <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mb-1.5">
                          <span>发报步骤: {rep.status === "started" ? "🚶 已上门" : rep.status === "fed" ? "🍲 已投食" : "🔒 撤离归位"}</span>
                          <span>上报时间: {rep.timestamp}</span>
                        </div>
                        <p className="text-xs text-slate-700 leading-normal">{rep.notes}</p>
                        {rep.photoUrl && (
                          <div className="mt-3 overflow-hidden rounded-xl bg-slate-100 max-w-[200px]">
                            <img referrerPolicy="no-referrer" src={rep.photoUrl} alt="上门喂食实况照片" className="w-full object-cover max-h-[140px] aspect-video" />
                            <div className="text-[9px] bg-slate-900/60 p-1 text-center font-semibold text-white tracking-wide">
                              📸 家门喂养现况照
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Caretaker Simulator Console */}
            <div className="border-t border-slate-100 pt-6 space-y-3">
              <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full inline-block border border-amber-100">
                邻里看护看护员·仿真控制台 (Simulator)
              </span>
              <p className="text-xs text-slate-400 leading-normal">
                您现在可以作为受指派的看护邻居，录入打卡详情并模拟发送上门喂水、拍照报告及完成离场的步骤！
              </p>

              <div>
                <input
                  type="text"
                  placeholder="可在此自定义上报说明（留空则生成AI标准快报词）..."
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={simulatorNote}
                  onChange={(e) => setSimulatorNote(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1.5">
                <button
                  type="button"
                  onClick={() => triggerSimulationStep("started")}
                  className="px-2 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800 text-[10px] font-semibold rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" /> 步骤1: 上门打卡
                </button>
                <button
                  type="button"
                  onClick={() => triggerSimulationStep("fed")}
                  className="px-2 py-2 bg-amber-50 text-amber-700 hover:bg-amber-100 hover:text-amber-800 text-[10px] font-semibold rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 animate-bounce" /> 步骤2: 盛饭拍照
                </button>
                <button
                  type="button"
                  onClick={() => triggerSimulationStep("finished")}
                  className="px-2 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 text-[10px] font-semibold rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> 步骤3: 锁门离场
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-400 bg-white border border-slate-100 rounded-3xl h-full flex flex-col items-center justify-center">
            <Compass className="w-12 h-12 text-slate-300 mb-3 stroke-1" />
            <p className="text-sm">您目前尚未发起任何喂食订单。请在左方创建一个喂食任务以进入细致快报面板。</p>
          </div>
        )}
      </div>
    </div>
  );
}
