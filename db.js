/* =========================================================
   DateLog Dual Persistence Engine
   - Local Mode: IndexedDB (dates + WebP photo / video blobs)
   - Cloud Mode: Supabase PostgreSQL + Supabase Storage
   ========================================================= */

const CONFIG_KEY = 'datelog_config_v1';
const IDB_NAME = 'DateLogDB';
const IDB_VERSION = 1;

const objectUrlCache = new Map();

function getBlobUrl(id, blob) {
  if (!blob) return '';
  if (objectUrlCache.has(id)) return objectUrlCache.get(id);
  const url = URL.createObjectURL(blob);
  objectUrlCache.set(id, url);
  return url;
}

function revokeBlobUrl(id) {
  if (objectUrlCache.has(id)) {
    URL.revokeObjectURL(objectUrlCache.get(id));
    objectUrlCache.delete(id);
  }
}

/* ---------- Config Management ---------- */

export function loadConfig() {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        mode: parsed.mode === 'supabase' ? 'supabase' : 'local',
        supabaseUrl: parsed.supabaseUrl || '',
        supabaseAnonKey: parsed.supabaseAnonKey || '',
        coupleCode: parsed.coupleCode || 'our-date',
        kakaoRestKey: parsed.kakaoRestKey || '',
      };
    }
  } catch {
    // ignore
  }
  return {
    mode: 'local',
    supabaseUrl: '',
    supabaseAnonKey: '',
    coupleCode: 'our-date',
    kakaoRestKey: '',
  };
}

export function saveConfig(cfg) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
}

/* ---------- Image Compression (Canvas -> WebP) ---------- */

export async function compressImageFile(file, maxDim = 1440, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const srcUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(srcUrl);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (blob && blob.size > 0) {
            resolve({ blob, mimeType: blob.type || 'image/webp', ext: blob.type === 'image/webp' ? 'webp' : 'jpg' });
          } else {
            canvas.toBlob(
              (jpegBlob) => {
                if (jpegBlob) resolve({ blob: jpegBlob, mimeType: 'image/jpeg', ext: 'jpg' });
                else resolve({ blob: file, mimeType: file.type || 'image/jpeg', ext: 'jpg' });
              },
              'image/jpeg',
              quality
            );
          }
        },
        'image/webp',
        quality
      );
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(srcUrl);
      reject(err);
    };
    img.src = srcUrl;
  });
}

/* ---------- IndexedDB Local Store ---------- */

function openIDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('dates')) {
        const s = db.createObjectStore('dates', { keyPath: 'id' });
        s.createIndex('by_dateStr', 'dateStr', { unique: false });
      }
      if (!db.objectStoreNames.contains('media')) {
        const m = db.createObjectStore('media', { keyPath: 'id' });
        m.createIndex('by_dateId', 'dateId', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbReq(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export const LocalStore = {
  async listDates() {
    const db = await openIDB();
    const tx = db.transaction('dates', 'readonly');
    const items = await idbReq(tx.objectStore('dates').getAll());
    return items.sort((a, b) => (b.dateStr || '').localeCompare(a.dateStr || '') || (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  },

  async saveDate(dateObj) {
    const db = await openIDB();
    const now = new Date().toISOString();
    const record = {
      ...dateObj,
      createdAt: dateObj.createdAt || now,
      updatedAt: now,
    };
    const tx = db.transaction('dates', 'readwrite');
    await idbReq(tx.objectStore('dates').put(record));
    return record;
  },

  async deleteDate(dateId) {
    const db = await openIDB();
    // Delete associated media first
    const mediaList = await this.listMediaByDate(dateId);
    const tx = db.transaction(['dates', 'media'], 'readwrite');
    tx.objectStore('dates').delete(dateId);
    const mediaStore = tx.objectStore('media');
    for (const m of mediaList) {
      mediaStore.delete(m.id);
      revokeBlobUrl(m.id);
    }
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },

  async listMediaByDate(dateId) {
    const db = await openIDB();
    const tx = db.transaction('media', 'readonly');
    const idx = tx.objectStore('media').index('by_dateId');
    const items = await idbReq(idx.getAll(dateId));
    return items
      .sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''))
      .map((item) => ({
        ...item,
        url: getBlobUrl(item.id, item.blob),
      }));
  },

  async listAllMedia() {
    const db = await openIDB();
    const tx = db.transaction('media', 'readonly');
    const items = await idbReq(tx.objectStore('media').getAll());
    return items.map((item) => ({
      ...item,
      url: getBlobUrl(item.id, item.blob),
    }));
  },

  async addMedia({ dateId, stopId, file, caption = '' }) {
    const isVideo = file.type.startsWith('video/');
    let blob = file;
    let mimeType = file.type || (isVideo ? 'video/mp4' : 'image/jpeg');

    if (!isVideo) {
      const compressed = await compressImageFile(file);
      blob = compressed.blob;
      mimeType = compressed.mimeType;
    } else if (file.size > 30 * 1024 * 1024) {
      throw new Error('로컬 저장소 동영상은 30MB 이하 클립만 업로드할 수 있습니다.');
    }

    const record = {
      id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      dateId,
      stopId,
      mediaType: isVideo ? 'video' : 'image',
      blob,
      mimeType,
      caption,
      sizeBytes: blob.size,
      createdAt: new Date().toISOString(),
    };

    const db = await openIDB();
    const tx = db.transaction('media', 'readwrite');
    await idbReq(tx.objectStore('media').put(record));
    return {
      ...record,
      url: getBlobUrl(record.id, record.blob),
    };
  },

  async deleteMedia(mediaId) {
    const db = await openIDB();
    const tx = db.transaction('media', 'readwrite');
    await idbReq(tx.objectStore('media').delete(mediaId));
    revokeBlobUrl(mediaId);
  },

  async updateMediaCaption(mediaId, caption) {
    const db = await openIDB();
    const tx = db.transaction('media', 'readwrite');
    const store = tx.objectStore('media');
    const existing = await idbReq(store.get(mediaId));
    if (!existing) return;
    existing.caption = caption;
    await idbReq(store.put(existing));
  },
};

/* ---------- Supabase Cloud Store ---------- */

function createSupabaseClient(cfg) {
  if (!window.supabase || !cfg.supabaseUrl || !cfg.supabaseAnonKey) {
    throw new Error('Supabase URL과 Anon Key를 먼저 입력해 주세요.');
  }
  return window.supabase.createClient(cfg.supabaseUrl.trim(), cfg.supabaseAnonKey.trim(), {
    global: {
      headers: {
        'x-couple-code': (cfg.coupleCode || 'our-date').trim(),
      },
    },
  });
}

function mapSupabaseDateRow(row) {
  return {
    id: row.id,
    dateStr: row.date_str,
    title: row.title,
    status: row.status || 'planned',
    review: row.review || '',
    rating: row.rating || 5,
    stops: Array.isArray(row.stops) ? row.stops : [],
    routeLegs: Array.isArray(row.route_legs) ? row.route_legs : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const SupabaseStore = {
  async testConnection(cfg) {
    const sb = createSupabaseClient(cfg);
    const { error } = await sb.from('dates').select('id').limit(1);
    if (error) throw new Error(error.message || 'Supabase 연결 실패');
    return true;
  },

  async listDates(cfg) {
    const sb = createSupabaseClient(cfg);
    const { data, error } = await sb
      .from('dates')
      .select('*')
      .eq('couple_code', (cfg.coupleCode || 'our-date').trim())
      .order('date_str', { ascending: false })
      .order('updated_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapSupabaseDateRow);
  },

  async saveDate(cfg, dateObj) {
    const sb = createSupabaseClient(cfg);
    const coupleCode = (cfg.coupleCode || 'our-date').trim();
    const payload = {
      id: dateObj.id,
      couple_code: coupleCode,
      date_str: dateObj.dateStr,
      title: dateObj.title,
      status: dateObj.status || 'planned',
      review: dateObj.review || '',
      rating: dateObj.rating || 5,
      stops: dateObj.stops || [],
      route_legs: dateObj.routeLegs || [],
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await sb.from('dates').upsert(payload).select().single();
    if (error) throw error;
    return mapSupabaseDateRow(data);
  },

  async deleteDate(cfg, dateId) {
    const sb = createSupabaseClient(cfg);
    const mediaList = await this.listMediaByDate(cfg, dateId);
    if (mediaList.length > 0) {
      const paths = mediaList.map((m) => m.storagePath).filter(Boolean);
      if (paths.length > 0) {
        await sb.storage.from('date-media').remove(paths);
      }
    }
    const { error } = await sb.from('dates').delete().eq('id', dateId);
    if (error) throw error;
  },

  async listMediaByDate(cfg, dateId) {
    const sb = createSupabaseClient(cfg);
    const { data, error } = await sb
      .from('date_media')
      .select('*')
      .eq('couple_code', (cfg.coupleCode || 'our-date').trim())
      .eq('date_id', dateId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data || []).map((row) => ({
      id: row.id,
      dateId: row.date_id,
      stopId: row.stop_id,
      mediaType: row.media_type,
      storagePath: row.storage_path,
      url: row.public_url,
      caption: row.caption || '',
      sizeBytes: row.size_bytes || 0,
      createdAt: row.created_at,
    }));
  },

  async listAllMedia(cfg) {
    const sb = createSupabaseClient(cfg);
    const { data, error } = await sb
      .from('date_media')
      .select('*')
      .eq('couple_code', (cfg.coupleCode || 'our-date').trim())
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map((row) => ({
      id: row.id,
      dateId: row.date_id,
      stopId: row.stop_id,
      mediaType: row.media_type,
      storagePath: row.storage_path,
      url: row.public_url,
      caption: row.caption || '',
      sizeBytes: row.size_bytes || 0,
      createdAt: row.created_at,
    }));
  },

  async addMedia(cfg, { dateId, stopId, file, caption = '' }) {
    const sb = createSupabaseClient(cfg);
    const coupleCode = (cfg.coupleCode || 'our-date').trim();
    const isVideo = file.type.startsWith('video/');
    let blob = file;
    let mimeType = file.type || (isVideo ? 'video/mp4' : 'image/jpeg');
    let ext = isVideo ? (file.name?.split('.').pop()?.toLowerCase() || 'mp4') : 'webp';

    if (!isVideo) {
      const compressed = await compressImageFile(file);
      blob = compressed.blob;
      mimeType = compressed.mimeType;
      ext = compressed.ext;
    } else if (file.size > 50 * 1024 * 1024) {
      throw new Error('동영상은 50MB 이하 클립만 업로드할 수 있습니다.');
    }

    const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const storagePath = `${coupleCode}/${dateId}/${stopId}/${id}.${ext}`;

    const { error: uploadErr } = await sb.storage.from('date-media').upload(storagePath, blob, {
      contentType: mimeType,
      upsert: false,
    });
    if (uploadErr) throw uploadErr;

    const { data: pub } = sb.storage.from('date-media').getPublicUrl(storagePath);
    const publicUrl = pub.publicUrl;

    const { error: insertErr } = await sb.from('date_media').insert({
      id,
      couple_code: coupleCode,
      date_id: dateId,
      stop_id: stopId,
      media_type: isVideo ? 'video' : 'image',
      storage_path: storagePath,
      public_url: publicUrl,
      caption,
      size_bytes: blob.size,
    });
    if (insertErr) throw insertErr;

    return {
      id,
      dateId,
      stopId,
      mediaType: isVideo ? 'video' : 'image',
      storagePath,
      url: publicUrl,
      caption,
      sizeBytes: blob.size,
      createdAt: new Date().toISOString(),
    };
  },

  async deleteMedia(cfg, mediaItem) {
    const sb = createSupabaseClient(cfg);
    if (mediaItem.storagePath) {
      await sb.storage.from('date-media').remove([mediaItem.storagePath]);
    }
    const { error } = await sb.from('date_media').delete().eq('id', mediaItem.id);
    if (error) throw error;
  },

  async updateMediaCaption(cfg, mediaId, caption) {
    const sb = createSupabaseClient(cfg);
    const { error } = await sb.from('date_media').update({ caption }).eq('id', mediaId);
    if (error) throw error;
  },
};

/* ---------- Unified DataService Facade ---------- */

export const DataService = {
  getConfig() {
    return loadConfig();
  },

  isCloud() {
    const cfg = loadConfig();
    return cfg.mode === 'supabase' && Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  },

  async listDates() {
    const cfg = loadConfig();
    if (this.isCloud()) return SupabaseStore.listDates(cfg);
    return LocalStore.listDates();
  },

  async saveDate(dateObj) {
    const cfg = loadConfig();
    if (this.isCloud()) return SupabaseStore.saveDate(cfg, dateObj);
    return LocalStore.saveDate(dateObj);
  },

  async deleteDate(dateId) {
    const cfg = loadConfig();
    if (this.isCloud()) return SupabaseStore.deleteDate(cfg, dateId);
    return LocalStore.deleteDate(dateId);
  },

  async listMediaByDate(dateId) {
    const cfg = loadConfig();
    if (this.isCloud()) return SupabaseStore.listMediaByDate(cfg, dateId);
    return LocalStore.listMediaByDate(dateId);
  },

  async listAllMedia() {
    const cfg = loadConfig();
    if (this.isCloud()) return SupabaseStore.listAllMedia(cfg);
    return LocalStore.listAllMedia();
  },

  async addMedia(params) {
    const cfg = loadConfig();
    if (this.isCloud()) return SupabaseStore.addMedia(cfg, params);
    return LocalStore.addMedia(params);
  },

  async deleteMedia(mediaItem) {
    const cfg = loadConfig();
    if (this.isCloud()) return SupabaseStore.deleteMedia(cfg, mediaItem);
    return LocalStore.deleteMedia(mediaItem.id);
  },

  async updateMediaCaption(mediaId, caption) {
    const cfg = loadConfig();
    if (this.isCloud()) return SupabaseStore.updateMediaCaption(cfg, mediaId, caption);
    return LocalStore.updateMediaCaption(mediaId, caption);
  },

  async syncLocalToCloud(cfg, onProgress) {
    const localDates = await LocalStore.listDates();
    const localMedia = await LocalStore.listAllMedia();
    let count = 0;
    const total = localDates.length + localMedia.length;

    for (const d of localDates) {
      await SupabaseStore.saveDate(cfg, d);
      count++;
      if (onProgress) onProgress(count, total, `일정 동기화 중 (${d.title})`);
    }

    for (const m of localMedia) {
      if (m.blob) {
        const ext = m.mediaType === 'video' ? 'mp4' : 'webp';
        const file = new File([m.blob], `${m.id}.${ext}`, { type: m.mimeType || 'image/webp' });
        await SupabaseStore.addMedia(cfg, {
          dateId: m.dateId,
          stopId: m.stopId,
          file,
          caption: m.caption || '',
        });
      }
      count++;
      if (onProgress) onProgress(count, total, `사진/영상 동기화 중...`);
    }
    return { datesCount: localDates.length, mediaCount: localMedia.length };
  },

  async exportBackupJson() {
    const dates = await this.listDates();
    return JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), dates }, null, 2);
  },

  async importBackupJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    const dates = Array.isArray(parsed.dates) ? parsed.dates : Array.isArray(parsed) ? parsed : [];
    if (dates.length === 0) throw new Error('가져올 데이트 기록이 없습니다.');
    for (const d of dates) {
      if (d.id && d.title && Array.isArray(d.stops)) {
        await this.saveDate(d);
      }
    }
    return dates.length;
  },
};
