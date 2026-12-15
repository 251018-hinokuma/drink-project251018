
import { NextResponse } from "next/server";
import mongoose from "mongoose"; 
import { User } from "@/utils/schemaModels"; // ★ シードデータと同じ正しいモデル名を使用
import connectDB from "@/utils/database";

async function generateUniqueUserId(min = 100000, max = 99999999, maxRetries = 20) {
  for (let i = 0; i < maxRetries; i++) {
    const candidateId = Math.floor(Math.random() * (max - min + 1)) + min;
    const exists = await User.exists({ userId: candidateId });
    if (!exists) {
      return candidateId;
    }
  }
  throw new Error("未使用のuserIdを生成できませんでした");
}
export async function  POST(request) {
    try{
       await connectDB()
       const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const existingEmail = await User.findOne({ userEmail: email });
    if (existingEmail) {
      return NextResponse.json(
        { error: "このメールアドレスはすでに登録されています" },
        { status: 409 }
      );
    }
    const userId = await generateUniqueUserId();
    const createdUser= await User.create({
        userId:userId,
        userName: name,
        userEmail: email,
        userPass: password,
        userTimer: 60,
        userTemperSetting: true,
        userProgress: 0,
        userposition: "Tokyo",
        userUI:1,
        userStartTimer:new Date("2026-10-23T09:00:00+09:00"),
        userEndTimer:new Date("2026-10-23T20:00:00+09:00"),
    })

    return NextResponse.json(
      
      { message: "ユーザー登録が完了しました", user: createdUser },
      { status: 201 }
    );
    }catch (error) {
    return NextResponse.json(
      { error: "ユーザー登録に失敗しました", details: error.message },
      { status: 500 }
    );
  }
    
}