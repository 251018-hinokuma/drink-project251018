"use client";

import { useEffect, useState } from "react";
import { useDrink } from "@/context/DrinkContext";
import { getuseUI } from "@/lib/functions";
import styles from "./HomeFlower.module.css";
import Footer from "@/components/footer/Footer";

function toSafeDate(value) {
  if (!value) return new Date();
  const parsed = value instanceof Date ? value : new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function calcCelestialLeft(safeNowDate, isDay) {
  const currentMinutes = safeNowDate.getHours() * 60 + safeNowDate.getMinutes();

  if (isDay) {
    const startMinutes = 6 * 60;
    const noonMinutes = 12 * 60;
    const endMinutes = 18 * 60;

    if (currentMinutes <= noonMinutes) {
      const ratio = Math.max(
        0,
        Math.min(1, (currentMinutes - startMinutes) / (noonMinutes - startMinutes))
      );
      return 15 + ratio * 35;
    }

    const ratio = Math.max(
      0,
      Math.min(1, (currentMinutes - noonMinutes) / (endMinutes - noonMinutes))
    );
    return 50 + ratio * 35;
  }

  const nightMinutes =
    currentMinutes >= 18 * 60 ? currentMinutes : currentMinutes + 24 * 60;
  const nightStart = 18 * 60;
  const midnight = 24 * 60;
  const nightEnd = 30 * 60;

  if (nightMinutes <= midnight) {
    const ratio = Math.max(
      0,
      Math.min(1, (nightMinutes - nightStart) / (midnight - nightStart))
    );
    return 15 + ratio * 35;
  }

  const ratio = Math.max(
    0,
    Math.min(1, (nightMinutes - midnight) / (nightEnd - midnight))
  );
  return 50 + ratio * 35;
}

function getProgressImage(useUI, userProgress) {
  switch (userProgress) {
    case 0:
      return useUI.ProgressUI_0;
    case 1:
      return useUI.ProgressUI_1;
    case 2:
      return useUI.ProgressUI_2;
    case 3:
      return useUI.ProgressUI_3;
    case 4:
      return useUI.ProgressUI_4;
    default:
      return useUI.ProgressUI_0;
  }
}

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
    nowDate,
  } = useDrink();

  const [timerPercent, setTimerPercent] = useState(0);
  const [isDay, setIsDay] = useState(true);
  const [useImageURL, setUseImageURL] = useState(null);
  const [gaugeColorClass, setGaugeColorClass] = useState(styles.timerGaugeGreen);

  useEffect(() => {
    if (!calculatedTimer || calculatedTimer <= 0) {
      setTimerPercent(0);
      return;
    }
    const percent = Math.floor((timerCount / calculatedTimer) * 100);
    setTimerPercent(Math.min(Math.max(percent, 0), 100));
  }, [timerCount, calculatedTimer]);

  useEffect(() => {
    const hours = toSafeDate(nowDate).getHours();
    setIsDay(hours >= 6 && hours < 18);
  }, [nowDate]);

  useEffect(() => {
    const useUI = UI && user ? getuseUI(UI, user.userUI) : null;
    if (!useUI) return;

    switch (weatherData?.weather) {
      case "快晴":
        setUseImageURL(useUI.WeatherUI_0);
        break;
      case "晴れ":
        setUseImageURL(useUI.WeatherUI_1);
        break;
      case "曇り":
        setUseImageURL(useUI.WeatherUI_2);
        break;
      case "霧":
        setUseImageURL(useUI.WeatherUI_3);
        break;
      case "雨":
        setUseImageURL(useUI.WeatherUI_4);
        break;
      case "雪":
        setUseImageURL(useUI.WeatherUI_5);
        break;
      case "にわか雨":
        setUseImageURL(useUI.WeatherUI_6);
        break;
      case "雷雨":
        setUseImageURL(useUI.WeatherUI_7);
        break;
      default:
        setUseImageURL(useUI.WeatherUI_1);
        break;
    }
  }, [weatherData, UI, user]);

  useEffect(() => {
    if (userProgress === 3) {
      setGaugeColorClass(styles.timerGaugeYellow);
    } else if (userProgress === 4) {
      setGaugeColorClass(styles.timerGaugeRed);
    } else {
      setGaugeColorClass(styles.timerGaugeGreen);
    }
  }, [userProgress]);

  if (loading || !user) {
    return (
      <div className={styles.loadingScreen}>ユーザー情報を読み込み中...</div>
    );
  }

  const useUI = getuseUI(UI, user.userUI);

  if (!useUI) {
    return <div className={styles.loadingScreen}>UI設定を読み込み中...</div>;
  }

  const safeNowDate = toSafeDate(nowDate);
  const startDate = toSafeDate(user.userStartTimer);
  const endDate = toSafeDate(user.userEndTimer);
  const celestialLeft = calcCelestialLeft(safeNowDate, isDay);
  const isClearSky = weatherData?.weather === "快晴";
  const isWiltedOrStressed = userProgress === 3 || userProgress === 4;

  return (
    <div className={styles.wrapper}>
      <main
        className={`${styles.stage} ${
          isDay ? styles.daySky : styles.nightSky
        }`}
      >

        <div className={styles.waterBackOverlay} aria-hidden="true" />


        <div className={styles.aquariumBubbles} aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>

        <div className={styles.aquariumLayout}>
      
          <header className={styles.topHeaderBar}>
            <div className={styles.topUserName}>{user.userName}</div>

            <div className={styles.topLocationBadge}>
              {address?.state || address?.city
                ? `${address.state || ""}${address.city || ""}`
                : "現在地取得中..."}
            </div>

            <div className={styles.topTimerRange}>
              {startDate.getHours()}:
              {startDate.getMinutes().toString().padStart(2, "0")}~
              {endDate.getHours()}:
              {endDate.getMinutes().toString().padStart(2, "0")}
            </div>
          </header>

    
          <div className={styles.topCluster}>
            <section className={styles.topSplitRow} aria-label="天気と時刻">
    
              <div
                className={`${styles.celestialBody} ${
                  isDay ? styles.sunBody : styles.moonBody
                }`}
                style={{ left: `${celestialLeft}%` }}
                aria-label={isDay ? "太陽" : "月"}
              />

     
              {isDay && isClearSky && (
                <div
                  className={styles.sunRaysOverlay}
                  style={{ left: `${celestialLeft}%` }}
                  aria-hidden="true"
                >
                  <span className={styles.rayLeft} />
                  <span className={styles.rayBottomLeft} />
                  <span className={styles.rayBottom} />
                  <span className={styles.rayBottomRight} />
                  <span className={styles.rayRight} />
                </div>
              )}

  
              {useImageURL && (
                <div
                  className={`${styles.weatherZone} ${
                    styles.weatherFullCover
                  } ${weatherData?.weather === "霧" ? styles.fogWeather : ""}`}
                >
                  <div className={styles.cloudBox}>
                    <img
                      src={useImageURL}
                      alt={weatherData?.weather || "天気"}
                      className={`${styles.weatherImg} ${styles.weatherCoverImg}`}
                    />
                  </div>
                </div>
              )}

        
              <div
                className={styles.celestialInfoWrapper}
                style={{ left: `${celestialLeft}%` }}
              >
                <div className={styles.celestialInfo}>
                  <div className={styles.clockText} aria-label="現在時刻">
                    <span>
                      {safeNowDate.getHours()}:
                      {safeNowDate.getMinutes().toString().padStart(2, "0")}
                    </span>
                  </div>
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
            </section>
          </div>

     
          <section className={styles.tankBodyRow} aria-label="花とタイマー">
            <div className={styles.timerZone}>
              <div
                className={`${styles.timerRing} ${gaugeColorClass}`}
                style={{ "--timer-deg": `${timerPercent * 3.6}deg` }}
                aria-label="タイマー"
              >
                <div className={styles.timerInner}>

                  <span className={styles.timerLabel}>タイマー</span>
                  
                  <span className={styles.timerPercent}>{userProgress==3?"150%":userProgress==4?"200%":`${timerPercent}%`}</span>
                </div>
              </div>
              <span className={styles.timerSubText}>
                {timerCount}/{calculatedTimer}秒
              </span>
            </div>

            <div className={styles.centerColumn}>
              <div className={styles.centerFlowerZone}>
                <div
                  className={`${styles.flowerWrapper} ${
                    isWiltedOrStressed ? styles.flowerWilted : styles.flowerHealthy
                  }`}
                >
                  <img
                    src={getProgressImage(useUI, userProgress)}
                    alt="花の状態段階"
                    className={styles.flowerImg}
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
                  {useUI.DrinkingUI ? (
                    <>
                      <img
                        src={useUI.DrinkingUI}
                        alt=""
                        aria-hidden="true"
                        className={styles.wateringIconImg}
                      />
                      <span className={styles.wateringLabel}>水分補給</span>
                    </>
                  ) : (
                    <span>{useUI.DrinkingUI || "水分補給"}</span>
                  )}
                </button>
              </div>
            </div>
          </section>

          <div className={styles.footerSlot}>
            <Footer />
          </div>
        </div>
      </main>
    </div>
  );
}