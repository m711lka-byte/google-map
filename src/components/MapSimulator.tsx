import React, { useState } from "react";
import { Neighborhood, Venue } from "../types";
import { MapPin, Info, Navigation, Search, Layers, Clock, ZoomIn, ZoomOut, Flame, Compass } from "lucide-react";

interface MapSimulatorProps {
  neighborhoods: Neighborhood[];
  activeNeighborhood: Neighborhood | null;
  setActiveNeighborhood: (n: Neighborhood | null) => void;
  activeVenue: Venue | null;
  setActiveVenue: (v: Venue | null) => void;
  onUpdateVenueCrowd: (venueId: string, value: number) => void;
  calculatedIdi: number | null;
}

export default function MapSimulator({
  neighborhoods,
  activeNeighborhood,
  setActiveNeighborhood,
  activeVenue,
  setActiveVenue,
  onUpdateVenueCrowd,
  calculatedIdi
}: MapSimulatorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1.2);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);

  // Search filter
  const filteredVenues = neighborhoods.flatMap(n => 
    n.venues.map(v => ({ ...v, neighborhood: n }))
  ).filter(item => 
    item.nameAr.includes(searchQuery) || 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.neighborhood.nameAr.includes(searchQuery)
  );

  const handleSearchSelect = (venue: Venue, neighborhood: Neighborhood) => {
    setActiveNeighborhood(neighborhood);
    setActiveVenue(venue);
    setSearchQuery(venue.nameAr);
    setShowSearchDropdown(false);
  };

  const getCrowdColor = (percentage: number) => {
    if (percentage >= 70) return "bg-red-500 border-red-200 text-white";
    if (percentage >= 35) return "bg-yellow-500 border-yellow-200 text-slate-900";
    return "bg-green-500 border-green-200 text-white";
  };

  const getCrowdText = (percentage: number) => {
    if (percentage >= 70) return "مزدحم جداً";
    if (percentage >= 35) return "نشاط متوسط";
    return "هادئ";
  };

  // 24 Hour tags
  const hoursLabels = ["12ص", "3ص", "6ص", "9ص", "12م", "3م", "6م", "9م"];

  return (
    <div className="flex flex-col h-full bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-sm" id="maps-simulator-container">
      {/* Search and Navigation Bar mimicking Google Maps */}
      <div className="p-3 bg-white border-b border-slate-200 flex flex-wrap gap-2 items-center justify-between z-10">
        <div className="relative flex-1 max-w-md min-w-[240px]">
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            className="w-full text-right pr-10 pl-4 py-2 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-slate-50 hover:bg-slate-100 transition"
            placeholder="بحث في خرائط الطائف..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchDropdown(true);
            }}
            onFocus={() => setShowSearchDropdown(true)}
          />
          {showSearchDropdown && searchQuery && (
            <div className="absolute right-0 top-full mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto z-50 text-right">
              {filteredVenues.length > 0 ? (
                filteredVenues.map(item => (
                  <button
                    key={item.id}
                    className="w-full px-4 py-2 hover:bg-slate-50 border-b border-slate-100 last:border-b-0 flex justify-between items-center text-sm"
                    onClick={() => handleSearchSelect(item, item.neighborhood)}
                  >
                    <span className="text-xs text-slate-400">{item.neighborhood.nameAr}</span>
                    <span className="font-medium text-slate-700">{item.nameAr}</span>
                  </button>
                ))
              ) : (
                <div className="p-3 text-slate-400 text-xs text-center">لا توجد نتائج مطابقة</div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs bg-blue-50 text-blue-700 font-bold px-2 py-1 rounded-md flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" />
            بيئة المحاكاة النشطة
          </span>
        </div>
      </div>

      {/* Main Map Split Screen */}
      <div className="flex-1 flex flex-col lg:flex-row-reverse min-h-0">
        {/* Visual Map Canvas */}
        <div className="flex-1 relative bg-[#e5e9f0] min-h-[300px] overflow-hidden group">
          
          {/* Map Content Wrapper (for Zoom + Pan simulation) */}
          <div 
            className="absolute inset-0 transition-all duration-300 ease-out origin-center"
            style={{ transform: `scale(${zoomLevel})` }}
          >
            {/* Topographical Grid Pattern representing Sarawat Mountain elevation */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.15] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]" />

            {/* Simulated Sarawat Mountain Slopes & Green Valleys of Taif */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {/* Al-Hada Mountains Shading (Top Left) */}
              <div className="absolute top-[10%] left-[10%] w-[240px] h-[180px] bg-amber-900/10 rounded-full blur-3xl rotate-45" />
              <div className="absolute top-[18%] left-[22%] text-[10px] font-black text-amber-800/40 tracking-wider">سلسلة جبال الكر والهدا الممتدة 🏔️</div>
              
              {/* Al-Shafa Heights Shading (Bottom Left) */}
              <div className="absolute bottom-[10%] left-[5%] w-[280px] h-[220px] bg-slate-800/10 rounded-full blur-3xl" />
              <div className="absolute bottom-[28%] left-[12%] text-[10px] font-black text-slate-800/40 tracking-wider">مرتفعات الشفا وجبل دكا البارد ❄️</div>

              {/* Ar-Ruddaf Green Park Area (Bottom Right) */}
              <div className="absolute bottom-[15%] right-[15%] w-[180px] h-[150px] bg-emerald-700/10 rounded-full blur-2xl" />
              <div className="absolute bottom-[20%] right-[22%] text-[9px] font-black text-emerald-800/40 tracking-wider">وادي وج والمسطحات الخضراء 🌳</div>

              {/* Al-Balad Historic Center (Top Right) */}
              <div className="absolute top-[25%] right-[15%] w-[160px] h-[140px] bg-amber-600/5 rounded-full blur-2xl" />
              <div className="absolute top-[30%] right-[18%] text-[9px] font-black text-amber-900/30 tracking-wider">المنطقة التاريخية والقصور الأثرية 🏛️</div>

              {/* Main Local Highways of Taif (Road Vectors) */}
              {/* 1. Al-Hada Highway (Curved karr Road) */}
              <svg className="absolute inset-0 w-full h-full opacity-30 stroke-amber-500 stroke-[5] fill-none" style={{ filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.1))" }}>
                <path d="M 0,120 Q 150,150 240,160 T 400,240 text-xs" />
              </svg>
              <div className="absolute top-[32%] left-[24%] text-[9px] font-bold text-slate-600 bg-white/80 px-2 py-0.5 rounded-full shadow-xs border border-slate-100 transform -rotate-12">طريق عقبة الهدا السريع 🛣️</div>

              {/* 2. Al-Shafa Highway */}
              <svg className="absolute inset-0 w-full h-full opacity-30 stroke-blue-400 stroke-[4] fill-none">
                <path d="M 120,400 Q 200,320 300,240 T 450,220" />
              </svg>
              <div className="absolute bottom-[35%] left-[28%] text-[9px] font-bold text-slate-600 bg-white/80 px-2 py-0.5 rounded-full shadow-xs border border-slate-100 transform rotate-45">طريق الشفا السياحي الجديد 🗺️</div>

              {/* 3. King Khalid Ring Road */}
              <svg className="absolute inset-0 w-full h-full opacity-20 stroke-slate-500 stroke-[4] stroke-dasharray-[5,5] fill-none">
                <path d="M 400,100 L 420,420" />
              </svg>
              <div className="absolute top-[48%] right-[28%] text-[9px] font-bold text-slate-500 bg-white/80 px-1.5 py-0.5 rounded-full shadow-xs border border-slate-100 transform rotate-90">طريق الملك خالد الدائري</div>
            </div>

            {/* Heatmap Layer Overlays (Dynamic, pulsing, colorful radiant hot-zones centered at each venue coordinate!) */}
            {showHeatmap && neighborhoods.map(n => {
              const venueOffsets: Record<string, { dx: number; dy: number }> = {
                "taif-cable-car": { dx: -7, dy: -6 },
                "kar-tourist-village": { dx: 6, dy: -5 },
                "hada-lookout": { dx: -2, dy: 6 },
                "jabal-dakka": { dx: -6, dy: -6 },
                "shafa-national-park": { dx: 5, dy: 5 },
                "shafa-rose-farms": { dx: 7, dy: -4 },
                "historic-souq": { dx: -5, dy: 5 },
                "shubra-palace": { dx: 6, dy: -5 },
                "king-fahd-garden": { dx: -6, dy: -6 },
                "ruddaf-park": { dx: -6, dy: 5 },
                "jouri-mall": { dx: 5, dy: -4 },
                "ghaim-cafe": { dx: 4, dy: 6 },
              };

              return n.venues.map(v => {
                const dx = venueOffsets[v.id]?.dx || 0;
                const dy = venueOffsets[v.id]?.dy || 0;
                const x = n.coordinates.x + dx;
                const y = n.coordinates.y + dy;

                let heatColor = "rgba(34, 197, 94, 0.5)"; // quiet green
                let heatSize = "w-16 h-16";
                
                if (v.liveCrowd >= 70) {
                  heatColor = "rgba(239, 68, 68, 0.65)"; // congested red
                  heatSize = "w-36 h-36";
                } else if (v.liveCrowd >= 35) {
                  heatColor = "rgba(245, 158, 11, 0.55)"; // moderate orange
                  heatSize = "w-24 h-24";
                }

                const gradient = `radial-gradient(circle, ${heatColor} 0%, rgba(0,0,0,0) 70%)`;

                return (
                  <div
                    key={`heat-${v.id}`}
                    style={{
                      left: `${x}%`,
                      top: `${y}%`,
                      transform: "translate(-50%, -50%)",
                      background: gradient,
                    }}
                    className={`absolute ${heatSize} rounded-full pointer-events-none transition-all duration-700 z-0 opacity-75 animate-pulse`}
                  />
                );
              });
            })}

            {/* Neighborhood Center Labels */}
            {neighborhoods.map(n => {
              const isSelected = activeNeighborhood?.id === n.id;
              return (
                <div
                  key={`neighborhood-${n.id}`}
                  style={{ left: `${n.coordinates.x}%`, top: `${n.coordinates.y}%` }}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10"
                >
                  <div className={`px-2.5 py-1 rounded-full text-[10px] font-black border transition-all duration-300 shadow-sm ${
                    isSelected 
                      ? "bg-slate-900 border-blue-500 text-blue-400 scale-110" 
                      : "bg-white/95 border-slate-200 text-slate-800"
                  }`}>
                    {n.nameAr} 📍
                  </div>
                </div>
              );
            })}

            {/* INDIVIDUAL VENUE MAP PINS (Extremely detailed local locations) */}
            {neighborhoods.map(n => {
              const venueOffsets: Record<string, { dx: number; dy: number }> = {
                "taif-cable-car": { dx: -7, dy: -6 },
                "kar-tourist-village": { dx: 6, dy: -5 },
                "hada-lookout": { dx: -2, dy: 6 },
                "jabal-dakka": { dx: -6, dy: -6 },
                "shafa-national-park": { dx: 5, dy: 5 },
                "shafa-rose-farms": { dx: 7, dy: -4 },
                "historic-souq": { dx: -5, dy: 5 },
                "shubra-palace": { dx: 6, dy: -5 },
                "king-fahd-garden": { dx: -6, dy: -6 },
                "ruddaf-park": { dx: -6, dy: 5 },
                "jouri-mall": { dx: 5, dy: -4 },
                "ghaim-cafe": { dx: 4, dy: 6 },
              };

              return n.venues.map(v => {
                const dx = venueOffsets[v.id]?.dx || 0;
                const dy = venueOffsets[v.id]?.dy || 0;
                const x = n.coordinates.x + dx;
                const y = n.coordinates.y + dy;

                const isVenueSelected = activeVenue?.id === v.id;
                
                return (
                  <div
                    key={`pin-${v.id}`}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer transition-all duration-300 z-20 group/pin"
                    onClick={() => {
                      setActiveNeighborhood(n);
                      setActiveVenue(v);
                    }}
                  >
                    {/* Visual Ripple for Active Selected Venue Pin */}
                    {isVenueSelected && (
                      <span className="absolute inline-flex h-10 w-10 rounded-full bg-blue-500 opacity-30 animate-ping -mt-1" />
                    )}

                    {/* Small map pin dot representing the specific place */}
                    <div className={`p-1.5 rounded-full shadow-md border transition-all duration-300 ${
                      isVenueSelected 
                        ? "scale-125 ring-2 ring-blue-500 bg-blue-600 border-white text-white" 
                        : "scale-95 hover:scale-110 bg-white border-slate-300 text-slate-800"
                    }`}>
                      <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center font-mono text-[9px] font-black ${
                        v.liveCrowd >= 70 ? "bg-red-500 text-white" :
                        v.liveCrowd >= 35 ? "bg-amber-500 text-slate-900" :
                        "bg-green-500 text-white"
                      }`}>
                        {/* Dot indicator inside */}
                      </div>
                    </div>

                    {/* Compact Place Name popover display */}
                    <div className={`absolute bottom-full mb-1 px-1.5 py-0.5 rounded text-[8px] font-black tracking-tight shadow-xs whitespace-nowrap transition-all duration-300 border ${
                      isVenueSelected
                        ? "bg-blue-600 border-blue-600 text-white scale-105 opacity-100"
                        : "bg-slate-900/90 border-slate-800 text-slate-100 opacity-0 group-hover/pin:opacity-100"
                    }`}>
                      {v.nameAr} (%{v.liveCrowd})
                    </div>
                  </div>
                );
              });
            })}
          </div>

          {/* Compass, Heatmap and Zoom Controls HUD */}
          <div className="absolute bottom-4 left-4 flex flex-col gap-2 z-10">
            {/* Heatmap Toggle Button */}
            <button
              onClick={() => setShowHeatmap(!showHeatmap)}
              title="تفعيل/تعطيل الخريطة الحرارية للتكدس"
              className={`p-2.5 rounded-xl shadow-lg border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                showHeatmap 
                  ? "bg-rose-600 border-rose-500 text-white hover:bg-rose-500" 
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Flame className={`w-4 h-4 ${showHeatmap ? "animate-pulse" : ""}`} />
              <span>{showHeatmap ? "الخريطة الحرارية: نشطة 🔥" : "إظهار الخريطة الحرارية"}</span>
            </button>

            {/* Zoom Controls Buttons */}
            <div className="flex items-center bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden divide-x divide-slate-100">
              <button
                onClick={() => setZoomLevel(prev => Math.min(prev + 0.2, 2.4))}
                title="تقريب الخريطة"
                className="p-2.5 hover:bg-slate-50 text-slate-700 transition flex items-center justify-center cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoomLevel(prev => Math.max(prev - 0.2, 0.8))}
                title="ابعاد الخريطة"
                className="p-2.5 hover:bg-slate-50 text-slate-700 transition flex items-center justify-center cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoomLevel(1.2)}
                title="إعادة تهيئة التقريب"
                className="p-2.5 hover:bg-slate-50 text-slate-700 text-[10px] font-bold transition flex items-center justify-center cursor-pointer"
              >
                100%
              </button>
              <div className="p-2.5 bg-slate-50 hover:bg-slate-100 cursor-pointer flex items-center justify-center" title="الموقع الحالي">
                <Navigation className="w-4 h-4 text-blue-500" />
              </div>
            </div>
          </div>
          
          {/* Heatmap State Indicator Overlay */}
          <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm border border-slate-200/80 p-3 rounded-xl shadow-lg z-10 max-w-xs text-right text-xs">
            <h4 className="font-bold text-slate-800 mb-2">مفتاح مؤشر التكدس (IDI)</h4>
            <div className="space-y-1.5 font-medium">
              <div className="flex items-center justify-end gap-2">
                <span>مزدحمة جداً (IDI &ge; 70%)</span>
                <span className="w-3 h-3 rounded-full bg-red-500 inline-block" />
              </div>
              <div className="flex items-center justify-end gap-2">
                <span>متوسطة النشاط (35% - 69%)</span>
                <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
              </div>
              <div className="flex items-center justify-end gap-2">
                <span>هادئة ونشاط خفيف (&lt; 35%)</span>
                <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
              </div>
            </div>
            <div className="mt-2 pt-2 border-t border-slate-100 text-[10px] text-slate-400">
              * يتم الحساب محلياً من صفحة قوقل ماب عبر عمود "النشاط الحالي".
            </div>
          </div>
        </div>

        {/* Place Details Sidebar (Mimicking Google Maps Place Card) */}
        <div className="w-full lg:w-80 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col min-h-0">
          {!activeVenue || !activeNeighborhood ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400">
              <Compass className="w-12 h-12 text-slate-300 mb-3 animate-spin" style={{ animationDuration: "6s" }} />
              <h3 className="font-bold text-slate-700 text-sm">بانتظار التقاط بيانات الملحق</h3>
              <p className="text-xs mt-1.5 leading-relaxed max-w-xs text-slate-400 font-medium">
                تظهر المعالم وتتحدث حياً على الخريطة بمجرد تصفحك في خرائط قوقل مع تشغيل الملحق أو عند استخدام محاكي الإضافة.
              </p>
            </div>
          ) : (
            <>
              {/* Place Header */}
              <div className="p-4 border-b border-slate-100 text-right">
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full inline-block mb-1.5">
                  {activeVenue.categoryAr}
                </span>
                <h2 className="text-lg font-bold text-slate-900 DUwDbe">{activeVenue.nameAr}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{activeNeighborhood.nameAr} • الطائف، المملكة العربية السعودية</p>
              </div>

              {/* Place Information Quick Facts */}
              <div className="p-4 border-b border-slate-100 text-right text-xs text-slate-600 space-y-2">
                <div className="flex justify-between">
                  <span className="font-bold text-emerald-600">مفتوح الآن</span>
                  <span className="text-slate-400">الحالة</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-mono">{activeVenue.liveCrowd}%</span>
                  <span className="text-slate-400">الإشغال المباشر</span>
                </div>
                <div className="flex justify-between">
                  <span>{activeNeighborhood.nameAr}</span>
                  <span className="text-slate-400">الحي</span>
                </div>
              </div>

              {/* Google Maps popular times mock section (Scraping Target) */}
              <div className="p-4 flex-1 overflow-y-auto">
                <div className="border border-slate-100 rounded-xl p-3 bg-slate-50 text-right">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] text-red-500 font-bold bg-red-50 border border-red-100 px-1.5 py-0.5 rounded flex items-center gap-1 animate-pulse">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
                      مباشر الآن
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-700">أوقات الذروة (الأكثر نشاطاً)</span>
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </div>

                  {/* Simulated Popular Times Histogram */}
                  <div className="h-28 flex items-end justify-between px-1 border-b border-slate-200 pb-1 mt-4">
                    {activeVenue.historicalBusy.filter((_, idx) => idx % 2 === 0).map((val, idx) => {
                      // Make index 6 (representing 4 PM, e.g. 'Now' live hour) the live bar!
                      // It is styled differently (pink/red, reflecting liveCrowd state)
                      const isNowHour = idx === 6;
                      const barHeight = isNowHour ? activeVenue.liveCrowd : val;
                      const label = isNowHour 
                        ? `النشاط الحالي: %${activeVenue.liveCrowd} مزدحم عادة` 
                        : `${val}% busy at ${idx * 2}h.`;

                      return (
                        <div 
                          key={idx} 
                          className="group/bar relative flex-1 flex flex-col items-center mx-[2px]"
                          style={{ height: "100%" }}
                        >
                          {/* Tooltip */}
                          <div className="absolute bottom-full mb-1.5 scale-0 group-hover/bar:scale-100 transition-all origin-bottom bg-slate-800 text-[9px] text-white p-1 rounded shadow-lg whitespace-nowrap z-30 pointer-events-none">
                            {isNowHour ? `النشاط الحالي: ${activeVenue.liveCrowd}%` : `${val}%` }
                          </div>

                          {/* The column bar itself */}
                          <div 
                            aria-label={label}
                            className={`w-full rounded-t-sm transition-all duration-300 ${
                              isNowHour 
                                ? "bg-rose-500 hover:bg-rose-600 cursor-pointer border-t border-rose-200 g27Ybe" 
                                : "bg-blue-200 hover:bg-blue-300 cursor-help"
                            }`}
                            style={{ height: `${barHeight}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Hour Labels */}
                  <div className="flex justify-between text-[9px] text-slate-400 mt-1 font-mono">
                    {hoursLabels.map((lbl, idx) => (
                      <span key={idx}>{lbl}</span>
                    ))}
                  </div>

                  <div className="mt-4 text-xs">
                    <div className="flex justify-between items-center text-slate-500 text-[11px] mb-1">
                      <span>عدّل شريط الزحام المباشر لاختبار الإضافة:</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded font-bold w-10 text-center">
                        {activeVenue.liveCrowd}%
                      </span>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        className="flex-1 accent-rose-500 h-1 bg-slate-200 rounded-lg cursor-pointer"
                        value={activeVenue.liveCrowd}
                        onChange={(e) => onUpdateVenueCrowd(activeVenue.id, parseInt(e.target.value, 10))}
                      />
                    </div>
                  </div>
                </div>

                {/* Quick venue switcher in this neighborhood */}
                <div className="mt-4 text-right">
                  <h4 className="text-xs font-bold text-slate-500 mb-2">أماكن ومعالم أخرى في {activeNeighborhood.nameAr}</h4>
                  <div className="space-y-1.5">
                    {activeNeighborhood.venues.map(v => (
                      <button
                        key={v.id}
                        onClick={() => setActiveVenue(v)}
                        className={`w-full text-right p-2 rounded-lg text-xs font-medium transition flex justify-between items-center ${
                          activeVenue.id === v.id 
                            ? "bg-blue-50 border border-blue-200 text-blue-700" 
                            : "bg-slate-50 hover:bg-slate-100 text-slate-700"
                        }`}
                      >
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          v.liveCrowd >= 70 ? "bg-red-100 text-red-700" :
                          v.liveCrowd >= 35 ? "bg-amber-100 text-amber-700" :
                          "bg-green-100 text-green-700"
                        }`}>
                          {v.liveCrowd}%
                        </span>
                        <span>{v.nameAr}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
