import React, { useState } from "react";
import { defaultNeighborhoods } from "./data";
import { Neighborhood, Venue } from "./types";
import MapSimulator from "./components/MapSimulator";
import PopupSimulator from "./components/PopupSimulator";
import ExtensionCodeViewer from "./components/ExtensionCodeViewer";
import InstallationGuide from "./components/InstallationGuide";
import { 
  Compass, 
  ShieldAlert, 
  Sparkles, 
  AlertCircle, 
  RefreshCw, 
  Activity, 
  Database, 
  Server, 
  Wifi, 
  Terminal,
  ArrowDownToLine,
  Flame,
  CheckCircle2
} from "lucide-react";

export default function App() {
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>(defaultNeighborhoods);
  const [activeNeighborhood, setActiveNeighborhood] = useState<Neighborhood | null>(null);
  const [activeVenue, setActiveVenue] = useState<Venue | null>(null);
  
  // Scraped states for Chrome Extension Popup Simulator
  const [calculatedIdi, setCalculatedIdi] = useState<number | null>(null);
  const [scannedPlaceName, setScannedPlaceName] = useState<string>("");

  // Synchronization logs representing live POST requests from the Chrome Extension to Vercel API
  const [syncLogs, setSyncLogs] = useState<Array<{
    id: string;
    timestamp: string;
    placeName: string;
    neighborhood: string;
    idi: number;
    status: "success" | "pending";
  }>>([]);

  // Fetch live synced data from the Vercel API (/api/sync) and merge dynamically with local map state
  const fetchSyncedData = async () => {
    try {
      const response = await fetch("/api/sync");
      if (!response.ok) return;
      
      const result = await response.json();
      if (result.success && Array.isArray(result.data)) {
        // Only modify local state if we actually received data from the plugin
        if (result.data.length > 0) {
          setNeighborhoods((prev) => {
            let updated = [...prev];
            
            result.data.forEach((record: any) => {
              const { id, placeName, neighborhood, idiScore } = record;
              const liveCrowd = typeof idiScore === "number" ? idiScore : 50;
              
              // Search if this venue already exists by Arabic name (scraped from Google Maps)
              let found = false;
              updated = updated.map((n) => {
                const existingIndex = n.venues.findIndex(
                  (v) => v.nameAr.trim() === placeName.trim() || v.id === id
                );
                if (existingIndex !== -1) {
                  found = true;
                  const copyVenues = [...n.venues];
                  copyVenues[existingIndex] = {
                    ...copyVenues[existingIndex],
                    liveCrowd: liveCrowd,
                  };
                  return { ...n, venues: copyVenues };
                }
                return n;
              });
              
              // If not found, dynamically append a new interactive venue to the respective neighborhood
              if (!found) {
                const targetNName = neighborhood || "معالم عامة";
                let nIndex = updated.findIndex((n) => n.nameAr.trim() === targetNName.trim());
                
                // If the neighborhood is also new, create it dynamically
                if (nIndex === -1) {
                  const newNId = "dyn-" + Math.random().toString(36).substring(2, 7);
                  const newN: Neighborhood = {
                    id: newNId,
                    name: "Dynamic Neighborhood",
                    nameAr: targetNName,
                    coordinates: { 
                      x: 35 + Math.random() * 30, 
                      y: 35 + Math.random() * 30 
                    }, // Map coordinates offset
                    venues: []
                  };
                  updated.push(newN);
                  nIndex = updated.length - 1;
                }
                
                const newVenue: Venue = {
                  id: id || "dyn-v-" + Math.random().toString(36).substring(2, 7),
                  name: placeName,
                  nameAr: placeName,
                  categoryAr: "معلم مضاف ومزامن من الملحق 🔌",
                  liveCrowd: liveCrowd,
                  historicalBusy: [15, 20, 25, 30, 45, 55, 65, 75, 80, 85, 90, 85, 75, 60, 50, 55, 65, 75, 85, 80, 65, 45, 25, 15],
                  isOpen: true
                };
                
                const nCopy = { ...updated[nIndex] };
                nCopy.venues = [...nCopy.venues, newVenue];
                updated[nIndex] = nCopy;
              }
            });
            
            return updated;
          });
        } else {
          setNeighborhoods([]);
        }

        // Update real terminal logs to display real transactions from Chrome Extension
        const parsedLogs = result.data.map((record: any) => ({
          id: record.id,
          timestamp: new Date(record.timestamp).toLocaleTimeString("ar-SA"),
          placeName: record.placeName,
          neighborhood: record.neighborhood || "الطائف",
          idi: record.idiScore !== null ? record.idiScore : 0,
          status: "success" as const
        }));
        setSyncLogs(parsedLogs);
      }
    } catch (err) {
      console.warn("Error fetching live synced data from Vercel API:", err);
    }
  };

  // Synchronize dynamic active venue with loaded polling state
  React.useEffect(() => {
    if (activeVenue && activeNeighborhood) {
      const matchN = neighborhoods.find(n => n.id === activeNeighborhood.id);
      if (matchN) {
        const matchV = matchN.venues.find(v => v.nameAr === activeVenue.nameAr || v.id === activeVenue.id);
        if (matchV && matchV.liveCrowd !== calculatedIdi) {
          setCalculatedIdi(matchV.liveCrowd);
          setScannedPlaceName(matchV.nameAr);
        }
      }
    }
  }, [neighborhoods]);

  // Set up real-time polling every 3 seconds to pull live updates from the actual extension
  React.useEffect(() => {
    fetchSyncedData();
    const interval = setInterval(fetchSyncedData, 3000);
    return () => clearInterval(interval);
  }, []);

  // Automatically select the first neighborhood and first venue if none is active
  React.useEffect(() => {
    if (neighborhoods.length > 0) {
      if (!activeNeighborhood) {
        setActiveNeighborhood(neighborhoods[0]);
      }
      if (!activeVenue) {
        const firstNWithVenues = neighborhoods.find(n => n.venues.length > 0);
        if (firstNWithVenues) {
          setActiveVenue(firstNWithVenues.venues[0]);
        } else if (neighborhoods[0].venues.length > 0) {
          setActiveVenue(neighborhoods[0].venues[0]);
        }
      }
    }
  }, [neighborhoods, activeNeighborhood, activeVenue]);

  // Synchronize calculated IDI and place name automatically with the active venue on click
  React.useEffect(() => {
    if (activeVenue) {
      setCalculatedIdi(activeVenue.liveCrowd);
      setScannedPlaceName(activeVenue.nameAr);
    }
  }, [activeVenue]);

  // Handle changing live crowd percentage on the simulator slider
  const handleUpdateVenueCrowd = (venueId: string, value: number) => {
    // Update neighborhoods
    const updated = neighborhoods.map(n => {
      const vIndex = n.venues.findIndex(v => v.id === venueId);
      if (vIndex !== -1) {
        const copyVenues = [...n.venues];
        copyVenues[vIndex] = { ...copyVenues[vIndex], liveCrowd: value };
        return { ...n, venues: copyVenues };
      }
      return n;
    });

    setNeighborhoods(updated);

    // Update current active neighborhood and active venue references
    if (activeNeighborhood) {
      const updatedActiveN = updated.find(n => n.id === activeNeighborhood.id);
      if (updatedActiveN) {
        setActiveNeighborhood(updatedActiveN);
        if (activeVenue) {
          const updatedActiveV = updatedActiveN.venues.find(v => v.id === activeVenue.id);
          if (updatedActiveV) {
            setActiveVenue(updatedActiveV);
          }
        }
      }
    }
  };

  // Triggered when user clicks "تحديث وحساب" in the Extension Popup Simulator
  const handleCalculateIdi = async (placeName: string, idi: number) => {
    setCalculatedIdi(idi);
    setScannedPlaceName(placeName);

    // Make an actual POST request to our API endpoint so that the simulator acts identically to the Chrome Extension
    try {
      await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          placeName,
          neighborhood: activeNeighborhood ? activeNeighborhood.nameAr : "معالم عامة",
          idiScore: idi,
          timestamp: new Date().toISOString()
        })
      });
      // Force a fast update
      fetchSyncedData();
    } catch (err) {
      console.warn("Failed to post simulation sync data:", err);
    }
  };

  // Reset simulation states
  const handleResetSimulation = async () => {
    try {
      await fetch("/api/sync", { method: "DELETE" });
    } catch (err) {
      console.warn("Failed to reset synced database:", err);
    }
    setNeighborhoods([]);
    setActiveNeighborhood(null);
    setActiveVenue(null);
    setCalculatedIdi(null);
    setScannedPlaceName("");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans select-none">
      {/* Dynamic Header */}
      <header className="bg-white border-b border-slate-200 py-5 px-6 shadow-xs sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Right Section: Title and description (Arabic first for alignment) */}
          <div className="text-right flex-1 order-2 md:order-1">
            <div className="flex items-center justify-end gap-2.5">
              <span className="text-xs bg-rose-50 text-rose-600 font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                جاهز للتحميل المباشر
              </span>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                نبض المدينة • محاكي وصانع إضافات كروم لخرائط قوقل
              </h1>
            </div>
            <p className="text-xs md:text-sm text-slate-500 mt-1.5 leading-relaxed font-medium">
              أداة متكاملة لبناء وتصدير إضافة متصفح قوقل كروم (Manifest V3) لمراقبة وتحليل التكدس السكاني (IDI) لخرائط قوقل محلياً وبدون مفاتيح برمجية.
            </p>
          </div>

          {/* Left Section: Badges */}
          <div className="flex items-center gap-3 order-1 md:order-2 flex-shrink-0">
            <button
              onClick={handleResetSimulation}
              className="px-3.5 py-1.5 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 transition flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>إعادة تهيئة المحاكاة</span>
            </button>

            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-xl text-xs font-bold text-blue-700">
              <Compass className="w-4 h-4" />
              <span>Manifest V3</span>
            </div>
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto p-4 md:p-6 space-y-6 w-full">
        
        {/* LIVE SYNCED CENTRAL DASHBOARD SECTION */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          {/* Dashboard Header */}
          <div className="flex flex-col md:flex-row justify-between items-center pb-4 mb-4 border-b border-slate-100 gap-3 text-right">
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full text-xs font-bold text-emerald-700 animate-pulse order-1 md:order-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <span>قناة اتصال الإضافة نشطة ومحمية • Vercel Database Sync Active</span>
            </div>
            
            <div className="order-2 md:order-1 text-right w-full md:w-auto">
              <h2 className="text-base md:text-lg font-black text-slate-900 flex items-center justify-end gap-2">
                <span>لوحة التحكم المركزية ونبض الكثافة لمدينة الطائف 📊</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                تستقبل البيانات الحية مباشرة عند تنقل المستخدم في الخرائط أو الضغط على زر التحديث في الإضافة
              </p>
            </div>
          </div>

          {/* Grid Layout: Dashboard KPIs + Sync Terminal Logs */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            
            {/* KPI Cards (Left & Middle, 2 Cols) */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Card 1: average idi */}
              {(() => {
                const allVenuesList = neighborhoods.flatMap(n => n.venues);
                const totalVenuesCount = allVenuesList.length;
                const averageIdiScore = totalVenuesCount > 0 
                  ? Math.round(allVenuesList.reduce((sum, v) => sum + v.liveCrowd, 0) / totalVenuesCount)
                  : 0;
                
                const peakHotspotVenue = totalVenuesCount > 0 
                  ? allVenuesList.reduce((max, v) => v.liveCrowd > max.liveCrowd ? v : max, allVenuesList[0])
                  : null;
                const quietZonesCount = allVenuesList.filter(v => v.liveCrowd < 35).length;
                const activeCongestedCount = allVenuesList.filter(v => v.liveCrowd >= 70).length;
                const moderateZonesCount = totalVenuesCount - quietZonesCount - activeCongestedCount;

                return (
                  <>
                    <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 text-right flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                          averageIdiScore >= 70 ? "bg-red-100 text-red-700" :
                          averageIdiScore >= 35 ? "bg-amber-100 text-amber-700" :
                          "bg-green-100 text-green-700"
                        }`}>
                          {averageIdiScore >= 70 ? "نشاط عام مكثف" :
                           averageIdiScore >= 35 ? "نشاط عام متوسط" :
                           "هدوء وحركة ممتازة"}
                        </span>
                        <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">متوسط تكدس نبض الطائف</h4>
                      </div>
                      
                      <div className="my-3 flex items-baseline justify-end gap-1.5">
                        <span className="text-xs text-slate-500 font-bold">%</span>
                        <span className="text-3xl font-black text-slate-800 tracking-tight font-mono">
                          {averageIdiScore}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-500 ${
                              averageIdiScore >= 70 ? "bg-red-500" :
                              averageIdiScore >= 35 ? "bg-amber-500" :
                              "bg-green-500"
                            }`} 
                            style={{ width: `${averageIdiScore}%` }} 
                          />
                        </div>
                        <p className="text-[10px] text-slate-400">متوسط ذروة النشاط لـ {totalVenuesCount} معلم مراقب</p>
                      </div>
                    </div>

                    {/* Card 2: Peak hotspot */}
                    <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 text-right flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <span className="bg-rose-100 text-rose-700 text-[10px] font-black px-1.5 py-0.5 rounded flex items-center gap-1 animate-pulse">
                          <Flame className="w-3 h-3 fill-current" />
                          البقعة الأشد نشاطاً
                        </span>
                        <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-sans">بؤرة الازدحام الحالية</h4>
                      </div>

                      <div className="my-2.5">
                        <h5 className="font-extrabold text-slate-800 text-sm">
                          {peakHotspotVenue ? peakHotspotVenue.nameAr : "لا توجد معالم مضافة"}
                        </h5>
                        <p className="text-[10px] text-slate-400">
                          {peakHotspotVenue ? `${peakHotspotVenue.categoryAr} • الطائف` : "يرجى تشغيل الملحق لإرسال البيانات"}
                        </p>
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-[11px]">
                        <span className="font-mono font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                          {peakHotspotVenue ? `% ${peakHotspotVenue.liveCrowd} إشغال` : "--"}
                        </span>
                        <span className="text-slate-400">مؤشر التكدس الذروي</span>
                      </div>
                    </div>

                    {/* Card 3: Urban Density Breakdown */}
                    <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 text-right">
                      <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">توزيع كثافة معالم الطائف</h4>
                      
                      <div className="grid grid-cols-3 gap-2 text-center my-2">
                        <div className="bg-red-50/50 border border-red-100 p-1.5 rounded-lg">
                          <span className="block text-sm font-black text-red-600 font-mono">{activeCongestedCount}</span>
                          <span className="text-[9px] text-slate-500 font-bold">مزدحم جداً</span>
                        </div>
                        <div className="bg-amber-50/50 border border-amber-100 p-1.5 rounded-lg">
                          <span className="block text-sm font-black text-amber-600 font-mono">{moderateZonesCount}</span>
                          <span className="text-[9px] text-slate-500 font-bold">متوسط</span>
                        </div>
                        <div className="bg-green-50/50 border border-green-100 p-1.5 rounded-lg">
                          <span className="block text-sm font-black text-green-600 font-mono">{quietZonesCount}</span>
                          <span className="text-[9px] text-slate-500 font-bold">هادئ مريح</span>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-400 text-center mt-2.5">
                        الهدوء متوفر في <span className="font-bold text-emerald-600 font-mono">{quietZonesCount}</span> معالم سياحية وطبيعية الآن.
                      </div>
                    </div>

                    {/* Card 4: Selected Target Pulse */}
                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-xl p-4 text-right flex flex-col justify-between shadow-sm">
                      <div className="flex justify-between items-start">
                        <span className="bg-blue-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded flex items-center gap-1">
                          <Wifi className="w-2.5 h-2.5" />
                          متزامن الآن
                        </span>
                        <h4 className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">نبض المعلم النشط بالإجازة</h4>
                      </div>

                      <div className="my-2 text-right">
                        <h5 className="font-extrabold text-blue-300 text-sm truncate">{scannedPlaceName || "بانتظار معلم نشط"}</h5>
                        <p className="text-[10px] text-slate-400">{activeNeighborhood ? activeNeighborhood.nameAr : "بانتظار الاختيار"} • الطائف</p>
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-slate-700/80 text-[11px]">
                        <span className="font-mono font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                          {calculatedIdi !== null ? `${calculatedIdi}%` : "--"} IDI
                        </span>
                        <span className="text-slate-400 text-[10px]">مزامنة مباشرة 🔒</span>
                      </div>
                    </div>
                  </>
                );
              })()}
              
            </div>

            {/* Live Sync Connection Logs Terminal (Right, 1 Col) */}
            <div className="bg-slate-950 text-slate-300 rounded-xl p-4 border border-slate-800 flex flex-col justify-between h-[210px] lg:h-auto font-mono text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                <span className="text-[9px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20 font-bold">
                  POST /api/sync
                </span>
                <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1.5">
                  سجل حركة البيانات المباشر
                  <Terminal className="w-3.5 h-3.5 text-blue-400" />
                </span>
              </div>

              {/* Scrolling Log Window */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar text-right text-[10px] leading-relaxed">
                {syncLogs.length > 0 ? (
                  syncLogs.map((log) => (
                    <div key={log.id} className="border-b border-slate-900 pb-1.5 last:border-b-0">
                      <div className="flex justify-between text-[9px] text-slate-500">
                        <span>ID: {log.id}</span>
                        <span>{log.timestamp}</span>
                      </div>
                      <div className="text-emerald-400 font-bold mt-0.5">
                        ✓ [SUCCESS] Sync successful
                      </div>
                      <div className="text-slate-300 truncate">
                        {log.placeName} ({log.idi}%) &rarr; {log.neighborhood}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-slate-600 text-center py-8">بانتظار وصول الحزم البرمجية...</div>
                )}
              </div>

              <div className="pt-2 mt-1 border-t border-slate-900 text-[9px] text-slate-500 flex justify-between items-center">
                <span>Buffer: Live</span>
                <span className="flex items-center gap-1 text-emerald-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-ping" />
                  قناة الحفظ والمزامنة آمنة
                </span>
              </div>
            </div>

          </div>
        </section>

        {/* Row 1: Interactive Simulator (Google Maps vs. Chrome Extension) */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          
          {/* Maps Mock Screen (Left / Center, taking 2/3 space) */}
          <div className="xl:col-span-2 flex flex-col h-[520px]">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs font-medium text-slate-400">
                ملاحظة: يمكنك تحريك مؤشر التكدس الخاص بكل معلم في الشريط الجانبي
              </div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <span>الخطوة أ: شاشة خرائط قوقل التفاعلية</span>
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              </h3>
            </div>
            
            <MapSimulator
              neighborhoods={neighborhoods}
              activeNeighborhood={activeNeighborhood}
              setActiveNeighborhood={setActiveNeighborhood}
              activeVenue={activeVenue}
              setActiveVenue={setActiveVenue}
              onUpdateVenueCrowd={handleUpdateVenueCrowd}
              calculatedIdi={calculatedIdi}
            />
          </div>

          {/* Smartphone Extension Simulator (Right, taking 1/3 space) */}
          <div className="flex flex-col h-[520px]">
            <div className="flex items-center justify-end mb-2">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <span>الخطوة ب: واجهة إضافة الكروم المنبثقة</span>
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              </h3>
            </div>
            
            <PopupSimulator
              activeNeighborhood={activeNeighborhood}
              activeVenue={activeVenue}
              onCalculateIdi={handleCalculateIdi}
              calculatedIdi={calculatedIdi}
              scannedPlaceName={scannedPlaceName}
            />
          </div>

        </section>

        {/* Row 2: Live Heatmap Overlay Visual Status Display */}
        {calculatedIdi !== null && (
          <section className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-right animate-fadeIn">
            <div className="flex items-center gap-3">
              <span className={`text-xl px-3 py-1.5 rounded-full font-extrabold ${
                calculatedIdi >= 70 ? "bg-red-500/20 text-red-400 border border-red-500/30" :
                calculatedIdi >= 35 ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30" :
                "bg-green-500/20 text-green-400 border border-green-500/30"
              }`}>
                {calculatedIdi}%
              </span>
              <div>
                <h4 className="text-xs text-slate-400">مؤشر التكدس المحسوب (IDI)</h4>
                <p className="text-sm font-bold text-slate-100">
                  {scannedPlaceName} • {activeNeighborhood.nameAr}
                </p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-4">
              <div className="text-xs text-slate-400 leading-relaxed max-w-md">
                تم تلوين اللوحة الإرشادية بالإطار المناسب للكثافة المباشرة المستخرجة من شاشة أوقات الذروة.
              </div>
              <span className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-sm border ${
                calculatedIdi >= 70 ? "bg-red-500/10 text-red-400 border-red-500/30" :
                calculatedIdi >= 35 ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/30" :
                "bg-green-500/10 text-green-400 border-green-500/30"
              }`}>
                {calculatedIdi >= 70 ? "مزدحمة جداً 🔴" :
                 calculatedIdi >= 35 ? "متوسطة النشاط 🟡" :
                 "هادئة ونشاط مريح 🟢"}
              </span>
            </div>
          </section>
        )}

        {/* Row 3: Code Hub & Download Center */}
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* File explorer & code viewer takes 3 columns */}
          <div className="lg:col-span-3 flex flex-col h-[560px]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400">اضغط على أي ملف لنسخه أو تحميله</span>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <span>الخيار 1: ملفات كود الإضافة الجاهزة للتركيب (JS)</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              </h3>
            </div>
            
            <ExtensionCodeViewer />
          </div>

          {/* Installation guide takes 2 columns */}
          <div className="lg:col-span-2 flex flex-col justify-between">
            <div className="flex items-center justify-end mb-2">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <span>الخيار 2: دليل تفعيل الإضافة خطوة بخطوة</span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              </h3>
            </div>

            <div className="h-[560px] overflow-y-auto">
              <InstallationGuide />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© 2026 نبض المدينة - أداة رصد التكدس لخرائط قوقل. جميع الحقوق محفوظة.</p>
          <p>تم التصميم بأعلى معايير الجودة لتسهيل الرصد الحضري الذكي والآمن.</p>
        </div>
      </footer>
    </div>
  );
}
