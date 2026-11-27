const DB_NAME = 'delhi-trip-receipts-db';
const DB_VERSION = 1;
const STORE_NAME = 'receipts';

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB.'));
  });
}

export function fileToDataUrl(fileOrBlob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error('Failed to read image file.'));
    reader.readAsDataURL(fileOrBlob);
  });
}

export async function dataUrlToBlob(dataUrl) {
  const response = await fetch(dataUrl);
  return response.blob();
}

export async function saveReceiptImage(transactionId, file) {
  const db = await openDB();
  const dataUrl = typeof file === 'string' ? file : await fileToDataUrl(file);
  const record = {
    id: transactionId,
    dataUrl,
    name: file?.name || `receipt-${transactionId}.jpg`,
    type: file?.type || 'image/jpeg',
    size: file?.size || dataUrl.length,
    updatedAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(record);

    req.onsuccess = () => resolve(record);
    req.onerror = () => reject(req.error || new Error('Failed to save receipt image.'));
    tx.oncomplete = () => db.close();
  });
}

export async function getReceiptImage(transactionId) {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(transactionId);

      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error || new Error('Failed to fetch receipt image.'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return null;
  }
}

export async function getAllReceiptImages() {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();

      req.onsuccess = () => {
        const map = {};
        for (const item of req.result || []) {
          if (item && item.id) {
            map[item.id] = item;
          }
        }
        resolve(map);
      };
      req.onerror = () => reject(req.error || new Error('Failed to load receipt images.'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return {};
  }
}

export async function deleteReceiptImage(transactionId) {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(transactionId);

      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error || new Error('Failed to delete receipt image.'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return false;
  }
}

export async function clearAllReceiptImages() {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.clear();

      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error || new Error('Failed to clear receipt images.'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return false;
  }
}
