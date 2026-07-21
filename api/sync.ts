import type { VercelRequest, VercelResponse } from "@vercel/node";

// Use Node's global namespace to preserve synced records across serverless invocations during container warm-time.
interface SyncRecord {
  id: string;
  placeName: string;
  neighborhood: string;
  idiScore: number | null;
  timestamp: string;
}

if (!(global as any).cityPulseSyncHistory) {
  (global as any).cityPulseSyncHistory = [] as SyncRecord[];
}

const getHistory = (): SyncRecord[] => (global as any).cityPulseSyncHistory;
const setHistory = (history: SyncRecord[]) => {
  (global as any).cityPulseSyncHistory = history;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Setup CORS Headers for the Chrome Extension
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  // CORS Preflight
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // GET: Fetch synced places from the database
  if (req.method === "GET") {
    const history = getHistory();
    return res.status(200).json({
      success: true,
      message: "تم جلب أرشيف المعالم الحية من الملحق بنجاح.",
      data: history
    });
  }

  // DELETE: Clear all synced places
  if (req.method === "DELETE") {
    setHistory([]);
    return res.status(200).json({
      success: true,
      message: "تم مسح المعالم المزامنة وإعادة التهيئة بنجاح."
    });
  }

  // POST: Receive places and values sent by the plugin (no mock or generated data here)
  if (req.method === "POST") {
    try {
      const { placeName, neighborhood, idiScore, timestamp } = req.body;

      if (!placeName) {
        return res.status(400).json({
          success: false,
          error: "يجب توفير اسم المعلم (placeName) المكتشف من الملحق."
        });
      }

      const history = getHistory();

      // Check if place already exists in synced list to update its values, or append if new.
      const existingIndex = history.findIndex(
        (r) => r.placeName.trim() === placeName.trim()
      );

      const newRecord: SyncRecord = {
        id: existingIndex !== -1 ? history[existingIndex].id : Math.random().toString(36).substring(2, 9),
        placeName: placeName.trim(),
        neighborhood: neighborhood || "الطائف",
        idiScore: typeof idiScore === "number" ? idiScore : null,
        timestamp: timestamp || new Date().toISOString()
      };

      if (existingIndex !== -1) {
        history[existingIndex] = newRecord; // Update with latest density values from plugin
      } else {
        history.unshift(newRecord); // Add new place scraped from the plugin
      }

      // Limit in-memory store to last 50 elements to optimize performance
      if (history.length > 50) {
        history.pop();
      }

      setHistory(history);

      return res.status(200).json({
        success: true,
        message: "تمت المزامنة بنجاح وحفظ البيانات المرسلة من الملحق.",
        syncedRecord: newRecord
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: "خطأ أثناء معالجة بيانات الملحق: " + error.message
      });
    }
  }

  return res.status(405).json({
    success: false,
    error: "طريقة الطلب غير مدعومة."
  });
}
