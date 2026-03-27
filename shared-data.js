import { db } from './firebase-init.js';
import { collection, addDoc, doc, updateDoc, deleteDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

// Add new document
export async function addDocument(collectionName, data) {
  await addDoc(collection(db, collectionName), data);
}

// Update document by id
export async function updateDocument(collectionName, id, data) {
  await updateDoc(doc(db, collectionName, id), data);
}

// Delete document by id
export async function deleteDocumentById(collectionName, id) {
  await deleteDoc(doc(db, collectionName, id));
}

// Real-time listener
export function listenCollection(collectionName, callback) {
  const colRef = collection(db, collectionName);
  onSnapshot(colRef, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(data);
  });
}