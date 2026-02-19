import { collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc, query, orderBy, where, Timestamp } from 'firebase/firestore';
import { db } from './firebase';

export const getAllBlogPosts = async () => {
  const q = query(collection(db, 'posts'), orderBy('publishedAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    publishedAt: doc.data().publishedAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  }));
};

export const getBlogPostBySlug = async (slug) => {
  const q = query(collection(db, 'posts'), where('slug', '==', slug));
  const querySnapshot = await getDocs(q);
  
  if (querySnapshot.empty) {
    return null;
  }
  
  const doc = querySnapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
    publishedAt: doc.data().publishedAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  };
};

export const createBlogPost = async (postData) => {
  const now = new Date();
  const postWithTimestamps = {
    ...postData,
    publishedAt: now,
    updatedAt: now,
  };
  
  const docRef = await addDoc(collection(db, 'posts'), postWithTimestamps);
  return docRef.id;
};

export const updateBlogPost = async (id, postData) => {
  const postRef = doc(db, 'posts', id);
  await updateDoc(postRef, {
    ...postData,
    updatedAt: new Date(),
  });
};

export const deleteBlogPost = async (id) => {
  const postRef = doc(db, 'posts', id);
  await deleteDoc(postRef);
};
