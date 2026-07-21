import React, { useRef } from "react";
import { Home, FolderPlus, Compass, Settings, AlertOctagon, Heart, Terminal, Download, Image, Brain, Users } from "lucide-react";

export default function InstallationGuide() {
  const canvasRef16 = useRef<HTMLCanvasElement | null>(null);
  const canvasRef48 = useRef<HTMLCanvasElement | null>(null);
  const canvasRef128 = useRef<HTMLCanvasElement | null>(null);

  const steps = [
    {
      icon: <FolderPlus className="w-5 h-5 text-blue-500" />,
      title: "1. إنشاء المجلد وحفظ الملفات",
      desc: "قم بإنشاء مجلد جديد على جهازك باسم 'CityPulseExtension'. قم بتحميل أو نسخ كل من الملفات الأربعة المعروضة أعلاه (manifest.json, popup.html, popup.js, content.js) واحفظها داخل المجلد بنفس الأسماء وبصيغة الملف الأصلية."
    },
    {
      icon: <Home className="w-5 h-5 text-indigo-500" />,
      title: "2. إنشاء مجلد الأيقونات (icons)",
      desc: "داخل مجلد الإضافة الرئيسي، قم بإنشاء مجلد فرعي جديد باسم 'icons'. هذا المجلد سيحتوي على أيقونات الإضافة بأحجامها المختلفة (16, 48, 128 بكسل) التي يمكنك تحميلها مجاناً من قسم المولد التفاعلي أدناه."
    },
    {
      icon: <Settings className="w-5 h-5 text-amber-500" />,
      title: "3. فتح صفحة الإضافات في كروم وتفعيل وضع المطور",
      desc: "افتح متصفح كروم واذهب إلى الرابط التالي: chrome://extensions/ ثم قم بتفعيل خيار 'وضع المطور' (Developer mode) في الزاوية العلوية."
    },
    {
      icon: <Compass className="w-5 h-5 text-emerald-500" />,
      title: "4. تحميل الإضافة غير المعبأة",
      desc: "اضغط على زر 'تحميل ملحق غير معبأ' (Load unpacked) ثم اختر المجلد الرئيسي 'CityPulseExtension' لتفعيل الإضافة فوراً في متصفحك."
    }
  ];

  // Helper function to draw icon to canvas and trigger download
  const generateAndDownloadIcon = (size: number, canvasRef: React.RefObject<HTMLCanvasElement | null>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear and size canvas
    canvas.width = size;
    canvas.height = size;
    ctx.clearRect(0, 0, size, size);

    // Draw background circle with stylish blue gradient
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, "#1e293b"); // dark slate
    gradient.addColorStop(1, "#0f172a"); // darker slate
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();

    // Draw outer glow/border
    ctx.strokeStyle = "#3b82f6"; // neon blue
    ctx.lineWidth = Math.max(1, size * 0.06);
    ctx.stroke();

    // Draw mock live bars inside (representing pulse/histogram)
    const barWidth = size * 0.12;
    const spacing = size * 0.08;
    const heights = [0.4, 0.7, 0.5]; // heights relative to size
    const colors = ["#22c55e", "#ef4444", "#3b82f6"]; // green, red, blue

    const totalWidth = heights.length * barWidth + (heights.length - 1) * spacing;
    const startX = (size - totalWidth) / 2;

    heights.forEach((h, i) => {
      const barHeight = size * h * 0.6;
      const x = startX + i * (barWidth + spacing);
      const y = size * 0.8 - barHeight;

      // Draw rounded bar
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, barWidth, barHeight, Math.max(1, size * 0.04)) : ctx.rect(x, y, barWidth, barHeight);
      ctx.fill();
    });

    // Draw a small live green dot on the top right for larger icons
    if (size >= 48) {
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(size * 0.75, size * 0.25, size * 0.08, 0, Math.PI * 2);
      ctx.fill();
      // white outline for dot
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(1, size * 0.02);
      ctx.stroke();
    }

    // Convert to PNG and download
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `icon${size}.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadAllIcons = () => {
    generateAndDownloadIcon(16, canvasRef16);
    setTimeout(() => generateAndDownloadIcon(48, canvasRef48), 200);
    setTimeout(() => generateAndDownloadIcon(128, canvasRef128), 400);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm text-right flex flex-col gap-6" id="installation-guide">
      <div className="flex items-center justify-end gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">دليل تركيب وتشغيل الإضافة في متصفحك 🛠️</h3>
          <p className="text-xs text-slate-500">اتبع الخطوات البسيطة التالية لتشغيل الإضافة محلياً في ثوانٍ معدودة</p>
        </div>
        <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
          <Terminal className="w-6 h-6" />
        </div>
      </div>

      {/* Responsive Steps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((step, index) => (
          <div key={index} className="p-4 rounded-xl border border-slate-100 hover:border-blue-100 bg-slate-50/50 hover:bg-blue-50/10 transition duration-200">
            <div className="flex items-center justify-end gap-2.5 mb-2">
              <span className="text-sm font-bold text-slate-800">{step.title}</span>
              <div className="p-1.5 bg-white rounded-lg shadow-sm border border-slate-100">
                {step.icon}
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed pr-1">
              {step.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Interactive Icon Generator Segment */}
      <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800">
        <div className="flex items-center justify-end gap-3 mb-4">
          <div className="text-right">
            <h4 className="text-sm font-bold text-slate-100">مُولد الأيقونات التفاعلي (Icons Generator) 🎨</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">قم بتوليد وتحميل أيقونات الإضافة المذكورة في المانيفست بضغطة زر واحدة وحفظها في المجلد icons</p>
          </div>
          <div className="p-2 bg-slate-800 text-blue-400 rounded-xl border border-slate-700">
            <Image className="w-5 h-5" />
          </div>
        </div>

        {/* Hidden canvases used for drawing the PNGs */}
        <div className="hidden">
          <canvas ref={canvasRef16} />
          <canvas ref={canvasRef48} />
          <canvas ref={canvasRef128} />
        </div>

        {/* Action button */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <button
            onClick={handleDownloadAllIcons}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>توليد وتحميل جميع الأيقونات (16px, 48px, 128px) 📥</span>
          </button>
          
          <div className="text-[10px] text-slate-400 text-right leading-relaxed">
            سيقوم هذا المولد بإنشاء ملفات الأيقونات الرسمية وتنزيلها كملفات PNG جاهزة لتضعها مباشرة داخل مجلد فرعي باسم <code className="bg-slate-800 text-yellow-300 px-1 py-0.5 rounded font-mono">icons</code>.
          </div>
        </div>
      </div>

      {/* Solutions Segment for Missing Crowd Data */}
      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-right space-y-4">
        <div className="flex items-center justify-end gap-3 pb-2 border-b border-slate-200">
          <div className="text-right">
            <h4 className="text-sm font-black text-slate-900">حلول مشكلة غياب بيانات الزحام (أوقات الذروة) 🚫</h4>
            <p className="text-[11px] text-slate-500 mt-0.5">كيف تتعامل الإضافة تقنياً عند زيارة معلم لا يوفر قوقل ماب بيانات حية له؟</p>
          </div>
          <div className="p-2 bg-amber-50 text-amber-600 rounded-xl border border-amber-100 flex-shrink-0">
            <AlertOctagon className="w-5 h-5" />
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          تفتقر بعض المعالم (كالحدائق الطبيعية المفتوحة، أو المتاجر الجديدة) لرسم بياني رسمي لأوقات الذروة من قوقل. تقدم الإضافة في نظامها 4 حلول استباقية لمعالجة هذا الغياب:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          {/* Solution 1 */}
          <div className="p-3 bg-white rounded-xl border border-slate-150 space-y-1">
            <div className="flex items-center justify-end gap-1.5 text-blue-700 font-bold text-xs">
              <span>1. التقدير الخوارزمي الذكي</span>
              <Brain className="w-3.5 h-3.5" />
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              يقوم بتقدير الكثافة بناءً على تصنيف المعلم والوقت الحالي (مثال: المطاعم مزدحمة بالمساء، الحدائق وقت العصر).
            </p>
          </div>

          {/* Solution 2 */}
          <div className="p-3 bg-white rounded-xl border border-slate-150 space-y-1">
            <div className="flex items-center justify-end gap-1.5 text-emerald-700 font-bold text-xs">
              <span>2. متوسط الجوار الجغرافي</span>
              <Compass className="w-3.5 h-3.5" />
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              حساب متوسط التكدس لكافة المعالم والأنشطة القريبة في نفس الحي كبديل دقيق يعكس نبض المنطقة ككل.
            </p>
          </div>

          {/* Solution 3 */}
          <div className="p-3 bg-white rounded-xl border border-slate-150 space-y-1">
            <div className="flex items-center justify-end gap-1.5 text-indigo-700 font-bold text-xs">
              <span>3. التصويت الجماعي الفوري</span>
              <Users className="w-3.5 h-3.5" />
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              إتاحة تصويت جماعي فوري للمتواجدين فعلياً في المعلم، حيث تُحفظ أصواتهم مباشرة في قاعدة البيانات.
            </p>
          </div>

          {/* Solution 4 */}
          <div className="p-3 bg-white rounded-xl border border-slate-150 space-y-1">
            <div className="flex items-center justify-end gap-1.5 text-rose-700 font-bold text-xs">
              <span>4. دمج بيانات المستشعرات</span>
              <Terminal className="w-3.5 h-3.5" />
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              ربط الإضافة بكاميرات الطرق العامة المفتوحة أو مستشعرات البلوتوث الذكية لتوليد قراءة حية مكملة.
            </p>
          </div>
        </div>

        <p className="text-[10px] bg-slate-100 text-slate-600 p-2.5 rounded-lg border border-slate-200 leading-relaxed text-center font-bold">
          💡 يمكنك اختبار ومحاكاة تفعيل هذه الاستراتيجيات في واجهة الجوال (الخطوة ب) بتفعيل خيار <strong>"محاكاة غياب البيانات"</strong> بالأسفل!
        </p>
      </div>

      {/* Note about testing */}
      <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 flex items-start gap-3 justify-end text-amber-900">
        <div className="text-right flex-1">
          <h4 className="text-xs font-bold mb-1 flex items-center justify-end gap-1.5">
            <span>تنبيه بخصوص خرائط قوقل</span>
            <AlertOctagon className="w-4 h-4 text-amber-600" />
          </h4>
          <p className="text-[11px] leading-relaxed text-amber-800">
            بعد تحميل الإضافة، توجه إلى موقع <strong>Google Maps</strong> واضغط على أي معلم (كافيه، مطعم، مول) يحتوي على رسم بياني لأوقات الذروة. اضغط على أيقونة الإضافة في شريط الأدوات ثم اضغط على <strong>'تحديث وحساب'</strong> لمشاهدة مؤشر التكدس واللوحة التفاعلية الملونة تعمل فوراً!
          </p>
        </div>
      </div>

      {/* Custom feature list banner */}
      <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-4 items-center justify-between text-xs text-slate-500 font-medium">
        <div className="flex items-center gap-1">
          <Heart className="w-4 h-4 text-red-500 fill-current" />
          <span>تمت البرمجة لتعمل محلياً 100% وبأمان تام</span>
        </div>
        <div className="flex gap-4">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            بدون مفاتيح API خارجية
          </span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            يدعم Manifest V3 بالكامل
          </span>
        </div>
      </div>
    </div>
  );
}
