"use client";
import { useState, useEffect } from "react";
import { Download, X } from "lucide-react";

interface UpdateInfo {
  version: string;
  releaseDate?: string;
}

interface ProgressInfo {
  percent: number;
  transferred: number;
  total: number;
}

export default function UpdateNotification() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<ProgressInfo | null>(null);
  const [installing, setInstalling] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!window.electron) return;

    window.electron.updater.onChecking(() => {
      console.log("[Updater] Checking for updates...");
    });

    window.electron.updater.onAvailable((info: UpdateInfo) => {
      console.log("[Updater] Update available:", info);
      setUpdateAvailable(true);
      setUpdateInfo(info);
    });

    window.electron.updater.onNotAvailable(() => {
      console.log("[Updater] No updates available");
    });

    window.electron.updater.onProgress((progressInfo: ProgressInfo) => {
      console.log("[Updater] Progress:", progressInfo.percent + "%");
      setProgress(progressInfo);
    });

    window.electron.updater.onDownloaded((info: UpdateInfo) => {
      console.log("[Updater] Update downloaded, installing...");
      setDownloading(false);
      setInstalling(true);
      // Install immediately & restart automatically after download is complete
      window.electron!.updater.install();
    });

    window.electron.updater.onError((message: string) => {
      console.error("[Updater] Error:", message);
      setDownloading(false);
      setInstalling(false);
    });
  }, []);

  if (!window.electron || dismissed || !updateAvailable) {
    return null;
  }

  const handleDownload = () => {
    setDownloading(true);
    window.electron!.updater.download();
  };
  return (
    <div className="fixed bottom-4 right-4 z-50 w-96 bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden">
      <div className="bg-brand-primary text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Download size={20} className={downloading ? "animate-bounce" : ""} />
          <span className="font-semibold">
            {installing
              ? "Installing Update..."
              : downloading
                ? "Downloading Update..."
                : "Update Available"}
          </span>
        </div>
        {!downloading && !installing && (
          <button
            onClick={() => setDismissed(true)}
            className="hover:bg-white/20 p-1 rounded transition-colors"
          >
            <X size={18} />
          </button>
        )}
      </div>
      <div className="p-4 space-y-3">
        {updateInfo && (
          <div className="text-sm text-gray-600">
            New version{" "}
            <span className="font-semibold text-gray-900">
              v{updateInfo.version}
            </span>{" "}
            is available
          </div>
        )}

        {!downloading && !installing && (
          <button
            onClick={handleDownload}
            className="w-full bg-brand-primary hover:bg-brand-tertiary text-white py-2 rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
          >
            <Download size={16} />
            Install
          </button>
        )}

        {downloading && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Downloading...</span>
              <span>
                {progress ? `${Math.round(progress.percent)}%` : "0%"}
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-primary transition-all duration-300"
                style={{ width: `${progress?.percent ?? 0}%` }}
              />
            </div>
            {progress && (
              <div className="text-xs text-gray-500 text-center">
                {formatBytes(progress.transferred)} /{" "}
                {formatBytes(progress.total)}
              </div>
            )}
          </div>
        )}

        {installing && (
          <div className="space-y-2">
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-brand-primary animate-pulse w-full" />
            </div>
            <p className="text-xs text-gray-500 text-center">
              Installing and restarting app...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}
