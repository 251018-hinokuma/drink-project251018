"use client";

import { useDrink } from "@/context/DrinkContext";
import { searchDrinkDate, sortSearchDrinkDate } from "@/lib/functions";
import Header from "@/components/header/Header";
import styles from "./RecordDateInfoMain.module.css";
import Footer from "@/components/footer/Footer";

export default function RecordDateInfoMain() {
  // 💡 setUser, setNowScreen も取り出す
  const { user, setUser, searchDate, setNowScreen } = useDrink();

  if (!user) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.loadingScreen}>ユーザー情報を読み込み中...</div>
      </div>
    );
  }

  const searchDrinkInfo = searchDrinkDate(user, searchDate);
  const searchDrinkInfoList = sortSearchDrinkDate(searchDrinkInfo);
  const sumcalorie = (searchDrinkInfoList || []).reduce(
    (sum, item) => sum + (Number(item.drinkCalorie) || 0),
    0
  );
  const sumvalue = (searchDrinkInfoList || []).reduce(
    (sum, item) => sum + (Number(item.drinkValue) || 0),
    0
  );

  // "2026-10-23" を "2026/10/23" 表記に整形
  const formattedDate = searchDate
    ? String(searchDate).replace(/-/g, "/")
    : "日付未選択";

  const handleSubmit = async (recordId) => {
    if (!recordId) {
      alert("削除対象のIDが見つかりません");
      return;
    }
    if (!confirm("この記録を削除しますか？")) return;

    try {
      const payload = {
        deleteuserId: user?.userId || 1,
        deleterecordId: recordId,
      };
      // 💡 スラッシュを1つに修正 (/api/user)
      const response = await fetch("/api/user", {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const errorText = await response.text();
        console.error("サーバーエラー詳細:", errorText);
        alert(`サーバーエラーが発生しました (${response.status})`);
        return;
      }

      const jsonData = await response.json();

      if (response.ok) {
        if (jsonData.user && setUser) {
          setUser(jsonData.user);
        }
        alert(jsonData.message || "記録を削除しました");
        if (setNowScreen) {
          setNowScreen("RECORDDATE");
        }
      } else {
        alert(jsonData.error || "エラーが発生しました");
      }
    } catch (error) {
      console.error("送信エラー:", error);
      alert("送信に失敗しました");
    }
  };

  return (
    <div className={styles.wrapper}>
      <main className={styles.stage}>
        <Header />

        <div className={styles.content}>
          <section className={styles.recordBox} aria-label="日別記録詳細">
            {/* 上段：日付ヘッダー */}
            <div className={styles.dateHeader}>
              {formattedDate}
              <br /> 飲料量:{sumvalue}mL
              <br /> 合計カロリー:{sumcalorie}cal
            </div>

            {/* 中段：縦4段カードの横スクロールリスト */}
            {searchDrinkInfoList && searchDrinkInfoList.length > 0 ? (
              <div className={styles.cardList}>
                {searchDrinkInfoList.map((list) => {
                  const timeStr = new Date(list.drinkDate).toLocaleTimeString(
                    "ja-JP",
                    { hour: "2-digit", minute: "2-digit" }
                  );

                  return (
                    <article
                      key={list.drinkRecordId || list._id}
                      className={styles.recordCard}
                    >
                      <div className={styles.cardCell}>{timeStr}</div>
                      <div
                        className={`${styles.cardCell} ${styles.drinkNameCell}`}
                      >
                        {list.drinkName}
                      </div>
                      <div className={styles.cardCell}>{list.drinkValue} ml</div>
                      <div className={styles.cardCell}>
                        {list.drinkCalorie} kcal
                      </div>
                      <button
                        type="button"
                        className={styles.deleteButton}
                        onClick={() => {
                          // 💡 list.recordId ではなく drinkRecordId（または _id）を渡す
                          handleSubmit(list.drinkRecordId || list._id);
                        }}
                      >
                        削除
                      </button>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className={styles.emptyState}>
                この日の記録はありません。
              </div>
            )}
          </section>
        </div>
        <Footer />
      </main>
    </div>
  );
}