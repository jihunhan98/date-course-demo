/* =========================================================
   우리의 데이트 로그 (DateLog) · 플래너 & 추억 아카이브 앱
   ========================================================= */

import { DataService, SupabaseStore, loadConfig, saveConfig } from './db.js';

const CATEGORY_META = {
  meet: { label: '만남', icon: '👋', defaultBubble: '여기서 만났다! 오늘 데이트 시작 💕' },
  food: { label: '식사', icon: '🍜', defaultBubble: '맛있는 식사 시간! 냠냠 😋' },
  movie: { label: '영화', icon: '🎬', defaultBubble: '팝콘 먹으며 영화 관람 중 🍿' },
  shop: { label: '쇼핑', icon: '🛍️', defaultBubble: '같이 구경하는 재미 🛍️' },
  drink: { label: '술 한잔', icon: '🍶', defaultBubble: '분위기 좋게 술 한잔 짠! 🍶' },
  cafe: { label: '카페', icon: '☕', defaultBubble: '달달한 커피랑 디저트 타임 ☕' },
  walk: { label: '산책', icon: '🌿', defaultBubble: '손잡고 여유롭게 산책 중 🌿' },
  etc: { label: '스팟', icon: '📍', defaultBubble: '여기서 즐거운 시간 보내는 중 ✨' },
};

const PREBAKED_LEGS = {
  '37.580404,127.046138->37.580947,127.045866': {
    distance: 278,
    duration: 222,
    coords: [
      [37.580404, 127.046138],
      [37.580462, 127.046189],
      [37.580383, 127.046313],
      [37.580562, 127.046448],
      [37.580476, 127.046633],
      [37.580757, 127.046844],
      [37.580929, 127.046829],
      [37.581128, 127.046886],
      [37.581259, 127.046898],
      [37.581438, 127.046636],
      [37.581188, 127.046314],
      [37.580988, 127.046064],
      [37.580888, 127.045938],
      [37.580947, 127.045866],
    ],
  },
  '37.580947,127.045866->37.580676,127.047695': {
    distance: 286,
    duration: 229,
    coords: [
      [37.580947, 127.045866],
      [37.580888, 127.045938],
      [37.580988, 127.046064],
      [37.581188, 127.046314],
      [37.581438, 127.046636],
      [37.581259, 127.046898],
      [37.581128, 127.046886],
      [37.580929, 127.046829],
      [37.580757, 127.046844],
      [37.580527, 127.046671],
      [37.580453, 127.046943],
      [37.580878, 127.047248],
      [37.580676, 127.047695],
    ],
  },
  '37.580676,127.047695->37.580115,127.047310': {
    distance: 65,
    duration: 52,
    coords: [
      [37.580676, 127.047695],
      [37.580638, 127.047776],
      [37.58038, 127.04758],
      [37.580135, 127.047397],
      [37.580115, 127.04731],
    ],
  },
  '37.580115,127.047310->37.575951,127.042411': {
    distance: 970,
    duration: 776,
    coords: [
      [37.580115, 127.04731],
      [37.580168, 127.047103],
      [37.580291, 127.046827],
      [37.580453, 127.046943],
      [37.580527, 127.046671],
      [37.580476, 127.046633],
      [37.580562, 127.046448],
      [37.580482, 127.046389],
      [37.580383, 127.046313],
      [37.580431, 127.046238],
      [37.580335, 127.046123],
      [37.580301, 127.046049],
      [37.580067, 127.0458],
      [37.580026, 127.045731],
      [37.579949, 127.045592],
      [37.579903, 127.04547],
      [37.579872, 127.045351],
      [37.579786, 127.045336],
      [37.579724, 127.045262],
      [37.579693, 127.045249],
      [37.579313, 127.044947],
      [37.57936, 127.044796],
      [37.579357, 127.044716],
      [37.579062, 127.043885],
      [37.578554, 127.04413],
      [37.578456, 127.044308],
      [37.577884, 127.043863],
      [37.577742, 127.044171],
      [37.577493, 127.04396],
      [37.577425, 127.044107],
      [37.576937, 127.043866],
      [37.576313, 127.043582],
      [37.576261, 127.043772],
      [37.57612, 127.043707],
      [37.576202, 127.043433],
      [37.576287, 127.043153],
      [37.576381, 127.042839],
      [37.575894, 127.042604],
      [37.575951, 127.042411],
    ],
  },
};

function createDefaultSeedDate() {
  return {
    id: 'date-cheongnyangni-dune3',
    dateStr: '2026-12-15',
    title: '청량리 듄3 · 울솔 데이트',
    status: 'planned',
    review: '',
    rating: 5,
    stops: [
      {
        id: 'stop-1',
        name: '청량리역',
        address: '서울 동대문구 왕산로 214 (청량리역 앞)',
        category: 'meet',
        startTime: '13:30',
        endTime: '13:35',
        lat: 37.580404,
        lng: 127.046138,
        memo: '13:30 청량리역에서 만나서 바로 마라탕 먹으러 출발!',
        bubble: '13:30 청량리역 도착! 반가워 👋',
        walkBubble: '탕화쿵푸마라탕 먹으러 고고! 🍜',
      },
      {
        id: 'stop-2',
        name: '탕화쿵푸마라탕 청량리역점',
        address: '서울 동대문구 왕산로 209, 2층 (청량리역 3번출구 앞)',
        category: 'food',
        startTime: '13:40',
        endTime: '14:35',
        lat: 37.580947,
        lng: 127.045866,
        memo: '영화 보기 전에 든든하게 마라탕 & 꿔바로우 한 그릇!',
        bubble: '탕화쿵푸 마라탕 호로록 🍜🔥',
        walkBubble: '배부르다! 듄3 보러 롯데시네마로 🎬',
      },
      {
        id: 'stop-3',
        name: '롯데시네마 청량리',
        address: '서울 동대문구 왕산로 214 롯데백화점 7층',
        category: 'movie',
        startTime: '14:45',
        endTime: '17:26',
        lat: 37.580676,
        lng: 127.047695,
        ticket: { movie: '듄 3', hall: '청량리 1관 LASER', seats: 'J17, J18' },
        memo: '듄3 관람! (청량리 1관 LASER · 좌석 J17, J18)',
        bubble: '1관 LASER에서 듄3 관람 중 🎬🍿',
        walkBubble: '듄3 미쳤다!! 롯데몰 구경하러 고고 🛍️',
      },
      {
        id: 'stop-4',
        name: '롯데몰 청량리',
        address: '서울 동대문구 왕산로 214 (롯데백화점 · 커넥트플레이스)',
        category: 'shop',
        startTime: '17:30',
        endTime: '18:45',
        lat: 37.580115,
        lng: 127.04731,
        memo: '영화 여운 얘기하면서 롯데몰·백화점 여유롭게 구경!',
        bubble: '롯데몰 구경하면서 아이쇼핑 중 🛍️✨',
        walkBubble: '19시 맞춰 울솔로 술 마시러 걸어가는 중 🍶',
      },
      {
        id: 'stop-5',
        name: '울솔 (동대문구청)',
        address: '서울 동대문구 천호대로45가길 30, 1층',
        category: 'drink',
        startTime: '19:00',
        endTime: '21:30',
        lat: 37.575951,
        lng: 127.042411,
        memo: '동대문구청 인근 울솔에서 오늘 데이트 마무리 술 한잔! 🍶',
        bubble: '울솔에서 짠! 오늘 데이트 완벽하다 🍶💕',
        walkBubble: '다음 코스로 이동 중 🚶',
      },
    ],
    routeLegs: [],
  };
}

const QUICK_PRESETS = {
  'yongdu-park': {
    name: '용두공원',
    address: '서울 동대문구 용두동 (동대문구청 앞)',
    category: 'walk',
    lat: 37.57365,
    lng: 127.0391,
    memo: '식사 후 소화 겸 용두공원 산책 🌿',
    bubble: '용두공원 산책하며 도란도란 🌿',
  },
  cheonggyecheon: {
    name: '청계천 산책로',
    address: '서울 동대문구 용두동 청계천변',
    category: 'walk',
    lat: 37.57155,
    lng: 127.04195,
    memo: '물소리 들으며 청계천 야경 산책 ✨',
    bubble: '청계천 밤 산책 분위기 좋다 ✨',
  },
  'ddm-office': {
    name: '동대문구청 광장',
    address: '서울 동대문구 천호대로 145',
    category: 'etc',
    lat: 37.57431,
    lng: 127.04004,
    memo: '동대문구청 앞 광장 & 주변 거리 구경',
    bubble: '동대문구청 도착! 📍',
  },
  'starbucks-cnr': {
    name: '청량리 카페 타임',
    address: '서울 동대문구 왕산로 인근',
    category: 'cafe',
    lat: 37.58002,
    lng: 127.0457,
    memo: '커피 한 잔 마시며 여유롭게 수다 떨기 ☕',
    bubble: '달달한 커피 마시며 수다 중 ☕',
  },
};

/* ---------- Application State ---------- */

const state = {
  activeTab: 'map',
  dates: [],
  allMedia: [],
  currentDate: null,
  currentMedia: [], // media items belonging to currentDate
  draftDate: null,
  legs: [],
  segments: [],
  totalWeight: 1,
  progress: 0,
  isPlaying: false,
  speed: 1,
  followCouple: true,
  mapStyle: 'osm',
  isPickingOnMap: false,
  lastFrameTs: 0,
  lastPanTs: 0,
  lastFaceLeft: false,
  activeStopIdForMedia: null,
  // Calendar / History state
  calYear: 2026,
  calMonth: 11, // 0-indexed -> December 2026
  calSelectedDate: null,
  historyFilter: 'all',
  // Lightbox state
  lightboxItems: [],
  lightboxIndex: 0,
};

let map;
let footprintsMap = null;
let footprintMarkers = [];
let tileLayers = {};
let baseRouteLayer;
let progressRouteLayer;
let stopMarkers = [];
let coupleMarker = null;

const el = {};

/* ---------- Utilities ---------- */

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateKorean(isoStr) {
  if (!isoStr) return '';
  const parts = isoStr.split('-').map(Number);
  if (parts.length !== 3) return isoStr;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return `${parts[0]}.${String(parts[1]).padStart(2, '0')}.${String(parts[2]).padStart(2, '0')} (${days[d.getDay()]})`;
}

function parseMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return 13 * 60 + 30;
  const [h, m] = hhmm.split(':').map(Number);
  return (isNaN(h) ? 13 : h) * 60 + (isNaN(m) ? 30 : m);
}

function formatMinutes(totalMin) {
  const wrapped = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  return `${String(Math.floor(wrapped / 60)).padStart(2, '0')}:${String(wrapped % 60).padStart(2, '0')}`;
}

function addMinutesToTime(hhmm, deltaMin) {
  return formatMinutes(parseMinutes(hhmm) + deltaMin);
}

function haversineMeters(a, b) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function formatDistance(meters) {
  if (!meters || meters < 10) return '바로 앞';
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(2)}km`;
}

function formatWalkMin(seconds, meters) {
  const mins = seconds ? Math.max(1, Math.round(seconds / 60)) : Math.max(1, Math.round((meters || 80) / 70));
  return `도보 약 ${mins}분`;
}

function coordKey(a, b) {
  return `${Number(a.lat).toFixed(6)},${Number(a.lng).toFixed(6)}->${Number(b.lat).toFixed(6)},${Number(b.lng).toFixed(6)}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.toast.classList.remove('show'), 2500);
}

