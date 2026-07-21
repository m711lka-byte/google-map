import { ExtensionFile } from "./types";

export const extensionFiles: ExtensionFile[] = [
  {
    name: "manifest.json",
    path: "manifest.json",
    language: "json",
    content: `{
  "manifest_version": 3,
  "name": "City Pulse - Taif (نبض المدينة - الطائف)",
  "short_name": "City Pulse Taif",
  "version": "1.0.0",
  "description": "مراقب التكدس السكاني (IDI) لخرائط قوقل في الطائف بالتزامن مع لوحة التحكم الافتراضية.",
  "permissions": [
    "activeTab",
    "scripting",
    "storage"
  ],
  "host_permissions": [
    "https://www.google.com/maps/*",
    "https://www.google.com.sa/maps/*",
    "https://city-pulse-taif.vercel.app/*"
  ],
  "action": {
    "default_popup": "popup.html",
    "default_title": "نبض المدينة - الطائف"
  },
  "content_scripts": [
    {
      "matches": [
        "https://www.google.com/maps/*",
        "https://www.google.com.sa/maps/*"
      ],
      "js": ["content.js"],
      "run_at": "document_end"
    }
  ]
}`
  },
  {
    name: "popup.html",
    path: "popup.html",
    language: "html",
    content: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>City Pulse - Taif | نبض المدينة</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      margin: 0;
      padding: 0;
      width: 340px;
      background-color: #f8fafc;
      color: #1e293b;
    }
    .header {
      background: linear-gradient(135deg, #0f172a, #1e293b);
      color: white;
      padding: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 3px solid #3b82f6;
    }
    .header h1 {
      margin: 0;
      font-size: 15px;
      font-weight: 800;
    }
    .header-logo {
      font-size: 18px;
    }
    .badge {
      background-color: #3b82f6;
      color: white;
      font-size: 9px;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: bold;
    }
    .content {
      padding: 14px;
    }
    .card {
      background: white;
      border-radius: 12px;
      padding: 14px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05);
      border: 1px solid #e2e8f0;
      margin-bottom: 12px;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }
    .info-row:last-child {
      margin-bottom: 0;
    }
    .label {
      font-size: 12px;
      color: #64748b;
    }
    .value {
      font-size: 13px;
      font-weight: 700;
      color: #0f172a;
    }
    .idi-section {
      text-align: center;
      padding: 14px 0 6px 0;
      border-top: 1px solid #f1f5f9;
      margin-top: 10px;
    }
    .idi-title {
      font-size: 11px;
      color: #94a3b8;
      margin-bottom: 4px;
    }
    .idi-display {
      font-size: 36px;
      font-weight: 900;
      color: #0f172a;
      font-family: 'Courier New', Courier, monospace;
      line-height: 1;
    }
    .idi-status {
      display: inline-block;
      margin-top: 8px;
      padding: 4px 12px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
    }
    /* Dynamic status styles */
    .status-green { background-color: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
    .status-yellow { background-color: #fef9c3; color: #a16207; border: 1px solid #fef08a; }
    .status-red { background-color: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }
    .status-gray { background-color: #f1f5f9; color: #64748b; border: 1px solid #e2e8f0; }

    .sync-status {
      background-color: #f0fdf4;
      border: 1px solid #bbf7d0;
      color: #166534;
      font-size: 10px;
      padding: 8px;
      border-radius: 8px;
      text-align: center;
      margin-bottom: 12px;
      font-weight: 600;
      display: none;
    }
    .sync-error {
      background-color: #fef2f2;
      border: 1px solid #fecaca;
      color: #991b1b;
      font-size: 10px;
      padding: 8px;
      border-radius: 8px;
      text-align: center;
      margin-bottom: 12px;
      font-weight: 600;
      display: none;
    }

    .btn {
      display: block;
      width: 100%;
      background: linear-gradient(135deg, #2563eb, #1d4ed8);
      color: white;
      border: none;
      padding: 10px 14px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.2);
      transition: all 0.2s;
      text-align: center;
    }
    .btn:hover {
      background: linear-gradient(135deg, #1d4ed8, #1e40af);
      box-shadow: 0 4px 10px -1px rgba(37, 99, 235, 0.3);
    }
    .btn:disabled {
      background: #cbd5e1;
      color: #94a3b8;
      cursor: not-allowed;
      box-shadow: none;
    }

    .records-title {
      font-size: 11px;
      font-weight: 700;
      color: #64748b;
      margin: 16px 0 6px 0;
      text-align: right;
    }
    .records-list {
      max-height: 110px;
      overflow-y-auto;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      background: white;
      padding: 0;
      margin: 0;
      list-style: none;
    }
    .record-item {
      padding: 8px 10px;
      border-bottom: 1px solid #f1f5f9;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
    }
    .record-item:last-child {
      border-bottom: none;
    }
    .record-place {
      font-weight: 600;
      color: #334155;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 140px;
    }
    .record-val {
      font-family: monospace;
      font-weight: 700;
    }
    .record-status {
      font-size: 9px;
      padding: 1px 5px;
      border-radius: 4px;
    }

    .footer {
      font-size: 10px;
      text-align: center;
      color: #94a3b8;
      padding: 10px 0;
      border-top: 1px solid #e2e8f0;
      background-color: white;
      margin-top: 12px;
    }
  </style>
</head>
<body>
  <div class="header">
    <span class="header-logo">📍 City Pulse</span>
    <h1>مراقب نبض المدينة - الطائف</h1>
    <span class="badge">V3</span>
  </div>

  <div class="content">
    <!-- Sync Status Message box -->
    <div id="sync-ok" class="sync-status">✓ تم الحساب ومزامنة البيانات مع لوحة التحكم بنجاح!</div>
    <div id="sync-err" class="sync-error">⚠️ فشل إرسال البيانات للوحة التحكم (تم الحفظ محلياً).</div>

    <div class="card">
      <div class="info-row">
        <span class="label">اسم المكان / المعلم:</span>
        <span id="place-name" class="value">في انتظار الخريطة...</span>
      </div>
      <div class="info-row">
        <span class="label">الحي / المنطقة:</span>
        <span id="place-neighborhood" class="value">موقع خرائط قوقل</span>
      </div>

      <div class="idi-section">
        <div class="idi-title">مؤشر التكدس الحالي (IDI)</div>
        <div id="idi-number" class="idi-display">--</div>
        <div>
          <span id="idi-text" class="idi-status status-gray">في انتظار التحليل</span>
        </div>
      </div>
    </div>

    <button id="update-btn" class="btn">تحديث وإرسال للوحة التحكم 🔄</button>

    <div class="records-title">السجلات المؤرشفة محلياً (chrome.storage):</div>
    <ul id="records-list" class="records-list">
      <li class="record-item" style="color: #94a3b8; justify-content: center;">لا توجد سجلات محفوظة حالياً</li>
    </ul>
  </div>

  <div class="footer">
    نبض المدينة - الطائف • يعمل محلياً ويرسل لوحة Vercel 🔒
  </div>

  <script src="popup.js"></script>
</body>
</html>`
  },
  {
    name: "popup.js",
    path: "popup.js",
    language: "javascript",
    content: `// popup.js - منطق الإضافة لمزامنة الكثافة الحية وتخزين البيانات محلياً وعبر السيرفر
document.addEventListener('DOMContentLoaded', () => {
  const updateBtn = document.getElementById('update-btn');
  const placeNameEl = document.getElementById('place-name');
  const neighborhoodEl = document.getElementById('place-neighborhood');
  const idiNumberEl = document.getElementById('idi-number');
  const idiTextEl = document.getElementById('idi-text');
  const syncOkEl = document.getElementById('sync-ok');
  const syncErrEl = document.getElementById('sync-err');
  const recordsListEl = document.getElementById('records-list');

  // Vercel backend integration endpoint
  const VERCEL_API_ENDPOINT = "https://city-pulse-taif.vercel.app/api/sync";

  // دالة لتحديث قائمة السجلات المخزنة في chrome.storage.local
  function loadLocalRecords() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get({ scanHistory: [] }, (result) => {
        const history = result.scanHistory || [];
        if (history.length === 0) {
          recordsListEl.innerHTML = '<li class="record-item" style="color: #94a3b8; justify-content: center;">لا توجد سجلات محفوظة</li>';
          return;
        }

        recordsListEl.innerHTML = '';
        // عرض آخر 4 سجلات فقط
        history.slice(-4).reverse().forEach(record => {
          const li = document.createElement('li');
          li.className = 'record-item';

          let statusBadgeClass = 'status-green';
          let statusText = 'هادئ';
          if (record.idi >= 70) {
            statusBadgeClass = 'status-red';
            statusText = 'مزدحم جداً';
          } else if (record.idi >= 35) {
            statusBadgeClass = 'status-yellow';
            statusText = 'متوسط';
          }

          li.innerHTML = \`
            <span class="record-status \${statusBadgeClass}">\${statusText}</span>
            <span class="record-val">\${record.idi}%</span>
            <span class="record-place">\${record.placeName}</span>
          \`;
          recordsListEl.appendChild(li);
        });
      });
    }
  }

  // حفظ السجل محلياً في chrome.storage
  function saveRecordLocally(placeName, neighborhood, idi) {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get({ scanHistory: [] }, (result) => {
        const history = result.scanHistory || [];
        const newRecord = {
          placeName: placeName,
          neighborhood: neighborhood || "الطائف",
          idi: idi,
          timestamp: new Date().toISOString()
        };
        history.push(newRecord);
        
        // حد تاريخ المحفوظات بـ 20 سجل لمنع امتلاء الذاكرة
        if (history.length > 20) {
          history.shift();
        }

        chrome.storage.local.set({ scanHistory: history }, () => {
          loadLocalRecords();
        });
      });
    }
  }

  // إرسال البيانات المباشرة إلى لوحة تحكم Vercel
  async function syncToVercel(placeName, neighborhood, idi) {
    try {
      const payload = {
        neighborhood: neighborhood || "منطقة الطائف",
        placeName: placeName,
        idiScore: idi,
        timestamp: new Date().toISOString()
      };

      const response = await fetch(VERCEL_API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        showStatus(syncOkEl);
        return true;
      } else {
        throw new Error('Server returned non-OK status');
      }
    } catch (err) {
      console.warn('Vercel sync error:', err);
      showStatus(syncErrEl);
      return false;
    }
  }

  function showStatus(element) {
    syncOkEl.style.display = 'none';
    syncErrEl.style.display = 'none';
    element.style.display = 'block';
    setTimeout(() => {
      element.style.display = 'none';
    }, 4000);
  }

  function updateUI(data) {
    placeNameEl.textContent = data.placeName || "معلم غير محدد";
    neighborhoodEl.textContent = data.neighborhood || "موقع عام في الطائف";
    
    if (data.idi !== null && data.idi !== undefined) {
      idiNumberEl.textContent = data.idi + "%";
      
      idiTextEl.className = 'idi-status';
      if (data.idi >= 70) {
        idiTextEl.textContent = 'مزدحمة جداً 🔴';
        idiTextEl.classList.add('status-red');
      } else if (data.idi >= 35) {
        idiTextEl.textContent = 'متوسطة النشاط 🟡';
        idiTextEl.classList.add('status-yellow');
      } else {
        idiTextEl.textContent = 'هادئة ونشاط مريح 🟢';
        idiTextEl.classList.add('status-green');
      }
    } else {
      idiNumberEl.textContent = "--";
      idiTextEl.textContent = "لا توجد بيانات زحام متاحة";
      idiTextEl.className = 'idi-status status-gray';
    }
  }

  // وظيفة التحليل وسحب الكثافة
  function performScrapeAndSync() {
    updateBtn.disabled = true;
    updateBtn.textContent = 'جاري قراءة البيانات المباشرة...';

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || tabs.length === 0) {
        updateBtn.disabled = false;
        updateBtn.textContent = 'تحديث وإرسال للوحة التحكم 🔄';
        return;
      }

      const activeTab = tabs[0];
      chrome.tabs.sendMessage(activeTab.id, { action: "calculate_idi" }, (response) => {
        updateBtn.disabled = false;
        updateBtn.textContent = 'تحديث وإرسال للوحة التحكم 🔄';

        if (chrome.runtime.lastError || !response || !response.success) {
          // عرض تنبيه أو قراءة قيم افتراضية للتجربة
          placeNameEl.textContent = "أوقات الذروة غير مفتوحة";
          neighborhoodEl.textContent = "يرجى الضغط على معلم به بيانات زحام";
          idiNumberEl.textContent = "--";
          idiTextEl.textContent = "لا توجد بيانات زحام متاحة";
          idiTextEl.className = 'idi-status status-gray';
          return;
        }

        if (response && response.success) {
          const scanned = response.data;
          updateUI(scanned);
          saveRecordLocally(scanned.placeName, scanned.neighborhood, scanned.idi);
          syncToVercel(scanned.placeName, scanned.neighborhood, scanned.idi);
        }
      });
    });
  }

  updateBtn.addEventListener('click', performScrapeAndSync);

  // تحميل أولي للسجلات والقيام بتحليل فوري
  loadLocalRecords();
  setTimeout(performScrapeAndSync, 500);
});`
  },
  {
    name: "content.js",
    path: "content.js",
    language: "javascript",
    content: `// content.js - كود فحص وقراءة صفحة قوقل ماب وحساب التكدس ونبض المدينة المباشر الطائف
let overlayContainer = null;

// إنشاء لوحة تحكم تفاعلية معلقة على صفحة الخرائط الرسمية لتعكس حالة التكدس
function injectInteractiveOverlay() {
  if (document.getElementById('city-pulse-taif-overlay')) return;

  overlayContainer = document.createElement('div');
  overlayContainer.id = 'city-pulse-taif-overlay';
  overlayContainer.style.position = 'fixed';
  overlayContainer.style.bottom = '85px';
  overlayContainer.style.right = '20px';
  overlayContainer.style.zIndex = '999999';
  overlayContainer.style.backgroundColor = 'rgba(15, 23, 42, 0.98)';
  overlayContainer.style.color = '#ffffff';
  overlayContainer.style.padding = '14px 20px';
  overlayContainer.style.borderRadius = '14px';
  overlayContainer.style.boxShadow = '0 10px 25px -5px rgba(0,0,0,0.4), 0 8px 10px -6px rgba(0,0,0,0.4)';
  overlayContainer.style.fontFamily = 'Segoe UI, Tahoma, sans-serif';
  overlayContainer.style.fontSize = '12px';
  overlayContainer.style.direction = 'rtl';
  overlayContainer.style.border = '2px solid #3b82f6';
  overlayContainer.style.width = '240px';
  overlayContainer.style.transition = 'all 0.3s ease';

  overlayContainer.innerHTML = \`
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px solid #334155; padding-bottom:8px;">
      <span style="font-weight:800; color:#3b82f6; font-size:13px; display:flex; align-items:center; gap:5px;">📊 نبض المدينة - الطائف</span>
      <span id="cp-close-overlay" style="cursor:pointer; color:#94a3b8; font-weight:bold; font-size:14px; padding:0 4px;">✕</span>
    </div>
    <div style="margin-bottom:8px;">
      <span style="color:#94a3b8;">المكان:</span>
      <strong id="cp-place-name" style="color:#ffffff; font-size:13px; margin-right:4px;">يرجى اختيار معلم...</strong>
    </div>
    <div style="margin-bottom:8px;">
      <span style="color:#94a3b8;">الحي:</span>
      <strong id="cp-place-neighborhood" style="color:#cbd5e1; margin-right:4px;">--</strong>
    </div>
    <div style="display:flex; align-items:center; justify-content:space-between; margin-top:10px; background:#1e293b; padding:8px; border-radius:8px;">
      <span style="color:#94a3b8; font-weight:500;">مؤشر التكدس المباشر:</span>
      <span id="cp-idi-badge" style="padding:4px 10px; border-radius:6px; font-weight:900; font-size:15px; background-color:#475569; color:#ffffff; font-family:monospace;">--</span>
    </div>
    <div id="cp-status-desc" style="font-size:11px; text-align:center; color:#cbd5e1; margin-top:10px; font-style:italic;">
      اضغط على معالم الطائف لرؤية التكدس المباشر
    </div>
  \`;

  document.body.appendChild(overlayContainer);

  document.getElementById('cp-close-overlay').addEventListener('click', () => {
    overlayContainer.style.display = 'none';
  });
}

// تحديث الإحصائيات في اللوحة العائمة
function updateFloatingOverlay(placeName, neighborhood, idi) {
  injectInteractiveOverlay();
  overlayContainer.style.display = 'block';

  const placeNameEl = document.getElementById('cp-place-name');
  const neighborhoodEl = document.getElementById('cp-place-neighborhood');
  const idiBadgeEl = document.getElementById('cp-idi-badge');
  const statusDescEl = document.getElementById('cp-status-desc');

  placeNameEl.textContent = placeName || "حي غير محدد";
  neighborhoodEl.textContent = neighborhood || "منطقة الطائف";

  if (idi !== null && idi !== undefined) {
    idiBadgeEl.textContent = idi + "%";
    if (idi >= 70) {
      idiBadgeEl.style.backgroundColor = '#ef4444'; // Red
      idiBadgeEl.style.color = '#ffffff';
      statusDescEl.textContent = 'مزدحم جداً 🔴 - ننصح بتجنبه حالياً أو الانتظار.';
      overlayContainer.style.borderColor = '#ef4444';
    } else if (idi >= 35) {
      idiBadgeEl.style.backgroundColor = '#f59e0b'; // Yellow
      idiBadgeEl.style.color = '#000000';
      statusDescEl.textContent = 'نشاط متوسط 🟡 - الحركة طبيعية ومواتية للزيارة.';
      overlayContainer.style.borderColor = '#f59e0b';
    } else {
      idiBadgeEl.style.backgroundColor = '#10b981'; // Green
      idiBadgeEl.style.color = '#ffffff';
      statusDescEl.textContent = 'هادئ ومريح جداً 🟢 - فرصة ممتازة لزيارته الآن!';
      overlayContainer.style.borderColor = '#10b981';
    }
  } else {
    idiBadgeEl.textContent = "--";
    idiBadgeEl.style.backgroundColor = '#475569';
    idiBadgeEl.style.color = '#ffffff';
    statusDescEl.textContent = 'لا توجد بيانات زحام متاحة حالياً لهذا المعلم.';
    overlayContainer.style.borderColor = '#3b82f6';
  }
}

// دالة لاستخراج اسم الحي أو الشارع المذكور في عنوان الموقع
function extractNeighborhood() {
  const addressEls = document.querySelectorAll('button[data-item-id="address"], div.Io6YTe');
  for (let el of addressEls) {
    const text = el.textContent || '';
    if (text.includes('الطائف') || text.includes('الهدا') || text.includes('الشفا') || text.includes('الردف') || text.includes('البلد')) {
      const parts = text.split('،');
      // محاولة العثور على اسم الحي في الطائف
      for (let part of parts) {
        if (part.includes('حي') || part.includes('منطقة') || part.includes('طريق') || part.includes('شارع')) {
          return part.trim();
        }
      }
      return parts[0].trim();
    }
  }
  return "منطقة الطائف";
}

// دالة استخلاص اسم المكان الرئيسي المفتوح
function getActivePlaceName() {
  const h1El = document.querySelector('h1.DUwDbe');
  if (h1El) return h1El.textContent.trim();

  const alternativeH1 = document.querySelector('h1');
  if (alternativeH1) {
    const text = alternativeH1.textContent.trim();
    if (text.length > 0 && text.length < 100) return text;
  }
  return "معلم في الطائف";
}

// دالة استخلاص نسبة الكثافة المباشرة الحالية (العمود الوردي/المظلل لبيانات الوقت الفعلي)
function getLiveDensityIndex() {
  // البحث عبر سمة aria-label والتي تحتوي عادة على نصوص قوقل ماب مثل "نشاط مباشر بنسبة 80% أو "النشاط الحالي: 80%"
  const divsWithAria = document.querySelectorAll('div[aria-label]');
  let foundPercentage = null;

  for (let div of divsWithAria) {
    const label = div.getAttribute('aria-label') || '';
    
    // الفلترة الصارمة: نريد فقط الكلمة التي تعبر عن الحالة المباشرة الآن أو حالياً، وليس الأعمدة الرمادية القديمة
    const isNow = label.includes('النشاط الحالي') || 
                  label.includes('الآن') || 
                  label.includes('حالياً') || 
                  label.toLowerCase().includes('currently') || 
                  label.toLowerCase().includes('live busy') ||
                  label.toLowerCase().includes('live');

    if (isNow) {
      const match = label.match(/(\d+)\s*%/);
      if (match) {
        foundPercentage = parseInt(match[1], 10);
        break; // فورا عند إيجاد نسبة الوقت الفعلي
      }
    }
  }

  // في حالة تعذر إيجاد العمود المباشر بنصه، نقوم بالبحث عن اللون المخصص للعمود المباشر (مثل الوردي/الأحمر g27Ybe)
  if (foundPercentage === null) {
    const liveColumn = document.querySelector('div.g27Ybe, .g27Ybe');
    if (liveColumn) {
      const label = liveColumn.getAttribute('aria-label') || '';
      const match = label.match(/(\d+)\s*%/);
      if (match) {
        foundPercentage = parseInt(match[1], 10);
      }
    }
  }

  // حل أخير: أخذ آخر قيمة نشطة في لوحة الساعات الأكثر زحاماً المتواجدة حالياً
  if (foundPercentage === null) {
    let vals = [];
    divsWithAria.forEach(div => {
      const label = div.getAttribute('aria-label') || '';
      if (label.includes('مزدحم') || label.includes('نشاط') || label.toLowerCase().includes('busy')) {
        const match = label.match(/(\d+)\s*%/);
        if (match) {
          vals.push(parseInt(match[1], 10));
        }
      }
    });
    if (vals.length > 0) {
      foundPercentage = vals[0]; // القيمة المتطابقة الأولى
    }
  }

  return foundPercentage;
}

// دالة لتتبع الانتقالات التلقائية والتحديث الفوري للبيانات دون الحاجة لإعادة تحميل الصفحة بالكامل
function trackDynamicLocationChanges() {
  const targetNode = document.body;
  const config = { childList: true, subtree: true };

  const callback = function(mutationsList, observer) {
    // التحقق الفوري في حال تم اختيار معلم جديد
    const name = getActivePlaceName();
    const idi = getLiveDensityIndex();
    const neighborhood = extractNeighborhood();

    // تحديث اللوحة العائمة مع قفل التعديل المتكرر
    if (idi !== null && window.lastScrapedPlace !== name) {
      window.lastScrapedPlace = name;
      updateFloatingOverlay(name, neighborhood, idi);
    }
  };

  const observer = new MutationObserver(callback);
  observer.observe(targetNode, config);
}

// الاستماع لطلبات قراءة البيانات من واجهة الـ Popup المنبثقة للـ Extension
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "calculate_idi") {
    const placeName = getActivePlaceName();
    const neighborhood = extractNeighborhood();
    const idi = getLiveDensityIndex();

    // تحديث اللوحة التفاعلية على واجهة قوقل ماب
    updateFloatingOverlay(placeName, neighborhood, idi);

    if (idi !== null) {
      sendResponse({
        success: true,
        data: {
          placeName: placeName,
          neighborhood: neighborhood,
          idi: idi
        }
      });
    } else {
      sendResponse({
        success: false,
        message: "لا توجد بيانات زحام متاحة حالياً.",
        data: {
          placeName: placeName,
          neighborhood: neighborhood,
          idi: null
        }
      });
    }
  }
  return true; // الحفاظ على القناة مفتوحة للردود غير المتزامنة
});

// تفعيل اللوحة والمراقب عند جاهزية الصفحة الكاملة
window.lastScrapedPlace = "";
setTimeout(() => {
  injectInteractiveOverlay();
  const name = getActivePlaceName();
  const idi = getLiveDensityIndex();
  const neighborhood = extractNeighborhood();
  if (idi !== null) {
    updateFloatingOverlay(name, neighborhood, idi);
  }
  trackDynamicLocationChanges();
}, 2500);
`
  }
];
