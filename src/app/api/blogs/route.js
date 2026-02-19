import { NextResponse } from "next/server";
import { collection, addDoc, serverTimestamp, getFirestore } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function POST(request) {
  try {
    console.log("1. Starting POST /api/blogs");
    const body = await request.json();
    console.log("2. Request body:", JSON.stringify(body, null, 2));
    
    if (!body.title || !body.slug) {
      console.log("3. Validation failed: Missing title or slug");
      return NextResponse.json(
        { error: "Title and slug are required" },
        { status: 400 }
      );
    }

    console.log("4. Attempting to add document to Firestore...");
    console.log("4.1 Database instance:", db ? "Connected" : "Not connected");
    
    // Verify collection exists
    const blogsRef = collection(db, "blogs");
    console.log("4.2 Collection reference created");
    
    const docData = {
      ...body,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    console.log("4.3 Document data prepared:", JSON.stringify(docData, null, 2));
    
    const docRef = await addDoc(blogsRef, docData);
    console.log("5. Document added successfully with ID:", docRef.id);

    return NextResponse.json({
      success: true,
      id: docRef.id,
      slug: body.slug
    });

  } catch (error) {
    console.error("6. Error in POST /api/blogs:", {
      message: error.message,
      stack: error.stack,
      name: error.name,
      code: error.code,
      errorInfo: error.errorInfo,
      errorCode: error.code,
      errorMessage: error.message
    });
    
    return NextResponse.json(
      { 
        error: "Failed to create blog post",
        // Include more details in development
        ...(process.env.NODE_ENV !== 'production' && {
          message: error.message,
          code: error.code,
          stack: error.stack
        })
      },
      { status: 500 }
    );
  }
}
