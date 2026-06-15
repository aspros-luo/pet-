import { useState, useEffect } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  getDocFromServer,
  getDocs
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "../firebase";
import {
  Pet,
  HealthLog,
  GroomingStylist,
  GroomingPackage,
  GroomingBooking,
  SitterProfile,
  BoardingBooking,
  FeedingRequest,
  FeedingReport,
  CommunityPost
} from "../types";

// Default seed data to ensure fallback rendering when loading or disconnected
const DEFAULT_PETS: Pet[] = [
  {
    id: "pet-1",
    name: "奶油 (Muffin)",
    type: "dog",
    breed: "金毛寻回犬 (Golden Retriever)",
    age: 2,
    weight: 28.5,
    gender: "male",
    avatar: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=300"
  },
  {
    id: "pet-2",
    name: "露娜 (Luna)",
    type: "cat",
    breed: "布偶猫 (Ragdoll)",
    age: 1,
    weight: 4.8,
    gender: "female",
    avatar: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=300"
  }
];

const DEFAULT_HEALTH_LOGS: HealthLog[] = [
  {
    id: "hl-1",
    petId: "pet-1",
    date: "2026-05-15",
    type: "vaccination",
    title: "狂犬疫苗接种 (Rabies Vaccine)",
    notes: "由阳光宠物医院接种，下一年度需在 2027-05-15 前复种。",
    status: "completed"
  },
  {
    id: "hl-2",
    petId: "pet-1",
    date: "2026-06-01",
    type: "weight",
    title: "定期体重测量",
    notes: "金毛狗狗目前 28.5kg。精神饱满，肌肉结实，食量稳定。",
    status: "completed"
  },
  {
    id: "hl-3",
    petId: "pet-2",
    date: "2026-05-20",
    type: "medication",
    title: "体内外驱虫（大宠爱）",
    notes: "夏季蚊虫增多，每月20日前后进行常规体外驱虫防范。",
    status: "completed"
  }
];

const DEFAULT_STYLISTS: GroomingStylist[] = [
  {
    id: "sty-1",
    name: "阿杰 (Jay)",
    rating: 4.9,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    specialty: "金毛/萨摩耶蓬松大犬修剪 & 深层去死毛",
    availability: ["09:00", "11:00", "14:00", "16:00"]
  },
  {
    id: "sty-2",
    name: "安妮 (Annie)",
    rating: 4.8,
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
    specialty: "猫咪低敏去浮毛 SPA & 比熊/贵宾泰迪精致造型",
    availability: ["10:00", "13:00", "15:00", "17:00"]
  }
];

const DEFAULT_PACKAGES: GroomingPackage[] = [
  {
    id: "pkg-1",
    name: "基础全身精致洗护",
    description: "去浮毛泡泡浴、指甲修剪、除耳垢、脚踩及腹底毛剃短、吹风拉蓬。",
    price: 88,
    duration: "1小时",
    suitableFor: "所有中小型猫狗"
  },
  {
    id: "pkg-2",
    name: "尊享深海泥 SPA + 造型修剪",
    description: "微负离子牛奶浴、日本草本泥去渍抗敏养毛护理，专业创意日韩风造型细细修剪。",
    price: 188,
    duration: "2小时",
    suitableFor: "长毛品种或有精致造型需求的宝贝"
  },
  {
    id: "pkg-3",
    name: "防菌除螨药浴特护",
    description: "针对红斑皮肤瘙痒的专用天然药用药浴，多重温和洗净皮肤毛囊。",
    price: 128,
    duration: "1.5小时",
    suitableFor: "皮肤易发红、皮屑多及夏季特护毛孩"
  }
];

