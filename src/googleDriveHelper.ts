// Client-side Google Drive integration helper

/**
 * Find or create a folder in the user's Google Drive.
 */
export async function findOrCreateFolder(token: string, name: string, parentId?: string): Promise<string> {
  const query = `name = '${name}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false${
    parentId ? ` and '${parentId}' in parents` : ''
  }`;
  
  const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name)`;
  const res = await fetch(searchUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  
  if (!res.ok) {
    throw new Error(`Gagal mencari folder: ${res.statusText}`);
  }
  
  const data = await res.json();
  if (data.files && data.files.length > 0) {
    return data.files[0].id;
  }
  
  // Folder does not exist, create it
  const createUrl = 'https://www.googleapis.com/drive/v3/files';
  const body: any = {
    name,
    mimeType: 'application/vnd.google-apps.folder',
  };
  if (parentId) {
    body.parents = [parentId];
  }
  
  const createRes = await fetch(createUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  
  if (!createRes.ok) {
    throw new Error(`Gagal membuat folder ${name}: ${createRes.statusText}`);
  }
  
  const folderData = await createRes.json();
  return folderData.id;
}

/**
 * Save Lesson Plan to Google Drive (as editable Google Docs or custom HTML/Doc).
 */
export async function saveLessonPlanToDrive(
  token: string,
  subjectName: string,
  fileName: string,
  htmlContent: string,
  format: 'google-doc' | 'html'
): Promise<string> {
  // 1. Get or create primary app folder "Rencana Ajar AI"
  const mainFolderId = await findOrCreateFolder(token, 'Rencana Ajar AI');
  
  // 2. Get or create subject subfolder
  const sanitizedSubject = subjectName.replace(/[/\\?%*:|"<>;]/g, '-').trim();
  const subjectFolderId = await findOrCreateFolder(token, sanitizedSubject, mainFolderId);
  
  // 3. Perform multipart upload
  const boundary = 'rencana_ajar_boundary_multipart';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;
  
  const targetMime = format === 'google-doc' 
    ? 'application/vnd.google-apps.document' 
    : 'application/msword';
    
  const metadata = {
    name: fileName,
    mimeType: targetMime,
    parents: [subjectFolderId],
  };
  
  // Wrap HTML content in complete document tags with basic styling to ensure it renders correctly
  const fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: "Arial", sans-serif; line-height: 1.5; color: #333; margin: 40px; }
    h1 { color: #0284c7; text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }
    h2 { color: #0f172a; border-bottom: 1px solid #cbd5e1; padding-bottom: 5px; margin-top: 30px; }
    h3 { color: #334155; margin-top: 20px; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; margin-bottom: 15px; }
    th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; vertical-align: top; }
    th { background-color: #f8fafc; font-weight: bold; }
    .badge { display: inline-block; padding: 2px 8px; background: #f1f5f9; border-radius: 4px; font-size: 12px; margin-right: 5px; }
    .card { padding: 15px; border: 1px solid #e2e8f0; border-radius: 6px; background-color: #fafafa; margin-bottom: 15px; }
    .footer { text-align: center; font-size: 12px; color: #94a3b8; margin-top: 50px; }
  </style>
</head>
<body>
  ${htmlContent}
  <div class="footer">Dibuat otomatis oleh Rencana Ajar AI & Google Drive Sync</div>
</body>
</html>`;

  const multipartBody = 
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: text/html; charset=UTF-8\r\n\r\n' +
    fullHtml +
    closeDelimiter;
    
  const uploadUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
  const res = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartBody,
  });
  
  if (!res.ok) {
    throw new Error(`Gagal menyimpan file ke Drive: ${res.statusText}`);
  }
  
  const fileData = await res.json();
  return fileData.id;
}

/**
 * Save Application Settings & Data backup to a private file in user's Google Drive.
 */
export async function saveBackupToDrive(token: string, backupDataJsonString: string): Promise<string> {
  // 1. Get or create primary app folder
  const mainFolderId = await findOrCreateFolder(token, 'Rencana Ajar AI');
  
  // 2. Check if backup file already exists in that folder
  const query = `name = 'rencana_ajar_backup.json' and '${mainFolderId}' in parents and trashed = false`;
  const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id)`;
  
  const searchRes = await fetch(searchUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  
  let existingFileId: string | null = null;
  if (searchRes.ok) {
    const data = await searchRes.json();
    if (data.files && data.files.length > 0) {
      existingFileId = data.files[0].id;
    }
  }
  
  if (existingFileId) {
    // Update existing backup file
    const updateUrl = `https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=media`;
    const res = await fetch(updateUrl, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: backupDataJsonString,
    });
    
    if (!res.ok) {
      throw new Error(`Gagal memperbarui backup: ${res.statusText}`);
    }
    return existingFileId;
  } else {
    // Create new backup file using multipart
    const boundary = 'backup_multipart_boundary';
    const delimiter = `\r\n--${boundary}\r\n`;
    const closeDelimiter = `\r\n--${boundary}--`;
    
    const metadata = {
      name: 'rencana_ajar_backup.json',
      parents: [mainFolderId],
      mimeType: 'application/json',
    };
    
    const multipartBody = 
      delimiter +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      backupDataJsonString +
      closeDelimiter;
      
    const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    });
    
    if (!res.ok) {
      throw new Error(`Gagal membuat backup baru: ${res.statusText}`);
    }
    const fileData = await res.json();
    return fileData.id;
  }
}

/**
 * Fetch backup data from Google Drive.
 */
export async function loadBackupFromDrive(token: string): Promise<string | null> {
  const mainFolderId = await findOrCreateFolder(token, 'Rencana Ajar AI');
  
  const query = `name = 'rencana_ajar_backup.json' and '${mainFolderId}' in parents and trashed = false`;
  const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id)`;
  
  const searchRes = await fetch(searchUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  
  if (!searchRes.ok) return null;
  const data = await searchRes.json();
  if (!data.files || data.files.length === 0) return null;
  
  const fileId = data.files[0].id;
  const downloadUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
  
  const downloadRes = await fetch(downloadUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  
  if (!downloadRes.ok) return null;
  return await downloadRes.text();
}
