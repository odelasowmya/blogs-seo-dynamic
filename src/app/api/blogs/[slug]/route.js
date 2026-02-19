import { NextResponse } from "next/server";
import { getDocs, collection, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function GET(req, { params }) {
  try {
    const { slug } = params;

    const q = query(
      collection(db, "blogs"),
      where("slug", "==", slug)
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return NextResponse.json(
        { success: false, message: "Blog not found" },
        { status: 404 }
      );
    }

    const doc = snapshot.docs[0];
    const blog = { id: doc.id, ...doc.data() };

    return NextResponse.json({ success: true, data: blog });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