/* ---------- Share URL Codec ---------- */

function encodeDateToHash(dateObj) {
  const compact = {
    d: dateObj.dateStr,
    t: dateObj.title,
    st: dateObj.status,
    rv: dateObj.review || '',
    s: dateObj.stops.map((s) => ({
      n: s.name,
      a: s.address || '',
      c: s.category || 'etc',
      st: s.startTime,
      et: s.endTime,
      la: Number(Number(s.lat).toFixed(6)),
      ln: Number(Number(s.lng).toFixed(6)),
      m: s.memo || '',
      b: s.bubble || '',
      wb: s.walkBubble || '',
      tk: s.ticket || undefined,
    })),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeDateFromHash(hashStr) {
  try {
    const clean = hashStr.replace(/^#c=/, '').trim();
    if (!clean) return null;
    let b64 = clean.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || !Array.isArray(parsed.s) || parsed.s.length < 1) return null;
    return {
      id: `date-shared-${Date.now()}`,
      dateStr: parsed.d || todayIso(),
      title: parsed.t || '공유받은 데이트 코스',
      status: parsed.st === 'completed' ? 'completed' : 'planned',
      review: parsed.rv || '',
      rating: 5,
      stops: parsed.s.map((s, idx) => ({
        id: `stop-shared-${idx}-${Date.now()}`,
        name: s.n,
        address: s.a || '',
        category: CATEGORY_META[s.c] ? s.c : 'etc',
        startTime: s.st || '13:30',
        endTime: s.et || '14:30',
        lat: Number(s.la),
        lng: Number(s.ln),
        memo: s.m || '',
        bubble: s.b || '',
        walkBubble: s.wb || '',
        ticket: s.tk || undefined,
      })),
      routeLegs: [],
    };
  } catch {
    return null;
  }
}

/* ---------- Routing (Cached -> Pre-baked -> Live OSRM) ---------- */

function buildLegGeometryMeta(coords, distance, duration) {
  const cumDist = [0];
  let totalLen = 0;
  for (let i = 1; i < coords.length; i++) {
    totalLen += haversineMeters(coords[i - 1], coords[i]);
    cumDist.push(totalLen);
  }
  return {
    coords,
    cumDist,
    totalLen: Math.max(totalLen, 1),
    distance: distance || Math.round(totalLen),
    duration: duration || Math.round(totalLen / 1.2),
  };
}

async function fetchWalkingLeg(fromStop, toStop, cachedLeg) {
  const key = coordKey(fromStop, toStop);
  if (cachedLeg && cachedLeg.key === key && Array.isArray(cachedLeg.coords) && cachedLeg.coords.length >= 2) {
    return { key, ...buildLegGeometryMeta(cachedLeg.coords, cachedLeg.distance, cachedLeg.duration) };
  }
  if (PREBAKED_LEGS[key]) {
    const pre = PREBAKED_LEGS[key];
    return { key, ...buildLegGeometryMeta(pre.coords, pre.distance, pre.duration) };
  }

  try {
    const url = `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${fromStop.lng},${fromStop.lat};${toStop.lng},${toStop.lat}?overview=full&geometries=geojson`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data.routes?.[0]?.geometry) {
        const route = data.routes[0];
        const coords = route.geometry.coordinates.map((c) => [Number(c[1].toFixed(6)), Number(c[0].toFixed(6))]);
        coords.unshift([fromStop.lat, fromStop.lng]);
        coords.push([toStop.lat, toStop.lng]);
        return { key, ...buildLegGeometryMeta(coords, Math.round(route.distance), Math.round(route.duration)) };
      }
    }
  } catch {
    // fallback straight line
  }

  const straightDist = haversineMeters([fromStop.lat, fromStop.lng], [toStop.lat, toStop.lng]);
  const fallbackCoords = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    fallbackCoords.push([
      fromStop.lat + (toStop.lat - fromStop.lat) * t,
      fromStop.lng + (toStop.lng - fromStop.lng) * t,
    ]);
  }
  return { key, ...buildLegGeometryMeta(fallbackCoords, Math.round(straightDist), Math.round(straightDist / 1.2)) };
}

async function computeLegsForDate(dateObj) {
  const stops = dateObj.stops || [];
  const cachedMap = new Map((dateObj.routeLegs || []).map((l) => [l.key, l]));
  let needsRemote = false;

  for (let i = 0; i < stops.length - 1; i++) {
    const key = coordKey(stops[i], stops[i + 1]);
    if (!cachedMap.has(key) && !PREBAKED_LEGS[key]) {
      needsRemote = true;
      break;
    }
  }

  if (needsRemote) el.routeLoading.classList.add('show');
  try {
    const legs = [];
    for (let i = 0; i < stops.length - 1; i++) {
      const key = coordKey(stops[i], stops[i + 1]);
      legs.push(await fetchWalkingLeg(stops[i], stops[i + 1], cachedMap.get(key)));
    }
    return legs;
  } finally {
    el.routeLoading.classList.remove('show');
  }
}

/* ---------- Timeline Simulation Engine ---------- */

function buildTimelineSegments() {
  const stops = state.currentDate?.stops || [];
  const segs = [];
  let cursor = 0;

  for (let i = 0; i < stops.length; i++) {
    const stop = stops[i];
    const stayDurSec = 3.2;
    const startMin = parseMinutes(stop.startTime);
    const endMin = Math.max(startMin + 5, parseMinutes(stop.endTime));

    segs.push({
      type: 'stay',
      stopIndex: i,
      startW: cursor,
      endW: cursor + stayDurSec,
      weight: stayDurSec,
      startMin,
      endMin,
    });
    cursor += stayDurSec;

    if (i < stops.length - 1) {
      const leg = state.legs[i];
      const nextStop = stops[i + 1];
      const dist = leg ? leg.distance : 300;
      const walkDurSec = Math.min(9.5, Math.max(3.6, 3.0 + (dist / 1000) * 5.6));
      const walkStartMin = endMin;
      const walkEndMin = Math.max(walkStartMin + 2, parseMinutes(nextStop.startTime));

      segs.push({
        type: 'walk',
        fromIndex: i,
        toIndex: i + 1,
        legIndex: i,
        startW: cursor,
        endW: cursor + walkDurSec,
        weight: walkDurSec,
        startMin: walkStartMin,
        endMin: walkEndMin,
      });
      cursor += walkDurSec;
    }
  }

  state.segments = segs;
  state.totalWeight = Math.max(cursor, 1);
}

function sampleAlongLeg(leg, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const targetDist = clamped * leg.totalLen;
  const { coords, cumDist } = leg;
  if (coords.length < 2) return { lat: coords[0][0], lng: coords[0][1], dx: 0, partial: coords };

  let segIdx = 0;
  for (let i = 1; i < cumDist.length; i++) {
    if (cumDist[i] >= targetDist) {
      segIdx = i - 1;
      break;
    }
    segIdx = cumDist.length - 2;
  }

  const segStart = cumDist[segIdx];
  const segEnd = cumDist[segIdx + 1];
  const frac = segEnd > segStart ? (targetDist - segStart) / (segEnd - segStart) : 0;
  const a = coords[segIdx];
  const b = coords[segIdx + 1];
  const lat = a[0] + (b[0] - a[0]) * frac;
  const lng = a[1] + (b[1] - a[1]) * frac;
  const partial = coords.slice(0, segIdx + 1);
  partial.push([lat, lng]);
  return { lat, lng, dx: b[1] - a[1], partial };
}

function evaluateTimeline(progress) {
  const stops = state.currentDate?.stops || [];
  if (stops.length === 0) return null;

  const clamped = Math.max(0, Math.min(1, progress));
  const w = clamped * state.totalWeight;
  let seg = state.segments[state.segments.length - 1];
  for (const s of state.segments) {
    if (w < s.endW) {
      seg = s;
      break;
    }
  }

  const localT = seg.weight > 0 ? Math.max(0, Math.min(1, (w - seg.startW) / seg.weight)) : 0;
  const currentMin = seg.startMin + (seg.endMin - seg.startMin) * localT;

  if (seg.type === 'stay') {
    const stop = stops[seg.stopIndex];
    const traveled = [];
    for (let i = 0; i < seg.stopIndex; i++) {
      if (state.legs[i]) traveled.push(state.legs[i].coords);
    }
    return { mode: 'stay', stopIndex: seg.stopIndex, stop, lat: stop.lat, lng: stop.lng, dx: 0, currentMin, traveledMulti: traveled };
  }

  const fromStop = stops[seg.fromIndex];
  const toStop = stops[seg.toIndex];
  const leg = state.legs[seg.legIndex];
  const sample = sampleAlongLeg(leg, localT);
  const traveled = [];
  for (let i = 0; i < seg.legIndex; i++) {
    if (state.legs[i]) traveled.push(state.legs[i].coords);
  }
  traveled.push(sample.partial);
  return {
    mode: 'walk',
    fromIndex: seg.fromIndex,
    toIndex: seg.toIndex,
    fromStop,
    toStop,
    leg,
    lat: sample.lat,
    lng: sample.lng,
    dx: sample.dx,
    currentMin,
    traveledMulti: traveled,
  };
}

/* ---------- Couple Character SVG ---------- */

