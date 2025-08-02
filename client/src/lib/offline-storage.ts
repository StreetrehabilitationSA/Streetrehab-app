interface OfflineRecord {
  id?: string;
  offlineId: string;
  volunteerId: string;
  fullName: string;
  age?: number;
  gender?: string;
  idNumber?: string;
  origin?: string;
  currentLocation?: string;
  homelessDuration?: string;
  primarySubstance?: string;
  hasFamily?: string;
  familyContacts?: string;
  familyRelationship?: string;
  education?: string;
  physicalDescription?: string;
  identifyingMarks?: string;
  clothing?: string;
  photoPath?: string;
  consentPersonalInfo: boolean;
  consentPhoto?: boolean;
  consentContact?: boolean;
  consentMethod: string;
  additionalNotes?: string;
  createdAt: string;
}

const DB_NAME = "StreetRehabilitationDB";
const DB_VERSION = 1;
const STORE_NAME = "offlineRecords";

let db: IDBDatabase | null = null;

export async function initializeDB(): Promise<IDBDatabase> {
  if (db) return db;

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;
      
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: "offlineId" });
        store.createIndex("volunteerId", "volunteerId", { unique: false });
        store.createIndex("createdAt", "createdAt", { unique: false });
      }
    };
  });
}

export async function saveOfflineRecord(record: OfflineRecord): Promise<void> {
  const database = await initializeDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(record);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

export async function getOfflineRecords(): Promise<OfflineRecord[]> {
  const database = await initializeDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result || []);
  });
}

export async function getOfflineRecordsByVolunteer(volunteerId: string): Promise<OfflineRecord[]> {
  const database = await initializeDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index("volunteerId");
    const request = index.getAll(volunteerId);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result || []);
  });
}

export async function deleteOfflineRecord(offlineId: string): Promise<void> {
  const database = await initializeDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(offlineId);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

export async function clearOfflineRecords(): Promise<void> {
  const database = await initializeDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

// Initialize the database when the module loads
initializeDB().catch(console.error);
