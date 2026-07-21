import React, { useState, useEffect } from "react";
import { Neighborhood, Venue } from "../types";
import { RefreshCw, CheckCircle, Smartphone, AlertTriangle, Brain, Users, Compass, HelpCircle } from "lucide-react";

interface PopupSimulatorProps {
  activeNeighborhood: Neighborhood;
  activeVenue: Venue;
  onCalculateIdi: (placeName: string, idi: number | null) => void;
  calculatedIdi: number | null;
  scannedPlaceName: string;
}

export default function PopupSimulator({
  activeNeighborhood,
  activeVenue,
  onCalculateIdi,
  calculatedIdi,
  scannedPlaceName
}: PopupSimulatorProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Interactive Simulation states for "No Popular Times Data"
  const [simulateMissingData, setSimulateMissingData] = useState(false);
  const [activeStrategy, setActiveStrategy] = useState<"default" | "predictive" | "neighborhood" | "community">("default");
  const [communityVote, setCommunityVote] = useState<number | null>(null);

  const getStatusText = (idi: number) => {
    if (idi >= 70) return { label: "مزدحمة جداً 🔴", style: "bg-red-100 text-red-700 border-red-200" };
    if (idi >= 35) return { label: "متوسطة النشاط 🟡", style: "bg-amber-100 text-amber-700 border-amber-200" };
    return { label: "هادئة 🟢", style: "bg-emerald-100 text-emerald-700 border-emerald-200" };
  };

  // Determine the effective IDI score based on selected strategies
  const getEffectiveIdi = (): number | null => {
    if (!simulateMissingData) {
      return activeVenue.liveCrowd;
    }
    
    // Fallback logic
    if (activeStrategy === "predictive") {
      // Smart prediction based on categories and the current hour
      const currentHour = new Date().getHours();
      const isNightTime = currentHour >= 16 || currentHour <= 2;
      
      if (activeVenue.categoryAr.includes("مقهى") || activeVenue.categoryAr.includes("مطعم")) {
        return isNightTime ? 75 : 40;
      }
      if (activeVenue.categoryAr.includes("منتزه") || activeVenue.categoryAr.includes("حديقة")) {
        return isNightTime ? 65 : 30;
      }
      return 45; // moderate baseline
    }
    
    if (activeStrategy === "neighborhood") {
      // Average density of other active venues in the current neighborhood
      const otherVenues = activeNeighborhood.venues.filter(v => v.id !== activeVenue.id);
      if (otherVenues.length > 0) {
        return Math.round(otherVenues.reduce((sum, v) => sum + v.liveCrowd, 0) / otherVenues.length);
      }
      return 48;
    }
    
    if (activeStrategy === "community") {
      return communityVote;
    }

    return null; // default empty state
  };

  const effectiveIdi = getEffectiveIdi();

  const handleUpdateAndCalculate = () => {
    setLoading(true);
    setSuccess(false);

    // Simulate scraping latency
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      onCalculateIdi(activeVenue.nameAr, effectiveIdi);

      // Auto-clear success message after 3 seconds
      setTimeout(() => {
        setSuccess(false);
      }, 3000);
    }, 850);
  };

  // Keep in sync with selected place changes
  useEffect(() => {
    setCommunityVote(null);
  }, [activeVenue]);

  return (
    <div className="flex flex-col items-center justify-center p-1">
      {/* Device frame container */}
      <div className="w-[340px] bg-white border-[10px] border-slate-900 rounded-[35px] shadow-2xl relative overflow-hidden flex flex-col h-[525px]">
        {/* Device camera notch */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-5 bg-slate-900 rounded-b-xl z-50 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-slate-800" />
        </div>

        {/* Extension Iframe Viewport */}
        <div className="flex-1 flex flex-col pt-5 select-none bg-slate-50 text-right overflow-y-auto custom-scrollbar">
          {/* Virtual Browser Toolbar */}
          <div className="bg-slate-800 text-slate-300 text-[10px] px-3 py-1.5 flex justify-between items-center border-b border-slate-700">
            <span className="font-mono text-[9px]">chrome-extension://cp_pulse_v3</span>
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
              <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
            </div>
          </div>

          {/* Popup Header */}
          <div className="bg-gradient-to-l from-slate-900 to-slate-800 text-white p-3 flex items-center justify-between border-b-2 border-blue-500">
            <span className="text-lg">📊</span>
            <h1 className="text-xs font-black tracking-tight text-right flex-1 pr-2">
              مراقب نبض المدينة - الطائف
            </h1>
          </div>

          {/* Connected Sync Status Bar */}
          <div className="bg-blue-50 border-b border-blue-100 px-3 py-1.5 flex items-center justify-between text-[10px] text-blue-700 font-bold">
            <span className="flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              <span>مزامنة مباشرة مع الخريطة</span>
            </span>
            <span>الطائف 📍</span>
          </div>

          {/* Popup Content */}
          <div className="p-3 flex-1 flex flex-col justify-between space-y-3">
            
            {/* Main Info Card */}
            <div className="bg-white rounded-xl p-3 shadow-xs border border-slate-150 text-right space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black text-slate-800">
                  {scannedPlaceName || "لم يتم تحديد مكان"}
                </span>
                <span className="text-[10px] text-slate-400 font-bold">المعلم الحالي:</span>
              </div>

              {/* IDI Badge Container */}
              <div className="text-center py-2.5 border-t border-slate-100 mt-2">
                <div id="idi-number" className="text-3xl font-black text-slate-900 tracking-tight font-mono">
                  {calculatedIdi !== null ? `${calculatedIdi}%` : "--"}
                </div>
                
                {/* Fallback description tag */}
                {simulateMissingData && calculatedIdi !== null && (
                  <div className="text-[9px] text-blue-600 font-bold mt-1">
                    {activeStrategy === "predictive" && "🧠 مؤشر تقديري خوارزمي (نشط)"}
                    {activeStrategy === "neighborhood" && "📍 متوسط الحي المجاور (نشط)"}
                    {activeStrategy === "community" && "👥 تصويت جماعي فوري (نشط)"}
                  </div>
                )}

                <div className="mt-2">
                  <span
                    id="idi-text"
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-all duration-300 ${
                      calculatedIdi !== null
                        ? getStatusText(calculatedIdi).style
                        : "bg-slate-100 text-slate-400 border-slate-200"
                    }`}
                  >
                    {calculatedIdi !== null ? getStatusText(calculatedIdi).label : "لا توجد بيانات زحام"}
                  </span>
                </div>
              </div>
            </div>

            {/* Simulated Live Info Alerts */}
            <div className="min-h-[44px]">
              {success && (
                <div className="bg-emerald-50 text-emerald-800 border border-emerald-100 text-[10px] px-2.5 py-2 rounded-lg flex items-center justify-end gap-1.5 text-right animate-fadeIn">
                  <span>تم تحديث وإرسال البيانات لقاعدة Vercel!</span>
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                </div>
              )}
              {!success && calculatedIdi === null && (
                <div className="bg-amber-50 text-amber-800 border border-amber-150 text-[10px] px-2.5 py-2 rounded-lg flex items-center justify-end gap-1.5 text-right animate-pulse">
                  <span>تنبيه: لا تتوفر بيانات أوقات الذروة لهذا الموقع.</span>
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                </div>
              )}
              {!success && calculatedIdi !== null && (
                <div className="bg-slate-100 text-slate-600 text-[9px] px-2.5 py-1.5 rounded-lg text-center font-bold">
                  مؤشر الكثافة لـ {scannedPlaceName} متزامن ومحدث
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <button
                onClick={handleUpdateAndCalculate}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-2 px-4 rounded-xl shadow-xs transition duration-200 text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-slate-300"
              >
                {loading ? (
                  <>
                    <span>جاري القراءة والمزامنة...</span>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  </>
                ) : (
                  <>
                    <span>تحديث وإرسال للوحة التحكم 🔄</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>

        {/* DEVICE BOTTOM: SIMULATED BACK-UP ACTIONS PANEL */}
        <div className="bg-slate-100 border-t border-slate-200 p-2.5 text-right space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500">مختبر حلول غياب البيانات</span>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={simulateMissingData} 
                onChange={(e) => {
                  setSimulateMissingData(e.target.checked);
                  if(!e.target.checked) {
                    setActiveStrategy("default");
                  }
                }}
                className="sr-only peer" 
              />
              <div className="w-7 h-4 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
              <span className="mr-1.5 text-[9px] font-black text-slate-700">محاكاة غياب البيانات 🚫</span>
            </label>
          </div>

          {simulateMissingData && (
            <div className="space-y-1.5 bg-white p-2 rounded-lg border border-slate-200 animate-slideDown">
              <p className="text-[9px] text-slate-400 font-bold">اختر الحل المناسب لمعالجة غياب الكثافة الحية:</p>
              
              <div className="grid grid-cols-2 gap-1 text-[8px] font-black">
                <button
                  onClick={() => setActiveStrategy("default")}
                  className={`py-1 px-1 rounded text-center border ${
                    activeStrategy === "default" 
                      ? "bg-slate-900 border-slate-900 text-white" 
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  1. عرض فارغ (--)
                </button>

                <button
                  onClick={() => setActiveStrategy("predictive")}
                  className={`py-1 px-1 rounded text-center border flex items-center justify-center gap-0.5 ${
                    activeStrategy === "predictive" 
                      ? "bg-blue-600 border-blue-600 text-white" 
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Brain className="w-2.5 h-2.5" />
                  2. مؤشر تقديري خوارزمي
                </button>

                <button
                  onClick={() => setActiveStrategy("neighborhood")}
                  className={`py-1 px-1 rounded text-center border flex items-center justify-center gap-0.5 ${
                    activeStrategy === "neighborhood" 
                      ? "bg-emerald-600 border-emerald-600 text-white" 
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Compass className="w-2.5 h-2.5" />
                  3. متوسط الحي المباشر
                </button>

                <button
                  onClick={() => setActiveStrategy("community")}
                  className={`py-1 px-1 rounded text-center border flex items-center justify-center gap-0.5 ${
                    activeStrategy === "community" 
                      ? "bg-indigo-600 border-indigo-600 text-white" 
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Users className="w-2.5 h-2.5" />
                  4. تصويت جماعي فوري
                </button>
              </div>

              {/* Community voting buttons display when community is active */}
              {activeStrategy === "community" && (
                <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[8px] text-slate-400 font-bold">سجل رأيك للموقع:</span>
                  <div className="flex gap-1">
                    <button 
                      onClick={() => { setCommunityVote(20); onCalculateIdi(activeVenue.nameAr, 20); }}
                      className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${communityVote === 20 ? "bg-green-500 text-white" : "bg-green-50 border border-green-200 text-green-700"}`}
                    >
                      🟢 هادئ (%20)
                    </button>
                    <button 
                      onClick={() => { setCommunityVote(50); onCalculateIdi(activeVenue.nameAr, 50); }}
                      className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${communityVote === 50 ? "bg-amber-500 text-slate-900" : "bg-amber-50 border border-amber-200 text-amber-700"}`}
                    >
                      🟡 متوسط (%50)
                    </button>
                    <button 
                      onClick={() => { setCommunityVote(85); onCalculateIdi(activeVenue.nameAr, 85); }}
                      className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${communityVote === 85 ? "bg-red-500 text-white" : "bg-red-50 border border-red-200 text-red-700"}`}
                    >
                      🔴 مزدحم (%85)
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Device home bar */}
        <div className="h-3 bg-slate-900 flex items-center justify-center pb-1">
          <div className="w-20 h-1 bg-slate-700 rounded-full" />
        </div>
      </div>
    </div>
  );
}

        {/* Device home bar */}
        <div className="h-4 bg-slate-900 flex items-center justify-center pb-1">
          <div className="w-24 h-1 bg-slate-700 rounded-full" />
        </div>
      </div>
    </div>
  );
}
