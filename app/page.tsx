"use client";

import { useState, useRef } from "react";

type UploadState = "idle" | "uploading" | "success" | "error";

export default function Home() {
  const [state, setState] = useState<UploadState>("idle");
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // TODO: 替换为你的 Cloudflare Workers URL
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://your-worker-url.workers.dev";
  const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "YOUR_REMOVE_BG_API_KEY";

  const handleFileSelect = async (file: File) => {
    // 验证文件
    if (!file.type.match(/image\/(jpeg|png)/)) {
      setError("请上传 JPG 或 PNG 格式的图片");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("文件大小不能超过 10MB");
      return;
    }

    // 显示原图预览
    const reader = new FileReader();
    reader.onload = (e) => {
      setOriginalImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // 上传处理
    await uploadImage(file);
  };

  const uploadImage = async (file: File) => {
    setState("uploading");
    setProgress(0);
    setError(null);

    try {
      // 模拟进度
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 80));
      }, 200);

      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "X-Api-Key": API_KEY,
        },
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "处理失败，请重试");
      }

      setProgress(100);

      // 获取结果图片
      const blob = await response.blob();
      const resultUrl = URL.createObjectURL(blob);
      setResultImage(resultUrl);
      setState("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "处理失败，请重试");
      setState("error");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleReset = () => {
    setState("idle");
    setOriginalImage(null);
    setResultImage(null);
    setError(null);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;
    const link = document.createElement("a");
    link.href = resultImage;
    link.download = "removed-background.png";
    link.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 p-4 sm:p-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-8 text-center">
          <h1 className="text-3xl font-bold mb-2">🖼️ 快速去背景</h1>
          <p className="opacity-90">上传图片，自动去除背景</p>
        </div>

        {/* Upload Area */}
        {state === "idle" && (
          <div
            className="p-12 text-center cursor-pointer border-2 border-dashed border-gray-300 m-6 rounded-xl hover:border-indigo-500 hover:bg-indigo-50/50 transition-all"
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
          >
            <div className="text-5xl mb-4">📁</div>
            <p className="text-gray-600 text-lg">点击上传或拖拽图片到这里</p>
            <p className="text-gray-400 text-sm mt-2">支持 JPG、PNG，最大 10MB</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            />
          </div>
        )}

        {/* Loading */}
        {state === "uploading" && (
          <div className="p-12 text-center">
            <div className="w-12 h-12 border-4 border-gray-200 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">正在处理中...</p>
            <div className="w-48 h-2 bg-gray-200 rounded-full mx-auto mt-4 overflow-hidden">
              <div
                className="h-full bg-indigo-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-gray-400 text-sm mt-2">{progress}%</p>
          </div>
        )}

        {/* Error */}
        {state === "error" && (
          <div className="p-8 text-center">
            <div className="text-5xl mb-4">❌</div>
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={handleReset}
              className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              重新上传
            </button>
          </div>
        )}

        {/* Success / Preview */}
        {state === "success" && (
          <div className="p-6">
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              {/* Original */}
              <div className="text-center">
                <h3 className="text-gray-600 font-medium mb-3">原图</h3>
                <img
                  src={originalImage || ""}
                  alt="原图"
                  className="max-w-[280px] max-h-[280px] rounded-lg shadow-lg object-contain bg-gray-100"
                />
              </div>

              {/* Arrow */}
              <div className="flex items-center justify-center">
                <span className="text-3xl">→</span>
              </div>

              {/* Result */}
              <div className="text-center">
                <h3 className="text-gray-600 font-medium mb-3">去除背景</h3>
                <img
                  src={resultImage || ""}
                  alt="结果"
                  className="max-w-[280px] max-h-[280px] rounded-lg shadow-lg object-contain bg-gray-100"
                  style={{
                    backgroundImage:
                      "linear-gradient(45deg, #eee 25%, transparent 25%), linear-gradient(-45deg, #eee 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #eee 75%), linear-gradient(-45deg, transparent 75%, #eee 75%)",
                    backgroundSize: "16px 16px",
                    backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
                  }}
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-center gap-4 mt-8">
              <button
                onClick={handleDownload}
                className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:opacity-90 transition-opacity font-medium"
              >
                下载透明背景 PNG
              </button>
              <button
                onClick={handleReset}
                className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
              >
                重新上传
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="bg-gray-50 p-4 text-center text-gray-500 text-sm border-t">
          免费额度：50张/月（Remove.bg）
        </div>
      </div>
    </div>
  );
}