import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import type { Client } from '@shared/schema';

let doc: GoogleSpreadsheet | null = null;
let isInitialized = false;

export async function initializeGoogleSheets() {
  if (isInitialized || !process.env.GOOGLE_SHEETS_PRIVATE_KEY || !process.env.GOOGLE_SHEETS_CLIENT_EMAIL) {
    return null;
  }

  try {
    // Use a fixed spreadsheet ID - you'll create this manually
    const spreadsheetId = '1XuHOVHh1YI1TrKhH9Q2ZJZlQKqCrDQhO_vUkV8mTuv8'; // You'll replace this
    
    const serviceAccountAuth = new JWT({
      email: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
      key: process.env.GOOGLE_SHEETS_PRIVATE_KEY.replace(/\\n/g, '\n'),
      scopes: [
        'https://www.googleapis.com/auth/spreadsheets',
      ],
    });

    // Initialize the google-spreadsheet doc
    doc = new GoogleSpreadsheet(spreadsheetId, serviceAccountAuth);
    await doc.loadInfo();
    
    isInitialized = true;
    console.log('Google Sheets integration initialized successfully');
    return doc;
  } catch (error) {
    console.error('Failed to initialize Google Sheets:', error);
    return null;
  }
}

export async function syncClientToGoogleSheets(client: Client): Promise<boolean> {
  try {
    if (!doc) {
      await initializeGoogleSheets();
    }
    
    if (!doc) {
      return false;
    }

    const sheet = doc.sheetsByIndex[0];
    
    // Add the client data as a new row
    await sheet.addRow([
      client.id,
      client.volunteerId,
      client.fullName,
      client.age || '',
      client.gender || '',
      client.idNumber || '',
      client.origin || '',
      client.currentLocation || '',
      client.homelessDuration || '',
      client.primarySubstance || '',
      client.hasFamily || '',
      client.familyContacts || '',
      client.familyRelationship || '',
      client.education || '',
      client.physicalDescription || '',
      client.identifyingMarks || '',
      client.clothing || '',
      client.photoPath || '',
      client.consentPersonalInfo ? 'Yes' : 'No',
      client.consentPhoto ? 'Yes' : 'No',
      client.consentContact ? 'Yes' : 'No',
      client.consentMethod || '',
      client.additionalNotes || '',
      client.createdAt?.toISOString() || new Date().toISOString(),
      client.updatedAt?.toISOString() || new Date().toISOString(),
    ]);

    console.log('Client data synced to Google Sheets:', client.fullName);
    return true;
  } catch (error) {
    console.error('Failed to sync client to Google Sheets:', error);
    return false;
  }
}

export async function syncAllClientsToGoogleSheets(clients: Client[]): Promise<number> {
  let syncedCount = 0;
  
  for (const client of clients) {
    const success = await syncClientToGoogleSheets(client);
    if (success) {
      syncedCount++;
    }
    
    // Small delay to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  return syncedCount;
}

// Initialize when module loads (if credentials are available)
if (process.env.GOOGLE_SHEETS_PRIVATE_KEY && process.env.GOOGLE_SHEETS_CLIENT_EMAIL) {
  initializeGoogleSheets().catch(console.error);
}