function createCoupleIconHtml() {
  return `
    <div id="couple-stage" class="couple-stage is-staying">
      <div id="couple-bubble" class="couple-bubble">오늘 데이트 시작! 💕</div>
      <div id="couple-activity" class="activity-float">👋</div>
      <div class="couple-avatar">
        <div class="couple-avatar-inner">
          <svg viewBox="0 0 88 84" width="58" height="58" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M44 12 C44 9 40 7 38 9.5 C36 12 39 15.5 44 19 C49 15.5 52 12 50 9.5 C48 7 44 9 44 12 Z" fill="#F45D7A"/>
            <g>
              <line x1="25" y1="67" x2="23" y2="78" stroke="#2D3548" stroke-width="4.2" stroke-linecap="round"/>
              <line x1="33" y1="67" x2="35" y2="78" stroke="#2D3548" stroke-width="4.2" stroke-linecap="round"/>
              <rect x="19" y="45" width="20" height="24" rx="9" fill="#FF758F"/>
              <path d="M37 54 Q43 56 46 54" stroke="#FFD6BA" stroke-width="4" stroke-linecap="round" fill="none"/>
              <circle cx="29" cy="31" r="14.5" fill="#3B2B2B"/>
              <rect x="15.5" y="30" width="27" height="14" rx="7" fill="#3B2B2B"/>
              <circle cx="29" cy="32" r="12" fill="#FFE0C8"/>
              <path d="M17 30 Q23 20 29 24 Q35 20 41 30 Q35 26 29 27 Q23 26 17 30 Z" fill="#3B2B2B"/>
              <circle cx="25" cy="33.5" r="1.5" fill="#1E2430"/>
              <circle cx="33" cy="33.5" r="1.5" fill="#1E2430"/>
              <ellipse cx="22.5" cy="36.2" rx="2.3" ry="1.3" fill="#FF9AA8" opacity="0.75"/>
              <ellipse cx="35.5" cy="36.2" rx="2.3" ry="1.3" fill="#FF9AA8" opacity="0.75"/>
              <path d="M27 37 Q29 39 31 37" stroke="#C96B70" stroke-width="1.5" stroke-linecap="round" fill="none"/>
            </g>
            <g>
              <line x1="55" y1="67" x2="53" y2="78" stroke="#1E293B" stroke-width="4.2" stroke-linecap="round"/>
              <line x1="63" y1="67" x2="65" y2="78" stroke="#1E293B" stroke-width="4.2" stroke-linecap="round"/>
              <rect x="49" y="44" width="20" height="25" rx="9" fill="#334155"/>
              <rect x="55" y="46" width="8" height="22" rx="3" fill="#FFFBF8"/>
              <path d="M51 54 Q46 56 44 54" stroke="#FFD6BA" stroke-width="4" stroke-linecap="round" fill="none"/>
              <circle cx="59" cy="29" r="13.5" fill="#232733"/>
              <circle cx="59" cy="31.5" r="12" fill="#FFE0C8"/>
              <path d="M47 28 Q53 18 61 20 Q69 20 71 29 Q64 25 58 26 Q52 25 47 28 Z" fill="#232733"/>
              <circle cx="55" cy="33" r="1.5" fill="#1E2430"/>
              <circle cx="63" cy="33" r="1.5" fill="#1E2430"/>
              <ellipse cx="52.5" cy="35.8" rx="2.2" ry="1.2" fill="#FF9AA8" opacity="0.6"/>
              <ellipse cx="65.5" cy="35.8" rx="2.2" ry="1.2" fill="#FF9AA8" opacity="0.6"/>
              <path d="M57 36.5 Q59 38.5 61 36.5" stroke="#C96B70" stroke-width="1.5" stroke-linecap="round" fill="none"/>
            </g>
            <circle cx="44" cy="54.5" r="3" fill="#FFD6BA"/>
          </svg>
        </div>
      </div>
      <div class="couple-shadow"></div>
    </div>
  `;
}

/* ---------- Map Initialization & Rendering ---------- */

function initMap() {
  map = L.map('map', {
    center: [37.5784, 127.045],
    zoom: 16,
    zoomControl: false,
    attributionControl: true,
  });

  tileLayers = {
    osm: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }),
    clean: L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
      attribution: '&copy; OpenStreetMap &copy; CARTO',
    }),
  };
  tileLayers.osm.addTo(map);

  baseRouteLayer = L.polyline([], {
    color: '#94A3B8',
    weight: 5,
    opacity: 0.72,
    dashArray: '8 9',
    lineCap: 'round',
    lineJoin: 'round',
  }).addTo(map);

  progressRouteLayer = L.polyline([], {
    color: '#F45D7A',
    weight: 6,
    opacity: 0.96,
    lineCap: 'round',
    lineJoin: 'round',
  }).addTo(map);

  coupleMarker = L.marker([37.580404, 127.046138], {
    icon: L.divIcon({
      className: 'couple-marker-wrap',
      html: createCoupleIconHtml(),
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    }),
    zIndexOffset: 1000,
    interactive: false,
  }).addTo(map);

  map.on('dragstart', () => {
    if (state.followCouple) setFollowCouple(false);
  });

  map.on('click', async (evt) => {
    if (!state.isPickingOnMap) return;
    const { lat, lng } = evt.latlng;
    exitPickOnMapMode();
    await addPickedLocationToDraft(lat, lng);
  });
}

function renderCourseOnMap() {
  stopMarkers.forEach((m) => map.removeLayer(m));
  stopMarkers = [];

  baseRouteLayer.setLatLngs(state.legs.map((l) => l.coords));

  const stops = state.currentDate?.stops || [];
  stops.forEach((stop, idx) => {
    const meta = CATEGORY_META[stop.category] || CATEGORY_META.etc;
    const hasMedia = state.currentMedia.some((m) => m.stopId === stop.id);
    const html = `
      <div class="stop-pin" data-stop-idx="${idx}">
        <span class="stop-num">${idx + 1}</span>
        <span class="stop-label"><span>${meta.icon}</span><span class="stop-name-text">${escapeHtml(stop.name)}</span>${hasMedia ? '<span class="stop-photo-dot" title="사진/영상 있음"></span>' : ''}</span>
      </div>
    `;
    const marker = L.marker([stop.lat, stop.lng], {
      icon: L.divIcon({ className: 'stop-marker-wrap', html, iconSize: [0, 0], iconAnchor: [0, 0] }),
      zIndexOffset: 500 + idx,
    }).addTo(map);

    marker.on('click', () => jumpToStop(idx));
    stopMarkers.push(marker);
  });

  fitMapToCourse();
}

function fitMapToCourse() {
  const pts = [];
  (state.currentDate?.stops || []).forEach((s) => pts.push([s.lat, s.lng]));
  state.legs.forEach((l) => l.coords.forEach((c) => pts.push(c)));
  if (pts.length === 0) return;
  if (pts.length === 1) {
    map.setView(pts[0], 17);
    return;
  }
  map.fitBounds(L.latLngBounds(pts), {
    paddingTopLeft: [64, 108],
    paddingBottomRight: [64, 275],
    maxZoom: 16,
  });
}

/* ---------- Map UI & Dock Sync ---------- */

function renderHeaderAndChips() {
  const d = state.currentDate;
  if (!d) return;
  const stops = d.stops || [];
  const statusTxt = d.status === 'completed' ? '완료' : '예정';
  el.headerTitle.textContent = d.title;
  el.headerMeta.textContent = `${d.dateStr.replace(/-/g, '.')} · ${statusTxt} · ${stops.length}곳`;

  el.stopChips.innerHTML = stops
    .map((s, i) => {
      const meta = CATEGORY_META[s.category] || CATEGORY_META.etc;
      const mCount = state.currentMedia.filter((m) => m.stopId === s.id).length;
      return `
        <button type="button" class="stop-chip" data-jump-stop="${i}">
          <span>${i + 1}. ${meta.icon} ${escapeHtml(s.name)}</span>
          <span class="stop-chip-time">${escapeHtml(s.startTime)}${mCount ? ` · 📷${mCount}` : ''}</span>
        </button>
      `;
    })
    .join('');

  el.stopChips.querySelectorAll('[data-jump-stop]').forEach((btn) => {
    btn.addEventListener('click', () => jumpToStop(Number(btn.getAttribute('data-jump-stop'))));
  });

  const staySegs = state.segments.filter((s) => s.type === 'stay');
  el.scrubberTicks.innerHTML = staySegs
    .map((seg, i) => `<span class="tick-dot" data-tick-idx="${i}" style="left:${((seg.startW / state.totalWeight) * 100).toFixed(2)}%;"></span>`)
    .join('');
}

function renderDockMediaForStop(stopId) {
  state.activeStopIdForMedia = stopId;
  const items = state.currentMedia.filter((m) => m.stopId === stopId);
  if (items.length === 0) {
    el.dockMediaThumbs.innerHTML = `<span style="font-size:11px; color:var(--ink-tertiary); font-weight:600; white-space:nowrap;">이 스팟의 추억 사진·짧은 영상을 올려보세요</span>`;
    return;
  }
  el.dockMediaThumbs.innerHTML = items
    .map((m, idx) => {
      const inner =
        m.mediaType === 'video'
          ? `<video src="${m.url}" muted playsinline></video><span class="media-video-badge">▶</span>`
          : `<img src="${m.url}" alt="${escapeHtml(m.caption || '추억 사진')}" loading="lazy" />`;
      return `<button type="button" class="media-thumb-btn" data-open-lb="${idx}" aria-label="추억 보기">${inner}</button>`;
    })
    .join('');

  el.dockMediaThumbs.querySelectorAll('[data-open-lb]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox(items, Number(btn.getAttribute('data-open-lb')));
    });
  });
}

function updateSimulationFrame(progress, allowPan = true) {
  state.progress = Math.max(0, Math.min(1, progress));
  const snap = evaluateTimeline(state.progress);
  if (!snap) return;

  el.timelineSlider.value = Math.round(state.progress * 1000);
  el.timelineSlider.style.setProperty('--progress', `${(state.progress * 100).toFixed(2)}%`);
  el.liveClock.textContent = formatMinutes(snap.currentMin);

  coupleMarker.setLatLng([snap.lat, snap.lng]);
  progressRouteLayer.setLatLngs(snap.traveledMulti);

  const stageEl = document.getElementById('couple-stage');
  const bubbleEl = document.getElementById('couple-bubble');
  const activityEl = document.getElementById('couple-activity');

  if (snap.mode === 'walk') {
    if (Math.abs(snap.dx) > 0.000008) state.lastFaceLeft = snap.dx < 0;
    if (stageEl) {
      stageEl.classList.add('is-walking');
      stageEl.classList.remove('is-staying');
      stageEl.classList.toggle('face-left', state.lastFaceLeft);
    }
    if (bubbleEl) bubbleEl.textContent = snap.fromStop.walkBubble || `${snap.toStop.name}(으)로 이동 중 🚶`;
    if (activityEl) activityEl.textContent = '🚶';

    el.phaseBadge.className = 'phase-badge walking';
    el.phaseBadge.textContent = `🚶 이동 중 · ${formatDistance(snap.leg.distance)}`;
    el.timeRangeLabel.textContent = `${snap.fromStop.endTime} → ${snap.toStop.startTime}`;
    el.activePlaceName.textContent = `${snap.fromStop.name} → ${snap.toStop.name}`;
    el.activeTicketStrip.classList.add('hidden');
    el.activeTicketStrip.innerHTML = '';
    el.activePlaceMemo.textContent = `${formatWalkMin(snap.leg.duration, snap.leg.distance)} · 실제 도보 경로를 따라 이동 중`;
    updateExternalMapLinks(snap.toStop);
    highlightActiveStop(snap.toIndex, snap.fromIndex);
    if (state.activeStopIdForMedia !== snap.toStop.id) renderDockMediaForStop(snap.toStop.id);
  } else {
    const meta = CATEGORY_META[snap.stop.category] || CATEGORY_META.etc;
    if (stageEl) {
      stageEl.classList.remove('is-walking');
      stageEl.classList.add('is-staying');
      stageEl.classList.remove('face-left');
    }
    if (bubbleEl) bubbleEl.textContent = snap.stop.bubble || meta.defaultBubble;
    if (activityEl) activityEl.textContent = meta.icon;

    el.phaseBadge.className = 'phase-badge';
    el.phaseBadge.textContent = `${meta.icon} ${meta.label}`;
    el.timeRangeLabel.textContent = `${snap.stop.startTime} ~ ${snap.stop.endTime}`;
    el.activePlaceName.textContent = snap.stop.name;

    if (snap.stop.ticket && (snap.stop.ticket.movie || snap.stop.ticket.hall || snap.stop.ticket.seats)) {
      const tk = snap.stop.ticket;
      el.activeTicketStrip.innerHTML = `
        ${tk.movie ? `<span class="ticket-pill accent">🎬 ${escapeHtml(tk.movie)}</span>` : ''}
        ${tk.hall ? `<span class="ticket-pill">${escapeHtml(tk.hall)}</span>` : ''}
        ${tk.seats ? `<span class="ticket-pill">좌석 ${escapeHtml(tk.seats)}</span>` : ''}
      `;
      el.activeTicketStrip.classList.remove('hidden');
      el.activePlaceMemo.textContent = snap.stop.address || '';
    } else {
      el.activeTicketStrip.classList.add('hidden');
      el.activeTicketStrip.innerHTML = '';
      el.activePlaceMemo.textContent = snap.stop.memo || snap.stop.address || '즐거운 데이트 시간 💕';
    }
    updateExternalMapLinks(snap.stop);
    highlightActiveStop(snap.stopIndex, snap.stopIndex - 1);
    if (state.activeStopIdForMedia !== snap.stop.id) renderDockMediaForStop(snap.stop.id);
  }

  const staySegs = state.segments.filter((s) => s.type === 'stay');
  el.scrubberTicks.querySelectorAll('.tick-dot').forEach((dot, i) => {
    const seg = staySegs[i];
    if (seg) dot.classList.toggle('passed', state.progress * state.totalWeight >= seg.startW - 0.01);
  });

  if (allowPan && state.followCouple) {
    const now = performance.now();
    if (now - state.lastPanTs > 420) {
      state.lastPanTs = now;
      const targetPt = map.project([snap.lat, snap.lng], map.getZoom());
      targetPt.y += 75;
      map.panTo(map.unproject(targetPt, map.getZoom()), { animate: true, duration: 0.45, easeLinearity: 0.35 });
    }
  }
}

