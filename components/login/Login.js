"use client";

import { useState } from "react";
import { useDrink } from "@/context/DrinkContext";
import styles from "./login.module.css";

export default function Login() {
  const { setLoginUser, setNowScreen } = useDrink();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    setSubmitting(true);
    try {
      const payload = {
        email,
        password,
      };

      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const jsonData = await response.json();

      if (response.ok && jsonData?.sortuser?.userId != null) {
        setLoginUser(jsonData.sortuser.userId);
        setNowScreen("HOMEMAIN");
      } else {
        alert(jsonData.error || "エラーが発生しました");
      }
    } catch (error) {
      console.error("Login error:", error);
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
              <label htmlFor="login-email" className={styles.labelBox}>
                メールアドレス
              </label>
              <input
                id="login-email"
                className={styles.inputBox}
                maxLength={50}
                name="email"
                type="email"
                required
                placeholder="sample@example.com"
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="login-password" className={styles.labelBox}>
                パスワード
              </label>
              <input
                id="login-password"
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
              {submitting ? "ログイン中..." : "ログイン"}
            </button>
          </form>

          <button
            type="button"
            className={styles.registerButton}
            onClick={() => {
              setNowScreen("REGISTER");
            }}
          >
            新規登録
          </button>
        </div>
      </main>
    </div>
  );
}