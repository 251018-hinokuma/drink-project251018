import { NextResponse } from "next/server";
import mongoose from "mongoose"; 

import { User } from "@/utils/schemaModels"; 
import connectDB from "@/utils/database";
export async function GET(request) {
  try {
    await connectDB();
    const userId = new URL(request.url).searchParams.get("userId");

 
    const searchFilter = { userId: Number(userId) };
    const user = await User.findOne(searchFilter);

    if (!user) {
      return NextResponse.json(
        { error: "ユーザーが見つかりませんでした (userId: 1)" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "GET request", user });
  } catch (error) {
    console.error("GET Error:", error);
    return NextResponse.json(
      { error: "ユーザー情報の取得に失敗しました", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  
  try {
    await connectDB();


    const body = await request.json();
    const { 
      drinkName, 
      drinkValue, 
      drinkCalorie 
    } = body;

    
    const newRecord = {
      drinkRecordId: new mongoose.Types.ObjectId().toString(),
      drinkId: new mongoose.Types.ObjectId().toString(),
      drinkName: drinkName || "未設定の飲料",
      drinkValue: String(drinkValue || 0),
      drinkCalorie: String(drinkCalorie || 0),
      drinkDate: new Date(),
    };
    const userId = new URL(request.url).searchParams.get("userId");
    const searchFilter = { userId: Number(userId) };


    const updatedUser = await User.findOneAndUpdate(
      searchFilter,
      {
        $push: { drinkrecord: newRecord },
      },
      { new: true } 
    );


    if (!updatedUser) {
      return NextResponse.json(
        { error: "ユーザーが見つかりませんでした (userId: 1 のデータが必要です)" },
        { status: 404 }
      );
    }


    return NextResponse.json({
      message: "記録を追加しました",
      record: newRecord,
      user: updatedUser,
    });

  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "サーバーエラーが発生しました", details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    delete body._id;
    delete body.__v;

    await connectDB();
    const userId = new URL(request.url).searchParams.get("userId");
    const searchFilter = { userId: Number(userId) };
    const updatedUser = await User.findOneAndUpdate(
      searchFilter,
      { $set: body },
      { new: true, runValidators: true, upsert: true }
    );

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    return NextResponse.json(
      { message: "更新失敗", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { deleteuserId, deleterecordId } = body;

    const searchFilter = { userId: Number(deleteuserId) };
    const updatedUser = await User.findOneAndUpdate(
      searchFilter,
      {
        $pull: {
          drinkrecord: {
            $or: [
              { drinkRecordId: String(deleterecordId) },
              ...(mongoose.Types.ObjectId.isValid(deleterecordId)
                ? [{ _id: deleterecordId }]
                : []),
            ],
          },
        },
      },
      { new: true }
    );

    if (!updatedUser) {
      return NextResponse.json(
        { error: "ユーザーが見つかりませんでした" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "レコードを削除しました",
      user: updatedUser,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "削除処理中にサーバーエラーが発生しました", details: error.message },
      { status: 500 }
    );
  }
}