function updateExternalMapLinks(stop) {
  const q = encodeURIComponent(stop.name + (stop.address ? ' ' + stop.address.split(' ').slice(0, 2).join(' ') : ''));
  el.linkKakao.href = `https://map.kakao.com/link/map/${encodeURIComponent(stop.name)},${stop.lat},${stop.lng}`;
  el.linkNaver.href = `https://map.naver.com/p/search/${q}`;
}

function highlightActiveStop(activeIdx, visitedUpToIdx) {
  stopMarkers.forEach((m, idx) => {
    m.setZIndexOffset(idx === activeIdx ? 900 : 500 + idx);
    const pin = m.getElement()?.querySelector('.stop-pin');
    if (!pin) return;
    pin.classList.toggle('is-active', idx === activeIdx);
    pin.classList.toggle('is-visited', idx <= visitedUpToIdx);
  });
  el.stopChips.querySelectorAll('.stop-chip').forEach((chip, idx) => {
    chip.classList.toggle('active', idx === activeIdx);
  });
}

function setPlaying(playing) {
  state.isPlaying = playing;
  el.playBtn.classList.toggle('playing', playing);
  el.playIcon.textContent = playing ? '⏸' : '▶';
  el.playLabel.textContent = playing ? '일시정지' : state.progress >= 0.995 ? '다시 재생' : '코스 재생';
  if (playing) {
    if (state.progress >= 0.995) state.progress = 0;
    state.lastFrameTs = performance.now();
    requestAnimationFrame(animationLoop);
  }
}

function animationLoop(ts) {
  if (!state.isPlaying) return;
  const dtSec = Math.min(0.1, (ts - state.lastFrameTs) / 1000);
  state.lastFrameTs = ts;
  const nextProgress = state.progress + (dtSec * state.speed) / state.totalWeight;
  if (nextProgress >= 1) {
    updateSimulationFrame(1, true);
    setPlaying(false);
    showToast('💕 데이트 코스 시뮬레이션 완료!');
    return;
  }
  updateSimulationFrame(nextProgress, true);
  requestAnimationFrame(animationLoop);
}

function jumpToStop(stopIdx) {
  const staySeg = state.segments.find((s) => s.type === 'stay' && s.stopIndex === stopIdx);
  if (!staySeg) return;
  const p = Math.min(1, (staySeg.startW + 0.05) / state.totalWeight);
  state.lastPanTs = 0;
  setFollowCouple(true);
  updateSimulationFrame(p, true);
}

function getCurrentStopIndex() {
  const snap = evaluateTimeline(state.progress);
  if (!snap) return 0;
  return snap.mode === 'stay' ? snap.stopIndex : snap.fromIndex;
}

function setFollowCouple(enabled) {
  state.followCouple = enabled;
  el.btnToggleFollow.classList.toggle('active', enabled);
}

/* ---------- Date Intro & Diary Sheet ---------- */

function renderIntroSheet() {
  const d = state.currentDate;
  if (!d) return;
  const stops = d.stops || [];
  const totalDist = state.legs.reduce((sum, l) => sum + (l ? l.distance : 0), 0);
  const totalDurSec = state.legs.reduce((sum, l) => sum + (l ? l.duration : 0), 0);
  const firstTime = stops[0]?.startTime || '13:30';
  const lastTime = stops[stops.length - 1]?.endTime || '21:30';

  el.introDateBadge.textContent = `📅 ${formatDateKorean(d.dateStr)}`;
  el.btnToggleStatus.className = `status-toggle-pill ${d.status}`;
  el.btnToggleStatus.textContent = d.status === 'completed' ? '💕 완료됨 · 예정으로' : '📅 예정 · 완료로 전환';
  el.introCourseTitle.textContent = d.title;
  el.inputDateReview.value = d.review || '';

  el.introStats.innerHTML = `
    <span class="stat-pill">🕒 ${escapeHtml(firstTime)} ~ ${escapeHtml(lastTime)}</span>
    <span class="stat-pill">📍 ${stops.length}곳</span>
    <span class="stat-pill">🚶 ${formatDistance(totalDist)} · ${formatWalkMin(totalDurSec, totalDist)}</span>
    <span class="stat-pill">📷 추억 ${state.currentMedia.length}개</span>
  `;

  let html = '';
  stops.forEach((s, i) => {
    const meta = CATEGORY_META[s.category] || CATEGORY_META.etc;
    const isLast = i === stops.length - 1;
    const stopMedia = state.currentMedia.filter((m) => m.stopId === s.id);
    const ticketHtml =
      s.ticket && (s.ticket.movie || s.ticket.hall || s.ticket.seats)
        ? `
        <div class="itinerary-ticket">
          ${s.ticket.movie ? `<span class="itinerary-ticket-item"><span class="itinerary-ticket-key">영화/예약</span>🎬 ${escapeHtml(s.ticket.movie)}</span>` : ''}
          ${s.ticket.hall ? `<span class="itinerary-ticket-item"><span class="itinerary-ticket-key">상영관</span>${escapeHtml(s.ticket.hall)}</span>` : ''}
          ${s.ticket.seats ? `<span class="itinerary-ticket-item"><span class="itinerary-ticket-key">좌석</span>${escapeHtml(s.ticket.seats)}</span>` : ''}
        </div>
      `
        : '';

    const mediaStripHtml =
      stopMedia.length > 0
        ? `<div class="history-thumbs" style="margin:8px 0 0;">${stopMedia
            .map((m) =>
              m.mediaType === 'video'
                ? `<video class="history-thumb" src="${m.url}" muted playsinline data-intro-media="${m.id}"></video>`
                : `<img class="history-thumb" src="${m.url}" alt="" data-intro-media="${m.id}" />`
            )
            .join('')}</div>`
        : '';

    html += `
      <div class="itinerary-item">
        <div class="itinerary-rail">
          <div class="itinerary-dot">${i + 1}</div>
          ${!isLast ? '<div class="itinerary-line"></div>' : ''}
        </div>
        <div class="itinerary-card">
          <div class="itinerary-top">
            <span class="itinerary-time">${escapeHtml(s.startTime)} ~ ${escapeHtml(s.endTime)}</span>
            <span style="font-size:11px; font-weight:700; color:var(--ink-secondary);">${meta.icon} ${meta.label}</span>
          </div>
          <h4 class="itinerary-name">${escapeHtml(s.name)}</h4>
          ${s.address ? `<p class="itinerary-addr">${escapeHtml(s.address)}</p>` : ''}
          ${ticketHtml}
          ${s.memo && !ticketHtml ? `<p class="itinerary-memo">${escapeHtml(s.memo)}</p>` : ''}
          ${mediaStripHtml}
        </div>
      </div>
    `;
    if (!isLast && state.legs[i]) {
      const leg = state.legs[i];
      html += `
        <div class="walk-connector">
          <span>🚶 ${escapeHtml(stops[i + 1].name)}(으)로 이동</span>
          <span>· ${formatDistance(leg.distance)} (${formatWalkMin(leg.duration, leg.distance)})</span>
        </div>
      `;
    }
  });
  el.itineraryList.innerHTML = html;

  el.itineraryList.querySelectorAll('[data-intro-media]').forEach((node) => {
    node.addEventListener('click', () => {
      const id = node.getAttribute('data-intro-media');
      const idx = state.currentMedia.findIndex((m) => m.id === id);
      if (idx >= 0) openLightbox(state.currentMedia, idx);
    });
  });
}

/* ---------- Load & Activate Date ---------- */

async function selectDate(dateObj, { autoPlay = false, showIntro = false, switchToMap = false } = {}) {
  setPlaying(false);
  state.currentDate = clone(dateObj);
  state.currentMedia = await DataService.listMediaByDate(dateObj.id);
  state.legs = await computeLegsForDate(state.currentDate);

  // Persist cached legs back if missing
  if (
    state.legs.length > 0 &&
    (!dateObj.routeLegs || dateObj.routeLegs.length !== state.legs.length)
  ) {
    state.currentDate.routeLegs = state.legs.map((l) => ({
      key: l.key,
      distance: l.distance,
      duration: l.duration,
      coords: l.coords,
    }));
    await DataService.saveDate(state.currentDate);
    await refreshAllDatesList();
  }

  buildTimelineSegments();
  if (switchToMap) switchTab('map');

  renderCourseOnMap();
  renderHeaderAndChips();
  renderIntroSheet();
  setFollowCouple(true);
  state.lastPanTs = 0;
  state.activeStopIdForMedia = null;
  updateSimulationFrame(0, false);

  if (showIntro) {
    el.introOverlay.classList.add('open');
  } else {
    el.introOverlay.classList.remove('open');
  }

  if (autoPlay) {
    setTimeout(() => setPlaying(true), 280);
  }
}

async function refreshAllDatesList() {
  state.dates = await DataService.listDates();
  state.allMedia = await DataService.listAllMedia();
}

/* ---------- Tab 2: Calendar & Date History ---------- */

function renderHistoryTab() {
  renderCalendar();
  renderDateHistoryList();
}

