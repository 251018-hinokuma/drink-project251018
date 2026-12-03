"use client";

import { useState } from "react";
import { useDrink } from "@/context/DrinkContext";
import { getuseUI } from "@/lib/functions";
import styles from "./HomeAquarium.module.css";
import Footer from "@/components/footer/Footer";
import {
  isImageSource,
  useCurrentTime,
  getHomeDerivedState,
  TransparentImage,
  UIAsset,
  WeatherDebugPanel,
} from "./HomeShared";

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
    currentWeather,
    weatherAsset,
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

  const timerPeriodText = "00:00~00:00";

  const gaugeToneClass =
    safeProgressIndex >= 4
      ? styles.timerGaugeRed
      : safeProgressIndex === 3
      ? styles.timerGaugeYellow
      : styles.timerGaugeGreen;

  return (
    <div className={styles.wrapper}>
      <main
        className={`${styles.stage} ${
          isDay ? styles.daySky : styles.nightSky
        } ${currentProgressClass}`}
        style={stageBackgroundStyle}
      >
        {/* 水槽用：背景専用の水濁りレイヤー */}
        <div className={styles.waterBackOverlay} aria-hidden="true" />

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

            <div className={styles.topTimerRange}>{timerRangeText}</div>
          </header>

          {/* 上段：天気＋時刻＋電灯（空白なく密着） */}
          <div className={styles.topCluster}>
            <section className={styles.topSplitRow} aria-label="天気と時刻">
              <div
                className={`${styles.weatherZone} ${
                  isFog ? styles.fogWeather : ""
                }`}
              >
                {hasWeatherVisual && (
                  <div className={styles.cloudBox}>
                    <UIAsset
                      src={weatherAsset}
                      alt=""
                      fallbackText=""
                      className={styles.cloudFallback}
                      imgClassName={styles.weatherImg}
                    />
                  </div>
                )}
              </div>

              <div className={styles.celestialInfo}>
                <div className={styles.clockText} aria-label="現在時刻">
                  <span>{formattedTime}</span>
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
                    className={`${styles.timerGaugeFill} ${gaugeToneClass}`}
                    style={{ height: `${timerPercent}%` }}
                  />
                </div>
              </div>
              <UIAsset
                src={useUI.TimerUI}
                alt="タイマー"
                fallbackText="TMR"
                className={styles.timerLabel}
                imgClassName={styles.timerIconImg}
              />
              <span className={styles.timerPercent}>{timerPercent}%</span>
              <span className={styles.timerSubText}>
                {timerCount}/{calculatedTimer}秒
              </span>
            </div>

            <div className={styles.centerColumn}>
              <div className={styles.centerFlowerZone}>
                <div
                  className={`${styles.flowerWrapper} ${
                    isWiltedOrStressed
                      ? styles.flowerWilted
                      : styles.flowerHealthy
                  }`}
                >
                  <UIAsset
                    src={currentMainAsset}
                    alt={`魚の状態段階 ${safeProgressIndex}`}
                    fallbackText={`${useUI.UIName || "水槽"} ${
                      safeProgressIndex + 1
                    }段階`}
                    className={styles.flowerFallback}
                    imgClassName={styles.flowerImg}
                  />
                </div>
              </div>

              <div className={styles.bottomWateringZone}>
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
            </div>
          </section>

          <WeatherDebugPanel
            currentWeather={currentWeather}
            debugWeather={debugWeather}
            onSelectWeather={setDebugWeather}
          />

          <div className={styles.footerSlot}>
            <Footer />
          </div>
        </div>
      </main>
    </div>
  );
}