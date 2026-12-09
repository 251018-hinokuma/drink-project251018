"use client";

import { useEffect, useState } from "react";
import { useDrink } from "@/context/DrinkContext";
import { getuseUI } from "@/lib/functions";
import styles from "./HomeAquarium.module.css";
import Footer from "@/components/footer/Footer";

function getWaterTurbidityClass(userProgress) {
  switch (userProgress) {
    case 1:
      return styles.waterTurbidity1;
    case 2:
      return styles.waterTurbidity2;
    case 3:
      return styles.waterTurbidity3;
    case 4:
      return styles.waterTurbidity4;
    case 0:
    default:
      return styles.waterTurbidity0;
  }
}

export default function HomeAquarium() {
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
  const [gaugeColorClass, setGaugeColorClass] = useState("");

  useEffect(() => {
    if (!calculatedTimer || calculatedTimer <= 0) {
      setTimerPercent(0);
      return;
    }
    setTimerPercent(Math.floor(Math.min((timerCount / calculatedTimer) * 100, 100)));
  }, [timerCount, calculatedTimer]);

  useEffect(() => {
    const hours = new Date(nowDate).getHours();
    setIsDay(hours >= 6 && hours < 18);
  }, [nowDate]);

  useEffect(() => {
    const activeUI = UI && user ? getuseUI(UI, user.userUI) : null;
    if (!activeUI) return;

    switch (weatherData?.weather) {
      case "快晴":
        setUseImageURL(activeUI.WeatherUI_0);
        break;
      case "晴れ":
        setUseImageURL(activeUI.WeatherUI_1);
        break;
      case "曇り":
        setUseImageURL(activeUI.WeatherUI_2);
        break;
      case "霧":
        setUseImageURL(activeUI.WeatherUI_3);
        break;
      case "雨":
        setUseImageURL(activeUI.WeatherUI_4);
        break;
      case "雪":
        setUseImageURL(activeUI.WeatherUI_5);
        break;
      case "にわか雨":
        setUseImageURL(activeUI.WeatherUI_6);
        break;
      case "雷雨":
        setUseImageURL(activeUI.WeatherUI_7);
        break;
      default:
        setUseImageURL(activeUI.WeatherUI_1);
        break;
    }
  }, [weatherData, UI, user]);

  useEffect(() => {
    userProgress === 3
      ? setGaugeColorClass(styles.timerGaugeYellow)
      : userProgress === 4
      ? setGaugeColorClass(styles.timerGaugeRed)
      : setGaugeColorClass(styles.timerGaugeGreen);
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

  const turbidityClass = getWaterTurbidityClass(userProgress);

  return (
    <div className={styles.wrapper}>
      <main
        className={`${styles.stage} ${
          isDay ? styles.daySky : styles.nightSky
        } `}
      >
        {/* 水槽用：背景専用の水濁りレイヤー */}
        <div
          className={`${styles.waterBackOverlay} ${turbidityClass}`}
          aria-hidden="true"
        />

        {/* 水槽用：下から上へ昇る気泡アニメーション */}
        <div className={styles.aquariumBubbles} aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>

        <div className={styles.aquariumLayout}>
          {/* 最上部：左（ユーザー名）・中央（住所）・右（開始時刻終了時刻） */}
          <header className={styles.topHeaderBar}>
            <div className={styles.topUserName}>{user.userName}</div>

            <div className={styles.topLocationBadge}>
              {address?.state || address?.city
                ? `${address.state || ""}${address.city || ""}`
                : "現在地取得中..."}
            </div>

            <div className={styles.topTimerRange}>
              {new Date(user.userStartTimer).getHours()}:
              {new Date(user.userStartTimer).getMinutes().toString().padStart(2, "0")}~
              {new Date(user.userEndTimer).getHours()}:
              {new Date(user.userEndTimer).getMinutes().toString().padStart(2, "0")}
            </div>
          </header>

          {/* 上段：天気＋時刻＋電灯（空白なく密着） */}
          <div className={styles.topCluster}>
            <section className={styles.topSplitRow} aria-label="天気と時刻">
              <div
                className={`${styles.weatherZone} ${
                  isDay ? styles.weatherDay : styles.weatherNight
                }`}
              >
                {useImageURL && (
                  <div className={styles.cloudBox}>
                    <img
                      src={useImageURL}
                      alt=""
                      className={styles.cloudFallback}
                    />
                  </div>
                )}
              </div>

              <div className={styles.celestialInfo}>
                <div className={styles.clockText} aria-label="現在時刻">
                  <span>
                    {new Date(nowDate).getHours()}:
                    {new Date(nowDate).getMinutes().toString().padStart(2, "0")}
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
            </section>

            {/* 電灯バー：文字なし・下部へ光が出る表現 */}
            <div
              className={`${styles.lampBar} ${
                isDay ? styles.lampBright : styles.lampDark
              }`}
              role="status"
              aria-label={isDay ? "電灯：明るい光" : "電灯：暗い光"}
            >
              <span className={styles.lampLightBeam} aria-hidden="true" />
              <span className={styles.lampCore} aria-hidden="true" />
              <span className={styles.lampLightBeam} aria-hidden="true" />
            </div>
          </div>

          {/* 下部メイン：左に下から上へ増える縦ゲージ、中央に魚、下部に水分補給 */}
          <section className={styles.tankBodyRow} aria-label="水槽とタイマー">
            <div className={styles.timerZone}>
              <div className={styles.timerRing} aria-label="タイマーゲージ">
                <div className={styles.timerInner}>
                  <div
                    className={`${styles.timerGaugeFill} ${gaugeColorClass}`}
                    style={{
                      height: `${
                        userProgress == 3
                          ? "150%"
                          : userProgress == 4
                          ? "200%"
                          : `${timerPercent}%`
                      }`,
                    }}
                  />
                </div>
              </div>
              {/* <img
                src={useUI.TimerUI}
                alt="タイマー"
                className={styles.timerLabel}
              /> */}
              <span className={styles.timerLabel}>タイマー</span>
              <span className={styles.timerPercent}>{userProgress==3?"150":userProgress==4?"200":`${timerPercent}`}%</span>
              <span className={styles.timerSubText}>
                {timerCount}/{calculatedTimer}秒
              </span>
            </div>

            <div className={styles.centerColumn}>
              <div className={styles.centerFlowerZone}>
                <div className={styles.flowerWrapper}>
                  <img
                    src={useUI.ProgressUI_0}
                    alt="魚の状態段階 "
                    className={styles.flowerFallback}
                  />
                </div>
              </div>

            <div className={styles.bottomWateringZone}>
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
                  <span className={styles.wateringLabel}>水分補給</span>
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