function renderCalendar() {
  const y = state.calYear;
  const m = state.calMonth;
  el.calMonthLabel.textContent = `${y}년 ${m + 1}월`;

  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const todayStr = todayIso();

  const byDate = new Map();
  state.dates.forEach((d) => {
    if (!byDate.has(d.dateStr)) byDate.set(d.dateStr, []);
    byDate.get(d.dateStr).push(d);
  });

  let html = '';
  for (let i = 0; i < firstDay; i++) {
    html += `<div class="cal-cell empty"></div>`;
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const entries = byDate.get(iso) || [];
    const dots = entries
      .slice(0, 3)
      .map((e) => `<span class="cal-dot ${e.status}"></span>`)
      .join('');
    const classes = [
      'cal-cell',
      iso === todayStr ? 'is-today' : '',
      state.calSelectedDate === iso ? 'selected' : '',
    ]
      .filter(Boolean)
      .join(' ');
    html += `
      <button type="button" class="${classes}" data-cal-day="${iso}">
        <span>${day}</span>
        <span class="cal-dots">${dots}</span>
      </button>
    `;
  }
  el.calGrid.innerHTML = html;

  el.calGrid.querySelectorAll('[data-cal-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const iso = btn.getAttribute('data-cal-day');
      state.calSelectedDate = state.calSelectedDate === iso ? null : iso;
      renderHistoryTab();
    });
  });

  if (state.calSelectedDate) {
    el.calSelectedBar.classList.remove('hidden');
    el.calSelectedText.textContent = `📅 ${formatDateKorean(state.calSelectedDate)}`;
  } else {
    el.calSelectedBar.classList.add('hidden');
  }
}

function renderDateHistoryList() {
  let list = state.dates;
  if (state.calSelectedDate) {
    list = list.filter((d) => d.dateStr === state.calSelectedDate);
  }
  if (state.historyFilter !== 'all') {
    list = list.filter((d) => d.status === state.historyFilter);
  }

  if (list.length === 0) {
    el.dateHistoryList.innerHTML = `
      <div class="card" style="text-align:center; padding:26px 16px;">
        <div style="font-size:28px; margin-bottom:6px;">🗓️</div>
        <div style="font-size:14px; font-weight:800; margin-bottom:4px;">해당 조건의 데이트 기록이 없어요</div>
        <div style="font-size:12px; color:var(--ink-secondary); margin-bottom:12px;">새로운 데이트 계획을 추가하거나 과거 추억을 기록해 보세요!</div>
        <button type="button" id="btn-empty-new-date" class="btn btn-primary btn-sm">+ 새 데이트 만들기</button>
      </div>
    `;
    document.getElementById('btn-empty-new-date')?.addEventListener('click', () => openNewDateModal(state.calSelectedDate || todayIso()));
    return;
  }

  el.dateHistoryList.innerHTML = list
    .map((d) => {
      const media = state.allMedia.filter((m) => m.dateId === d.id);
      const totalDist = (d.routeLegs || []).reduce((sum, l) => sum + (l.distance || 0), 0);
      const isCurrent = state.currentDate?.id === d.id;
      const stopPills = (d.stops || [])
        .map((s) => `<span class="mini-stop-pill">${(CATEGORY_META[s.category] || CATEGORY_META.etc).icon} ${escapeHtml(s.name)}</span>`)
        .join('');
      const thumbsHtml =
        media.length > 0
          ? `<div class="history-thumbs">${media
              .slice(0, 6)
              .map((m) =>
                m.mediaType === 'video'
                  ? `<video class="history-thumb" src="${m.url}" muted playsinline></video>`
                  : `<img class="history-thumb" src="${m.url}" alt="" loading="lazy" />`
              )
              .join('')}</div>`
          : '';

      return `
        <article class="history-card ${isCurrent ? 'is-current' : ''}">
          <div class="history-card-top">
            <span class="history-date-label">${escapeHtml(formatDateKorean(d.dateStr))}</span>
            <button type="button" class="status-toggle-pill ${d.status}" data-toggle-card-status="${d.id}">
              ${d.status === 'completed' ? '💕 완료 추억' : '📅 예정 플래너'}
            </button>
          </div>
          <h3 class="history-title">${escapeHtml(d.title)}</h3>
          <div class="history-route-preview">${stopPills}</div>
          ${d.review ? `<p class="history-review">“${escapeHtml(d.review)}”</p>` : ''}
          ${thumbsHtml}
          <div class="history-card-foot">
            <span class="history-meta-info">${d.stops.length}곳${totalDist ? ` · ${formatDistance(totalDist)}` : ''}${media.length ? ` · 📷 ${media.length}` : ''}</span>
            <div class="history-card-actions">
              <button type="button" class="btn btn-danger-soft btn-xs" data-del-date="${d.id}">삭제</button>
              <button type="button" class="btn btn-soft btn-xs" data-edit-date="${d.id}">편집</button>
              <button type="button" class="btn btn-primary btn-xs" data-open-date="${d.id}">지도 보기 ▶</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  el.dateHistoryList.querySelectorAll('[data-open-date]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = state.dates.find((d) => d.id === btn.getAttribute('data-open-date'));
      if (target) await selectDate(target, { switchToMap: true, autoPlay: false, showIntro: false });
    });
  });

  el.dateHistoryList.querySelectorAll('[data-edit-date]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = state.dates.find((d) => d.id === btn.getAttribute('data-edit-date'));
      if (target) {
        await selectDate(target, { switchToMap: true, autoPlay: false, showIntro: false });
        openEditor();
      }
    });
  });

  el.dateHistoryList.querySelectorAll('[data-toggle-card-status]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = state.dates.find((d) => d.id === btn.getAttribute('data-toggle-card-status'));
      if (!target) return;
      target.status = target.status === 'completed' ? 'planned' : 'completed';
      await DataService.saveDate(target);
      await refreshAllDatesList();
      if (state.currentDate?.id === target.id) {
        state.currentDate.status = target.status;
        renderHeaderAndChips();
        renderIntroSheet();
      }
      renderHistoryTab();
      showToast(target.status === 'completed' ? '💕 완료된 추억으로 기록했어요!' : '📅 예정 플래너로 전환했어요');
    });
  });

  el.dateHistoryList.querySelectorAll('[data-del-date]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (state.dates.length <= 1) {
        showToast('최소 1개의 데이트 기록은 남겨두어야 해요.');
        return;
      }
      const id = btn.getAttribute('data-del-date');
      const target = state.dates.find((d) => d.id === id);
      if (!target || !confirm(`"${target.title}" 기록과 업로드된 사진을 삭제할까요?`)) return;
      await DataService.deleteDate(id);
      await refreshAllDatesList();
      if (state.currentDate?.id === id && state.dates[0]) {
        await selectDate(state.dates[0]);
      }
      renderHistoryTab();
      showToast('데이트 기록을 삭제했습니다.');
    });
  });
}

/* ---------- Tab 3: Cumulative Footprints Map ---------- */

function renderFootprintsTab() {
  const totalDates = state.dates.length;
  const allStops = [];
  let totalMeters = 0;

  state.dates.forEach((d) => {
    (d.routeLegs || []).forEach((l) => (totalMeters += l.distance || 0));
    (d.stops || []).forEach((s) => allStops.push({ ...s, dateObj: d }));
  });

  el.footprintsStats.innerHTML = `
    <div class="stat-box"><span class="stat-val">${totalDates}</span><span class="stat-lbl">데이트</span></div>
    <div class="stat-box"><span class="stat-val">${allStops.length}</span><span class="stat-lbl">방문 스팟</span></div>
    <div class="stat-box"><span class="stat-val">${(totalMeters / 1000).toFixed(1)}km</span><span class="stat-lbl">누적 도보</span></div>
    <div class="stat-box"><span class="stat-val">${state.allMedia.length}</span><span class="stat-lbl">사진/영상</span></div>
  `;

  if (!footprintsMap) {
    footprintsMap = L.map('footprints-map', {
      center: [37.578, 127.045],
      zoom: 14,
      zoomControl: false,
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(footprintsMap);
  }

  setTimeout(() => {
    footprintsMap.invalidateSize();
    footprintMarkers.forEach((m) => footprintsMap.removeLayer(m));
    footprintMarkers = [];

    const pts = [];
    allStops.forEach((item) => {
      const meta = CATEGORY_META[item.category] || CATEGORY_META.etc;
      const icon = L.divIcon({
        className: 'stop-marker-wrap',
        html: `<div class="stop-pin is-visited"><span class="stop-num">${meta.icon}</span><span class="stop-label"><span class="stop-name-text">${escapeHtml(item.name)}</span></span></div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      const marker = L.marker([item.lat, item.lng], { icon }).addTo(footprintsMap);
      marker.bindPopup(`
        <div style="font-family:var(--font-sans); min-width:150px;">
          <div style="font-size:11px; font-weight:700; color:#F45D7A;">${escapeHtml(item.dateObj.dateStr)} · ${item.dateObj.status === 'completed' ? '완료' : '예정'}</div>
          <div style="font-size:14px; font-weight:800; margin:2px 0;">${meta.icon} ${escapeHtml(item.name)}</div>
          <div style="font-size:11px; color:#5B6475; margin-bottom:8px;">${escapeHtml(item.dateObj.title)}</div>
          <button type="button" data-fp-open="${item.dateObj.id}" style="width:100%; padding:6px 10px; border-radius:8px; background:#F45D7A; color:#fff; font-size:11.5px; font-weight:800; border:none; cursor:pointer;">그날 데이트 보기 ▶</button>
        </div>
      `);
      marker.on('popupopen', () => {
        document.querySelector(`[data-fp-open="${item.dateObj.id}"]`)?.addEventListener('click', async () => {
          await selectDate(item.dateObj, { switchToMap: true, autoPlay: false });
        });
      });
      footprintMarkers.push(marker);
      pts.push([item.lat, item.lng]);
    });

    if (pts.length > 0) {
      footprintsMap.fitBounds(L.latLngBounds(pts), { padding: [50, 50], maxZoom: 16 });
    }
  }, 80);
}

/* ---------- Tab 4: DB & Settings ---------- */

function renderSettingsTab() {
  const cfg = loadConfig();
  const isCloud = DataService.isCloud();
  el.dbModeBadge.className = `mode-badge ${isCloud ? 'cloud' : 'local'}`;
  el.dbModeBadge.textContent = isCloud ? '☁️ Supabase 클라우드' : '📱 로컬 DB (IndexedDB)';

  const totalBytes = state.allMedia.reduce((sum, m) => sum + (m.sizeBytes || 0), 0);
  const mb = (totalBytes / (1024 * 1024)).toFixed(2);
  el.storageSummary.textContent = `저장된 데이트 ${state.dates.length}건 · 사진/영상 ${state.allMedia.length}개 (${mb} MB)`;

  el.cfgSbUrl.value = cfg.supabaseUrl;
  el.cfgSbKey.value = cfg.supabaseAnonKey;
  el.cfgCoupleCode.value = cfg.coupleCode;
  el.cfgKakaoKey.value = cfg.kakaoRestKey;
}

/* ---------- Media Upload & Lightbox ---------- */

async function handleMediaUpload(files) {
  if (!files || files.length === 0 || !state.currentDate) return;
  const stopId = state.activeStopIdForMedia || state.currentDate.stops[0]?.id;
  if (!stopId) return;

  showToast(`📤 ${files.length}개 파일 압축 및 저장 중...`);
  let uploaded = 0;
  for (const file of Array.from(files)) {
    try {
      await DataService.addMedia({
        dateId: state.currentDate.id,
        stopId,
        file,
        caption: '',
      });
      uploaded++;
    } catch (err) {
      showToast(err.message || '업로드 실패');
    }
  }

  if (uploaded > 0) {
    state.currentMedia = await DataService.listMediaByDate(state.currentDate.id);
    await refreshAllDatesList();
    renderCourseOnMap();
    renderHeaderAndChips();
    renderIntroSheet();
    renderDockMediaForStop(stopId);
    updateSimulationFrame(state.progress, false);
    showToast(`📷 추억 ${uploaded}개 저장 완료!`);
  }
}