const DEFAULT_SITTERS: SitterProfile[] = [
  {
    id: "sit-1",
    name: "张萌萌 (Sitter Zhang)",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200",
    rating: 4.9,
    bio: "家有两只极其温顺的原住民，养宠5年。持有初级宠物急救知识包。每天阳光充沛、客厅开阔、备满净水，24小时家用连线监视，可放心交给我！",
    ratePerDay: 80,
    ratePerVisit: 45,
    address: "翡翠花园小区3号楼二单元",
    services: ["boarding", "feeding"],
    experience: "5年养猫狗看护底蕴"
  },
  {
    id: "sit-2",
    name: "李国伟 (Uncle Li)",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    rating: 4.8,
    bio: "退休在家的宠物爱好者，全天有空，耐心满满。小区周围有大草坪，可以带狗狗散步两次以上，特别适合中大型精力充沛的狗狗宿营寄养。",
    ratePerDay: 70,
    ratePerVisit: 40,
    address: "银杏学苑小区12号楼阁楼101",
    services: ["boarding"],
    experience: "10年多年退休忠诚驯犬爱好"
  },
  {
    id: "sit-3",
    name: "王晴 (Cindy Wang)",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200",
    rating: 5.0,
    bio: "专职上门喂食、遛狗及铲屎。提供极为耐心的全程高清连线报告，严格执行喂食配比。照顾过几十只挑食、胆小敏感猫咪，温和又有分寸。",
    ratePerDay: 90,
    ratePerVisit: 35,
    address: "丽景香郡北区7栋楼",
    services: ["feeding"],
    experience: "3年专职家庭持证铲屎喂养"
  }
];

const DEFAULT_BOARDINGS: BoardingBooking[] = [
  {
    id: "bb-1",
    petId: "pet-1",
    sitterId: "sit-1",
    startDate: "2026-06-12",
    endDate: "2026-06-15",
    totalPrice: 240,
    status: "confirmed",
    notes: "奶油有固定的羊奶粉，早晚拌粮吃，出门必须牵引绳。"
  }
];

const DEFAULT_FEEDINGS: FeedingRequest[] = [
  {
    id: "fr-1",
    petId: "pet-2",
    sitterId: "sit-3",
    date: "2026-06-10",
    timeSlot: "evening",
    instructions: {
      kibbleGrams: 55,
      waterRefill: true,
      litterClean: true,
      additionalNotes: "进门稍微摇一摇冻干罐，露娜就会出来。打扫好猫砂后请顺便拍一下大门关锁照片。"
    },
    status: "assigned",
    reports: [
      {
        id: "rep-11",
        timestamp: "18:05",
        status: "started",
        notes: "我已经进入了李小姐的丽景香郡房间。露娜很乖，在床底探头看我，没有应激反应，十分安全。"
      },
      {
        id: "rep-12",
        timestamp: "18:15",
        status: "fed",
        photoUrl: "https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?auto=format&fit=crop&q=80&w=300",
        notes: "55克猫粮已经倒进食盆，另外洗好水碗并添加温过滤水。已经吃上啦！"
      }
    ]
  }
];

const DEFAULT_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: "post-1",
    authorName: "萌爪麻麻_Lily",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150",
    petName: "奶油 (Golden)",
    content: "今天预约了阿杰老师做的深层洗护SPA，出来的时候简直香喷喷滑溜溜！金毛奶油开心得直摇尾巴，还送了一张拍得巨好看的护照拍立得照片，服务真得非常让人舒适满意，推荐住在附近的朋友们也去试试这家！",
    tags: ["美容预约", "奶油寻回犬", "社区日常"],
    likes: 12,
    hasLiked: false,
    timestamp: "2小时前",
    replies: [
      {
        id: "rep-1",
        authorName: "布偶铲屎Cindy",
        content: "哇塞！修剪得好圆润啊！我也打算给我们露娜约个去死毛了~",
        timestamp: "1小时前"
      },
      {
        id: "rep-2",
        authorName: "张萌萌 (Sitter)",
        content: "奶油超级听话！洗澡不吵不闹的，太有幸福感了！",
        timestamp: "45分钟前"
      }
    ]
  },
  {
    id: "post-2",
    authorName: "乐天养宠达人",
    authorAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150",
    content: "过几天要出差一趟，正在考虑要把猫咪托付给邻家寄养。看中了邻里寄养板块的张萌萌小姐，听说家有两只温顺原住民，不知道大家有跟她合作过吗？看她的口碑和执照都很棒！",
    tags: ["邻里寄养", "宠友求助"],
    likes: 4,
    hasLiked: true,
    timestamp: "昨日",
    replies: [
      {
        id: "rep-3",
        authorName: "王晴 (Cindy)",
        content: "萌萌非常温柔可靠的，之前社区评过优秀宿主。你可以放心下单耶！",
        timestamp: "昨日"
      }
    ]
  }
];

// Connection validation on boot
async function validateFirestoreConnection() {
  try {
    const demoRef = doc(db, 'test', 'connection');
    await getDocFromServer(demoRef);
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration: Client is offline.");
    }
  }
}
validateFirestoreConnection();

