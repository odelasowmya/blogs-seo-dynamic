// export const dynamic = "force-dynamic";
// export const revalidate = 0;

// async function getBlogs() {
//   try {
//     // Direct import for server-side
//     const { getDocs, collection } = await import('firebase/firestore');
//     const { db } = await import('@/lib/firebase');
    
//     const snapshot = await getDocs(collection(db, "blogs"));
//     const blogs = snapshot.docs.map(doc => ({
//       id: doc.id,
//       ...doc.data()
//     }));

//     return blogs;
//   } catch (error) {
//     console.error('Failed to fetch blogs:', error);
//     return [];
//   }
// }

// export default async function HomePage() {
//   const blogs = await getBlogs();

//   return (
//     <main className="max-w-5xl mx-auto p-6">
//       <h1 className="text-3xl font-bold mb-6">Latest Blogs</h1>

//       {blogs.length === 0 && <p>No blogs found.</p>}

//       <div className="grid gap-6">
//         {blogs.map(blog => (
//           <a
//             key={blog.id}
//             href={`/blog/${blog.slug}`}
//             className="border p-4 rounded-lg hover:shadow-lg transition"
//           >
//             <h2 className="text-xl font-semibold">{blog.title}</h2>
//             <p className="text-gray-600 mt-2">{blog.description}</p>
//             <p className="text-sm text-gray-400 mt-1">
//               {new Date(blog.createdAt).toDateString()}
//             </p>
//           </a>
//         ))}
//       </div>
//     </main>
//   );
// }
"use client";

import { useEffect, useState } from "react";
import { getDocs, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function HomePage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const snapshot = await getDocs(collection(db, "blogs"));
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setBlogs(data);
      } catch (e) {
        console.error("Failed to fetch blogs", e);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  return (
    <main className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Latest Blogs</h1>

      {loading && <p>Loading...</p>}
      {!loading && blogs.length === 0 && <p>No blogs found.</p>}

      <div className="grid gap-6">
        {blogs.map((blog) => (
          <a
            key={blog.id}
            href={`/blog/${blog.slug}`}
            className="border p-4 rounded-lg hover:shadow-lg transition"
          >
            <h2 className="text-xl font-semibold">{blog.title}</h2>
            <p className="text-gray-600 mt-2">{blog.description}</p>
            <p className="text-sm text-gray-400 mt-1">
              {new Date(blog.createdAt?.seconds * 1000).toDateString()}
            </p>
          </a>
        ))}
      </div>
    </main>
  );
}