function openLightbox(items, index = 0) {
  if (!items || items.length === 0) return;
  state.lightboxItems = items;
  state.lightboxIndex = Math.max(0, Math.min(items.length - 1, index));
  renderLightbox();
  el.lightboxOverlay.classList.add('open');
}

function renderLightbox() {
  const item = state.lightboxItems[state.lightboxIndex];
  if (!item) return;
  el.lightboxMeta.textContent = `${state.lightboxIndex + 1} / ${state.lightboxItems.length} · ${item.mediaType === 'video' ? '동영상' : '사진'}`;
  el.lightboxCaptionInput.value = item.caption || '';
  if (item.mediaType === 'video') {
    el.lightboxStage.innerHTML = `<video src="${item.url}" controls autoplay playsinline></video>`;
  } else {
    el.lightboxStage.innerHTML = `<img src="${item.url}" alt="${escapeHtml(item.caption || '')}" />`;
  }
}

function closeLightbox() {
  el.lightboxOverlay.classList.remove('open');
  el.lightboxStage.innerHTML = '';
}

/* ---------- Course & Spot Editor ---------- */

function openEditor() {
  if (!state.currentDate) return;
  setPlaying(false);
  state.draftDate = clone(state.currentDate);
  el.inputCourseDate.value = state.draftDate.dateStr;
  el.inputCourseStatus.value = state.draftDate.status || 'planned';
  el.inputCourseTitle.value = state.draftDate.title;
  el.searchResults.innerHTML = '';
  el.inputPlaceSearch.value = '';

  const cfg = loadConfig();
  el.searchEngineHint.textContent = cfg.kakaoRestKey
    ? '✅ 카카오 로컬 장소 검색 활성화됨 (국내 맛집 정확 검색)'
    : '💡 기본 지도 검색 사용 중 (설정에서 카카오 REST 키 입력 시 국내 맛집 검색 강화)';

  renderEditorStopList();
  el.editorOverlay.classList.add('open');
}

function closeEditor() {
  el.editorOverlay.classList.remove('open');
}

function renderEditorStopList() {
  const stops = state.draftDate.stops;
  el.editStopsCount.textContent = `등록된 스팟 (${stops.length}곳)`;

  el.editStopList.innerHTML = stops
    .map((s, idx) => {
      const catOptions = Object.entries(CATEGORY_META)
        .map(([k, v]) => `<option value="${k}" ${s.category === k ? 'selected' : ''}>${v.icon} ${v.label}</option>`)
        .join('');
      const tk = s.ticket || {};
      return `
        <div class="edit-stop-card" data-edit-idx="${idx}">
          <div class="edit-stop-head">
            <span class="edit-stop-badge">${idx + 1}번째 스팟</span>
            <div class="edit-stop-actions">
              <button type="button" class="mini-action-btn" data-move-up="${idx}" ${idx === 0 ? 'disabled style="opacity:0.35"' : ''}>↑</button>
              <button type="button" class="mini-action-btn" data-move-down="${idx}" ${idx === stops.length - 1 ? 'disabled style="opacity:0.35"' : ''}>↓</button>
              <button type="button" class="mini-action-btn danger" data-del-stop="${idx}">✕</button>
            </div>
          </div>

          <div class="row-2 field-group">
            <div>
              <label class="field-label">장소명</label>
              <input type="text" class="text-input" data-field="name" value="${escapeHtml(s.name)}" />
            </div>
            <div>
              <label class="field-label">카테고리</label>
              <select class="select-input" data-field="category">${catOptions}</select>
            </div>
          </div>

          <div class="row-2 field-group">
            <div>
              <label class="field-label">시작 시간</label>
              <input type="time" class="text-input" data-field="startTime" value="${escapeHtml(s.startTime)}" />
            </div>
            <div>
              <label class="field-label">종료 시간</label>
              <input type="time" class="text-input" data-field="endTime" value="${escapeHtml(s.endTime)}" />
            </div>
          </div>

          <div class="field-group">
            <label class="field-label">메모 / 말풍선</label>
            <input type="text" class="text-input" data-field="memo" value="${escapeHtml(s.memo || '')}" placeholder="예: 마라탕 &amp; 꿔바로우 먹기!" />
          </div>

          <div class="row-3 field-group">
            <div>
              <label class="field-label">영화/예약명 (선택)</label>
              <input type="text" class="text-input" style="height:34px; font-size:12px;" data-ticket="movie" value="${escapeHtml(tk.movie || '')}" placeholder="예: 듄 3" />
            </div>
            <div>
              <label class="field-label">상영관/홀</label>
              <input type="text" class="text-input" style="height:34px; font-size:12px;" data-ticket="hall" value="${escapeHtml(tk.hall || '')}" placeholder="1관 LASER" />
            </div>
            <div>
              <label class="field-label">좌석/번호</label>
              <input type="text" class="text-input" style="height:34px; font-size:12px;" data-ticket="seats" value="${escapeHtml(tk.seats || '')}" placeholder="J17, J18" />
            </div>
          </div>
          <div style="font-size:11px; color:var(--ink-tertiary); margin-top:4px;">
            📍 ${escapeHtml(s.address || `${s.lat.toFixed(5)}, ${s.lng.toFixed(5)}`)}
          </div>
        </div>
      `;
    })
    .join('');

  el.editStopList.querySelectorAll('.edit-stop-card').forEach((card) => {
    const idx = Number(card.getAttribute('data-edit-idx'));
    card.querySelectorAll('[data-field]').forEach((input) => {
      const field = input.getAttribute('data-field');
      input.addEventListener('input', () => {
        state.draftDate.stops[idx][field] = input.value;
        if (field === 'memo' && input.value.trim()) {
          state.draftDate.stops[idx].bubble = input.value.trim().slice(0, 22);
        }
      });
    });
    card.querySelectorAll('[data-ticket]').forEach((input) => {
      const tkKey = input.getAttribute('data-ticket');
      input.addEventListener('input', () => {
        if (!state.draftDate.stops[idx].ticket) state.draftDate.stops[idx].ticket = {};
        state.draftDate.stops[idx].ticket[tkKey] = input.value.trim();
        const tk = state.draftDate.stops[idx].ticket;
        if (!tk.movie && !tk.hall && !tk.seats) delete state.draftDate.stops[idx].ticket;
      });
    });
  });

  el.editStopList.querySelectorAll('[data-move-up]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-move-up'));
      if (idx <= 0) return;
      const arr = state.draftDate.stops;
      [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
      renderEditorStopList();
    });
  });

  el.editStopList.querySelectorAll('[data-move-down]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-move-down'));
      const arr = state.draftDate.stops;
      if (idx >= arr.length - 1) return;
      [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
      renderEditorStopList();
    });
  });

  el.editStopList.querySelectorAll('[data-del-stop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.draftDate.stops.length <= 1) {
        showToast('최소 1개 이상의 스팟이 필요합니다.');
        return;
      }
      state.draftDate.stops.splice(Number(btn.getAttribute('data-del-stop')), 1);
      renderEditorStopList();
    });
  });
}

function appendStopToDraft(stopData) {
  const stops = state.draftDate.stops;
  const last = stops[stops.length - 1];
  const nextStart = last ? addMinutesToTime(last.endTime, 15) : '13:30';
  const nextEnd = addMinutesToTime(nextStart, 60);
  const meta = CATEGORY_META[stopData.category || 'etc'] || CATEGORY_META.etc;

  stops.push({
    id: `stop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: stopData.name || '새 장소',
    address: stopData.address || '',
    category: stopData.category || 'etc',
    startTime: stopData.startTime || nextStart,
    endTime: stopData.endTime || nextEnd,
    lat: Number(stopData.lat),
    lng: Number(stopData.lng),
    memo: stopData.memo || `${stopData.name}에서 즐거운 시간!`,
    bubble: stopData.bubble || `${stopData.name} 도착! ${meta.icon}`,
    walkBubble: `${stopData.name} 다음 장소로 이동 중 🚶`,
  });

  renderEditorStopList();
  showToast(`"${stopData.name}" 추가됨!`);
  const body = el.editorOverlay.querySelector('.sheet-body');
  if (body) setTimeout(() => body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' }), 60);
}

function guessCategory(name) {
  if (/시네마|CGV|메가박스|영화/i.test(name)) return 'movie';
  if (/카페|스타벅스|투썸|커피|베이커리/i.test(name)) return 'cafe';
  if (/이자카야|주점|포차|바|호프|술|울솔/i.test(name)) return 'drink';
  if (/공원|천|산책|숲|광장/i.test(name)) return 'walk';
  if (/백화점|몰|마트|시장|아울렛/i.test(name)) return 'shop';
  if (/역$|출구/i.test(name)) return 'meet';
  return 'food';
}

async function searchPlaces(query) {
  const q = query.trim();
  if (!q) return;
  el.searchResults.innerHTML = `<div style="font-size:12px; color:var(--ink-secondary); padding:6px 2px;">🔍 "${escapeHtml(q)}" 검색 중...</div>`;

  const cfg = loadConfig();
  let normalized = [];

  // 1) If Kakao REST API Key is set, use Kakao Local Keyword Search API!
  if (cfg.kakaoRestKey) {
    try {
      const res = await fetch(
        `https://dapi.kakao.com/v2/local/search/keyword.json?size=6&query=${encodeURIComponent(q)}`,
        { headers: { Authorization: `KakaoAK ${cfg.kakaoRestKey.trim()}` } }
      );
      if (res.ok) {
        const data = await res.json();
        normalized = (data.documents || []).map((doc) => ({
          name: doc.place_name,
          address: doc.road_address_name || doc.address_name || '',
          lat: parseFloat(doc.y),
          lng: parseFloat(doc.x),
          category: guessCategory(doc.place_name + ' ' + (doc.category_group_name || '')),
        }));
      }
    } catch {
      // fall back to OSM
    }
  }

  // 2) Default fallback: OSM Nominatim Korea search
  if (normalized.length === 0) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&accept-language=ko&countrycodes=kr&limit=5&viewbox=126.85,37.68,127.18,37.45&q=${encodeURIComponent(q)}`;
      const res = await fetch(url);
      const items = await res.json();
      normalized = (items || []).map((item) => {
        const shortName = item.name || item.display_name.split(',')[0];
        return {
          name: shortName,
          address: item.display_name.split(',').slice(0, 3).join(', '),
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          category: guessCategory(shortName),
        };
      });
    } catch {
      el.searchResults.innerHTML = `<div style="font-size:12px; color:#DC2626; padding:6px 2px;">검색 연결 실패. "📍 지도에서 찍기"를 이용해 주세요.</div>`;
      return;
    }
  }

  if (normalized.length === 0) {
    el.searchResults.innerHTML = `<div style="font-size:12px; color:var(--ink-secondary); padding:6px 2px;">검색 결과가 없어요. "📍 지도에서 찍기"로 직접 지정해 보세요!</div>`;
    return;
  }

  el.searchResults.innerHTML = normalized
    .map(
      (item, idx) => `
      <button type="button" class="search-result-item" data-pick-search="${idx}">
        <div class="search-result-name">📍 ${escapeHtml(item.name)}</div>
        <div class="search-result-addr">${escapeHtml(item.address)}</div>
      </button>
    `
    )
    .join('');

  el.searchResults.querySelectorAll('[data-pick-search]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = normalized[Number(btn.getAttribute('data-pick-search'))];
      appendStopToDraft(item);
      el.searchResults.innerHTML = '';
      el.inputPlaceSearch.value = '';
    });
  });
}

function enterPickOnMapMode() {
  state.isPickingOnMap = true;
  el.editorOverlay.classList.remove('open');
  switchTab('map');
  el.pickBanner.classList.remove('hidden');
  showToast('지도에서 원하는 위치를 터치하세요!');
}

function exitPickOnMapMode() {
  state.isPickingOnMap = false;
  el.pickBanner.classList.add('hidden');
}

async function addPickedLocationToDraft(lat, lng) {
  let placeName = '직접 선택한 장소';
  let address = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&accept-language=ko&lat=${lat}&lon=${lng}`);
    if (res.ok) {
      const data = await res.json();
      placeName =
        data.name ||
        data.address?.amenity ||
        data.address?.shop ||
        data.address?.building ||
        data.address?.road ||
        '직접 선택한 장소';
      if (data.display_name) address = data.display_name.split(',').slice(0, 3).join(', ');
    }
  } catch {
    // ignore
  }
  el.editorOverlay.classList.add('open');
  appendStopToDraft({ name: placeName, address, category: guessCategory(placeName), lat, lng });
}

