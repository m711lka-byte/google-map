import React, { useState } from "react";
import { extensionFiles } from "../extensionCode";
import { ExtensionFile } from "../types";
import { FileCode, Copy, Check, Download, AlertCircle } from "lucide-react";

export default function ExtensionCodeViewer() {
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  // Dynamically replace the default deployment domain with the current environment origin
  const currentOrigin = typeof window !== "undefined" ? window.location.origin : "https://city-pulse-taif.vercel.app";
  const processedFiles = extensionFiles.map(file => {
    let content = file.content;
    // Replace API endpoint
    content = content.replace(/https:\/\/city-pulse-taif\.vercel\.app\/api\/sync/g, `${currentOrigin}/api/sync`);
    // Replace manifest host permission matching
    content = content.replace(/https:\/\/city-pulse-taif\.vercel\.app\/\*/g, `${currentOrigin}/*`);
    return {
      ...file,
      content
    };
  });

  const activeFile = processedFiles[activeFileIdx];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleDownloadFile = (file: ExtensionFile) => {
    const element = document.createElement("a");
    const fileBlob = new Blob([file.content], { type: "text/plain" });
    element.href = URL.createObjectURL(fileBlob);
    element.download = file.name;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDownloadAll = () => {
    // Since ZIP can be complex without extra libraries, downloading them individually is very reliable.
    // Let's download all files in sequence.
    processedFiles.forEach((file, index) => {
      setTimeout(() => {
        handleDownloadFile(file);
      }, index * 250);
    });
  };

  return (
    <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-xl flex flex-col h-full" id="extension-code-viewer">
      {/* Viewer Header */}
      <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2">
          <button
            onClick={handleDownloadAll}
            className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-1.5 px-3.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تحميل جميع الملفات دفعة واحدة 📥</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono font-medium hidden sm:inline">Manifest V3 Extension Files</span>
          <div className="p-1 bg-slate-900 border border-slate-800 rounded-lg flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-[10px] text-slate-400 font-bold px-1 uppercase">Pure JavaScript</span>
          </div>
        </div>
      </div>

      {/* File Tabs */}
      <div className="bg-slate-950/40 border-b border-slate-800 px-3 py-2 flex flex-wrap gap-1.5 justify-end">
        {processedFiles.map((file, idx) => (
          <button
            key={file.name}
            onClick={() => {
              setActiveFileIdx(idx);
              setCopied(false);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition cursor-pointer ${
              activeFileIdx === idx
                ? "bg-slate-800 text-blue-400 border border-slate-700 shadow-sm"
                : "text-slate-400 hover:bg-slate-900 border border-transparent"
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>{file.name}</span>
          </button>
        ))}
      </div>

      {/* Code Area */}
      <div className="flex-1 relative bg-slate-950 font-mono text-xs text-slate-300 p-4 overflow-auto text-left leading-relaxed">
        {/* Float control buttons */}
        <div className="absolute top-4 right-4 flex gap-2 z-10">
          <button
            onClick={() => handleDownloadFile(activeFile)}
            title="تحميل الملف الحالي"
            className="p-2 bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 rounded-lg border border-slate-700 transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleCopy}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
              copied
                ? "bg-emerald-900/90 text-emerald-300 border-emerald-700"
                : "bg-slate-800/90 text-slate-200 border-slate-700 hover:bg-slate-700/90"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>تم النسخ!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ الكود</span>
              </>
            )}
          </button>
        </div>

        {/* Highlighted Pre */}
        <pre className="mt-8 select-text overflow-x-auto whitespace-pre-wrap font-mono select-all">
          <code>{activeFile.content}</code>
        </pre>
      </div>

      {/* Info note */}
      <div className="bg-slate-950 border-t border-slate-800 p-3 flex items-start gap-2.5 text-right text-slate-400 text-[11px] leading-relaxed">
        <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="flex-1">
          <strong>ملاحظة هامة:</strong> هذه الملفات جاهزة تماماً للتركيب في قوقل كروم ومكتوبة بلغة <strong>JavaScript النقية (JS)</strong> كما طلبت، مما يتيح لك تشغيلها مباشرة دون أي حاجة للتجميع أو التحويل.
        </p>
      </div>
    </div>
  );
}
