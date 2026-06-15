import express from "express";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client safe initialization
let aiInstance: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      console.warn("GEMINI_API_KEY is not configured or uses placeholder. Running in mock fallback mode.");
      return null;
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// 🩺 API Route 1: Gemini AI Pet Health Advice
app.post("/api/gemini/health-advice", async (req, res) => {
  const { petName, type, breed, age, weight, symptoms, logs } = req.body;

  if (!symptoms) {
    return res.status(400).json({ error: "Symptoms are required" });
  }

  const prompt = `You are a professional veterinarian assistant. Provide tailored, empathetic health advice for the following pet:
Pet Type: ${type}
Breed: ${breed}
Age: ${age} years
Weight: ${weight} kg
Pet Name: ${petName}
Reported Symptoms / Concerns: ${symptoms}
Recent Health Logs: ${JSON.stringify(logs || [])}

Perform the following tasks:
1. Provide a professional, friendly assessment. Emphasize that you are an AI assistant and that they should ultimately consult a general vet for critical cases.
2. Suggest 3 actionable next steps or homecare comfort tips.
3. List 3 warning symptoms that state "Seek energetic medical attention immediately if you see this".
4. Recommend potential diet or care adjustments.

Please return the output in a JSON format.`;

  const ai = getAI();
  if (!ai) {
    // Fallback response when Gemini API key is missing
    return res.json(getMockHealthAdvice(petName, symptoms));
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["assessment", "nextSteps", "warningSigns", "recommendations"],
          properties: {
            assessment: {
              type: Type.STRING,
              description: "A professional and friendly empathetic vet assistant assessment.",
            },
            nextSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 actionable next-step or comfort advice items.",
            },
            warningSigns: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 dangerous signs requiring urgent physical vet care.",
            },
            recommendations: {
              type: Type.STRING,
              description: "Special food, vitamins, hydration, or other care tips.",
            },
          },
        },
      },
    });

    try {
      const jsonStr = response.text ? response.text.trim() : "{}";
      const parsed = JSON.parse(jsonStr);
      return res.json(parsed);
    } catch {
      return res.status(500).json({ error: "Failed to parse Gemini model response format." });
    }
  } catch (error: any) {
    console.error("Gemini Health Advice Error: ", error);
    return res.status(500).json({ error: error.message || "Vet assistant reasoning error." });
  }
});

// ✂️ API Route 2: Gemini AI Grooming & Care Recommender
app.post("/api/gemini/grooming-recommender", async (req, res) => {
  const { type, breed, weight, name } = req.body;

  const prompt = `Suggest a custom, highly suitable pet grooming and spa care package based on:
Pet Name: ${name}
Pet Type: ${type}
Breed: ${breed}
Weight: ${weight} kg

Tasks:
1. Suggest a customized premium package name.
2. Outline 4 main custom treatment procedures (e.g., herbal mud bath, coat deshedding, sanitary trimming, ear flush) tailored specifically to this breed's coat category or style requirements.
3. Provide a 'Groomer Secret Tip' explaining physical traits or skin areas to check (e.g., folded skin care, hot spot prevention, nail trim caution).
4. Give an estimate price in RMB and how often they should do this (frequency).

Please reply inside a JSON format.`;

  const ai = getAI();
  if (!ai) {
    return res.json(getMockGroomingAdvice(name, breed, type));
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["packageName", "procedures", "groomerTip", "estimatedPriceRmb", "frequencyDays"],
          properties: {
            packageName: { type: Type.STRING },
            procedures: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            groomerTip: { type: Type.STRING },
            estimatedPriceRmb: { type: Type.INTEGER },
            frequencyDays: { type: Type.STRING },
          },
        },
      },
    });

    try {
      const parsed = JSON.parse(response.text ? response.text.trim() : "{}");
      return res.json(parsed);
    } catch {
      return res.status(500).json({ error: "Failed to parse system response." });
    }
  } catch (err: any) {
    console.error("Grooming recommendations error:", err);
    return res.status(500).json({ error: err.message || "Grooming analysis error." });
  }
});