/* ---------- Create New Date Modal ---------- */

function openNewDateModal(prefillDate) {
  el.newDateStr.value = prefillDate || todayIso();
  el.newDateName.value = '';
  el.newDateStatus.value = 'planned';
  el.newDateOverlay.classList.add('open');
}

function closeNewDateModal() {
  el.newDateOverlay.classList.remove('open');
}

/* ---------- Tab Switching ---------- */

function switchTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll('.tab-view').forEach((v) => v.classList.remove('active'));
  document.getElementById(`view-${tabName}`)?.classList.add('active');
  document.querySelectorAll('.nav-item').forEach((n) => {
    n.classList.toggle('active', n.getAttribute('data-tab') === tabName);
  });

  if (tabName === 'map') {
    setTimeout(() => map && map.invalidateSize(), 60);
  } else if (tabName === 'history') {
    setPlaying(false);
    renderHistoryTab();
  } else if (tabName === 'footprints') {
    setPlaying(false);
    renderFootprintsTab();
  } else if (tabName === 'settings') {
    setPlaying(false);
    renderSettingsTab();
  }
}

/* ---------- DOM Cache & Event Binding ---------- */

function cacheDom() {
  el.liveClock = document.getElementById('live-clock');
  el.headerTitle = document.getElementById('header-course-title');
  el.headerMeta = document.getElementById('header-course-meta');
  el.pickBanner = document.getElementById('pick-banner');
  el.routeLoading = document.getElementById('route-loading');
  el.phaseBadge = document.getElementById('phase-badge');
  el.timeRangeLabel = document.getElementById('time-range-label');
  el.activePlaceName = document.getElementById('active-place-name');
  el.activeTicketStrip = document.getElementById('active-ticket-strip');
  el.activePlaceMemo = document.getElementById('active-place-memo');
  el.linkKakao = document.getElementById('link-kakao-map');
  el.linkNaver = document.getElementById('link-naver-map');
  el.dockMediaThumbs = document.getElementById('dock-media-thumbs');
  el.inputStopMedia = document.getElementById('input-stop-media');
  el.stopChips = document.getElementById('stop-chips');
  el.scrubberTicks = document.getElementById('scrubber-ticks');
  el.timelineSlider = document.getElementById('timeline-slider');
  el.playBtn = document.getElementById('btn-play-pause');
  el.playIcon = document.getElementById('play-icon');
  el.playLabel = document.getElementById('play-label');
  el.btnSpeed = document.getElementById('btn-speed');
  el.btnToggleFollow = document.getElementById('btn-toggle-follow');

  // History & Calendar
  el.calMonthLabel = document.getElementById('cal-month-label');
  el.calGrid = document.getElementById('cal-grid');
  el.calSelectedBar = document.getElementById('cal-selected-bar');
  el.calSelectedText = document.getElementById('cal-selected-text');
  el.dateHistoryList = document.getElementById('date-history-list');

  // Footprints
  el.footprintsStats = document.getElementById('footprints-stats');

  // Settings
  el.dbModeBadge = document.getElementById('db-mode-badge');
  el.storageSummary = document.getElementById('storage-summary');
  el.cfgSbUrl = document.getElementById('cfg-sb-url');
  el.cfgSbKey = document.getElementById('cfg-sb-key');
  el.cfgCoupleCode = document.getElementById('cfg-couple-code');
  el.cfgKakaoKey = document.getElementById('cfg-kakao-key');

  // Intro Modal
  el.introOverlay = document.getElementById('intro-overlay');
  el.introDateBadge = document.getElementById('intro-date-badge');
  el.btnToggleStatus = document.getElementById('btn-toggle-status');
  el.introCourseTitle = document.getElementById('intro-course-title');
  el.introStats = document.getElementById('intro-stats');
  el.inputDateReview = document.getElementById('input-date-review');
  el.itineraryList = document.getElementById('itinerary-list');

  // Editor Modal
  el.editorOverlay = document.getElementById('editor-overlay');
  el.inputCourseDate = document.getElementById('input-course-date');
  el.inputCourseStatus = document.getElementById('input-course-status');
  el.inputCourseTitle = document.getElementById('input-course-title');
  el.inputPlaceSearch = document.getElementById('input-place-search');
  el.searchEngineHint = document.getElementById('search-engine-hint');
  el.searchResults = document.getElementById('search-results');
  el.editStopsCount = document.getElementById('edit-stops-count');
  el.editStopList = document.getElementById('edit-stop-list');

  // New Date Modal
  el.newDateOverlay = document.getElementById('new-date-overlay');
  el.newDateStr = document.getElementById('new-date-str');
  el.newDateName = document.getElementById('new-date-name');
  el.newDateStatus = document.getElementById('new-date-status');

  // Lightbox
  el.lightboxOverlay = document.getElementById('lightbox-overlay');
  el.lightboxMeta = document.getElementById('lightbox-meta');
  el.lightboxStage = document.getElementById('lightbox-stage');
  el.lightboxCaptionInput = document.getElementById('lightbox-caption-input');

  el.toast = document.getElementById('toast');
}

