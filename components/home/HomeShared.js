"use client";

import { useState, useEffect } from "react";

export const DEBUG_WEATHERS = [
  "快晴",
  "晴れ",
  "曇り",
  "霧",
  "雨",
  "雪",
  "にわか雨",
  "雷雨",
];

export function isImageSource(value) {
  if (typeof value !== "string") return false;
  return (
    value.startsWith("/") ||
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:image")
  );
}

export function getWeatherAsset(useUI, weather) {
  if (!useUI) return undefined;

  switch (weather) {
    case "快晴":
      return useUI.WeatherUI_0;
    case "晴れ":
      return useUI.WeatherUI_1;
    case "曇り":
      return useUI.WeatherUI_2;
    case "霧":
      return useUI.WeatherUI_3;
    case "雨":
      return useUI.WeatherUI_4;
    case "雪":
      return useUI.WeatherUI_5;
    case "にわか雨":
      return useUI.WeatherUI_6;
    case "雷雨":
      return useUI.WeatherUI_7;
    default:
      return useUI.WeatherUI_1;
  }
}

export function formatTimeFromDate(value) {
  const date = new Date(value);
  return `${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes()
  ).padStart(2, "0")}`;
}

export function useCurrentTime(intervalMs = 10000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, intervalMs);
    return () => clearInterval(interval);
  }, [intervalMs]);

  return now;
}

export function getHomeDerivedState({
  now,
  user,
  useUI,
  styles,
  timerCount,
  calculatedTimer,
  userProgress,
  weatherData,
  debugWeather,
}) {
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const formattedTime = `${String(hours).padStart(2, "0")}:${String(
    minutes
  ).padStart(2, "0")}`;

  const isDay = hours >= 6 && hours < 18;
  const cycleHours = isDay
    ? hours - 6 + minutes / 60
    : (hours >= 18 ? hours - 18 : hours + 6) + minutes / 60;
  const cycleRatio = Math.min(1, Math.max(0, cycleHours / 12));

  const celestialLeft = 18 + cycleRatio * 64;
  const celestialTop = -75 + Math.pow((cycleRatio - 0.5) * 2, 2) * 35;

  const currentWeather = debugWeather ?? weatherData?.weather ?? "";
  const weatherAsset = getWeatherAsset(useUI, currentWeather);
  const isClearSky = currentWeather === "快晴";
  const isSunny = currentWeather === "晴れ"; 
  const isFog = currentWeather === "霧";
  const hasWeatherVisual = Boolean(currentWeather) && Boolean(weatherAsset);

  const progressAssets = [
    useUI.ProgressUI_0,
    useUI.ProgressUI_1,
    useUI.ProgressUI_2,
    useUI.ProgressUI_3,
    useUI.ProgressUI_4,
  ];
  const progressLevelClasses = [
    styles.progress0,
    styles.progress1,
    styles.progress2,
    styles.progress3,
    styles.progress4,
  ];

  const safeProgressIndex = Math.min(
    4,
    Math.max(0, Number(userProgress) || 0)
  );
  const currentMainAsset = progressAssets[safeProgressIndex];
  const currentProgressClass = progressLevelClasses[safeProgressIndex] || "";
  const isWiltedOrStressed = safeProgressIndex >= 3;

  const timerPercent =
    calculatedTimer > 0
      ? Math.min(
          100,
          Math.max(0, Math.round((timerCount / calculatedTimer) * 100))
        )
      : 0;

  const stageBackgroundStyle = isImageSource(useUI.StageUI)
    ? { backgroundImage: `url(${useUI.StageUI})` }
    : undefined;

  const timerRangeText =
    user?.userStartTimer && user?.userEndTimer
      ? `${formatTimeFromDate(user.userStartTimer)} ~ ${formatTimeFromDate(
          user.userEndTimer
        )}`
      : "時間未設定";

  return {
    formattedTime,
    isDay,
    celestialLeft,
    celestialTop,
    currentWeather,
    weatherAsset,
    isClearSky,
    isFog,
    hasWeatherVisual,
    safeProgressIndex,
    currentMainAsset,
    currentProgressClass,
    isWiltedOrStressed,
    timerPercent,
    stageBackgroundStyle,
    timerRangeText,
  };
}

export function TransparentImage({ src, alt, className, ...rest }) {
  const [processedSrc, setProcessedSrc] = useState(src);

  useEffect(() => {
    setProcessedSrc(src);
    if (!src || !isImageSource(src)) return;

    let isCancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
          const minChannel = Math.min(data[i], data[i + 1], data[i + 2]);
          if (minChannel >= 242) {
            data[i + 3] = 0;
          } else if (minChannel >= 220) {
            const ratio = (242 - minChannel) / 22;
            data[i + 3] = Math.round(data[i + 3] * ratio);
          }
        }
        ctx.putImageData(imageData, 0, 0);
        if (!isCancelled) {
          setProcessedSrc(canvas.toDataURL("image/png"));
        }
      } catch {
        if (!isCancelled) setProcessedSrc(src);
      }
    };
    img.onerror = () => {
      if (!isCancelled) setProcessedSrc(src);
    };
    img.src = src;

    return () => {
      isCancelled = true;
    };
  }, [src]);

  return <img src={processedSrc} alt={alt} className={className} {...rest} />;
}

export function UIAsset({ src, alt, fallbackText, className, imgClassName }) {
  if (isImageSource(src)) {
    return (
      <TransparentImage
        src={src}
        alt={alt}
        className={imgClassName || className}
      />
    );
  }
  return <span className={className}>{src || fallbackText}</span>;
}

export function WeatherDebugPanel({
  currentWeather,
  debugWeather,
  onSelectWeather,
}) {
  return (
    <div
      style={{
        position: "fixed",
        top: "12px",
        right: "12px",
        zIndex: 9999,
        display: "flex",
        flexWrap: "wrap",
        gap: "4px",
        maxWidth: "240px",
        padding: "6px",
        borderRadius: "8px",
        background: "rgba(0, 0, 0, 0.72)",
        color: "#fff",
        fontSize: "11px",
      }}
    >
      {DEBUG_WEATHERS.map((w) => (
        <button
          key={w}
          type="button"
          onClick={() => onSelectWeather(w)}
          style={{
            padding: "2px 6px",
            borderRadius: "4px",
            border: "none",
            cursor: "pointer",
            fontSize: "11px",
            background: currentWeather === w ? "#facc15" : "#374151",
            color: currentWeather === w ? "#111827" : "#fff",
            fontWeight: currentWeather === w ? "bold" : "normal",
          }}
        >
          {w}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onSelectWeather(null)}
        style={{
          padding: "2px 6px",
          borderRadius: "4px",
          border: "none",
          cursor: "pointer",
          fontSize: "11px",
          background: debugWeather === null ? "#2563eb" : "#4b5563",
          color: "#fff",
        }}
      >
        解除
      </button>
    </div>
  );
}