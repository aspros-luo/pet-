import React, { useState, useEffect } from "react";
import { Pet, GroomingStylist, GroomingPackage, GroomingBooking } from "../types";
import {
  Scissors,
  Star,
  Clock,
  Sparkles,
  Check,
  CalendarDays,
  Loader2,
  Calendar,
  CheckCircle2,
  BookmarkCheck,
  Coins,
  TrendingUp,
  UserCheck,
  Settings,
  ShieldCheck,
  ListFilter,
  PlusCircle,
  Eye,
  RefreshCw,
  AlertCircle,
  Briefcase,
  Users,
  DollarSign,
  ChevronRight,
  Info,
  Store,
  MapPin,
  ArrowLeft,
  Plus,
  Trash2,
  Search,
  CheckCircle,
  SlidersHorizontal,
  Building
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Multi-Merchant Model definition
interface GroomingMerchant {
  id: string;
  name: string;
  logo: string;
  rating: number;
  tags: string[];
  address: string;
  distance: string;
  description: string;
  packages: GroomingPackage[];
  stylists: GroomingStylist[];
}

interface GroomingSectionProps {
  pets: Pet[];
  stylists: GroomingStylist[];
  packages: GroomingPackage[];
  bookings: GroomingBooking[];
  addBooking: (booking: Omit<GroomingBooking, "id" | "status">) => GroomingBooking;
}

const DEFAULT_MERCHANTS: GroomingMerchant[] = [
  {
    id: "shop-1",
    name: "宠尚阁·高端犬猫美疗会馆 (Pet Luxury Club)",
    logo: "https://images.unsplash.com/photo-1541599540903-216a46ca1fc0?auto=format&fit=crop&q=80&w=200",
    rating: 4.9,
    tags: ["高端微气泡", "赛级剪造型", "主理人常驻", "全景可视"],
    address: "幸福大道中央公园壹号105商铺",
    distance: "260m",
    description: "北欧极简意式装潢，提供全程可视落地隔音玻璃操作间。独家配备负离乳化微气泡SPA缸与低温无泪敏感香波，专攻赛级泰迪/博美剪发造型。",
    packages: [
      {
        id: "pkg-1-1",
        name: "尊选微气泡负离子 SPA 牛奶浴",
        description: "负离子乳化深层除垢、天然植物滋养香波、掌部角质修护抛光、拉风吹蓬排毛。",
        price: 138,
        duration: "1.5小时",
        suitableFor: "长毛犬猫、干枯毛发或皮属敏感宠宝"
      },
      {
        id: "pkg-1-2",
        name: "赛级手工创意修型造型洗护",
        description: "高级泡浴调理、日韩手艺造型精修。包含修整眼周流线、臀底洁净剪、剔脚底毛、甲垢深度护理。",
        price: 228,
        duration: "2.5小时",
        suitableFor: "贵宾、比熊、博美、马尔济斯等理型萌宠"
      },
      {
        id: "pkg-1-3",
        name: "深度防菌控油中草药泡浴",
        description: "中草配方防霉除癣舒缓浴，深层消炎止痒、中和多余油脂、建立除菌毛发护盾。",
        price: 158,
        duration: "1.2小时",
        suitableFor: "夏季皮肤瘙痒、皮屑严重、易应激狗狗"
      }
    ],
    stylists: [
      {
        id: "sty-1-1",
        name: "阿杰 (Jay)",
        rating: 4.9,
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
        specialty: "金毛萨摩全身去浮毛蓬松 & 赛级精致创意剪",
        availability: ["09:00", "11:05", "14:00", "16:30"]
      },
      {
        id: "sty-1-2",
        name: "安妮 (Annie)",
        rating: 4.8,
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
        specialty: "猫咪低压除霜洗眼 SPA & 泰迪熊耳甜美风",
        availability: ["10:00", "12:30", "15:00", "17:30"]
      }
    ]
  },
  {
    id: "shop-2",
    name: "社区老字号·爱心宠物洗护之家",
    logo: "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&q=80&w=200",
    rating: 4.7,
    tags: ["实惠老店", "低噪安全房", "天然燕麦配方", "街坊赞誉"],
    address: "翡翠花园小区东门18号写字楼临街铺",
    distance: "510m",
    description: "社区10年老字号，老主顾如云。注重温和抚平手法降低敏感应激，店长常驻。全场引进大功率低噪音吹干间，专注高性价比的基础美毛与除油脂洗修。",
    packages: [
      {
        id: "pkg-2-1",
        name: "大众特惠精致去去泥洗护",
        description: "修剪指甲、耳道清洁、挤肛门腺、香薰泡沫浴、柔顺吹风与修剪杂毛。",
        price: 68,
        duration: "1.0小时",
        suitableFor: "全宠种日常清泥防脏"
      },
      {
        id: "pkg-2-2",
        name: "纯天然燕麦毛囊滋养去屑特护",
        description: "医用级燕麦防过敏香波沐浴、全身精油抓挠按摩、角质补水膜、香芬梳毛梳理。",
        price: 108,
        duration: "1.2小时",
        suitableFor: "沙皮、法斗、英短等易皮屑出油宠物"
      }
    ],
    stylists: [
      {
        id: "sty-2-1",
        name: "老店主阿萍 (A-Ping)",
        rating: 4.8,
        avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200",
        specialty: "低噪轻抚吹梳、幼宠老年宠柔润抚温手法",
        availability: ["09:30", "11:30", "14:00", "16:00"]
      }
    ]
  },
  {
    id: "shop-3",
    name: "哈皮汪猫·多巴胺美发修形潮牌店",
    logo: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=200",
    rating: 4.8,
    tags: ["创意染色", "多巴胺美甲", "比熊造型头", "法国香水"],
    address: "银杏学苑西区商业街写字楼铺A-108",
    distance: "1.3km",
    description: "潮流青年养宠洗护地盘！主攻多味无公害毛发果冻色挑染、比熊蘑菇发型、柯基桃心臀雕、以及多色萌爪果冻美甲涂鸦。配备香薰舒缓SPA间。",
    packages: [
      {
        id: "pkg-3-1",
        name: "多巴胺挑染创意美妆理发",
        description: "泡爽香薰精油浴 + 尾巴/耳尖无害水润着色两处 + 创意多层次立体手工理毛。",
        price: 168,
        duration: "2.0小时",
        suitableFor: "潮流比熊、博美、单色猫咪等"
      },
      {
        id: "pkg-3-2",
        name: "潮宠足底精油SPA+果冻彩甲",
        description: "草本精气浴浸爪、磨甲边缘、指爪剪护毛球、涂抹纯植物水性彩甲（可卸安全级）。",
        price: 78,
        duration: "1.0小时",
        suitableFor: "长毛修边犬、喜欢潮流拍照的宠宝"
      }
    ],
    stylists: [
      {
        id: "sty-3-1",
        name: "丹尼尔 (Daniel)",
        rating: 4.9,
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
        specialty: "色彩拼接涂鸦修形、比熊雪纳瑞手工吹风美雕",
        availability: ["10:00", "12:30", "15:00", "17:30", "19:00"]
      }
    ]
  }
];

export default function GroomingSection({
  pets,
  bookings,
  addBooking
}: GroomingSectionProps) {
  // Portal Navigation State: "b2c" (User consumer) or "saas" (Merchant onboard + console SaaS tool)
  const [portalMode, setPortalMode] = useState<"b2c" | "saas">("b2c");

  // --- Dynamic SaaS Merchants List ---
  const [localMerchants, setLocalMerchants] = useState<GroomingMerchant[]>(() => {
    const saved = localStorage.getItem("pet_hub_saas_merchants_b2b");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_MERCHANTS;
      }
    }
    return DEFAULT_MERCHANTS;
  });

  // Save merchants to localStorage
  useEffect(() => {
    localStorage.setItem("pet_hub_saas_merchants_b2b", JSON.stringify(localMerchants));
  }, [localMerchants]);

  // --- Multi-merchant bookings database ---
  // Store customized booking links containing merchant details
  const [enrichedBookings, setEnrichedBookings] = useState<(GroomingBooking & { merchantId?: string; merchantName?: string })[]>(() => {
    const saved = localStorage.getItem("pet_hub_enriched_groomings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Sync with prop bookings length
        if (parsed.length >= bookings.length) {
          return parsed;
        }
      } catch (e) {}
    }
    // Form initial state from bookings if empty
    return bookings.map(b => ({
      ...b,
      merchantId: "shop-1",
      merchantName: "宠尚阁·高端犬猫美疗会馆 (Pet Luxury Club)"
    }));
  });

  useEffect(() => {
    localStorage.setItem("pet_hub_enriched_groomings", JSON.stringify(enrichedBookings));
  }, [enrichedBookings]);

  // Sync back from external bookings prop when core state pushes new items
  useEffect(() => {
    setEnrichedBookings(prev => {
      const merged = [...prev];
      bookings.forEach(b => {
        const found = merged.find(m => m.id === b.id);
        if (!found) {
          merged.unshift({
            ...b,
            merchantId: "shop-1", // default fallback
            merchantName: "宠尚阁·高端犬猫美疗会馆 (Pet Luxury Club)"
          });
        } else {
          // Sync status updates
          found.status = b.status;
        }
      });
      return merged;
    });
  }, [bookings]);

  // --- Consumer (B2C) Interactive States ---
  const [activeMerchantId, setActiveMerchantId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);

  // Booking states inside active shop
  const [selectedPetId, setSelectedPetId] = useState<string>(pets[0]?.id || "");
  const [selectedStylistId, setSelectedStylistId] = useState<string>("");
  const [selectedPackageId, setSelectedPackageId] = useState<string>("");
  const [bookingDate, setBookingDate] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  });
  const [bookingTime, setBookingTime] = useState<string>("11:00");
  const [bookingNotes, setBookingNotes] = useState<string>("");

  // AI Advice proposals
  const [loadingProposal, setLoadingProposal] = useState(false);
  const [proposalError, setProposalError] = useState("");
  const [customProposal, setCustomProposal] = useState<{
    packageName: string;
    procedures: string[];
    groomerTip: string;
    estimatedPriceRmb: number;
    frequencyDays: string;
  } | null>(null);

  // Success alert states
  const [justBooked, setJustBooked] = useState<GroomingBooking | null>(null);

  // --- SaaS Merchant Console States ---
  // Which merchant is the business operator currently managing?
  const [selectedSaaSMerchantId, setSelectedSaaSMerchantId] = useState<string>(localMerchants[0]?.id || "shop-1");
  const [saasTab, setSaasTab] = useState<"onboard" | "insights" | "orders" | "staff" | "catalog">("insights");

  // SaaS Form 1: Onboard custom merchant (商家资质入驻)
  const [onboardName, setOnboardName] = useState("");
  const [onboardLogo, setOnboardLogo] = useState("");
  const [onboardAddress, setOnboardAddress] = useState("");
  const [onboardDistance, setOnboardDistance] = useState("350m");
  const [onboardDesc, setOnboardDesc] = useState("");
  const [onboardTagsRaw, setOnboardTagsRaw] = useState("智能洗护, 自制香波, 支持中大型犬");
  const [onboardInitPrice, setOnboardInitPrice] = useState("88");
  const [onboardSuccess, setOnboardSuccess] = useState("");

  // SaaS Form 2: Manager local additions (Stylists & Packages)
  const [saasNewStaffName, setSaasNewStaffName] = useState("");
  const [saasNewStaffSpecialty, setSaasNewStaffSpecialty] = useState("");
  const [saasNewStaffSuccess, setSaasNewStaffSuccess] = useState("");

  const [saasNewPkgName, setSaasNewPkgName] = useState("");
  const [saasNewPkgDesc, setSaasNewPkgDesc] = useState("");
  const [saasNewPkgPrice, setSaasNewPkgPrice] = useState("99");
  const [saasNewPkgDuration, setSaasNewPkgDuration] = useState("1.5小时");
  const [saasNewPkgSuccess, setSaasNewPkgSuccess] = useState("");

  // Active referenced merchant during consumer checkout
  const currentMerchant = localMerchants.find(m => m.id === activeMerchantId);

  // Active SaaS operating merchant entity
  const activeSaaSMerchant = localMerchants.find(m => m.id === selectedSaaSMerchantId) || localMerchants[0];

  // Initialize selected IDs on opening shop to avoid empty selections
  useEffect(() => {
    if (currentMerchant) {
      if (currentMerchant.packages.length > 0) {
        setSelectedPackageId(currentMerchant.packages[0].id);
      }
      if (currentMerchant.stylists.length > 0) {
        setSelectedStylistId(currentMerchant.stylists[0].id);
      } else {
        setSelectedStylistId("");
      }
    }
  }, [activeMerchantId]);

  // Sync default options
  useEffect(() => {
    if (pets.length > 0 && !selectedPetId) {
      setSelectedPetId(pets[0].id);
    }
  }, [pets]);

  // --- Handlers ---
  const handleOnboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onboardName || !onboardAddress || !onboardDesc) return;

    const brandLogo = onboardLogo.trim() || "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&q=80&w=200";
    const tagsArr = onboardTagsRaw.split(",").map(t => t.trim()).filter(Boolean);
    const newShopId = "merchant-" + Date.now();

    // Default package for onboarded merchant
    const initialPackage: GroomingPackage = {
      id: "pkg-" + Date.now() + "-1",
      name: "品牌主打深度除味洗理",
      description: "本铺主打洗液除污浴、基础美甲打磨、泪痕去渍、温和吹干舒理套餐。",
      price: parseFloat(onboardInitPrice) || 88,
      duration: "1.2小时",
      suitableFor: "本社区所有猫犬宝贝"
    };

    // Default stylist for onboarded merchant
    const initialStylist: GroomingStylist = {
      id: "sty-" + Date.now() + "-1",
      name: "店长主理 (Shopkeeper)",
      rating: 5.0,
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200",
      specialty: "店长本尊驻场把控、全犬种低敏毛囊理疗精修",
      availability: ["09:00", "11:00", "14:00", "16:00"]
    };

    const newMerchant: GroomingMerchant = {
      id: newShopId,
      name: onboardName,
      logo: brandLogo,
      rating: 4.8,
      tags: tagsArr.length > 0 ? tagsArr : ["商家新入驻", "店长主理"],
      address: onboardAddress,
      distance: onboardDistance,
      description: onboardDesc,
      packages: [initialPackage],
      stylists: [initialStylist]
    };

    // Save and switch management selection to newly created merchant
    setLocalMerchants(prev => [...prev, newMerchant]);
    setSelectedSaaSMerchantId(newShopId);
    setOnboardSuccess(`恭喜！商户【${onboardName}】成功提交入驻并通过云端SaaS双向质检！前台已实时展现您的多商家服务菜单。`);
    
    // Reset inputs
    setOnboardName("");
    setOnboardLogo("");
    setOnboardAddress("");
    setOnboardDesc("");
    setOnboardTagsRaw("智能洗铺, 独立隔音房, 支持猫咪");

    setTimeout(() => {
      setOnboardSuccess("");
      // Automatically navigate to Insights tab for newly onboarded retailer
      setSaasTab("insights");
    }, 4500);
  };

  const handleGenerateProposal = async () => {
    const selectedPet = pets.find(p => p.id === selectedPetId);
    if (!selectedPet) return;

    setLoadingProposal(true);
    setProposalError("");
    setCustomProposal(null);

    try {
      const response = await fetch("/api/gemini/grooming-recommender", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: selectedPet.name,
          type: selectedPet.type,
          breed: selectedPet.breed,
          weight: selectedPet.weight
        })
      });

      if (!response.ok) {
        throw new Error("AI智能定制渠道连线异常，正在引导本地离线规则。");
      }

      const advice = await response.json();
      setCustomProposal(advice);

      // Fill remarks
      setBookingNotes(prev => {
        const text = `[AI推荐流程定制] ${advice.packageName}: ${advice.procedures.slice(0, 2).join(" -> ")} (建议频次: ${advice.frequencyDays})`;
        return prev ? `${prev}\n${text}` : text;
      });
    } catch (err: any) {
      setProposalError(err.message || "未能调解智能大模型，请直接手动挑选服务。");
    } finally {
      setLoadingProposal(false);
    }
  };

  const handleCreateBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentMerchant || !selectedPetId || !selectedPackageId) return;

    // Call props function to execute core creation and potential cloud push
    const res = addBooking({
      petId: selectedPetId,
      stylistId: selectedStylistId || "default-stylist",
      packageId: selectedPackageId,
      date: bookingDate,
      timeSlot: bookingTime,
      notes: `${bookingNotes ? bookingNotes + " " : ""}[预定门店: ${currentMerchant.name}]`
    });

    // Save customized details showing rich connection (merchant association)
    const newEnriched = {
      ...res,
      merchantId: currentMerchant.id,
      merchantName: currentMerchant.name
    };

    setEnrichedBookings(prev => [newEnriched, ...prev]);
    setJustBooked(res);
    setBookingNotes("");
    
    // Auto clear alert
    setTimeout(() => {
      setJustBooked(null);
    }, 5000);
  };

  // SaaS Status modifiers
  const handleUpdateStatusLocal = (id: string, nextStatus: GroomingBooking["status"]) => {
    setEnrichedBookings(prev => 
      prev.map(b => b.id === id ? { ...b, status: nextStatus } : b)
    );
  };

  // SaaS Add Stylist inside operating merchant
  const handleSaaSAddStylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!saasNewStaffName || !saasNewStaffSpecialty) return;

    const newStylist: GroomingStylist = {
      id: "sty-" + Date.now(),
      name: saasNewStaffName,
      rating: 5.0,
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
      specialty: saasNewStaffSpecialty,
      availability: ["10:00", "13:00", "15:00", "17:00"]
    };

    setLocalMerchants(prev => 
      prev.map(m => {
        if (m.id === selectedSaaSMerchantId) {
          return {
            ...m,
            stylists: [...m.stylists, newStylist]
          };
        }
        return m;
      })
    );

    setSaasNewStaffSuccess(`特邀高级护师 ${saasNewStaffName} 成功入驻排班序列！`);
    setSaasNewStaffName("");
    setSaasNewStaffSpecialty("");

    setTimeout(() => setSaasNewStaffSuccess(""), 3500);
  };

  // SaaS Add Package inside operating merchant
  const handleSaaSAddPackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!saasNewPkgName || !saasNewPkgDesc) return;

    const newPkg: GroomingPackage = {
      id: "pkg-" + Date.now(),
      name: saasNewPkgName,
      description: saasNewPkgDesc,
      price: parseFloat(saasNewPkgPrice) || 99,
      duration: saasNewPkgDuration,
      suitableFor: "通用宠群"
    };

    setLocalMerchants(prev =>
      prev.map(m => {
        if (m.id === selectedSaaSMerchantId) {
          return {
            ...m,
            packages: [...m.packages, newPkg]
          };
        }
        return m;
      })
    );

    setSaasNewPkgSuccess(`洗护服务套餐【${saasNewPkgName}】定制上线！`);
    setSaasNewPkgName("");
    setSaasNewPkgDesc("");

    setTimeout(() => setSaasNewPkgSuccess(""), 3500);
  };

  // Helper resolvers
  const getPetName = (id: string) => pets.find(p => p.id === id)?.name || "神秘毛孩子";
  const getStylistNameFromShop = (shop: GroomingMerchant, styId: string) => 
    shop.stylists.find(s => s.id === styId)?.name || "店长推荐高级师";
  const getPackagePriceFromShop = (shop: GroomingMerchant, pkgId: string) =>
    shop.packages.find(p => p.id === pkgId)?.price || 88;
  const getPackageNameFromShop = (shop: GroomingMerchant, pkgId: string) =>
    shop.packages.find(p => p.id === pkgId)?.name || "基础多维清洗套餐";

  // Filtered merchants based on consumer query
  const filteredMerchants = localMerchants.filter(merchant => {
    const matchesSearch = 
      merchant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      merchant.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      merchant.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesTag = activeTagFilter ? merchant.tags.includes(activeTagFilter) : true;
    return matchesSearch && matchesTag;
  });

  // Extract all unique store tags for consumer screen filtration Pill Row
  const allStoreTags = Array.from(
    new Set(localMerchants.flatMap(m => m.tags))
  );

  // active merchant order lists
  const currentSaaSBookings = enrichedBookings.filter(b => b.merchantId === selectedSaaSMerchantId);
  const currentSaaSPackageValue = (pkgId: string) => {
    const pkg = activeSaaSMerchant?.packages.find(p => p.id === pkgId);
    return pkg ? pkg.price : 88;
  };

  // SaaS financial summary for selected retailer
  const saasCompletedBookings = currentSaaSBookings.filter(b => b.status === "completed");
  const saasTotalIncome = saasCompletedBookings.reduce((sum, b) => {
    const price = currentSaaSPackageValue(b.packageId);
    return sum + price;
  }, 0) + (activeSaaSMerchant?.id === "shop-1" ? 1860 : activeSaaSMerchant?.id === "shop-2" ? 920 : 0);

  return (
    <div className="flex flex-col gap-6" id="saas-grooming-root">
      
      {/* 🌟 COHESIVE SaaS B2C PORTAL NAVIGATION HEADER BANNER */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-white p-5 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden">
        {/* Subtle decorative glowing corner */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="md:col-span-6 space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="p-1 px-3 rounded-full text-[10px] font-extrabold tracking-wider font-mono bg-indigo-50 text-indigo-700 border border-indigo-100/30 uppercase">
              B2B2C 社区洗护开放平台
            </span>
            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1 border border-emerald-150/10">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              SaaS 商户实时联动
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
            PetSpa™ 社区洗护服务中心
          </h3>
          <p className="text-xs text-slate-450 font-medium leading-relaxed">
            支持本社区多商家美容沙龙自助入驻与数据排产；作为独立SaaS工具，多商家发布的精品物理药浴价格、排班医师均可直接被平台顾客浏览和下单。
          </p>
        </div>

        <div className="md:col-span-6 flex flex-wrap gap-2 justify-end">
          <button
            onClick={() => setPortalMode("b2c")}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer ${
              portalMode === "b2c"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-150"
                : "bg-white hover:bg-slate-50 text-slate-650 border border-slate-150"
            }`}
          >
            <Store className="w-4 h-4 shrink-0" />
            <span>🐾 宠物主挑选预定 (Client Booking)</span>
          </button>
          
          <button
            onClick={() => setPortalMode("saas")}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer ${
              portalMode === "saas"
                ? "bg-slate-900 text-white shadow-md"
                : "bg-white hover:bg-slate-50 text-slate-650 border border-slate-150"
            }`}
          >
            <Settings className="w-4 h-4 shrink-0 animate-spin-slow" />
            <span>🏢 商家入驻及运营SaaS系统 (Console)</span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* ========================================================================
           🐾 CLIENT PREVIEW DIRECTORY (B2C MULTI-MERCHANT VIEW)
           ======================================================================== */}
        {portalMode === "b2c" ? (
          <motion.div
            key="b2c-portal-root"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {activeMerchantId === null ? (
              /* --- SUBVIEW 1: DIRECTORY OF MULTIPLE STORES --- */
              <div className="space-y-6">
                
                {/* Search, Filter Tag Cloud bar */}
                <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
                  <div className="relative w-full md:max-w-md">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Search className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50/80 border border-slate-205/50 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-700"
                      placeholder="搜索门店名称、特色服务、标签（香薰、挑染、高奢等）..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  <div className="flex items-center gap-2 flex-wrap w-full md:w-auto justify-end">
                    <span className="text-[10px] text-slate-400 font-bold mr-1 flex items-center gap-1">
                      <SlidersHorizontal className="w-3.5 h-3.5" /> 标签筛选:
                    </span>
                    <button
                      onClick={() => setActiveTagFilter(null)}
                      className={`text-[10.5px] px-3 py-1.5 rounded-xl font-bold transition-all ${
                        activeTagFilter === null
                          ? "bg-indigo-600 text-white shadow-2xs"
                          : "bg-slate-105 text-slate-600 hover:bg-slate-150"
                      }`}
                    >
                      全部门店
                    </button>
                    {allStoreTags.map(tag => (
                      <button
                        key={tag}
                        onClick={() => setActiveTagFilter(tag === activeTagFilter ? null : tag)}
                        className={`text-[10.5px] px-3 py-1.5 rounded-xl font-bold transition-all ${
                          tag === activeTagFilter
                            ? "bg-indigo-600 text-white shadow-2xs"
                            : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Grid list showing multiple merchants */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {filteredMerchants.map((merchant) => {
                    const priceRange = merchant.packages.map(p => p.price);
                    const minPrice = priceRange.length > 0 ? Math.min(...priceRange) : 68;
                    const maxPrice = priceRange.length > 0 ? Math.max(...priceRange) : 188;

                    return (
                      <div
                        key={merchant.id}
                        className="bg-white rounded-3xl border border-slate-100 hover:border-indigo-150 shadow-3xs hover:shadow-sm transition-all overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          {/* Banner background placeholder for branding appeal */}
                          <div className="h-28 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-pink-500/5 relative p-4 flex items-end">
                            <span className="absolute top-3 right-3 text-[10px] bg-white/90 backdrop-blur-md text-indigo-750 font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-3xs">
                              <MapPin className="w-3 h-3 text-indigo-500" />
                              距离 {merchant.distance}
                            </span>
                            <div className="w-14 h-14 bg-white rounded-2xl p-0.5 shadow-sm border border-slate-100 overflow-hidden shrink-0 translate-y-6 relative z-10">
                              <img
                                referrerPolicy="no-referrer"
                                src={merchant.logo}
                                alt={merchant.name}
                                className="w-full h-full object-cover rounded-xl"
                              />
                            </div>
                          </div>

                          <div className="p-5 pt-8 space-y-3.5">
                            <div>
                              <div className="flex items-center gap-1.5 justify-between">
                                <h4 className="font-extrabold text-sm text-slate-900 tracking-tight leading-tight line-clamp-1" title={merchant.name}>
                                  {merchant.name}
                                </h4>
                                <span className="text-xs text-amber-700 bg-amber-50 shrink-0 px-2 py-0.5 rounded-lg border border-amber-205/30 font-black flex items-center gap-0.5">
                                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                                  {merchant.rating}
                                </span>
                              </div>
                              <p className="text-[10.5px] text-slate-450 leading-normal mt-1.5 font-bold flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="truncate" title={merchant.address}>{merchant.address}</span>
                              </p>
                              <p className="text-[11px] text-slate-500 line-clamp-3 mt-3 leading-relaxed font-semibold">
                                {merchant.description}
                              </p>
                            </div>

                            {/* Tags cloud */}
                            <div className="flex flex-wrap gap-1">
                              {merchant.tags.map((tg, idx) => (
                                <span key={idx} className="text-[9.5px] bg-indigo-50/50 text-indigo-850 px-2 py-0.5 rounded font-black tracking-wide border border-indigo-100/10">
                                  #{tg}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Bottom CTA with service metrics */}
                        <div className="p-5 pt-0 mt-2">
                          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="text-[9.5px] text-slate-400 font-bold block uppercase tracking-wide">服务起始价</span>
                              <span className="font-mono text-sm font-black text-indigo-600">¥{minPrice} - ¥{maxPrice}</span>
                            </div>
                            <button
                              onClick={() => setActiveMerchantId(merchant.id)}
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10.5px] font-black tracking-wider transition-all cursor-pointer shadow-3xs"
                            >
                              进入洗护菜单 🐾
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {filteredMerchants.length === 0 && (
                    <div className="col-span-full bg-white p-12 text-center rounded-3xl border border-slate-100">
                      <AlertCircle className="w-10 h-10 text-slate-350 mx-auto animate-bounce mb-3" />
                      <p className="text-xs text-slate-500 font-bold">没有匹配当前条件的社区洗护商户</p>
                      <p className="text-[11px] text-slate-400 mt-1 font-semibold leading-relaxed">
                        您可以在右上角切换到【商家入驻SaaS系统】自助创建注册一个新商户。
                      </p>
                    </div>
                  )}
                </div>

                {/* Standard Client-side booking tracker */}
                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-3xs">
                  <h3 className="font-black text-slate-850 text-xs flex items-center gap-2 mb-4">
                    <BookmarkCheck className="w-5 h-5 text-indigo-600 animate-pulse" />
                    我的美宠洗护日程 ({enrichedBookings.length})
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {enrichedBookings.length === 0 ? (
                      <p className="col-span-full text-xs text-slate-450 text-center py-6">暂无美容洗护日程，快前往商户定制一个吧！</p>
                    ) : (
                      enrichedBookings.map((b) => {
                        const pet = pets.find(p => p.id === b.petId);
                        return (
                          <div key={b.id} className="p-4 rounded-2.5xl bg-slate-50/70 border border-slate-150 relative flex flex-col justify-between">
                            <span
                              className={`absolute top-4 right-4 px-2 py-0.5 font-bold uppercase rounded-lg text-[8.5px] ${
                                b.status === "completed"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : b.status === "cancelled"
                                  ? "bg-slate-200 text-slate-650"
                                  : "bg-indigo-100 text-indigo-800 animate-pulse"
                              }`}
                            >
                              {b.status === "confirmed" && "已确认预约"}
                              {b.status === "pending" && "待审核"}
                              {b.status === "completed" && "洗护完毕"}
                              {b.status === "cancelled" && "已取消/作废"}
                            </span>
                            
                            <div>
                              <span className="text-[9px] font-bold text-slate-400 block tracking-wide uppercase font-mono">
                                {b.merchantName || "社区洗护总站"}
                              </span>
                              <h4 className="text-xs font-black text-slate-800 tracking-wide mt-1 pr-16 line-clamp-1">
                                {pet?.name || "神秘乖宝"} • 日常洗整
                              </h4>
                              {b.notes && (
                                <p className="text-[10px] text-slate-450 italic mt-2 line-clamp-2 leading-relaxed bg-white p-2 rounded-xl border border-slate-100" title={b.notes}>
                                  备注: {b.notes}
                                </p>
                              )}
                            </div>
                            
                            <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mt-4 pt-3 border-t border-slate-200/50">
                              <span className="font-sans font-extrabold text-slate-550">
                                安排时段:
                              </span>
                              <div className="flex items-center gap-1 font-semibold text-slate-600">
                                <Calendar className="w-3.5 h-3.5 text-indigo-505" />
                                <span>{b.date} {b.timeSlot}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* --- SUBVIEW 2: SELECTED MERCHANT PACKAGES & DETAILED CHECKOUT --- */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Back button and profile left (8 cols) */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* Shop presentation detailed card */}
                  {currentMerchant && (
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                      <button
                        onClick={() => {
                          setActiveMerchantId(null);
                          setCustomProposal(null);
                          setBookingNotes("");
                        }}
                        className="flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 bg-slate-50 hover:bg-slate-100 p-2 px-3 rounded-xl transition-all font-extrabold border-none cursor-pointer self-start"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>返回多店铺洗护大厅 (Stores lobby)</span>
                      </button>

                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4.5 pt-2 pb-1">
                        <img
                          referrerPolicy="no-referrer"
                          src={currentMerchant.logo}
                          alt={currentMerchant.name}
                          className="w-16 h-16 rounded-2.5xl object-cover shadow-sm border border-slate-100 shrink-0"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-tight">
                              {currentMerchant.name}
                            </h3>
                            <span className="text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100/40 font-black flex items-center gap-0.5">
                              ★ {currentMerchant.rating}
                            </span>
                          </div>
                          
                          <p className="text-xs font-bold text-slate-500 flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>{currentMerchant.address}</span>
                            <span className="text-indigo-600 ml-1 bg-indigo-50/50 px-2 rounded-full text-[10px]">
                              距离 {currentMerchant.distance}
                            </span>
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 font-medium leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        {currentMerchant.description}
                      </p>

                      <div className="flex flex-wrap gap-1 pb-1">
                        {currentMerchant.tags.map((tg, idx) => (
                          <span key={idx} className="text-[10px] bg-indigo-55/10 text-indigo-850 px-2.5 py-1 rounded-xl font-extrabold border border-indigo-100/10">
                            #{tg}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Gemini AI Smart recommender inside this shop */}
                  <div className="bg-gradient-to-br from-indigo-50/60 to-purple-50/30 rounded-3xl p-6 border border-indigo-100/50 relative overflow-hidden shadow-xs">
                    <div className="absolute top-0 right-0 p-3 opacity-15 transform rotate-12 pointer-events-none">
                      <Sparkles className="w-24 h-24 text-indigo-600" />
                    </div>
                    <div className="relative z-10">
                      <span className="text-[9px] font-black text-indigo-700 uppercase tracking-widest bg-white px-2.5 py-1 rounded-full inline-block border border-indigo-100 shadow-3xs">
                        Gemini 1v1 精品物理洗护规划
                      </span>
                      <h3 className="text-base font-black text-slate-900 mt-2.5 flex items-center gap-2">
                        <Sparkles className="w-4.5 h-4.5 text-indigo-600 shrink-0" />
                        针对爱宠品种：快速计算其皮肤所需的理疗方案
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed font-semibold">
                        每个名贵宠种皮毛酸碱度各异 (如金毛易藏浮屑、法斗起红疹、布偶易生结节毛)。请点击下方您的爱宠，让大模型在云端为本商户的洗浴项目规划对位流程：
                      </p>

                      <div className="flex flex-wrap gap-2 mt-5 items-center">
                        <span className="text-xs text-slate-450 font-black font-mono">选择毛孩子:</span>
                        {pets.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setSelectedPetId(p.id)}
                            className={`text-xs font-bold py-1.5 px-3 rounded-full border transition-all ${
                              p.id === selectedPetId
                                ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                                : "bg-white border-slate-200/60 text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            {p.name} ({p.breed})
                          </button>
                        ))}
                        
                        {pets.length > 0 ? (
                          <button
                            onClick={handleGenerateProposal}
                            disabled={loadingProposal}
                            className="ml-auto text-xs py-1.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-extrabold rounded-full flex items-center gap-1.5 transition-all shadow-xs"
                            id="generate-ai-proposal-btn"
                          >
                            {loadingProposal ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Sparkles className="w-3.5 h-3.5" />
                            )}
                            生成AI合理化建议
                          </button>
                        ) : (
                          <span className="text-xs text-rose-600 bg-rose-50 px-3 py-1 rounded-xl font-bold ml-auto border border-rose-100">
                            请在健康板块注册绑定您的爱宠 🐾
                          </span>
                        )}
                      </div>

                      {customProposal && (
                        <div className="mt-5 bg-white rounded-2xl p-5 border border-indigo-100/40 space-y-4 shadow-3xs">
                          <div className="flex justify-between items-start gap-4 flex-wrap pb-3 border-b border-slate-100">
                            <div>
                              <span className="text-[10px] font-black text-indigo-500 uppercase font-mono tracking-wider">
                                理疗推荐企划书 (AI customized)
                              </span>
                              <h4 className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5 mt-0.5">
                                <Scissors className="w-4 h-4 text-indigo-500" />
                                {customProposal.packageName}
                              </h4>
                            </div>
                            <div className="text-right flex items-center gap-1 bg-amber-50 p-1.5 px-3 rounded-full border border-amber-100">
                              <Coins className="w-3.5 h-3.5 text-amber-600" />
                              <span className="font-mono text-xs font-black text-amber-700">
                                自助测算均价 ¥{customProposal.estimatedPriceRmb}
                              </span>
                            </div>
                          </div>

                          <div>
                            <h5 className="text-[11px] font-black text-slate-700 mb-2">💡 物理除皮屑毛球步骤:</h5>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                              {customProposal.procedures.map((proc, index) => (
                                <div
                                  key={index}
                                  className="flex gap-2 items-center bg-indigo-50/25 p-2.5 rounded-xl border border-indigo-100/10 font-bold text-slate-650"
                                >
                                  <span className="w-5 h-5 flex items-center justify-center bg-indigo-100 text-indigo-800 rounded-full text-[10px] font-mono font-black shrink-0">
                                    {index + 1}
                                  </span>
                                  <span className="truncate">{proc}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/40 text-[10.5px] leading-relaxed">
                            <span className="font-black text-indigo-900">主理人特加嘱咐 (Groomer Tip): </span>
                            <span className="text-slate-600 font-semibold">{customProposal.groomerTip}</span>
                            <div className="text-[10.5px] font-mono font-bold text-indigo-600 mt-2 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              建议防护洗护周期: {customProposal.frequencyDays}
                            </div>
                          </div>
                        </div>
                      )}

                      {proposalError && (
                        <div className="text-xs p-3.5 bg-rose-50 text-rose-700 rounded-xl border border-rose-100 mt-4 leading-normal font-medium">
                          {proposalError}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Physical packages/services list of this store */}
                  <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-3xs space-y-4">
                    <h4 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                      <Scissors className="w-4.5 h-4.5 text-indigo-600" />
                      店内热卖护理服务项目 (Services list)
                    </h4>

                    {currentMerchant && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {currentMerchant.packages.map((pkg) => {
                          const isSelected = pkg.id === selectedPackageId;
                          return (
                            <div
                              key={pkg.id}
                              onClick={() => setSelectedPackageId(pkg.id)}
                              className={`p-4 rounded-2.5xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                                isSelected
                                  ? "bg-indigo-50/15 border-indigo-605 ring-2 ring-indigo-50"
                                  : "bg-white border-slate-150/60 hover:border-slate-200"
                              }`}
                            >
                              {isSelected && (
                                <span className="absolute top-3 right-3 bg-indigo-600 text-white rounded-full p-0.5">
                                  <Check className="w-3.5 h-3.5" />
                                </span>
                              )}
                              
                              <div className="space-y-1.5">
                                <h5 className="font-black text-slate-800 text-xs pr-6 leading-tight">{pkg.name}</h5>
                                <p className="text-[10.5px] text-slate-450 leading-relaxed font-semibold">
                                  {pkg.description}
                                </p>
                              </div>

                              <div className="flex justify-between items-center mt-4 pt-3.5 border-t border-slate-100">
                                <span className="font-mono text-xs font-black text-indigo-650">¥{pkg.price}</span>
                                <span className="text-[9.5px] bg-slate-100 px-2 py-0.5 rounded-lg text-slate-500 font-mono flex items-center gap-1 font-bold">
                                  <Clock className="w-3 h-3 text-slate-400" />
                                  {pkg.duration}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Highly skilled Stylists roster of this store */}
                    <h4 className="font-black text-slate-900 text-sm flex items-center gap-1.5 pt-4">
                      <UserCheck className="w-4.5 h-4.5 text-indigo-600" />
                      本店特约高级理疗美容带班表
                    </h4>

                    {currentMerchant && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {currentMerchant.stylists.length === 0 ? (
                          <p className="text-xs text-slate-400 italic py-2">本店目前暂无在岗美容师排课，支持自助调配</p>
                        ) : (
                          currentMerchant.stylists.map((st) => {
                            const isSelected = st.id === selectedStylistId;
                            return (
                              <div
                                key={st.id}
                                onClick={() => setSelectedStylistId(st.id)}
                                className={`p-4 rounded-2.5xl border transition-all cursor-pointer flex gap-3.5 items-start ${
                                  isSelected
                                    ? "bg-indigo-50/15 border-indigo-605 ring-2 ring-indigo-50"
                                    : "bg-white border-slate-150/60 hover:border-slate-200"
                                }`}
                              >
                                <img
                                  referrerPolicy="no-referrer"
                                  src={st.avatar}
                                  alt={st.name}
                                  className="w-12 h-12 rounded-2xl object-cover border border-slate-100 shrink-0"
                                />

                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5">
                                    <h5 className="font-bold text-slate-800 text-xs">{st.name}</h5>
                                    <span className="text-[9px] text-amber-700 bg-amber-50 px-1 py-0.1 rounded font-black flex items-center gap-0.5 border border-amber-100">
                                      ★ {st.rating}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-slate-450 font-semibold leading-relaxed">
                                    门类专技: {st.specialty}
                                  </p>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Reservation sidebar summary and date scheduler (4 cols) */}
                <div className="lg:col-span-4 space-y-6">
                  {currentMerchant && (
                    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-3xs space-y-4">
                      <h3 className="font-black text-slate-850 text-xs flex items-center gap-1.5 pb-2 border-b border-slate-100">
                        <CalendarDays className="w-4.5 h-4.5 text-indigo-650" />
                        提交伴宠理疗预定单
                      </h3>

                      <form onSubmit={handleCreateBookingSubmit} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-1">选定家庭宠宝</label>
                          <select
                            className="w-full text-xs bg-slate-55/40 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                            value={selectedPetId}
                            onChange={(e) => setSelectedPetId(e.target.value)}
                          >
                            {pets.map(p => (
                              <option key={p.id} value={p.id}>
                                {p.name} ({p.breed})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-1">选定项目种类</label>
                          <select
                            className="w-full text-xs bg-slate-55/40 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                            value={selectedPackageId}
                            onChange={(e) => setSelectedPackageId(e.target.value)}
                          >
                            {currentMerchant.packages.map(p => (
                              <option key={p.id} value={p.id}>
                                {p.name} - ¥{p.price}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-1">特派值班理疗师</label>
                          <select
                            className="w-full text-xs bg-slate-55/40 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                            value={selectedStylistId}
                            onChange={(e) => setSelectedStylistId(e.target.value)}
                          >
                            {currentMerchant.stylists.map(s => (
                              <option key={s.id} value={s.id}>
                                {s.name} (评分★{s.rating})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">预定日期</label>
                            <input
                              type="date"
                              className="w-full text-xs bg-slate-55/40 border border-slate-205 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
                              value={bookingDate}
                              onChange={(e) => setBookingDate(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">选时区段</label>
                            <select
                              className="w-full text-xs bg-slate-55/40 border border-slate-205 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
                              value={bookingTime}
                              onChange={(e) => setBookingTime(e.target.value)}
                            >
                              <option value="10:00">10:00</option>
                              <option value="11:30">11:30</option>
                              <option value="14:00">14:00</option>
                              <option value="15:30">15:30</option>
                              <option value="17:00">17:00</option>
                              <option value="19:00">19:00</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-1">个性嘱咐 / 痛点备注</label>
                          <textarea
                            rows={3}
                            placeholder="如：宠宝毛囊易敏、吹风请远离眼睛、指甲不要剪太深等..."
                            className="w-full text-xs bg-slate-55/40 border border-slate-205 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold leading-normal text-slate-700"
                            value={bookingNotes}
                            onChange={(e) => setBookingNotes(e.target.value)}
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={pets.length === 0 || currentMerchant.packages.length === 0}
                          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-350 text-white font-extrabold rounded-xl text-xs transition-all shadow-md cursor-pointer border-none"
                        >
                          确认下单：¥{selectedPackageId ? getPackagePriceFromShop(currentMerchant, selectedPackageId) : 88} 元 🐾
                        </button>
                      </form>

                      <AnimatePresence>
                        {justBooked && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="p-3 bg-emerald-55/10 rounded-2xl border border-emerald-100 flex items-start gap-2.5 text-xs text-emerald-800"
                          >
                            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-extrabold">成功递交门店订购预约！</span>
                              <p className="text-[10.5px] text-emerald-700 leading-normal mt-0.5">
                                【{currentMerchant.name}】已成功受理预约单，请在 {bookingDate} {bookingTime} 前往，您可以在【商家SaaS后台】对应的店铺下模拟出勤与洗护工单运作打卡！
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          /* ========================================================================
             🏢 MERCHANT SaaS CONTROL PLATFORM SUITE
             ======================================================================== */
          <motion.div
            key="saas-portal-root"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {/* Intelligent active shop selection dropdown panel */}
            <div className="bg-slate-900 text-indigo-100 rounded-3xl p-5 border border-slate-850 flex flex-col md:flex-row gap-4 items-center justify-between shadow-lg">
              <div className="space-y-1">
                <span className="text-[10px] font-black tracking-widest text-indigo-400 block font-mono uppercase">
                  商家管理账户 (B2B SaaS Cockpit)
                </span>
                <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                  <Building className="w-4.5 h-4.5 text-indigo-400" />
                  当前管理分店：
                  <span className="text-indigo-300 underline underline-offset-4 decoration-indigo-500">
                    {activeSaaSMerchant?.name}
                  </span>
                </h4>
                <p className="text-[10px] text-slate-400 font-medium">
                  入驻商家登录本SaaS系统后，可以在此对专属门店的服务价目、医师上岗状态、理疗订单状态进行即时微操。
                </p>
              </div>

              <div className="flex gap-2.5 items-center w-full md:w-auto justify-end">
                <span className="text-xs text-slate-350 font-bold whitespace-nowrap">切换当前商户:</span>
                <select
                  className="bg-slate-800 border border-slate-705 p-2 px-3 rounded-xl text-xs font-bold text-white focus:outline-none focus:ring-1 focus:ring-indigo-400"
                  value={selectedSaaSMerchantId}
                  onChange={(e) => setSelectedSaaSMerchantId(e.target.value)}
                >
                  {localMerchants.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} (评分★{m.rating})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* SaaS Metrics row banner */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4.5 rounded-2.5xl border border-slate-100 shadow-3xs flex items-center gap-3.5">
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 shrink-0">
                  <Coins className="w-5 h-5 font-bold" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">累计分店总流水 (RMB)</span>
                  <span className="text-base font-black text-slate-900 font-mono">¥{saasTotalIncome}</span>
                  <div className="flex items-center gap-0.5 text-[9px] text-emerald-600 font-bold mt-1">
                    <TrendingUp className="w-3 h-3" />
                    <span>分店扣除抽提 85% 结算</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4.5 rounded-2.5xl border border-slate-100 shadow-3xs flex items-center gap-3.5">
                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
                  <BookmarkCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">总排单统计</span>
                  <span className="text-base font-black text-slate-900 font-mono">
                    {currentSaaSBookings.length} <span className="text-xs text-slate-400 font-normal">宗</span>
                  </span>
                  <div className="text-[9px] text-indigo-600 font-bold mt-1">
                    进行中: {currentSaaSBookings.filter(b => b.status === "confirmed").length} 宗
                  </div>
                </div>
              </div>

              <div className="bg-white p-4.5 rounded-2.5xl border border-slate-100 shadow-3xs flex items-center gap-3.5">
                <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 shrink-0">
                  <Star className="w-5 h-5 fill-purple-100" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">顾客口碑评分</span>
                  <span className="text-base font-black text-slate-900 font-mono">
                    {activeSaaSMerchant?.rating} <span className="text-xs text-slate-450">/5</span>
                  </span>
                  <div className="text-[9px] text-amber-600 font-bold mt-1">
                    全社区洗护排名TOP5
                  </div>
                </div>
              </div>

              <div className="bg-white p-4.5 rounded-2.5xl border border-slate-100 shadow-3xs flex items-center gap-3.5">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">在班美容师配置</span>
                  <span className="text-base font-black text-slate-900 font-mono">
                    {activeSaaSMerchant?.stylists.length} <span className="text-xs text-slate-450font-normal">人</span>
                  </span>
                  <div className="text-[9px] text-emerald-600 font-bold mt-1">
                    全部执业资质在柜
                  </div>
                </div>
              </div>
            </div>

            {/* Inner Workframe container */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
              
              {/* Internal Horizontal subtabs */}
              <div className="bg-slate-50 px-6 py-3 border-b border-slate-100 flex items-center gap-2 flex-wrap">
                <span className="text-[10px] text-slate-450 font-black mr-2 uppercase tracking-widest font-mono">
                  SaaS 功能舵盘:
                </span>

                <button
                  onClick={() => setSaasTab("insights")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${
                    saasTab === "insights"
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:bg-slate-205/50 font-bold"
                  }`}
                >
                  📈 店铺概览 Dashboard
                </button>

                <button
                  onClick={() => setSaasTab("orders")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1 bg-transparent ${
                    saasTab === "orders"
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:bg-slate-205/50 font-bold"
                  }`}
                >
                  📋 洗护排班及工单打卡
                  {currentSaaSBookings.filter(b => b.status === "confirmed").length > 0 && (
                    <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
                  )}
                </button>

                <button
                  onClick={() => setSaasTab("staff")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${
                    saasTab === "staff"
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:bg-slate-205/50 font-bold"
                  }`}
                >
                  ✂️ 店内带班美容师 roster
                </button>

                <button
                  onClick={() => setSaasTab("catalog")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${
                    saasTab === "catalog"
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:bg-slate-205/50 font-bold"
                  }`}
                >
                  🏷️ 套餐标价/类目配置
                </button>

                <button
                  onClick={() => setSaasTab("onboard")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all border border-indigo-200/50 flex items-center gap-1 ${
                    saasTab === "onboard"
                      ? "bg-indigo-650 text-white shadow-2xs"
                      : "bg-indigo-50/50 text-indigo-805 hover:bg-indigo-100/50 font-bold"
                  }`}
                >
                  🏢 商家新店/资质入驻 (Onboard)
                </button>
              </div>

              {/* RENDER ACTIVE SaaS INNER VIEWS */}
              <div className="p-6">
                <AnimatePresence mode="wait">
                  
                  {/* TAB: Onboard new seller (商家资质入驻) */}
                  {saasTab === "onboard" && (
                    <motion.div
                      key="saas-tab-onboard"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-6"
                    >
                      <div className="bg-slate-900 p-5 rounded-2.5xl text-indigo-100 flex items-start gap-3">
                        <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                        <div className="text-xs">
                          <span className="font-extrabold text-white text-xs block mb-1">🏬 社区开放加盟资质与技术入驻</span>
                          填写下表后，新商户名称、地址与核心物理服务可实现一键上线，直接呈现在前台【挑选预订】的商户检索菜单中，从而快速获取社区流量和AI自动化定制订单！
                        </div>
                      </div>

                      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 max-w-2xl mx-auto">
                        <form onSubmit={handleOnboardSubmit} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[11px] font-black text-slate-500 mb-1.5">门市/店铺名称 *</label>
                              <input
                                type="text"
                                required
                                placeholder="例如：毛爪阁·精致药理SPA沙龙"
                                className="w-full text-xs bg-white border border-slate-200/85 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                                value={onboardName}
                                onChange={(e) => setOnboardName(e.target.value)}
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-black text-slate-500 mb-1.5">店铺店标 Logo (URL)</label>
                              <input
                                type="text"
                                placeholder="可留空使用精选默认图"
                                className="w-full text-xs bg-white border border-slate-200/85 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-slate-600"
                                value={onboardLogo}
                                onChange={(e) => setOnboardLogo(e.target.value)}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[11px] font-black text-slate-500 mb-1.5">店铺地理物理地址 *</label>
                              <input
                                type="text"
                                required
                                placeholder="例如：翡翠花园南区广场2号楼复式05铺"
                                className="w-full text-xs bg-white border border-slate-200/85 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
                                value={onboardAddress}
                                onChange={(e) => setOnboardAddress(e.target.value)}
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-black text-slate-500 mb-1.5">离主入口距离估值 (如 400m) *</label>
                              <input
                                type="text"
                                required
                                placeholder="400m"
                                className="w-full text-xs bg-white border border-slate-200/85 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
                                value={onboardDistance}
                                onChange={(e) => setOnboardDistance(e.target.value)}
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-black text-slate-500 mb-1.5">服务核心主打简介 *</label>
                            <textarea
                              rows={3}
                              required
                              placeholder="例如：主打纯天然滋养洗液，不含刺激化学添加。独立隔音猫咪SPA浴房..."
                              className="w-full text-xs bg-white border border-slate-200/85 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold text-slate-705 leading-relaxed"
                              value={onboardDesc}
                              onChange={(e) => setOnboardDesc(e.target.value)}
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[11px] font-black text-slate-500 mb-1.5">店铺特色标签 (逗号隔开)</label>
                              <input
                                type="text"
                                placeholder="支持大型犬, 猫咪护理, 恒温房"
                                className="w-full text-xs bg-white border border-slate-200/85 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-slate-700"
                                value={onboardTagsRaw}
                                onChange={(e) => setOnboardTagsRaw(e.target.value)}
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-black text-slate-500 mb-1.5">核心单单客起步价 (元/¥) *</label>
                              <input
                                type="number"
                                required
                                className="w-full text-xs bg-white border border-slate-200/85 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-black font-mono text-zinc-850"
                                value={onboardInitPrice}
                                onChange={(e) => setOnboardInitPrice(e.target.value)}
                              />
                            </div>
                          </div>

                          <button
                            type="submit"
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl text-xs transition-all shadow-md cursor-pointer border-none mt-3"
                          >
                            递交资料·通过质量安全入驻上线
                          </button>
                        </form>

                        <AnimatePresence>
                          {onboardSuccess && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className="mt-4 p-4.5 bg-emerald-50 rounded-2xl border border-emerald-150/60 text-xs text-emerald-800"
                            >
                              <span className="font-extrabold flex items-center gap-1">
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                                审核通过，双向联动就绪！
                              </span>
                              <p className="mt-1 leading-normal text-emerald-700">
                                {onboardSuccess}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB: Insights dashboards */}
                  {saasTab === "insights" && (
                    <motion.div
                      key="saas-tab-insights"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-6"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-indigo-50/10 p-5 rounded-3xl border border-indigo-100/20 space-y-3">
                          <h4 className="font-extrabold text-sm text-indigo-950 flex items-center gap-1.5">
                            <TrendingUp className="w-4 h-4 text-indigo-600" />
                            门店经营洞悉与营业报表 (BI Reports)
                          </h4>
                          <p className="text-xs text-slate-500 leading-relaxed font-bold">
                            根据社区云数据对【{activeSaaSMerchant?.name}】的反馈，本周由于天气闷热起屑，预约排课订单量较上阶段暴增了 
                            <span className="text-indigo-600 font-extrabold font-mono text-xs"> +28.5%</span>。 
                          </p>
                          <div className="p-3 bg-white rounded-xl border border-slate-100 text-[11px] leading-relaxed text-slate-650">
                            💡 <span className="font-black text-indigo-900">推荐方案:</span> 
                            建议店长在 <strong>【套餐类目配置】</strong> 里的 <i>防菌控油中草药泡浴</i> 原价上给予 ¥10 的折扣吸引新注册宠主下单，转化率有望得到进一步提质！
                          </div>
                        </div>

                        <div className="bg-purple-50/10 p-5 rounded-3xl border border-purple-100/20 flex flex-col justify-between">
                          <div className="space-y-1.5">
                            <h4 className="font-extrabold text-sm text-purple-950 flex items-center gap-1.5">
                              <Users className="w-4 h-4 text-purple-605" />
                              客户沉淀结构
                            </h4>
                            <p className="text-xs text-slate-500 leading-relaxed font-medium">
                              店头主理师提现均执行 85% 比例（平台固定收取 15% 维护开销）。目前，金毛巡回犬、拉布拉多等大中型常备浴以及布偶猫特护洗占到总订单构成的 72%。
                            </p>
                          </div>
                          
                          <button
                            onClick={() => setSaasTab("staff")}
                            className="text-xs font-black text-indigo-650 flex items-center gap-1 hover:text-indigo-850 mt-4 bg-transparent border-none cursor-pointer self-start"
                          >
                            <span>去调控当前执业 roster</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Store dynamic classification queue */}
                      <div className="bg-slate-50 p-5 rounded-2.5xl border border-slate-150">
                        <h4 className="text-xs font-black text-slate-700 tracking-wider uppercase mb-3">
                          分店洗修订单处理进程汇总 ({activeSaaSMerchant?.name})
                        </h4>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                          <div className="bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-3xs">
                            <span className="text-xl font-bold text-indigo-600 font-mono block">
                              {currentSaaSBookings.filter(b => b.status === "confirmed").length}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold block mt-1">待服务预约</span>
                          </div>
                          
                          <div className="bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-3xs">
                            <span className="text-xl font-bold text-emerald-600 font-mono block">
                              {currentSaaSBookings.filter(b => b.status === "completed").length}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold block mt-1">已处理结案</span>
                          </div>

                          <div className="bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-3xs">
                            <span className="text-xl font-bold text-slate-500 font-mono block">
                              {currentSaaSBookings.filter(b => b.status === "cancelled").length}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold block mt-1">作废/拒绝</span>
                          </div>

                          <div className="bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-3xs">
                            <span className="text-xl font-bold text-amber-600 font-mono block">
                              ¥{currentSaaSBookings.filter(b => b.status === "completed").reduce((sum, b) => sum + currentSaaSPackageValue(b.packageId), 0)}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold block mt-1">本周结账金额</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB: Orders list dispatch workflow */}
                  {saasTab === "orders" && (
                    <motion.div
                      key="saas-tab-orders"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-4"
                    >
                      <h4 className="text-xs font-black text-slate-600 uppercase tracking-widest flex items-center gap-1.5 pb-1">
                        <ListFilter className="w-4.5 h-4.5 text-slate-500" />
                        【{activeSaaSMerchant?.name}】订单排产处理队列 (Orders Console)
                      </h4>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-slate-500 uppercase font-black tracking-wider border-b border-slate-100">
                              <th className="p-3">预约爱宠与资料</th>
                              <th className="p-3">拟定洗浴套餐</th>
                              <th className="p-3">选定美容师</th>
                              <th className="p-3 font-mono">日期及时间段</th>
                              <th className="p-3 font-mono">核算价格/用户备注</th>
                              <th className="p-3">当前状态</th>
                              <th className="p-3 text-right">门店SaaS打卡出勤操作</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {currentSaaSBookings.map((b) => {
                              return (
                                <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                                  <td className="p-3 font-black text-slate-900 leading-tight">
                                    {getPetName(b.petId)}
                                    <span className="block text-[9px] text-slate-400 font-mono font-normal mt-0.5">
                                      ID: {b.petId}
                                    </span>
                                  </td>
                                  
                                  <td className="p-3 font-bold text-slate-700">
                                    {getPackageNameFromShop(activeSaaSMerchant, b.packageId)}
                                  </td>
                                  
                                  <td className="p-3 font-bold text-slate-650">
                                    {getStylistNameFromShop(activeSaaSMerchant, b.stylistId)}
                                  </td>
                                  
                                  <td className="p-3 font-mono font-bold text-indigo-900 leading-tight">
                                    {b.date}
                                    <span className="block text-[10px] text-slate-550 font-sans mt-0.5">
                                      {b.timeSlot}
                                    </span>
                                  </td>

                                  <td className="p-3 max-w-[130px]">
                                    <span className="font-mono text-amber-705 font-black">¥{currentSaaSPackageValue(b.packageId)}</span>
                                    <p className="text-[10px] text-slate-405 truncate font-normal mt-0.5" title={b.notes}>
                                      {b.notes || "无特殊交代"}
                                    </p>
                                  </td>

                                  <td className="p-3">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[8.5px] font-black inline-block uppercase ${
                                        b.status === "completed"
                                          ? "bg-emerald-50 text-emerald-800 border border-emerald-100"
                                          : b.status === "cancelled"
                                          ? "bg-slate-105 text-slate-500"
                                          : "bg-indigo-50 text-indigo-800 border border-indigo-100 animate-pulse"
                                      }`}
                                    >
                                      {b.status === "confirmed" && "在册候场"}
                                      {b.status === "completed" && "吹毛护理结课"}
                                      {b.status === "cancelled" && "作废已退款"}
                                      {b.status === "pending" && "待录入"}
                                    </span>
                                  </td>

                                  <td className="p-3 text-right space-x-1 whitespace-nowrap">
                                    {b.status === "confirmed" && (
                                      <>
                                        <button
                                          onClick={() => handleUpdateStatusLocal(b.id, "completed")}
                                          className="p-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black cursor-pointer border-none transition-colors"
                                        >
                                          ✓ 吹洗完毕
                                        </button>
                                        <button
                                          onClick={() => handleUpdateStatusLocal(b.id, "cancelled")}
                                          className="p-1.5 bg-slate-100 hover:bg-rose-50 hover:text-rose-605 text-slate-500 rounded-lg text-[10px] font-bold cursor-pointer border border-slate-200 transition-all"
                                        >
                                          作废
                                        </button>
                                      </>
                                    )}
                                    {b.status === "completed" && (
                                      <span className="text-[10px] text-emerald-605 font-black flex items-center justify-end gap-1 font-mono">
                                        ● 结算汇入完毕
                                      </span>
                                    )}
                                    {b.status === "cancelled" && (
                                      <span className="text-[10px] text-slate-400 font-bold">工单已死</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}

                            {currentSaaSBookings.length === 0 && (
                              <tr>
                                <td colSpan={7} className="text-center py-10 text-xs text-slate-450 font-semibold leading-relaxed">
                                  该店铺暂无顾客洗护工单。请切换回【挑选预定】端由上方模拟在爱宠档案下下单！
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB: Staff management roster */}
                  {saasTab === "staff" && (
                    <motion.div
                      key="saas-tab-staff"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-6"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* New therapist addition on left */}
                        <div className="lg:col-span-1 bg-slate-50 p-5 rounded-2.5xl border border-slate-200/80 flex flex-col justify-between">
                          <div>
                            <h5 className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5 mb-2.5">
                              <PlusCircle className="w-4 h-4 text-indigo-650" />
                              特派入驻新专业理疗名医
                            </h5>
                            <p className="text-[10.5px] text-slate-450 mb-4 leading-relaxed font-semibold">
                              只需持有社区合规洗护资质或者C2C众包资格，录入姓名和专长即可使其开始在此分店值班。
                            </p>

                            <form onSubmit={handleSaaSAddStylist} className="space-y-3.5">
                              <div>
                                <label className="block text-[10px] font-black text-slate-500 mb-1">医生/特护师姓名 *</label>
                                <input
                                  type="text"
                                  required
                                  placeholder="例如：米娅 (Mia)"
                                  className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                                  value={saasNewStaffName}
                                  onChange={(e) => setSaasNewStaffName(e.target.value)}
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-black text-slate-500 mb-1">护理专长特技 *</label>
                                <input
                                  type="text"
                                  required
                                  placeholder="例如：布偶猫舒缓药理SPA、比熊修剪"
                                  className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                                  value={saasNewStaffSpecialty}
                                  onChange={(e) => setSaasNewStaffSpecialty(e.target.value)}
                                />
                              </div>

                              <button
                                type="submit"
                                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-colors border-none shadow-xs text-center cursor-pointer"
                              >
                                确认添加理疗师 roster
                              </button>
                            </form>

                            <AnimatePresence>
                              {saasNewStaffSuccess && (
                                <motion.div
                                  initial={{ opacity: 0, y: 5 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0 }}
                                  className="mt-3.5 p-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100 text-[10.5px] font-semibold text-center"
                                >
                                  {saasNewStaffSuccess}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>

                        {/* Current listings on right */}
                        <div className="lg:col-span-2 space-y-4">
                          <h5 className="font-black text-slate-500 text-xs block uppercase tracking-wider">
                            当前分店值班执业表 ({activeSaaSMerchant?.stylists.length} 员名师)
                          </h5>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {activeSaaSMerchant?.stylists.map((st) => (
                              <div key={st.id} className="p-4 rounded-2.5xl bg-white border border-slate-105 shadow-2xs flex gap-3.5 items-start">
                                <img
                                  referrerPolicy="no-referrer"
                                  src={st.avatar}
                                  alt={st.name}
                                  className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0"
                                />
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5">
                                    <h6 className="font-extrabold text-xs text-slate-850">{st.name}</h6>
                                    <span className="text-[9px] text-amber-705 bg-amber-50 px-1 py-0.1 rounded font-black border border-amber-100/40">
                                      ★ {st.rating}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-slate-450 leading-relaxed font-bold">
                                    门诊特点: {st.specialty}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB: Package configuration Pricing edit */}
                  {saasTab === "catalog" && (
                    <motion.div
                      key="saas-tab-catalog"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-6"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* Add package class Left */}
                        <div className="lg:col-span-1 bg-slate-50 p-5 rounded-2.5xl border border-slate-205 flex flex-col justify-between">
                          <div>
                            <h5 className="font-extrabold text-xs text-slate-805 flex items-center gap-1.5 mb-2.5">
                              <PlusCircle className="w-4 h-4 text-indigo-650" />
                              发布新物理美容研发理疗套餐
                            </h5>
                            <p className="text-[10.5px] text-slate-450 mb-4 leading-relaxed font-semibold">
                              在此添加新研发的美容SPA或专用澡药，保存后前台客户的理疗服务列表立刻保持实时刷新。
                            </p>

                            <form onSubmit={handleSaaSAddPackage} className="space-y-3.5">
                              <div>
                                <label className="block text-[10px] font-black text-slate-550 mb-1">套餐项目名字 *</label>
                                <input
                                  type="text"
                                  required
                                  placeholder="例如：御肤灵中草滋养浴"
                                  className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                                  value={saasNewPkgName}
                                  onChange={(e) => setSaasNewPkgName(e.target.value)}
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-black text-slate-550 mb-1">价格标价 (元/¥) *</label>
                                <input
                                  type="number"
                                  required
                                  className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-black font-mono text-indigo-700"
                                  value={saasNewPkgPrice}
                                  onChange={(e) => setSaasNewPkgPrice(e.target.value)}
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-black text-slate-550 mb-1">需要预估工期工时 *</label>
                                <input
                                  type="text"
                                  required
                                  placeholder="1.5小时"
                                  className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
                                  value={saasNewPkgDuration}
                                  onChange={(e) => setSaasNewPkgDuration(e.target.value)}
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-black text-slate-550 mb-1">工艺步骤简介描述 *</label>
                                <textarea
                                  rows={2}
                                  required
                                  placeholder="去杂毛泡浴、涂指精油..."
                                  className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-655"
                                  value={saasNewPkgDesc}
                                  onChange={(e) => setSaasNewPkgDesc(e.target.value)}
                                />
                              </div>

                              <button
                                type="submit"
                                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-colors border-none shadow-xs text-center cursor-pointer"
                              >
                                确认发布新套餐
                              </button>
                            </form>

                            <AnimatePresence>
                              {saasNewPkgSuccess && (
                                <motion.div
                                  initial={{ opacity: 0, y: 5 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0 }}
                                  className="mt-3.5 p-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100 text-[10.5px] font-semibold text-center"
                                >
                                  {saasNewPkgSuccess}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>

                        {/* Edit existing package values inside current store Right */}
                        <div className="lg:col-span-2 space-y-4">
                          <h5 className="font-extrabold text-xs text-slate-500 block uppercase tracking-wider">
                            核准并编辑【{activeSaaSMerchant?.name}】在列价格与服务
                          </h5>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {activeSaaSMerchant?.packages.map((pkg) => (
                              <div key={pkg.id} className="p-4.5 rounded-2.5xl bg-white border border-slate-105 shadow-2xs flex flex-col justify-between">
                                <div className="space-y-1.5">
                                  <div className="flex justify-between items-center text-[10px] text-slate-450 font-mono">
                                    <span>ID: {pkg.id}</span>
                                    <span>耗时: {pkg.duration}</span>
                                  </div>
                                  <h6 className="font-extrabold text-xs text-slate-850">{pkg.name}</h6>
                                  <p className="text-[10.5px] text-slate-450 leading-relaxed font-semibold line-clamp-2">
                                    {pkg.description}
                                  </p>
                                </div>

                                <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2.5">
                                  <div>
                                    <label className="block text-[9px] font-extrabold text-slate-400 uppercase mb-1">
                                      微调平台定价 (RMB)
                                    </label>
                                    <div className="relative rounded-lg shadow-2xs">
                                      <span className="absolute inset-y-0 left-0 pl-2 px-1 flex items-center text-[11px] font-mono text-slate-405 font-bold">
                                        ¥
                                      </span>
                                      <input
                                        type="number"
                                        className="w-full pl-6 pr-2.5 py-1 text-xs font-mono font-black text-indigo-700 bg-slate-50/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        value={pkg.price}
                                        onChange={(e) => {
                                          const nextP = parseFloat(e.target.value) || 0;
                                          setLocalMerchants(prev => 
                                            prev.map(m => {
                                              if (m.id === selectedSaaSMerchantId) {
                                                return {
                                                  ...m,
                                                  packages: m.packages.map(p => p.id === pkg.id ? { ...p, price: nextP } : p)
                                                };
                                              }
                                              return m;
                                            })
                                          );
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
