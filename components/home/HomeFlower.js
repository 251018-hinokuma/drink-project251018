"use client";

import { useState } from "react";
import { useDrink } from "@/context/DrinkContext";
import { getuseUI } from "@/lib/functions";
import styles from "./HomeFlower.module.css";
import Footer from "@/components/footer/Footer";
import {
  isImageSource,
  useCurrentTime,
  getHomeDerivedState,
  TransparentImage,
  UIAsset,
  WeatherDebugPanel,
} from "./HomeShared";

export default function HomeFlower() {
  const {
    user,
    setNowScreen,
    timerCount,
    calculatedTimer,
    userProgress,
    weatherData,
    address,
    UI,
    loading,
  } = useDrink();

  const now = useCurrentTime(10000);
  const [debugWeather, setDebugWeather] = useState(null);

  if (loading || !user) {
    return (
      <div className={styles.loadingScreen}>ユーザー情報を読み込み中...</div>
    );
  }

  const useUI = getuseUI(UI, user.userUI);

  if (!useUI) {
    return <div className={styles.loadingScreen}>UI設定を読み込み中...</div>;
  }

  const {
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
  } = getHomeDerivedState({
    now,
    user,
    useUI,
    styles,
    timerCount,
    calculatedTimer,
    userProgress,
    weatherData,
    debugWeather,
  });

  return (
    <div className={styles.wrapper}>
      <main
        className={`${styles.stage} ${isDay ? styles.daySky : styles.nightSky} ${currentProgressClass}`}
        style={stageBackgroundStyle}
      >
        <header className={styles.topHeaderBar}>
          <div className={styles.topUserName}>{user.userName}</div>

          <div className={styles.topLocationBadge}>
            {address?.state || address?.city
              ? `${address.state || ""}${address.city || ""}`
              : "現在地取得中..."}
          </div>

          <div className={styles.topTimerRange}>{timerRangeText}</div>
        </header>

        <div
          className={`${styles.celestialBody} ${
            isDay ? styles.sunBody : styles.moonBody
          }`}
          style={{
            left: `${celestialLeft}%`,
            top: `${celestialTop}px`,
          }}
        >
          <UIAsset
            src={isDay ? useUI.DayUI : useUI.NightUI}
            alt={isDay ? "太陽" : "月"}
            fallbackText=""
            imgClassName={styles.celestialBgImg}
          />
        </div>

        {isClearSky && isDay && (
          <div
            className={styles.sunRaysOverlay}
            style={{
              left: `${celestialLeft}%`,
              top: `${celestialTop}px`,
            }}
            aria-hidden="true"
          >
            <span className={styles.rayLeft} />
            <span className={styles.rayBottomLeft} />
            <span className={styles.rayBottom} />
            <span className={styles.rayBottomRight} />
            <span className={styles.rayRight} />
          </div>
        )}

        {hasWeatherVisual && (
          <div
            className={`${styles.weatherZone} ${isFog ? styles.fogWeather : ""}`}
          >
            <div className={styles.cloudBox}>
              <UIAsset
                src={weatherAsset}
                alt={currentWeather}
                fallbackText={currentWeather}
                className={styles.cloudFallback}
                imgClassName={styles.weatherImg}
              />
            </div>
          </div>
        )}

        <div
          className={styles.celestialInfoWrapper}
          style={{
            left: `${celestialLeft}%`,
            top: `${celestialTop}px`,
          }}
        >
          <div className={styles.celestialInfo}>
            <div className={styles.clockText}>{formattedTime}</div>
            <div className={styles.weatherMetrics}>
              <div>
                温度{" "}
                {weatherData?.temperature != null
                  ? `${weatherData.temperature}°C`
                  : "--°C"}
              </div>
              <div>
                湿度{" "}
                {weatherData?.humidity != null
                  ? `${weatherData.humidity}%`
                  : "--%"}
              </div>
            </div>
          </div>
        </div>

        <div className={styles.timerZone}>
          <div
            className={styles.timerRing}
            style={{ "--timer-deg": `${timerPercent * 3.6}deg` }}
          >
            <div className={styles.timerInner}>
              <UIAsset
                src={useUI.TimerUI}
                alt="タイマー"
                fallbackText="タイマー"
                className={styles.timerLabel}
                imgClassName={styles.timerIconImg}
              />
              <span className={styles.timerPercent}>{timerPercent}%</span>
            </div>
          </div>
          <span className={styles.timerSubText}>
            {timerCount}/{calculatedTimer}秒
          </span>
        </div>

        <div className={styles.centerFlowerZone}>
          <div
            className={`${styles.flowerWrapper} ${
              isWiltedOrStressed ? styles.flowerWilted : styles.flowerHealthy
            }`}
          >
            <UIAsset
              src={currentMainAsset}
              alt={`状態段階 ${safeProgressIndex}`}
              fallbackText={`${useUI.UIName || "花"} ${safeProgressIndex + 1}段階`}
              className={styles.flowerFallback}
              imgClassName={styles.flowerImg}
            />
          </div>

          <div className={styles.stemLine} aria-hidden="true" />
        </div>

        <div className={styles.bottomWateringZone}>
          <div className={styles.leafLeft} aria-hidden="true" />
          <div className={styles.leafRight} aria-hidden="true" />
          <button
            type="button"
            onClick={() => setNowScreen("DRINKING")}
            className={styles.wateringButton}
          >
            {isImageSource(useUI.DrinkingUI) ? (
              <>
                <TransparentImage
                  src={useUI.DrinkingUI}
                  alt=""
                  aria-hidden="true"
                  className={styles.wateringIconImg}
                />
                <span className={styles.wateringLabel}>水分補給</span>
              </>
            ) : (
              <span className={styles.wateringFallbackText}>
                {useUI.DrinkingUI || "水分補給"}
              </span>
            )}
          </button>
        </div>

        <WeatherDebugPanel
          currentWeather={currentWeather}
          debugWeather={debugWeather}
          onSelectWeather={setDebugWeather}
        />

        <Footer />
      </main>
    </div>
  );
}