function bindEvents() {
  // Bottom Tab Nav
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });

  // Playback Controls
  el.playBtn.addEventListener('click', () => setPlaying(!state.isPlaying));
  document.getElementById('btn-replay').addEventListener('click', () => {
    setFollowCouple(true);
    state.progress = 0;
    state.lastPanTs = 0;
    updateSimulationFrame(0, true);
    setPlaying(true);
  });
  document.getElementById('btn-prev-stop').addEventListener('click', () => jumpToStop(Math.max(0, getCurrentStopIndex() - 1)));
  document.getElementById('btn-next-stop').addEventListener('click', () =>
    jumpToStop(Math.min((state.currentDate?.stops?.length || 1) - 1, getCurrentStopIndex() + 1))
  );

  const speeds = [1, 2, 4];
  el.btnSpeed.addEventListener('click', () => {
    state.speed = speeds[(speeds.indexOf(state.speed) + 1) % speeds.length];
    el.btnSpeed.textContent = `${state.speed}x`;
  });

  el.timelineSlider.addEventListener('input', () => {
    if (state.isPlaying) setPlaying(false);
    updateSimulationFrame(Number(el.timelineSlider.value) / 1000, true);
  });

  // Media Upload
  el.inputStopMedia.addEventListener('change', async (e) => {
    await handleMediaUpload(e.target.files);
    e.target.value = '';
  });

  // Map FABs
  el.btnToggleFollow.addEventListener('click', () => {
    const next = !state.followCouple;
    setFollowCouple(next);
    if (next) {
      state.lastPanTs = 0;
      updateSimulationFrame(state.progress, true);
      showToast('커플 캐릭터 따라가기 ON');
    } else {
      showToast('지도 자유 탐색 모드');
    }
  });
  document.getElementById('btn-fit-course').addEventListener('click', () => {
    setFollowCouple(false);
    fitMapToCourse();
  });
  document.getElementById('btn-toggle-map-style').addEventListener('click', () => {
    if (state.mapStyle === 'osm') {
      map.removeLayer(tileLayers.osm);
      tileLayers.clean.addTo(map);
      state.mapStyle = 'clean';
      showToast('심플 라이트 지도');
    } else {
      map.removeLayer(tileLayers.clean);
      tileLayers.osm.addTo(map);
      state.mapStyle = 'osm';
      showToast('한국어 상세 장소(POI) 지도');
    }
  });

  // Intro & Diary Modal
  const openIntro = () => {
    renderIntroSheet();
    el.introOverlay.classList.add('open');
  };
  const closeIntro = () => el.introOverlay.classList.remove('open');

  document.getElementById('open-intro-header-btn').addEventListener('click', openIntro);
  document.getElementById('btn-close-intro').addEventListener('click', closeIntro);
  el.introOverlay.addEventListener('click', (e) => {
    if (e.target === el.introOverlay) closeIntro();
  });

  el.btnToggleStatus.addEventListener('click', async () => {
    if (!state.currentDate) return;
    state.currentDate.status = state.currentDate.status === 'completed' ? 'planned' : 'completed';
    await DataService.saveDate(state.currentDate);
    await refreshAllDatesList();
    renderHeaderAndChips();
    renderIntroSheet();
    showToast(state.currentDate.status === 'completed' ? '💕 완료된 추억으로 전환했어요!' : '📅 예정 플래너로 전환했어요');
  });

  document.getElementById('btn-save-review').addEventListener('click', async () => {
    if (!state.currentDate) return;
    state.currentDate.review = el.inputDateReview.value.trim();
    await DataService.saveDate(state.currentDate);
    await refreshAllDatesList();
    showToast('✍️ 한줄 일기가 DB에 저장되었어요!');
  });

  document.getElementById('btn-start-sim').addEventListener('click', () => {
    closeIntro();
    setFollowCouple(true);
    state.progress = 0;
    state.lastPanTs = 0;
    updateSimulationFrame(0, true);
    setPlaying(true);
  });

  document.getElementById('btn-intro-to-editor').addEventListener('click', () => {
    closeIntro();
    openEditor();
  });

  // Editor Modal
  document.getElementById('btn-open-editor').addEventListener('click', openEditor);
  document.getElementById('btn-close-editor').addEventListener('click', closeEditor);
  document.getElementById('btn-cancel-editor').addEventListener('click', closeEditor);
  el.editorOverlay.addEventListener('click', (e) => {
    if (e.target === el.editorOverlay) closeEditor();
  });

  document.getElementById('btn-place-search').addEventListener('click', () => searchPlaces(el.inputPlaceSearch.value));
  el.inputPlaceSearch.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchPlaces(el.inputPlaceSearch.value);
    }
  });
  document.getElementById('btn-pick-on-map').addEventListener('click', enterPickOnMapMode);
  document.getElementById('btn-cancel-pick').addEventListener('click', () => {
    exitPickOnMapMode();
    el.editorOverlay.classList.add('open');
  });

  document.getElementById('preset-chips').querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = QUICK_PRESETS[btn.getAttribute('data-preset')];
      if (p) appendStopToDraft(p);
    });
  });

  document.getElementById('btn-save-course').addEventListener('click', async () => {
    if (!state.draftDate || state.draftDate.stops.length === 0) return;
    state.draftDate.dateStr = el.inputCourseDate.value || todayIso();
    state.draftDate.status = el.inputCourseStatus.value || 'planned';
    state.draftDate.title = el.inputCourseTitle.value.trim() || '우리의 데이트 코스';
    closeEditor();

    // Compute and cache walking routes into DB!
    const computedLegs = await computeLegsForDate(state.draftDate);
    state.draftDate.routeLegs = computedLegs.map((l) => ({
      key: l.key,
      distance: l.distance,
      duration: l.duration,
      coords: l.coords,
    }));

    const saved = await DataService.saveDate(state.draftDate);
    await refreshAllDatesList();
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    await selectDate(saved, { autoPlay: true, showIntro: false, switchToMap: true });
    showToast('💾 DB에 저장하고 시뮬레이션을 시작합니다!');
  });

  // Share Course Link
  document.getElementById('btn-share-course').addEventListener('click', async () => {
    if (!state.currentDate) return;
    const hash = encodeDateToHash(state.currentDate);
    const shareUrl = `${window.location.origin}${window.location.pathname}#c=${hash}`;
    history.replaceState(null, '', `#c=${hash}`);
    try {
      if (navigator.share) {
        await navigator.share({ title: state.currentDate.title, text: '우리 데이트 코스 봐봐 💕', url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      showToast('🔗 데이트 코스 공유 링크 복사 완료!');
    } catch {
      showToast('🔗 주소창의 링크를 복사해 공유하세요!');
    }
  });

  // History Calendar & Filters
  document.getElementById('btn-cal-prev').addEventListener('click', () => {
    state.calMonth--;
    if (state.calMonth < 0) {
      state.calMonth = 11;
      state.calYear--;
    }
    renderCalendar();
  });
  document.getElementById('btn-cal-next').addEventListener('click', () => {
    state.calMonth++;
    if (state.calMonth > 11) {
      state.calMonth = 0;
      state.calYear++;
    }
    renderCalendar();
  });
  document.getElementById('btn-cal-clear').addEventListener('click', () => {
    state.calSelectedDate = null;
    renderHistoryTab();
  });
  document.getElementById('btn-cal-add-here').addEventListener('click', () => openNewDateModal(state.calSelectedDate));
  document.getElementById('btn-new-date').addEventListener('click', () => openNewDateModal(state.calSelectedDate || todayIso()));

  document.getElementById('history-filters').querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.historyFilter = btn.getAttribute('data-filter');
      document.getElementById('history-filters').querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderDateHistoryList();
    });
  });

  // New Date Modal
  document.getElementById('btn-close-new-date').addEventListener('click', closeNewDateModal);
  document.getElementById('btn-cancel-new-date').addEventListener('click', closeNewDateModal);
  el.newDateOverlay.addEventListener('click', (e) => {
    if (e.target === el.newDateOverlay) closeNewDateModal();
  });
  document.getElementById('btn-confirm-new-date').addEventListener('click', async () => {
    const dateStr = el.newDateStr.value || todayIso();
    const title = el.newDateName.value.trim() || `${dateStr} 데이트`;
    const status = el.newDateStatus.value || 'planned';
    const created = {
      id: `date-${Date.now()}`,
      dateStr,
      title,
      status,
      review: '',
      rating: 5,
      stops: [
        {
          id: `stop-${Date.now()}`,
          name: '첫 번째 장소 (검색해서 변경)',
          address: '서울특별시',
          category: 'meet',
          startTime: '14:00',
          endTime: '15:00',
          lat: 37.5665,
          lng: 126.978,
          memo: '여기서 만나요!',
          bubble: '데이트 시작! 👋',
          walkBubble: '다음 장소로 이동 중 🚶',
        },
      ],
      routeLegs: [],
    };
    const saved = await DataService.saveDate(created);
    await refreshAllDatesList();
    closeNewDateModal();
    await selectDate(saved, { switchToMap: true, autoPlay: false, showIntro: false });
    openEditor();
  });

  // Footprints Fit
  document.getElementById('btn-footprints-fit').addEventListener('click', () => renderFootprintsTab());

  // Settings: Supabase & Kakao & Backup
  document.getElementById('btn-connect-supabase').addEventListener('click', async () => {
    const nextCfg = {
      ...loadConfig(),
      mode: 'supabase',
      supabaseUrl: el.cfgSbUrl.value.trim(),
      supabaseAnonKey: el.cfgSbKey.value.trim(),
      coupleCode: el.cfgCoupleCode.value.trim() || 'our-date',
    };
    if (!nextCfg.supabaseUrl || !nextCfg.supabaseAnonKey) {
      showToast('Supabase URL과 Anon Key를 입력해 주세요.');
      return;
    }
    showToast('☁️ Supabase 연결 확인 중...');
    try {
      await SupabaseStore.testConnection(nextCfg);
      saveConfig(nextCfg);
      await bootDataAndRender(false);
      renderSettingsTab();
      showToast('✅ Supabase 클라우드 DB 연결 성공!');
    } catch (err) {
      showToast(`연결 실패: ${err.message}`);
    }
  });

  document.getElementById('btn-sync-to-cloud').addEventListener('click', async () => {
    const nextCfg = {
      ...loadConfig(),
      mode: 'supabase',
      supabaseUrl: el.cfgSbUrl.value.trim(),
      supabaseAnonKey: el.cfgSbKey.value.trim(),
      coupleCode: el.cfgCoupleCode.value.trim() || 'our-date',
    };
    if (!nextCfg.supabaseUrl || !nextCfg.supabaseAnonKey) {
      showToast('먼저 Supabase URL과 키를 입력해 주세요.');
      return;
    }
    try {
      showToast('☁️ 로컬 데이터를 클라우드로 업로드 중...');
      await SupabaseStore.testConnection(nextCfg);
      const res = await DataService.syncLocalToCloud(nextCfg, (cur, tot, msg) => showToast(`${msg} (${cur}/${tot})`));
      saveConfig(nextCfg);
      await bootDataAndRender(false);
      renderSettingsTab();
      showToast(`✅ 일정 ${res.datesCount}건 · 미디어 ${res.mediaCount}개 동기화 완료!`);
    } catch (err) {
      showToast(`동기화 실패: ${err.message}`);
    }
  });

  document.getElementById('btn-switch-local').addEventListener('click', async () => {
    const cfg = loadConfig();
    cfg.mode = 'local';
    saveConfig(cfg);
    await bootDataAndRender(false);
    renderSettingsTab();
    showToast('📱 로컬 IndexedDB 모드로 전환되었습니다.');
  });

  document.getElementById('btn-copy-sql').addEventListener('click', async () => {
    try {
      const res = await fetch('./supabase/schema.sql');
      const sql = await res.text();
      await navigator.clipboard.writeText(sql);
      showToast('📋 schema.sql 복사 완료! Supabase SQL Editor에 붙여넣으세요.');
    } catch {
      showToast('GitHub 저장소의 supabase/schema.sql을 확인해 주세요.');
    }
  });

  document.getElementById('btn-save-kakao-key').addEventListener('click', () => {
    const cfg = loadConfig();
    cfg.kakaoRestKey = el.cfgKakaoKey.value.trim();
    saveConfig(cfg);
    showToast(cfg.kakaoRestKey ? '✅ 카카오 장소 검색 키 저장 완료!' : '카카오 키가 제거되었습니다.');
  });

  document.getElementById('btn-export-json').addEventListener('click', async () => {
    const json = await DataService.exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `datelog-backup-${todayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('💾 JSON 백업 파일 다운로드 완료!');
  });

  document.getElementById('input-import-json').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const count = await DataService.importBackupJson(await file.text());
      await bootDataAndRender(false);
      renderSettingsTab();
      showToast(`✅ ${count}건의 데이트 기록을 복원했어요!`);
    } catch (err) {
      showToast(`복원 실패: ${err.message}`);
    }
    e.target.value = '';
  });

  // Lightbox Events
  document.getElementById('btn-lightbox-close').addEventListener('click', closeLightbox);
  document.getElementById('btn-lightbox-save-caption').addEventListener('click', async () => {
    const item = state.lightboxItems[state.lightboxIndex];
    if (!item) return;
    const cap = el.lightboxCaptionInput.value.trim();
    await DataService.updateMediaCaption(item.id, cap);
    item.caption = cap;
    showToast('코멘트 저장 완료!');
  });
  document.getElementById('btn-lightbox-delete').addEventListener('click', async () => {
    const item = state.lightboxItems[state.lightboxIndex];
    if (!item || !confirm('이 사진/영상을 삭제할까요?')) return;
    await DataService.deleteMedia(item);
    closeLightbox();
    if (state.currentDate) {
      state.currentMedia = await DataService.listMediaByDate(state.currentDate.id);
      await refreshAllDatesList();
      renderCourseOnMap();
      renderHeaderAndChips();
      renderIntroSheet();
      renderDockMediaForStop(state.activeStopIdForMedia || state.currentDate.stops[0]?.id);
    }
    showToast('삭제되었습니다.');
  });
}

/* ---------- Boot ---------- */

async function bootDataAndRender(showInitialIntro = true) {
  await refreshAllDatesList();

  // Check if opened via shared link (#c=...)
  if (window.location.hash && window.location.hash.startsWith('#c=')) {
    const shared = decodeDateFromHash(window.location.hash);
    if (shared) {
      const saved = await DataService.saveDate(shared);
      await refreshAllDatesList();
      history.replaceState(null, '', window.location.pathname + window.location.search);
      await selectDate(saved, { showIntro: showInitialIntro, autoPlay: false });
      showToast('💌 공유받은 데이트 코스를 저장했어요!');
      return;
    }
  }

  // Seed initial Cheongnyangni Dune 3 course if DB is empty
  if (state.dates.length === 0) {
    const seed = createDefaultSeedDate();
    await DataService.saveDate(seed);
    await refreshAllDatesList();
  }

  const latest = state.dates[0];
  if (latest?.dateStr) {
    const [y, m] = latest.dateStr.split('-').map(Number);
    if (y && m) {
      state.calYear = y;
      state.calMonth = m - 1;
    }
  }
  await selectDate(latest, { showIntro: showInitialIntro, autoPlay: false });
}

async function boot() {
  cacheDom();
  initMap();
  bindEvents();
  await bootDataAndRender(true);
}

window.addEventListener('DOMContentLoaded', boot);