export function usePetData() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // States
  const [pets, setPets] = useState<Pet[]>(DEFAULT_PETS);
  const [healthLogs, setHealthLogs] = useState<HealthLog[]>(DEFAULT_HEALTH_LOGS);
  const [groomingBookings, setGroomingBookings] = useState<GroomingBooking[]>([]);
  const [boardingBookings, setBoardingBookings] = useState<BoardingBooking[]>(DEFAULT_BOARDINGS);
  const [feedingRequests, setFeedingRequests] = useState<FeedingRequest[]>(DEFAULT_FEEDINGS);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(DEFAULT_COMMUNITY_POSTS);
  const [sitters, setSitters] = useState<SitterProfile[]>(DEFAULT_SITTERS);

  // Track Authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Sync state from Firestore when user is authenticated
  useEffect(() => {
    if (authLoading) return;

    if (!currentUser) {
      // Fallback to local storage (or defaults) when logged out
      const savedPets = localStorage.getItem("pet_hub_pets");
      if (savedPets) setPets(JSON.parse(savedPets));
      else setPets(DEFAULT_PETS);

      const savedLogs = localStorage.getItem("pet_hub_health_logs");
      if (savedLogs) setHealthLogs(JSON.parse(savedLogs));
      else setHealthLogs(DEFAULT_HEALTH_LOGS);

      const savedGrooming = localStorage.getItem("pet_hub_grooming_bookings");
      if (savedGrooming) setGroomingBookings(JSON.parse(savedGrooming));
      else setGroomingBookings([]);

      const savedBoarding = localStorage.getItem("pet_hub_boarding_bookings");
      if (savedBoarding) setBoardingBookings(JSON.parse(savedBoarding));
      else setBoardingBookings(DEFAULT_BOARDINGS);

      const savedFeeding = localStorage.getItem("pet_hub_feeding_requests");
      if (savedFeeding) setFeedingRequests(JSON.parse(savedFeeding));
      else setFeedingRequests(DEFAULT_FEEDINGS);

      const savedPosts = localStorage.getItem("pet_hub_posts");
      if (savedPosts) setCommunityPosts(JSON.parse(savedPosts));
      else setCommunityPosts(DEFAULT_COMMUNITY_POSTS);

      const savedSitters = localStorage.getItem("pet_hub_sitters");
      if (savedSitters) setSitters(JSON.parse(savedSitters));
      else setSitters(DEFAULT_SITTERS);

      return;
    }

    // --- SECURE FIRESTORE REAL-TIME SYNCHRONIZERS ---

    // 1. Pets Listener
    const unsubscribePets = onSnapshot(
      query(collection(db, "pets"), where("ownerId", "==", currentUser.uid)),
      (snapshot) => {
        const list = snapshot.docs.map((doc) => doc.data() as Pet);
        setPets(list.length > 0 ? list : []);
      },
      (error) => handleFirestoreError(error, OperationType.GET, "pets")
    );

    // 2. Health Logs Listener
    const unsubscribeLogs = onSnapshot(
      query(collection(db, "healthLogs"), where("ownerId", "==", currentUser.uid)),
      (snapshot) => {
        const list = snapshot.docs.map((doc) => doc.data() as HealthLog);
        setHealthLogs(list.length > 0 ? list : []);
      },
      (error) => handleFirestoreError(error, OperationType.GET, "healthLogs")
    );

    // 3. Grooming Bookings Listener
    const unsubscribeGrooming = onSnapshot(
      query(collection(db, "groomingBookings"), where("userId", "==", currentUser.uid)),
      (snapshot) => {
        const list = snapshot.docs.map((doc) => doc.data() as GroomingBooking);
        setGroomingBookings(list);
      },
      (error) => handleFirestoreError(error, OperationType.GET, "groomingBookings")
    );

    // 4. Boarding Bookings Listener
    const unsubscribeBoarding = onSnapshot(
      query(collection(db, "boardingBookings"), where("userId", "==", currentUser.uid)),
      (snapshot) => {
        const list = snapshot.docs.map((doc) => doc.data() as BoardingBooking);
        setBoardingBookings(list.length > 0 ? list : []);
      },
      (error) => handleFirestoreError(error, OperationType.GET, "boardingBookings")
    );

    // 5. Feeding Requests Listener
    const unsubscribeFeeding = onSnapshot(
      query(collection(db, "feedingRequests"), where("userId", "==", currentUser.uid)),
      (snapshot) => {
        const list = snapshot.docs.map((doc) => doc.data() as FeedingRequest);
        setFeedingRequests(list.length > 0 ? list : []);
      },
      (error) => handleFirestoreError(error, OperationType.GET, "feedingRequests")
    );

    // 6. Community Posts Listener (Public)
    const unsubscribeCommunity = onSnapshot(
      collection(db, "communityPosts"),
      (snapshot) => {
        const list = snapshot.docs.map((d) => {
          const item = d.data() as CommunityPost;
          return {
            ...item,
            hasLiked: item.likedUserIds?.includes(currentUser.uid) || false
          };
        });
        setCommunityPosts(list.length > 0 ? list : DEFAULT_COMMUNITY_POSTS);
      },
      (error) => handleFirestoreError(error, OperationType.GET, "communityPosts")
    );

    // 7. Sitters Profile Listener (Public)
    const unsubscribeSitters = onSnapshot(
      collection(db, "sitters"),
      (snapshot) => {
        const list = snapshot.docs.map((doc) => doc.data() as SitterProfile);
        setSitters(list.length > 0 ? list : DEFAULT_SITTERS);
      },
      (error) => handleFirestoreError(error, OperationType.GET, "sitters")
    );

    // Seed initial posts & sitters to firestore if database is fully clean
    const seedInitialCloudData = async () => {
      try {
        const postCheck = await getDocs(collection(db, "communityPosts"));
        if (postCheck.empty) {
          for (const post of DEFAULT_COMMUNITY_POSTS) {
            await setDoc(doc(db, "communityPosts", post.id), {
              ...post,
              authorId: "seed-user-id",
              likedUserIds: []
            });
          }
        }
        const sitterCheck = await getDocs(collection(db, "sitters"));
        if (sitterCheck.empty) {
          for (const sitter of DEFAULT_SITTERS) {
            await setDoc(doc(db, "sitters", sitter.id), sitter);
          }
        }
      } catch (err) {
        console.warn("Cloud seed skipped/secured: ", err);
      }
    };
    seedInitialCloudData();

    return () => {
      unsubscribePets();
      unsubscribeLogs();
      unsubscribeGrooming();
      unsubscribeBoarding();
      unsubscribeFeeding();
      unsubscribeCommunity();
      unsubscribeSitters();
    };
  }, [currentUser, authLoading]);

  // Sync to localStorage only when logged out
  useEffect(() => {
    if (!currentUser) {
      localStorage.setItem("pet_hub_pets", JSON.stringify(pets));
    }
  }, [pets, currentUser]);

  useEffect(() => {
    if (!currentUser) {
      localStorage.setItem("pet_hub_health_logs", JSON.stringify(healthLogs));
    }
  }, [healthLogs, currentUser]);

  useEffect(() => {
    if (!currentUser) {
      localStorage.setItem("pet_hub_grooming_bookings", JSON.stringify(groomingBookings));
    }
  }, [groomingBookings, currentUser]);

  useEffect(() => {
    if (!currentUser) {
      localStorage.setItem("pet_hub_boarding_bookings", JSON.stringify(boardingBookings));
    }
  }, [boardingBookings, currentUser]);

  useEffect(() => {
    if (!currentUser) {
      localStorage.setItem("pet_hub_feeding_requests", JSON.stringify(feedingRequests));
    }
  }, [feedingRequests, currentUser]);

  useEffect(() => {
    if (!currentUser) {
      localStorage.setItem("pet_hub_posts", JSON.stringify(communityPosts));
    }
  }, [communityPosts, currentUser]);

  useEffect(() => {
    if (!currentUser) {
      localStorage.setItem("pet_hub_sitters", JSON.stringify(sitters));
    }
  }, [sitters, currentUser]);

  // Operations and setters with Cloud Support
  const addPet = (newPet: Omit<Pet, "id">) => {
    const petId = "pet-" + Date.now();
    const pet: Pet = {
      ...newPet,
      id: petId
    };

    if (currentUser) {
      const cloudPet = { ...pet, ownerId: currentUser.uid };
      setDoc(doc(db, "pets", petId), cloudPet).catch((error) => {
        handleFirestoreError(error, OperationType.CREATE, `pets/${petId}`);
      });
    } else {
      setPets((prev) => [...prev, pet]);
    }
    return pet;
  };

  const addHealthLog = (newLog: Omit<HealthLog, "id">) => {
    const logId = "hl-" + Date.now();
    const log: HealthLog = {
      ...newLog,
      id: logId
    };

    if (currentUser) {
      const cloudLog = { ...log, ownerId: currentUser.uid };
      setDoc(doc(db, "healthLogs", logId), cloudLog).catch((error) => {
        handleFirestoreError(error, OperationType.CREATE, `healthLogs/${logId}`);
      });
    } else {
      setHealthLogs((prev) => [log, ...prev]);
    }
    return log;
  };

  const addGroomingBooking = (newBooking: Omit<GroomingBooking, "id" | "status">) => {
    const bookingId = "gb-" + Date.now();
    const booking: GroomingBooking = {
      ...newBooking,
      id: bookingId,
      status: "confirmed"
    };

    if (currentUser) {
      const cloudBooking = { ...booking, userId: currentUser.uid };
      setDoc(doc(db, "groomingBookings", bookingId), cloudBooking).catch((error) => {
        handleFirestoreError(error, OperationType.CREATE, `groomingBookings/${bookingId}`);
      });
    } else {
      setGroomingBookings((prev) => [booking, ...prev]);
    }
    return booking;
  };

  const addBoardingBooking = (newBooking: Omit<BoardingBooking, "id" | "status">) => {
    const bookingId = "bb-" + Date.now();
    const booking: BoardingBooking = {
      ...newBooking,
      id: bookingId,
      status: "confirmed"
    };

    if (currentUser) {
      const cloudBooking = { ...booking, userId: currentUser.uid };
      setDoc(doc(db, "boardingBookings", bookingId), cloudBooking).catch((error) => {
        handleFirestoreError(error, OperationType.CREATE, `boardingBookings/${bookingId}`);
      });
    } else {
      setBoardingBookings((prev) => [booking, ...prev]);
    }
    return booking;
  };

  const addFeedingRequest = (newRequest: Omit<FeedingRequest, "id" | "status">) => {
    const requestId = "fr-" + Date.now();
    const request: FeedingRequest = {
      ...newRequest,
      id: requestId,
      status: "pending"
    };

    if (currentUser) {
      const cloudRequest = { ...request, userId: currentUser.uid };
      setDoc(doc(db, "feedingRequests", requestId), cloudRequest).catch((error) => {
        handleFirestoreError(error, OperationType.CREATE, `feedingRequests/${requestId}`);
      });
    } else {
      setFeedingRequests((prev) => [request, ...prev]);
    }
    return request;
  };

  const assignSitterToFeeding = (requestId: string, sitterId: string) => {
    const initialReport = {
      id: "rep-" + Date.now(),
      timestamp: "09:00",
      status: "started" as const,
      notes: "已成功指派给您挑选的邻居喂养。看护员即将启程并在上门时发报送最新记录！"
    };

    if (currentUser) {
      updateDoc(doc(db, "feedingRequests", requestId), {
        sitterId,
        status: "assigned",
        reports: [initialReport]
      }).catch((error) => {
        handleFirestoreError(error, OperationType.UPDATE, `feedingRequests/${requestId}`);
      });
    } else {
      setFeedingRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? {
                ...r,
                sitterId,
                status: "assigned",
                reports: [initialReport]
              }
            : r
        )
      );
    }
  };

  const addFeedingReportChunk = (requestId: string, report: Omit<FeedingReport, "id" | "timestamp">) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const rep: FeedingReport = {
      ...report,
      id: "rep-" + Date.now(),
      timestamp: timeStr
    };

    if (currentUser) {
      const reqRef = doc(db, "feedingRequests", requestId);
      const requestDoc = feedingRequests.find((r) => r.id === requestId);
      if (requestDoc) {
        const updatedReports = [...(requestDoc.reports || []), rep];
        const status = report.status === "finished" ? "completed" : "in_progress";
        updateDoc(reqRef, {
          status,
          reports: updatedReports
        }).catch((error) => {
          handleFirestoreError(error, OperationType.UPDATE, `feedingRequests/${requestId}`);
        });
      }
    } else {
      setFeedingRequests((prev) =>
        prev.map((r) => {
          if (r.id === requestId) {
            const updatedReports = [...(r.reports || []), rep];
            const status = report.status === "finished" ? "completed" : "in_progress";
            return {
              ...r,
              status: status as any,
              reports: updatedReports
            };
          }
          return r;
        })
      );
    }
  };

  const addSitterProfile = (newSitter: Omit<SitterProfile, "id" | "rating">) => {
    const id = currentUser ? currentUser.uid : "sit-" + Date.now();
    const s: SitterProfile = {
      ...newSitter,
      id,
      rating: 5.0
    };

    if (currentUser) {
      setDoc(doc(db, "sitters", id), s).catch((error) => {
        handleFirestoreError(error, OperationType.CREATE, `sitters/${id}`);
      });
    } else {
      setSitters((prev) => [...prev, s]);
    }
    return s;
  };

  const addCommunityPost = (content: string, petName?: string, tags: string[] = []) => {
    const id = "post-" + Date.now();
    const authorName = currentUser?.displayName || "萌宠先锋 (我)";
    const authorAvatar = currentUser?.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150";

    const newPost: CommunityPost = {
      id,
      authorName,
      authorAvatar,
      petName,
      content,
      tags: tags.length > 0 ? tags : ["社区日常"],
      likes: 0,
      hasLiked: false,
      timestamp: "刚刚",
      replies: []
    };

    if (currentUser) {
      const cloudPost = {
        ...newPost,
        authorId: currentUser.uid,
        likedUserIds: []
      };
      setDoc(doc(db, "communityPosts", id), cloudPost).catch((error) => {
        handleFirestoreError(error, OperationType.CREATE, `communityPosts/${id}`);
      });
    } else {
      setCommunityPosts((prev) => [newPost, ...prev]);
    }
  };

  const toggleLikePost = async (postId: string) => {
    if (currentUser) {
      try {
        const postRef = doc(db, "communityPosts", postId);
        const targetPost = communityPosts.find((p) => p.id === postId);
        if (targetPost) {
          const rawDoc = (await getDocs(query(collection(db, "communityPosts")))).docs.find(d => d.id === postId);
          const currentLikedList: string[] = rawDoc?.data()?.likedUserIds || [];
          const alreadyLiked = currentLikedList.includes(currentUser.uid);

          const updatedList = alreadyLiked
            ? currentLikedList.filter((id) => id !== currentUser.uid)
            : [...currentLikedList, currentUser.uid];

          await updateDoc(postRef, {
            likedUserIds: updatedList,
            likes: updatedList.length
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `communityPosts/${postId}`);
      }
    } else {
      setCommunityPosts((prev) =>
        prev.map((p) => {
          if (p.id === postId) {
            const hasLiked = !p.hasLiked;
            return {
              ...p,
              hasLiked,
              likes: hasLiked ? p.likes + 1 : p.likes - 1
            };
          }
          return p;
        })
      );
    }
  };

  const addCommunityReply = (postId: string, content: string) => {
    const authorName = currentUser?.displayName || "萌宠先锋 (我)";
    const reply = {
      id: "reply-" + Date.now(),
      authorName,
      content,
      timestamp: "刚刚"
    };

    if (currentUser) {
      const postRef = doc(db, "communityPosts", postId);
      const targetPost = communityPosts.find((p) => p.id === postId);
      if (targetPost) {
        const updatedReplies = [...(targetPost.replies || []), reply];
        updateDoc(postRef, {
          replies: updatedReplies
        }).catch((error) => {
          handleFirestoreError(error, OperationType.UPDATE, `communityPosts/${postId}`);
        });
      }
    } else {
      setCommunityPosts((prev) =>
        prev.map((p) => {
          if (p.id === postId) {
            return {
              ...p,
              replies: [...p.replies, reply]
            };
          }
          return p;
        })
      );
    }
  };

  return {
    currentUser,
    authLoading,
    pets,
    setPets,
    addPet,
    healthLogs,
    addHealthLog,
    stylists: DEFAULT_STYLISTS,
    packages: DEFAULT_PACKAGES,
    groomingBookings,
    addGroomingBooking,
    sitters,
    addSitterProfile,
    boardingBookings,
    addBoardingBooking,
    feedingRequests,
    addFeedingRequest,
    assignSitterToFeeding,
    addFeedingReportChunk,
    communityPosts,
    addCommunityPost,
    toggleLikePost,
    addCommunityReply
  };
}
export type PetDataHandler = ReturnType<typeof usePetData>;