// 🏡 API Route 3: Gemini Sitter Bio Intro auto-writer
app.post("/api/gemini/sitter-intro", async (req, res) => {
  const { name, rate, services, experience, petLoverPitch } = req.body;

  const prompt = `Write a charming, neighborhood-trusted sitter profile description to attract local pet owners on our Pet Hub App.
Sitter Name: ${name}
Sitter Daily Rate: ¥${rate}/day
Offered Services: ${services ? services.join(", ") : "Pet sitting & boarding"}
Experience Level: ${experience}
Personal Statement/Pitch: ${petLoverPitch}

Format guidelines:
Write a highly persuasive, warm biography in Chinese. Focus on safety, playfulness, clean home environments for boarding, and attentive video reports for feeding and walking.
Also, generate a list of 3 'Trust Badges' or special credentials (e.g., '100% On-time Feed', 'First-Aid certified', 'Home with secure yards').

Please reply inside a JSON format.`;

  const ai = getAI();
  if (!ai) {
    return res.json(getMockSitterIntro(name, experience, rate));
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["biography", "trustBadges"],
          properties: {
            biography: { type: Type.STRING },
            trustBadges: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    try {
      const parsed = JSON.parse(response.text ? response.text.trim() : "{}");
      return res.json(parsed);
    } catch {
      return res.status(500).json({ error: "Failed to parse sitter draft." });
    }
  } catch (err: any) {
    console.error("Sitter intro generator error:", err);
    return res.status(500).json({ error: err.message || "Intro generation failure." });
  }
});

// Mock helpers for graceful offline / keyless fallbacks
function getMockHealthAdvice(petName: string, symptoms: string) {
  return {
    assessment: `[由于未配置GEMINI_API_KEY，推荐已进入智能模板模式] 仔细评估了 ${petName} 输入的代码 "${symptoms}"。可能由于季节变化、消化不良或轻微受凉引起。我们将向您推荐以下常规关怀：`,
    nextSteps: [
      "保持清亮温水，分次提供干净粮食，观察是否持续呕吐或拉稀。",
      "测量宠物腹股沟体温，查看精神是否沉郁，多加平卧静养。",
      "限制与其它健康动物接触，以防交叉病毒感染风险。"
    ],
    warningSigns: [
      "24小时之内持续性拒绝饮水，且皮肤捏起后2秒内不回弹（预示严重脱水）。",
      "吐出咖啡色物体、多血丝稀便，或并伴随体温高于39.5度。",
      "出现呼吸频率明显加快、张口呼吸或抽搐情况。"
    ],
    recommendations: "建议暂停高脂肪肉罐头，额外添加少量益生菌，配合少量纯温水调合，静止休息半日。"
  };
}

function getMockGroomingAdvice(name: string, breed: string, type: string) {
  const isDog = type === "dog";
  return {
    packageName: `尊享·高贵宠物 ${breed || (isDog ? "狗狗" : "猫猫")} 定制奢华SPA`,
    procedures: [
      "舒缓草本精油泥泡泡浴，轻揉深度去除污垢及异味",
      "针对毛发情况使用的顺毛去死毛滋润护理，吹风梳拉蓬松毛发",
      "眼耳深层卫生清理：除耳螨舒缓液温和灌注，配合擦拭泪痕",
      "基础精致修剪：四手掌爪毛清理、腹底 sanitary 基础剃短以及修剪趾甲"
    ],
    groomerTip: `${name} 的品种毛发特征明显。洗护过程中需特别注意吹干趾缝以防湿疹，指甲修饰不宜过深避免出血线。`,
    estimatedPriceRmb: isDog ? 158 : 128,
    frequencyDays: "建议每 15 - 28 天进行一次"
  };
}

function getMockSitterIntro(name: string, experience: string, rate: number) {
  return {
    biography: `你好，我是居住在附近的 ${name}！我是一个对猫狗都有充分了解的超级铲屎官，拥有超过 ${experience} 的伴宠看护经验。平时因为非常喜欢和毛孩子互动，在闲暇时间加入了我们小区的邻里寄养！我的家里每日消毒，采光通风都非常好，提供全天监控和视频日记反馈，让您在出差和外出的时光里，能够百分百放心！期待与您的爱宠见面！`,
    trustBadges: [
      "社区极高好评：喂食细致不漏步",
      "家庭环境绝无危险绿植和细小空隙",
      "具备基础创伤清理与口服药喂送经验"
    ]
  };
}

// Vite Server Setup for Full-Stack Hot-Swapping
const startFullStackServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Mount Vite middleware
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[PetServices App] Server listening at http://localhost:${PORT}`);
  });
};

startFullStackServer();
