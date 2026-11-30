
import { NextResponse } from "next/server";
import mongoose from "mongoose"; 
import { User } from "@/utils/schemaModels"; // ★ シードデータと同じ正しいモデル名を使用
import connectDB from "@/utils/database";
export async function  POST(request) {
    try{
       await connectDB()
    const body = await request.json();
    const { 
      email,
      password   
    } = body;

    const searchFilter = { userEmail: email };
    const sortuser = await User.findOne(searchFilter);
    if (!sortuser) {
      return NextResponse.json(
        { error: "パスワードまたはメールアドレスが正しくありません" },
        { status: 404 }
      );
    }
     if(String(sortuser.userPass)===String(password)){
        return NextResponse.json({ message: "GET request", sortuser })
    }else{
        return NextResponse.json(
        { error: "パスワードまたはメールアドレスが正しくありません" },
        { status: 404 }
      );
    }
    }catch (error) {
    console.error("GET Error:", error);
    return NextResponse.json(
      { error: "ログインに失敗しました", details: error.message },
      { status: 500 }
    );
  }
    
}