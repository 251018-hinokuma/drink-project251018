"use client";

import { useState } from "react";
import { useDrink } from "@/context/DrinkContext";
import styles from "./register.module.css";

export default function Register() {
  const { setNowScreen } = useDrink();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    setSubmitting(true);
    try {
      const payload = {
        email,
        password,
        name,
      };

      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const jsonData = await response.json();

      if (response.ok) {
        alert("登録が完了しました。");
        setNowScreen("LOGIN");
      } else {
        alert(jsonData.error || "エラーが発生しました");
      }
    } catch (error) {
      console.error("Register error:", error);
      alert(error?.message || "エラーが発生しました");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <div className={styles.card}>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.fieldGroup}>
              <label htmlFor="register-name" className={styles.labelBox}>
                ユーザー名
              </label>
              <input
                id="register-name"
                className={styles.inputBox}
                maxLength={50}
                name="name"
                type="text"
                required
                placeholder="入力欄"
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="register-email" className={styles.labelBox}>
                メールアドレス
              </label>
              <input
                id="register-email"
                className={styles.inputBox}
                maxLength={50}
                name="email"
                type="email"
                required
                placeholder="入力欄"
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="register-password" className={styles.labelBox}>
                パスワード
              </label>
              <input
                id="register-password"
                className={styles.inputBox}
                maxLength={50}
                name="password"
                type="password"
                required
                placeholder="入力欄"
              />
            </div>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={submitting}
            >
              {submitting ? "登録中..." : "新規登録"}
            </button>
          </form>

          <button
            type="button"
            className={styles.loginButton}
            onClick={() => {
              setNowScreen("LOGIN");
            }}
          >
            ログイン
          </button>
        </div>
      </main>
    </div>
  );
}