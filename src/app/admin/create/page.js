"use client";

import { useState } from "react";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";

// Initialize Firebase
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default function CreateBlogPage() {
  const [form, setForm] = useState({
    title: "",
    slug: "",
    description: "",
    content: "",
    metaTitle: "",
    metaDescription: "",
    keywords: "",
    coverImage: null
  });

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function generateSlug(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
  }

  function handleTitleChange(e) {
    const title = e.target.value;
    setForm(prev => ({
      ...prev,
      title,
      slug: generateSlug(title),
      metaTitle: title
    }));
  }

  async function uploadImage(file) {
    try {
      setUploading(true);
      
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'blog_images');
      formData.append('folder', 'blog-images');
      
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error?.message || 'Upload failed');
      }
      
      setImageUrl(data.secure_url);
      setForm(prev => ({ ...prev, coverImage: data.secure_url }));
      
    } catch (error) {
      console.error("Image upload failed:", error);
      alert(`Image upload failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const blogData = {
        title: form.title,
        slug: form.slug,
        description: form.description || '',
        content: form.content,
        coverImage: form.coverImage,
        metaTitle: form.metaTitle || form.title,
        metaDescription: form.metaDescription || form.description?.substring(0, 160) || '',
        keywords: form.keywords ? form.keywords.split(',').map(k => k.trim()) : [],
        published: true,
        author: 'Admin',
      };

      // Save directly to Firestore
      const docRef = await addDoc(collection(db, "blogs"), {
        ...blogData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      console.log('Blog created with ID:', docRef.id);
      
      // Redirect to the new blog post
      window.location.href = `/blog/${form.slug}`;
      
    } catch (error) {
      console.error('Error creating blog post:', error);
      setError(error.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Create New Blog</h1>

      <form onSubmit={handleSubmit} className="grid gap-4">

        <input
          name="title"
          placeholder="Title"
          value={form.title}
          onChange={handleTitleChange}
          className="border p-3 rounded"
        />

        <input
          name="slug"
          placeholder="Slug"
          value={form.slug}
          onChange={handleChange}
          className="border p-3 rounded"
        />

        <textarea
          name="description"
          placeholder="Short Description"
          value={form.description}
          onChange={handleChange}
          className="border p-3 rounded"
        />

        <textarea
          name="content"
          placeholder="Blog Content (Markdown supported)"
          value={form.content}
          onChange={handleChange}
          className="border p-3 rounded h-40"
        />

        <input
          name="metaTitle"
          placeholder="Meta Title"
          value={form.metaTitle}
          onChange={handleChange}
          className="border p-3 rounded"
        />

        <textarea
          name="metaDescription"
          placeholder="Meta Description"
          value={form.metaDescription}
          onChange={handleChange}
          className="border p-3 rounded"
        />

        <input
          name="keywords"
          placeholder="Keywords (comma separated)"
          value={form.keywords}
          onChange={handleChange}
          className="border p-3 rounded"
        />

        <input
          type="file"
          accept="image/*"
          onChange={(e) => uploadImage(e.target.files[0])}
        />

        {uploading && <p className="text-sm text-blue-500">Uploading image...</p>}

        {imageUrl && (
          <img
            src={imageUrl}
            alt="Preview"
            className="w-40 mt-2 rounded"
          />
        )}

        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4" role="alert">
            <p>{error}</p>
          </div>
        )}
        
        <button
          type="submit"
          disabled={uploading || submitting}
          className={`bg-black text-white p-3 rounded hover:bg-gray-800 ${(uploading || submitting) ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {submitting ? 'Publishing...' : 'Publish Blog'}
        </button>

      </form>
    </main>
  );
}
