/* =========================================================
   코스로그 (CourseLog) · 일정 플래너 & 방문 기록 앱
   ========================================================= */

import { DataService, SupabaseStore, loadConfig, saveConfig } from './db.js';

const CATEGORY_META = {
  meet: { label: '만남', defaultBubble: '출발 지점 도착' },
  food: { label: '식사', defaultBubble: '식사 중' },
  movie: { label: '영화', defaultBubble: '영화 관람 중' },
  shop: { label: '쇼핑', defaultBubble: '구경 중' },
  drink: { label: '술/바', defaultBubble: '저녁 한잔' },
  cafe: { label: '카페', defaultBubble: '카페 휴식' },
  walk: { label: '산책', defaultBubble: '산책 중' },
  etc: { label: '장소', defaultBubble: '체류 중' },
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
    title: '청량리 · 동대문 코스',
    status: 'planned',
    review: '',
    rating: 5,
    stops: [
      {
        id: 'stop-1',
        name: '청량리역',
        address: '서울 동대문구 왕산로 214',
        category: 'meet',
        startTime: '13:30',
        endTime: '13:35',
        lat: 37.580404,
        lng: 127.046138,
        memo: '청량리역 앞 만남',
        bubble: '청량리역 도착',
        walkBubble: '탕화쿵푸 이동 중',
      },
      {
        id: 'stop-2',
        name: '탕화쿵푸마라탕 청량리역점',
        address: '서울 동대문구 왕산로 209, 2층',
        category: 'food',
        startTime: '13:40',
        endTime: '14:35',
        lat: 37.580947,
        lng: 127.045866,
        memo: '영화 전 마라탕 식사',
        bubble: '마라탕 식사 중',
        walkBubble: '롯데시네마 이동 중',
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
        memo: '듄 3 · 청량리 1관 LASER · J17, J18',
        bubble: '듄 3 관람 (1관 LASER)',
        walkBubble: '롯데몰 이동 중',
      },
      {
        id: 'stop-4',
        name: '롯데몰 청량리',
        address: '서울 동대문구 왕산로 214',
        category: 'shop',
        startTime: '17:30',
        endTime: '18:45',
        lat: 37.580115,
        lng: 127.04731,
        memo: '영화 끝나고 롯데몰 구경',
        bubble: '롯데몰 구경 중',
        walkBubble: '울솔로 도보 이동 중',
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
        memo: '동대문구청 인근 울솔에서 저녁 한잔',
        bubble: '울솔 도착',
        walkBubble: '이동 중',
      },
    ],
    routeLegs: [],
  };
}

/* ---------- State ---------- */

const state = {
  activeTab: 'map',
  historyView: 'list', // 'list' | 'allmap'
  dates: [],
  allMedia: [],
  currentDate: null,
  currentMedia: [],
  draftDate: null,
  legs: [],
  segments: [],
  totalWeight: 1,
  progress: 0,
  isPlaying: false,
  speed: 1,
  followCouple: true,
  isPickingOnMap: false,
  lastFrameTs: 0,
  lastPanTs: 0,
  lastFaceLeft: false,
  activeStopId: null,
  calYear: 2026,
  calMonth: 11,
  calSelectedDate: null,
  historyFilter: 'all',
  lightboxItems: [],
  lightboxIndex: 0,
};

let map;
let footprintsMap = null;
let footprintMarkers = [];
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
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function formatDateKorean(isoStr) {
  if (!isoStr) return '';
  const [y, m, day] = isoStr.split('-').map(Number);
  if (!y || !m || !day) return isoStr;
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return `${y}.${String(m).padStart(2, '0')}.${String(day).padStart(2, '0')} (${days[new Date(y, m - 1, day).getDay()]})`;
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
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function formatDistance(meters) {
  if (!meters || meters < 10) return '바로 앞';
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(2)}km`;
}

function formatWalkMin(seconds, meters) {
  const mins = seconds ? Math.max(1, Math.round(seconds / 60)) : Math.max(1, Math.round((meters || 80) / 70));
  return `도보 ${mins}분`;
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
  showToast._timer = setTimeout(() => el.toast.classList.remove('show'), 2200);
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
    const bytes = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || !Array.isArray(parsed.s) || parsed.s.length < 1) return null;
    return {
      id: `date-shared-${Date.now()}`,
      dateStr: parsed.d || todayIso(),
      title: parsed.t || '공유 코스',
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

/* ---------- Routing ---------- */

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

/* ---------- Timeline Simulation ---------- */

function buildTimelineSegments() {
  const stops = state.currentDate?.stops || [];
  const segs = [];
  let cursor = 0;

  for (let i = 0; i < stops.length; i++) {
    const stop = stops[i];
    const stayDurSec = 3.0;
    const startMin = parseMinutes(stop.startTime);
    const endMin = Math.max(startMin + 5, parseMinutes(stop.endTime));

    segs.push({ type: 'stay', stopIndex: i, startW: cursor, endW: cursor + stayDurSec, weight: stayDurSec, startMin, endMin });
    cursor += stayDurSec;

    if (i < stops.length - 1) {
      const leg = state.legs[i];
      const nextStop = stops[i + 1];
      const dist = leg ? leg.distance : 300;
      const walkDurSec = Math.min(9.0, Math.max(3.5, 2.8 + (dist / 1000) * 5.5));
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
    for (let i = 0; i < seg.stopIndex; i++) if (state.legs[i]) traveled.push(state.legs[i].coords);
    return { mode: 'stay', stopIndex: seg.stopIndex, stop, lat: stop.lat, lng: stop.lng, dx: 0, currentMin, traveledMulti: traveled };
  }

  const fromStop = stops[seg.fromIndex];
  const toStop = stops[seg.toIndex];
  const leg = state.legs[seg.legIndex];
  const sample = sampleAlongLeg(leg, localT);
  const traveled = [];
  for (let i = 0; i < seg.legIndex; i++) if (state.legs[i]) traveled.push(state.legs[i].coords);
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

/* ---------- Minimalist Modern 2-Person Walker SVG ---------- */

function createWalkerIconHtml() {
  return `
    <div id="couple-stage" class="couple-stage">
      <div id="couple-bubble" class="couple-bubble">청량리역 도착</div>
      <div class="couple-avatar">
        <div class="couple-avatar-inner">
          <svg viewBox="0 0 64 64" width="48" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="#18181B" stroke="#FFFFFF" stroke-width="3.5"/>
            <!-- Person A (Left, slate/white) -->
            <circle cx="24" cy="22" r="5.2" fill="#FFFFFF"/>
            <path d="M16 42 C16 34 19 30 24 30 C29 30 32 34 32 42" fill="#FFFFFF"/>
            <!-- Person B (Right, cobalt accent) -->
            <circle cx="40" cy="23.5" r="4.8" fill="#93C5FD"/>
            <path d="M33 42 C33 35 35.8 31.5 40 31.5 C44.2 31.5 47 35 47 42" fill="#60A5FA"/>
          </svg>
        </div>
      </div>
      <div class="couple-shadow"></div>
    </div>
  `;
}

/* ---------- Map Setup & Rendering ---------- */

function initMap() {
  map = L.map('map', {
    center: [37.5784, 127.045],
    zoom: 16,
    zoomControl: false,
    attributionControl: true,
  });

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap',
  }).addTo(map);

  baseRouteLayer = L.polyline([], {
    color: '#94A3B8',
    weight: 4.5,
    opacity: 0.72,
    dashArray: '7 8',
    lineCap: 'round',
    lineJoin: 'round',
  }).addTo(map);

  progressRouteLayer = L.polyline([], {
    color: '#2563EB',
    weight: 5.5,
    opacity: 0.96,
    lineCap: 'round',
    lineJoin: 'round',
  }).addTo(map);

  coupleMarker = L.marker([37.580404, 127.046138], {
    icon: L.divIcon({
      className: 'couple-marker-wrap',
      html: createWalkerIconHtml(),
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
    const hasMedia = state.currentMedia.some((m) => m.stopId === stop.id);
    const html = `
      <div class="stop-pin" data-stop-idx="${idx}">
        <span class="stop-num">${idx + 1}</span>
        <span class="stop-name-text">${escapeHtml(stop.name)}</span>
        ${hasMedia ? '<span class="stop-photo-dot" title="사진 있음"></span>' : ''}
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
    paddingTopLeft: [56, 98],
    paddingBottomRight: [56, 200],
    maxZoom: 16,
  });
}

/* ---------- Header, Ticks & Dock Sync ---------- */

function renderHeaderAndTicks() {
  const d = state.currentDate;
  if (!d) return;
  const stops = d.stops || [];
  const statusTxt = d.status === 'completed' ? '완료' : '예정';
  el.headerTitle.textContent = d.title;
  el.headerMeta.textContent = `${d.dateStr.replace(/-/g, '.')} · ${statusTxt} · ${stops.length}곳`;

  const staySegs = state.segments.filter((s) => s.type === 'stay');
  el.scrubberTicks.innerHTML = staySegs
    .map((seg, i) => {
      const pct = Math.min(97, Math.max(3, (seg.startW / state.totalWeight) * 100));
      return `<button type="button" class="tick-btn" data-tick-idx="${i}" style="left:${pct.toFixed(2)}%;" title="${escapeHtml(stops[i]?.name || '')}">${i + 1}</button>`;
    })
    .join('');

  el.scrubberTicks.querySelectorAll('[data-tick-idx]').forEach((btn) => {
    btn.addEventListener('click', () => jumpToStop(Number(btn.getAttribute('data-tick-idx'))));
  });
}

function syncDockMediaCount(stopId) {
  state.activeStopId = stopId;
  const count = state.currentMedia.filter((m) => m.stopId === stopId).length;
  el.dockMediaCount.textContent = count > 0 ? `사진 ${count}` : '사진';
  el.btnDockMedia.classList.toggle('has-media', count > 0);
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

  if (snap.mode === 'walk') {
    if (Math.abs(snap.dx) > 0.000008) state.lastFaceLeft = snap.dx < 0;
    if (stageEl) {
      stageEl.classList.add('is-walking');
      stageEl.classList.toggle('face-left', state.lastFaceLeft);
    }
    if (bubbleEl) bubbleEl.textContent = snap.fromStop.walkBubble || `${snap.toStop.name} 이동 중`;

    el.phaseBadge.className = 'phase-badge walking';
    el.phaseBadge.textContent = `이동 · ${formatDistance(snap.leg.distance)}`;
    el.timeRangeLabel.textContent = `${snap.fromStop.endTime} → ${snap.toStop.startTime}`;
    el.activePlaceName.textContent = `${snap.fromStop.name} → ${snap.toStop.name}`;
    el.activeTicketStrip.classList.add('hidden');
    el.activeTicketStrip.innerHTML = '';
    el.activePlaceMemo.textContent = `${formatWalkMin(snap.leg.duration, snap.leg.distance)} · 도보 경로`;
    updateExternalMapLink(snap.toStop);
    highlightActiveStop(snap.toIndex, snap.fromIndex);
    syncDockMediaCount(snap.toStop.id);
  } else {
    const meta = CATEGORY_META[snap.stop.category] || CATEGORY_META.etc;
    if (stageEl) {
      stageEl.classList.remove('is-walking');
      stageEl.classList.remove('face-left');
    }
    if (bubbleEl) bubbleEl.textContent = snap.stop.bubble || meta.defaultBubble;

    el.phaseBadge.className = 'phase-badge';
    el.phaseBadge.textContent = meta.label;
    el.timeRangeLabel.textContent = `${snap.stop.startTime} - ${snap.stop.endTime}`;
    el.activePlaceName.textContent = snap.stop.name;

    if (snap.stop.ticket && (snap.stop.ticket.movie || snap.stop.ticket.hall || snap.stop.ticket.seats)) {
      const tk = snap.stop.ticket;
      el.activeTicketStrip.innerHTML = `
        ${tk.movie ? `<span class="ticket-pill accent">${escapeHtml(tk.movie)}</span>` : ''}
        ${tk.hall ? `<span class="ticket-pill">${escapeHtml(tk.hall)}</span>` : ''}
        ${tk.seats ? `<span class="ticket-pill">${escapeHtml(tk.seats)}</span>` : ''}
      `;
      el.activeTicketStrip.classList.remove('hidden');
      el.activePlaceMemo.textContent = snap.stop.address || '';
    } else {
      el.activeTicketStrip.classList.add('hidden');
      el.activeTicketStrip.innerHTML = '';
      el.activePlaceMemo.textContent = snap.stop.memo || snap.stop.address || '';
    }
    updateExternalMapLink(snap.stop);
    highlightActiveStop(snap.stopIndex, snap.stopIndex - 1);
    syncDockMediaCount(snap.stop.id);
  }

  const staySegs = state.segments.filter((s) => s.type === 'stay');
  const activeIdx = snap.mode === 'stay' ? snap.stopIndex : snap.toIndex;
  el.scrubberTicks.querySelectorAll('.tick-btn').forEach((btn, i) => {
    const seg = staySegs[i];
    if (!seg) return;
    btn.classList.toggle('passed', state.progress * state.totalWeight >= seg.startW - 0.01);
    btn.classList.toggle('current', i === activeIdx);
  });

  if (allowPan && state.followCouple) {
    const now = performance.now();
    if (now - state.lastPanTs > 420) {
      state.lastPanTs = now;
      const targetPt = map.project([snap.lat, snap.lng], map.getZoom());
      targetPt.y += 55;
      map.panTo(map.unproject(targetPt, map.getZoom()), { animate: true, duration: 0.45, easeLinearity: 0.35 });
    }
  }
}

function updateExternalMapLink(stop) {
  el.linkKakao.href = `https://map.kakao.com/link/map/${encodeURIComponent(stop.name)},${stop.lat},${stop.lng}`;
}

function highlightActiveStop(activeIdx, visitedUpToIdx) {
  stopMarkers.forEach((m, idx) => {
    m.setZIndexOffset(idx === activeIdx ? 900 : 500 + idx);
    const pin = m.getElement()?.querySelector('.stop-pin');
    if (!pin) return;
    pin.classList.toggle('is-active', idx === activeIdx);
    pin.classList.toggle('is-visited', idx <= visitedUpToIdx);
  });
}

function setPlaying(playing) {
  state.isPlaying = playing;
  el.playBtn.classList.toggle('playing', playing);
  el.playIcon.textContent = playing ? '⏸' : '▶';
  el.playLabel.textContent = playing ? '일시정지' : state.progress >= 0.995 ? '다시 재생' : '재생';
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
    showToast('시뮬레이션 완료');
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

/* ---------- Stop Media Sheet & Lightbox ---------- */

function openMediaSheet(stopId) {
  if (!state.currentDate) return;
  const stop = state.currentDate.stops.find((s) => s.id === stopId) || state.currentDate.stops[0];
  if (!stop) return;
  state.activeStopId = stop.id;
  el.mediaStopLabel.textContent = `${stop.name} (${stop.startTime} - ${stop.endTime})`;
  const q = encodeURIComponent(stop.name + (stop.address ? ' ' + stop.address.split(' ').slice(0, 2).join(' ') : ''));
  el.mediaLinkKakao.href = `https://map.kakao.com/link/map/${encodeURIComponent(stop.name)},${stop.lat},${stop.lng}`;
  el.mediaLinkNaver.href = `https://map.naver.com/p/search/${q}`;

  renderMediaSheetGrid();
  el.mediaOverlay.classList.add('open');
}

function renderMediaSheetGrid() {
  const items = state.currentMedia.filter((m) => m.stopId === state.activeStopId);
  if (items.length === 0) {
    el.mediaSheetGrid.innerHTML = `<div class="media-empty">등록된 사진이나 영상이 없습니다.<br>위 버튼으로 추가할 수 있습니다.</div>`;
    return;
  }
  el.mediaSheetGrid.innerHTML = items
    .map((m, idx) => {
      const inner =
        m.mediaType === 'video'
          ? `<video src="${m.url}" muted playsinline></video><span class="media-video-badge">영상</span>`
          : `<img src="${m.url}" alt="${escapeHtml(m.caption || '')}" loading="lazy" />`;
      return `<button type="button" class="media-grid-item" data-open-lb="${idx}">${inner}</button>`;
    })
    .join('');

  el.mediaSheetGrid.querySelectorAll('[data-open-lb]').forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(items, Number(btn.getAttribute('data-open-lb'))));
  });
}

async function handleMediaUpload(files) {
  if (!files || files.length === 0 || !state.currentDate) return;
  const stopId = state.activeStopId || state.currentDate.stops[0]?.id;
  if (!stopId) return;

  showToast(`${files.length}개 파일 저장 중...`);
  let uploaded = 0;
  for (const file of Array.from(files)) {
    try {
      await DataService.addMedia({ dateId: state.currentDate.id, stopId, file, caption: '' });
      uploaded++;
    } catch (err) {
      showToast(err.message || '업로드 실패');
    }
  }

  if (uploaded > 0) {
    state.currentMedia = await DataService.listMediaByDate(state.currentDate.id);
    await refreshAllDatesList();
    renderCourseOnMap();
    renderHeaderAndTicks();
    renderIntroSheet();
    renderMediaSheetGrid();
    syncDockMediaCount(stopId);
    showToast(`${uploaded}개 저장 완료`);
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
  el.lightboxMeta.textContent = `${state.lightboxIndex + 1} / ${state.lightboxItems.length}`;
  el.lightboxCaptionInput.value = item.caption || '';
  el.lightboxStage.innerHTML =
    item.mediaType === 'video'
      ? `<video src="${item.url}" controls autoplay playsinline></video>`
      : `<img src="${item.url}" alt="${escapeHtml(item.caption || '')}" />`;
}

function closeLightbox() {
  el.lightboxOverlay.classList.remove('open');
  el.lightboxStage.innerHTML = '';
}

/* ---------- Itinerary & Diary Sheet ---------- */

function renderIntroSheet() {
  const d = state.currentDate;
  if (!d) return;
  const stops = d.stops || [];
  const totalDist = state.legs.reduce((sum, l) => sum + (l ? l.distance : 0), 0);
  const totalDurSec = state.legs.reduce((sum, l) => sum + (l ? l.duration : 0), 0);
  const firstTime = stops[0]?.startTime || '13:30';
  const lastTime = stops[stops.length - 1]?.endTime || '21:30';

  el.introDateBadge.textContent = formatDateKorean(d.dateStr);
  el.btnToggleStatus.className = `status-pill ${d.status}`;
  el.btnToggleStatus.textContent = d.status === 'completed' ? '완료 · 예정으로' : '예정 · 완료 처리';
  el.introCourseTitle.textContent = d.title;
  el.inputDateReview.value = d.review || '';

  el.introStats.innerHTML = `
    <span class="stat-pill">${escapeHtml(firstTime)} - ${escapeHtml(lastTime)}</span>
    <span class="stat-pill">${stops.length}곳</span>
    <span class="stat-pill">${formatDistance(totalDist)} (${formatWalkMin(totalDurSec, totalDist)})</span>
    <span class="stat-pill">사진 ${state.currentMedia.length}</span>
  `;

  let html = '';
  stops.forEach((s, i) => {
    const meta = CATEGORY_META[s.category] || CATEGORY_META.etc;
    const isLast = i === stops.length - 1;
    const stopMedia = state.currentMedia.filter((m) => m.stopId === s.id);
    const ticketHtml =
      s.ticket && (s.ticket.movie || s.ticket.hall || s.ticket.seats)
        ? `<div class="itinerary-ticket">${[s.ticket.movie, s.ticket.hall, s.ticket.seats].filter(Boolean).map((v) => `<span>${escapeHtml(v)}</span>`).join('<span>·</span>')}</div>`
        : '';
    const mediaHtml =
      stopMedia.length > 0
        ? `<div class="history-thumbs" style="margin:7px 0 0;">${stopMedia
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
            <span class="itinerary-time">${escapeHtml(s.startTime)} - ${escapeHtml(s.endTime)}</span>
            <span style="font-size:11px; font-weight:700; color:var(--ink-tertiary);">${meta.label}</span>
          </div>
          <h4 class="itinerary-name">${escapeHtml(s.name)}</h4>
          ${s.address ? `<p class="itinerary-addr">${escapeHtml(s.address)}</p>` : ''}
          ${ticketHtml}
          ${s.memo && !ticketHtml ? `<p class="itinerary-memo">${escapeHtml(s.memo)}</p>` : ''}
          ${mediaHtml}
        </div>
      </div>
    `;
    if (!isLast && state.legs[i]) {
      const leg = state.legs[i];
      html += `<div class="walk-connector">도보 ${formatDistance(leg.distance)} · ${formatWalkMin(leg.duration, leg.distance)}</div>`;
    }
  });
  el.itineraryList.innerHTML = html;

  el.itineraryList.querySelectorAll('[data-intro-media]').forEach((node) => {
    node.addEventListener('click', () => {
      const idx = state.currentMedia.findIndex((m) => m.id === node.getAttribute('data-intro-media'));
      if (idx >= 0) openLightbox(state.currentMedia, idx);
    });
  });
}

/* ---------- Date Selection & Data Loading ---------- */

async function selectDate(dateObj, { autoPlay = false, showIntro = false, switchToMap = false } = {}) {
  setPlaying(false);
  state.currentDate = clone(dateObj);
  state.currentMedia = await DataService.listMediaByDate(dateObj.id);
  state.legs = await computeLegsForDate(state.currentDate);

  if (state.legs.length > 0 && (!dateObj.routeLegs || dateObj.routeLegs.length !== state.legs.length)) {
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
  renderHeaderAndTicks();
  renderIntroSheet();
  setFollowCouple(true);
  state.lastPanTs = 0;
  updateSimulationFrame(0, false);

  if (showIntro) el.introOverlay.classList.add('open');
  else el.introOverlay.classList.remove('open');

  if (autoPlay) setTimeout(() => setPlaying(true), 250);
}

async function refreshAllDatesList() {
  state.dates = await DataService.listDates();
  state.allMedia = await DataService.listAllMedia();
}

/* ---------- Tab 2: History (List + Cumulative Map) ---------- */

function renderHistoryTab() {
  el.historyListPanel.classList.toggle('hidden', state.historyView !== 'list');
  el.historyMapPanel.classList.toggle('hidden', state.historyView !== 'allmap');
  if (state.historyView === 'list') {
    renderCalendar();
    renderDateHistoryList();
  } else {
    renderFootprintsMap();
  }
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
  for (let i = 0; i < firstDay; i++) html += `<div class="cal-cell empty"></div>`;
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const entries = byDate.get(iso) || [];
    const dots = entries.slice(0, 3).map((e) => `<span class="cal-dot ${e.status}"></span>`).join('');
    const classes = ['cal-cell', iso === todayStr ? 'is-today' : '', state.calSelectedDate === iso ? 'selected' : '']
      .filter(Boolean)
      .join(' ');
    html += `<button type="button" class="${classes}" data-cal-day="${iso}"><span>${day}</span><span class="cal-dots">${dots}</span></button>`;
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
    el.calSelectedText.textContent = formatDateKorean(state.calSelectedDate);
  } else {
    el.calSelectedBar.classList.add('hidden');
  }
}

function renderDateHistoryList() {
  let list = state.dates;
  if (state.calSelectedDate) list = list.filter((d) => d.dateStr === state.calSelectedDate);
  if (state.historyFilter !== 'all') list = list.filter((d) => d.status === state.historyFilter);

  if (list.length === 0) {
    el.dateHistoryList.innerHTML = `
      <div class="card" style="text-align:center; padding:24px 16px;">
        <div style="font-size:13.5px; font-weight:700; color:var(--ink-secondary); margin-bottom:10px;">등록된 일정이 없습니다.</div>
        <button type="button" id="btn-empty-new-date" class="btn btn-dark btn-sm">+ 새 일정 만들기</button>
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
      const routeText = (d.stops || []).map((s) => escapeHtml(s.name)).join(' → ');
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
            <button type="button" class="status-pill ${d.status}" data-toggle-card-status="${d.id}">
              ${d.status === 'completed' ? '완료' : '예정'}
            </button>
          </div>
          <h3 class="history-title">${escapeHtml(d.title)}</h3>
          <p class="history-route-line">${routeText}</p>
          ${d.review ? `<p class="history-review">${escapeHtml(d.review)}</p>` : ''}
          ${thumbsHtml}
          <div class="history-card-foot">
            <span class="history-meta-info">${d.stops.length}곳${totalDist ? ` · ${formatDistance(totalDist)}` : ''}${media.length ? ` · 사진 ${media.length}` : ''}</span>
            <div class="history-card-actions">
              <button type="button" class="btn btn-danger-soft btn-xs" data-del-date="${d.id}">삭제</button>
              <button type="button" class="btn btn-soft btn-xs" data-edit-date="${d.id}">편집</button>
              <button type="button" class="btn btn-dark btn-xs" data-open-date="${d.id}">열기</button>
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
        renderHeaderAndTicks();
        renderIntroSheet();
      }
      renderHistoryTab();
      showToast(target.status === 'completed' ? '완료 처리되었습니다.' : '예정으로 변경되었습니다.');
    });
  });

  el.dateHistoryList.querySelectorAll('[data-del-date]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (state.dates.length <= 1) {
        showToast('최소 1개 일정은 유지되어야 합니다.');
        return;
      }
      const id = btn.getAttribute('data-del-date');
      const target = state.dates.find((d) => d.id === id);
      if (!target || !confirm(`"${target.title}" 일정을 삭제할까요?`)) return;
      await DataService.deleteDate(id);
      await refreshAllDatesList();
      if (state.currentDate?.id === id && state.dates[0]) await selectDate(state.dates[0]);
      renderHistoryTab();
      showToast('삭제되었습니다.');
    });
  });
}

function renderFootprintsMap() {
  const allStops = [];
  let totalMeters = 0;
  state.dates.forEach((d) => {
    (d.routeLegs || []).forEach((l) => (totalMeters += l.distance || 0));
    (d.stops || []).forEach((s) => allStops.push({ ...s, dateObj: d }));
  });

  el.footprintsStats.innerHTML = `
    <div class="stat-box"><span class="stat-val">${state.dates.length}</span><span class="stat-lbl">일정</span></div>
    <div class="stat-box"><span class="stat-val">${allStops.length}</span><span class="stat-lbl">장소</span></div>
    <div class="stat-box"><span class="stat-val">${(totalMeters / 1000).toFixed(1)}km</span><span class="stat-lbl">도보</span></div>
    <div class="stat-box"><span class="stat-val">${state.allMedia.length}</span><span class="stat-lbl">사진/영상</span></div>
  `;

  if (!footprintsMap) {
    footprintsMap = L.map('footprints-map', { center: [37.578, 127.045], zoom: 14, zoomControl: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(footprintsMap);
  }

  setTimeout(() => {
    footprintsMap.invalidateSize();
    footprintMarkers.forEach((m) => footprintsMap.removeLayer(m));
    footprintMarkers = [];

    const pts = [];
    allStops.forEach((item, idx) => {
      const icon = L.divIcon({
        className: 'stop-marker-wrap',
        html: `<div class="stop-pin is-visited"><span class="stop-num">${idx + 1}</span></div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      const marker = L.marker([item.lat, item.lng], { icon }).addTo(footprintsMap);
      marker.bindPopup(`
        <div style="font-family:var(--font-sans); min-width:140px;">
          <div style="font-size:11px; font-weight:700; color:#2563EB;">${escapeHtml(item.dateObj.dateStr)} · ${item.dateObj.status === 'completed' ? '완료' : '예정'}</div>
          <div style="font-size:13.5px; font-weight:800; margin:2px 0;">${escapeHtml(item.name)}</div>
          <div style="font-size:11px; color:#52525B; margin-bottom:7px;">${escapeHtml(item.dateObj.title)}</div>
          <button type="button" data-fp-open="${item.dateObj.id}" style="width:100%; padding:6px 8px; border-radius:7px; background:#18181B; color:#fff; font-size:11px; font-weight:700; border:none; cursor:pointer;">코스 열기</button>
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

    if (pts.length > 0) footprintsMap.fitBounds(L.latLngBounds(pts), { padding: [44, 44], maxZoom: 16 });
  }, 80);
}

/* ---------- Tab 3: Settings ---------- */

function renderSettingsTab() {
  const cfg = loadConfig();
  const isCloud = DataService.isCloud();
  el.dbModeBadge.className = `mode-badge ${isCloud ? 'cloud' : 'local'}`;
  el.dbModeBadge.textContent = isCloud ? 'Supabase 클라우드' : '로컬 DB';

  const totalBytes = state.allMedia.reduce((sum, m) => sum + (m.sizeBytes || 0), 0);
  el.storageSummary.textContent = `일정 ${state.dates.length}건 · 사진/영상 ${state.allMedia.length}개 (${(totalBytes / (1024 * 1024)).toFixed(2)} MB)`;

  el.cfgSbUrl.value = cfg.supabaseUrl;
  el.cfgSbKey.value = cfg.supabaseAnonKey;
  el.cfgCoupleCode.value = cfg.coupleCode;
  el.cfgKakaoKey.value = cfg.kakaoRestKey;
}

/* ---------- Course Editor ---------- */

function openEditor() {
  if (!state.currentDate) return;
  setPlaying(false);
  state.draftDate = clone(state.currentDate);
  el.inputCourseDate.value = state.draftDate.dateStr;
  el.inputCourseStatus.value = state.draftDate.status || 'planned';
  el.inputCourseTitle.value = state.draftDate.title;
  el.searchResults.innerHTML = '';
  el.inputPlaceSearch.value = '';
  renderEditorStopList();
  el.editorOverlay.classList.add('open');
}

function closeEditor() {
  el.editorOverlay.classList.remove('open');
}

function renderEditorStopList() {
  const stops = state.draftDate.stops;
  el.editStopsCount.textContent = `장소 (${stops.length})`;

  el.editStopList.innerHTML = stops
    .map((s, idx) => {
      const catOptions = Object.entries(CATEGORY_META)
        .map(([k, v]) => `<option value="${k}" ${s.category === k ? 'selected' : ''}>${v.label}</option>`)
        .join('');
      const tk = s.ticket || {};
      const hasExtra = Boolean(s.memo || tk.movie || tk.hall || tk.seats);

      return `
        <div class="edit-stop-card" data-edit-idx="${idx}">
          <div class="edit-stop-head">
            <span class="edit-stop-badge">${idx + 1}. ${escapeHtml(s.name)}</span>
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
              <label class="field-label">분류</label>
              <select class="select-input" data-field="category">${catOptions}</select>
            </div>
          </div>

          <div class="row-2 field-group">
            <div>
              <label class="field-label">시작</label>
              <input type="time" class="text-input" data-field="startTime" value="${escapeHtml(s.startTime)}" />
            </div>
            <div>
              <label class="field-label">종료</label>
              <input type="time" class="text-input" data-field="endTime" value="${escapeHtml(s.endTime)}" />
            </div>
          </div>

          <details class="stop-details-toggle" ${hasExtra && s.category === 'movie' ? 'open' : ''}>
            <summary>메모 · 티켓 상세</summary>
            <div class="field-group" style="margin-top:8px;">
              <label class="field-label">메모</label>
              <input type="text" class="text-input" data-field="memo" value="${escapeHtml(s.memo || '')}" placeholder="간단한 메모" />
            </div>
            <div class="row-3 field-group">
              <div>
                <label class="field-label">영화/예약</label>
                <input type="text" class="text-input" style="height:34px; font-size:12px;" data-ticket="movie" value="${escapeHtml(tk.movie || '')}" placeholder="듄 3" />
              </div>
              <div>
                <label class="field-label">상영관</label>
                <input type="text" class="text-input" style="height:34px; font-size:12px;" data-ticket="hall" value="${escapeHtml(tk.hall || '')}" placeholder="1관 LASER" />
              </div>
              <div>
                <label class="field-label">좌석</label>
                <input type="text" class="text-input" style="height:34px; font-size:12px;" data-ticket="seats" value="${escapeHtml(tk.seats || '')}" placeholder="J17, J18" />
              </div>
            </div>
          </details>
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
        if (field === 'memo' && input.value.trim()) state.draftDate.stops[idx].bubble = input.value.trim().slice(0, 22);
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
        showToast('최소 1개 장소가 필요합니다.');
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

  stops.push({
    id: `stop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: stopData.name || '새 장소',
    address: stopData.address || '',
    category: stopData.category || 'etc',
    startTime: stopData.startTime || nextStart,
    endTime: stopData.endTime || nextEnd,
    lat: Number(stopData.lat),
    lng: Number(stopData.lng),
    memo: stopData.memo || '',
    bubble: `${stopData.name} 도착`,
    walkBubble: `${stopData.name} 이동 중`,
  });

  renderEditorStopList();
  showToast(`"${stopData.name}" 추가됨`);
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
  el.searchResults.innerHTML = `<div style="font-size:12px; color:var(--ink-secondary); padding:4px 2px;">검색 중...</div>`;

  const cfg = loadConfig();
  let normalized = [];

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
      el.searchResults.innerHTML = `<div style="font-size:12px; color:var(--red); padding:4px 2px;">검색 실패. 지도에서 직접 선택해 주세요.</div>`;
      return;
    }
  }

  if (normalized.length === 0) {
    el.searchResults.innerHTML = `<div style="font-size:12px; color:var(--ink-secondary); padding:4px 2px;">결과 없음. "지도에서 선택"을 이용해 주세요.</div>`;
    return;
  }

  el.searchResults.innerHTML = normalized
    .map(
      (item, idx) => `
      <button type="button" class="search-result-item" data-pick-search="${idx}">
        <div class="search-result-name">${escapeHtml(item.name)}</div>
        <div class="search-result-addr">${escapeHtml(item.address)}</div>
      </button>
    `
    )
    .join('');

  el.searchResults.querySelectorAll('[data-pick-search]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appendStopToDraft(normalized[Number(btn.getAttribute('data-pick-search'))]);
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
}

function exitPickOnMapMode() {
  state.isPickingOnMap = false;
  el.pickBanner.classList.add('hidden');
}

async function addPickedLocationToDraft(lat, lng) {
  let placeName = '선택한 위치';
  let address = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&accept-language=ko&lat=${lat}&lon=${lng}`);
    if (res.ok) {
      const data = await res.json();
      placeName = data.name || data.address?.amenity || data.address?.shop || data.address?.road || '선택한 위치';
      if (data.display_name) address = data.display_name.split(',').slice(0, 3).join(', ');
    }
  } catch {
    // ignore
  }
  el.editorOverlay.classList.add('open');
  appendStopToDraft({ name: placeName, address, category: guessCategory(placeName), lat, lng });
}

/* ---------- New Date Modal & Tab Switch ---------- */

function openNewDateModal(prefillDate) {
  el.newDateStr.value = prefillDate || todayIso();
  el.newDateName.value = '';
  el.newDateStatus.value = 'planned';
  el.newDateOverlay.classList.add('open');
}

function closeNewDateModal() {
  el.newDateOverlay.classList.remove('open');
}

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
  } else if (tabName === 'settings') {
    setPlaying(false);
    renderSettingsTab();
  }
}

/* ---------- DOM Cache & Events ---------- */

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
  el.btnDockMedia = document.getElementById('btn-dock-media');
  el.dockMediaCount = document.getElementById('dock-media-count');
  el.linkKakao = document.getElementById('link-kakao-map');
  el.scrubberTicks = document.getElementById('scrubber-ticks');
  el.timelineSlider = document.getElementById('timeline-slider');
  el.playBtn = document.getElementById('btn-play-pause');
  el.playIcon = document.getElementById('play-icon');
  el.playLabel = document.getElementById('play-label');
  el.btnSpeed = document.getElementById('btn-speed');
  el.btnToggleFollow = document.getElementById('btn-toggle-follow');

  // History
  el.historyListPanel = document.getElementById('history-list-panel');
  el.historyMapPanel = document.getElementById('history-map-panel');
  el.calMonthLabel = document.getElementById('cal-month-label');
  el.calGrid = document.getElementById('cal-grid');
  el.calSelectedBar = document.getElementById('cal-selected-bar');
  el.calSelectedText = document.getElementById('cal-selected-text');
  el.dateHistoryList = document.getElementById('date-history-list');
  el.footprintsStats = document.getElementById('footprints-stats');

  // Settings
  el.dbModeBadge = document.getElementById('db-mode-badge');
  el.storageSummary = document.getElementById('storage-summary');
  el.cfgSbUrl = document.getElementById('cfg-sb-url');
  el.cfgSbKey = document.getElementById('cfg-sb-key');
  el.cfgCoupleCode = document.getElementById('cfg-couple-code');
  el.cfgKakaoKey = document.getElementById('cfg-kakao-key');

  // Sheets
  el.introOverlay = document.getElementById('intro-overlay');
  el.introDateBadge = document.getElementById('intro-date-badge');
  el.btnToggleStatus = document.getElementById('btn-toggle-status');
  el.introCourseTitle = document.getElementById('intro-course-title');
  el.introStats = document.getElementById('intro-stats');
  el.inputDateReview = document.getElementById('input-date-review');
  el.itineraryList = document.getElementById('itinerary-list');

  el.mediaOverlay = document.getElementById('media-overlay');
  el.mediaStopLabel = document.getElementById('media-stop-label');
  el.mediaSheetGrid = document.getElementById('media-sheet-grid');
  el.mediaLinkKakao = document.getElementById('media-link-kakao');
  el.mediaLinkNaver = document.getElementById('media-link-naver');
  el.inputStopMedia = document.getElementById('input-stop-media');

  el.editorOverlay = document.getElementById('editor-overlay');
  el.inputCourseDate = document.getElementById('input-course-date');
  el.inputCourseStatus = document.getElementById('input-course-status');
  el.inputCourseTitle = document.getElementById('input-course-title');
  el.inputPlaceSearch = document.getElementById('input-place-search');
  el.searchResults = document.getElementById('search-results');
  el.editStopsCount = document.getElementById('edit-stops-count');
  el.editStopList = document.getElementById('edit-stop-list');

  el.newDateOverlay = document.getElementById('new-date-overlay');
  el.newDateStr = document.getElementById('new-date-str');
  el.newDateName = document.getElementById('new-date-name');
  el.newDateStatus = document.getElementById('new-date-status');

  el.lightboxOverlay = document.getElementById('lightbox-overlay');
  el.lightboxMeta = document.getElementById('lightbox-meta');
  el.lightboxStage = document.getElementById('lightbox-stage');
  el.lightboxCaptionInput = document.getElementById('lightbox-caption-input');

  el.toast = document.getElementById('toast');
}

function bindEvents() {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });

  // Playback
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

  // Map FABs
  el.btnToggleFollow.addEventListener('click', () => {
    const next = !state.followCouple;
    setFollowCouple(next);
    if (next) {
      state.lastPanTs = 0;
      updateSimulationFrame(state.progress, true);
    }
  });
  document.getElementById('btn-fit-course').addEventListener('click', () => {
    setFollowCouple(false);
    fitMapToCourse();
  });

  // Media Sheet
  el.btnDockMedia.addEventListener('click', () => openMediaSheet(state.activeStopId));
  document.getElementById('btn-close-media').addEventListener('click', () => el.mediaOverlay.classList.remove('open'));
  el.mediaOverlay.addEventListener('click', (e) => {
    if (e.target === el.mediaOverlay) el.mediaOverlay.classList.remove('open');
  });
  el.inputStopMedia.addEventListener('change', async (e) => {
    await handleMediaUpload(e.target.files);
    e.target.value = '';
  });

  // Intro & Diary Sheet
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
    renderHeaderAndTicks();
    renderIntroSheet();
    showToast(state.currentDate.status === 'completed' ? '완료로 변경됨' : '예정으로 변경됨');
  });
  document.getElementById('btn-save-review').addEventListener('click', async () => {
    if (!state.currentDate) return;
    state.currentDate.review = el.inputDateReview.value.trim();
    await DataService.saveDate(state.currentDate);
    await refreshAllDatesList();
    showToast('메모 저장됨');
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

  // Editor Sheet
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

  document.getElementById('btn-save-course').addEventListener('click', async () => {
    if (!state.draftDate || state.draftDate.stops.length === 0) return;
    state.draftDate.dateStr = el.inputCourseDate.value || todayIso();
    state.draftDate.status = el.inputCourseStatus.value || 'planned';
    state.draftDate.title = el.inputCourseTitle.value.trim() || '코스 일정';
    closeEditor();

    const computedLegs = await computeLegsForDate(state.draftDate);
    state.draftDate.routeLegs = computedLegs.map((l) => ({
      key: l.key,
      distance: l.distance,
      duration: l.duration,
      coords: l.coords,
    }));

    const saved = await DataService.saveDate(state.draftDate);
    await refreshAllDatesList();
    if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search);
    await selectDate(saved, { autoPlay: false, showIntro: false, switchToMap: true });
    showToast('저장되었습니다.');
  });

  // Share Link
  document.getElementById('btn-share-course').addEventListener('click', async () => {
    if (!state.currentDate) return;
    const hash = encodeDateToHash(state.currentDate);
    const shareUrl = `${window.location.origin}${window.location.pathname}#c=${hash}`;
    history.replaceState(null, '', `#c=${hash}`);
    try {
      if (navigator.share) {
        await navigator.share({ title: state.currentDate.title, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      showToast('링크가 복사되었습니다.');
    } catch {
      showToast('주소창 링크를 복사해 공유하세요.');
    }
  });

  // History View Switch & Calendar
  document.querySelectorAll('[data-history-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.historyView = btn.getAttribute('data-history-view');
      document.querySelectorAll('[data-history-view]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderHistoryTab();
    });
  });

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
    const title = el.newDateName.value.trim() || `${dateStr} 일정`;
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
          name: '첫 번째 장소',
          address: '서울특별시',
          category: 'meet',
          startTime: '14:00',
          endTime: '15:00',
          lat: 37.5665,
          lng: 126.978,
          memo: '',
          bubble: '출발 지점',
          walkBubble: '이동 중',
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

  // Settings
  document.getElementById('btn-connect-supabase').addEventListener('click', async () => {
    const nextCfg = {
      ...loadConfig(),
      mode: 'supabase',
      supabaseUrl: el.cfgSbUrl.value.trim(),
      supabaseAnonKey: el.cfgSbKey.value.trim(),
      coupleCode: el.cfgCoupleCode.value.trim() || 'our-date',
    };
    if (!nextCfg.supabaseUrl || !nextCfg.supabaseAnonKey) {
      showToast('URL과 Anon Key를 입력해 주세요.');
      return;
    }
    showToast('연결 확인 중...');
    try {
      await SupabaseStore.testConnection(nextCfg);
      saveConfig(nextCfg);
      await bootDataAndRender();
      renderSettingsTab();
      showToast('Supabase 클라우드 연결 완료');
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
      showToast('URL과 키를 먼저 입력해 주세요.');
      return;
    }
    try {
      showToast('클라우드 업로드 중...');
      await SupabaseStore.testConnection(nextCfg);
      const res = await DataService.syncLocalToCloud(nextCfg);
      saveConfig(nextCfg);
      await bootDataAndRender();
      renderSettingsTab();
      showToast(`동기화 완료 (일정 ${res.datesCount}건, 미디어 ${res.mediaCount}개)`);
    } catch (err) {
      showToast(`동기화 실패: ${err.message}`);
    }
  });

  document.getElementById('btn-switch-local').addEventListener('click', async () => {
    const cfg = loadConfig();
    cfg.mode = 'local';
    saveConfig(cfg);
    await bootDataAndRender();
    renderSettingsTab();
    showToast('로컬 DB 모드로 전환됨');
  });

  document.getElementById('btn-copy-sql').addEventListener('click', async () => {
    try {
      const sql = await (await fetch('./supabase/schema.sql')).text();
      await navigator.clipboard.writeText(sql);
      showToast('schema.sql 복사 완료');
    } catch {
      showToast('저장소의 supabase/schema.sql을 확인해 주세요.');
    }
  });

  document.getElementById('btn-save-kakao-key').addEventListener('click', () => {
    const cfg = loadConfig();
    cfg.kakaoRestKey = el.cfgKakaoKey.value.trim();
    saveConfig(cfg);
    showToast(cfg.kakaoRestKey ? '카카오 키 저장됨' : '카카오 키 삭제됨');
  });

  document.getElementById('btn-export-json').addEventListener('click', async () => {
    const blob = new Blob([await DataService.exportBackupJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `courselog-backup-${todayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('백업 파일 저장됨');
  });

  document.getElementById('input-import-json').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const count = await DataService.importBackupJson(await file.text());
      await bootDataAndRender();
      renderSettingsTab();
      showToast(`${count}건 복원 완료`);
    } catch (err) {
      showToast(`복원 실패: ${err.message}`);
    }
    e.target.value = '';
  });

  // Lightbox
  document.getElementById('btn-lightbox-close').addEventListener('click', closeLightbox);
  document.getElementById('btn-lightbox-save-caption').addEventListener('click', async () => {
    const item = state.lightboxItems[state.lightboxIndex];
    if (!item) return;
    const cap = el.lightboxCaptionInput.value.trim();
    await DataService.updateMediaCaption(item.id, cap);
    item.caption = cap;
    showToast('메모 저장됨');
  });
  document.getElementById('btn-lightbox-delete').addEventListener('click', async () => {
    const item = state.lightboxItems[state.lightboxIndex];
    if (!item || !confirm('삭제할까요?')) return;
    await DataService.deleteMedia(item);
    closeLightbox();
    if (state.currentDate) {
      state.currentMedia = await DataService.listMediaByDate(state.currentDate.id);
      await refreshAllDatesList();
      renderCourseOnMap();
      renderHeaderAndTicks();
      renderIntroSheet();
      renderMediaSheetGrid();
      syncDockMediaCount(state.activeStopId || state.currentDate.stops[0]?.id);
    }
    showToast('삭제되었습니다.');
  });
}

/* ---------- Boot & Tone Cleanup Migration ---------- */

async function bootDataAndRender() {
  await refreshAllDatesList();

  if (window.location.hash && window.location.hash.startsWith('#c=')) {
    const shared = decodeDateFromHash(window.location.hash);
    if (shared) {
      const saved = await DataService.saveDate(shared);
      await refreshAllDatesList();
      history.replaceState(null, '', window.location.pathname + window.location.search);
      await selectDate(saved, { showIntro: false, autoPlay: false });
      showToast('공유 코스를 불러왔습니다.');
      return;
    }
  }

  // Upgrade existing default seed copy if it still has older emoji-heavy tone
  const oldSeed = state.dates.find((d) => d.id === 'date-cheongnyangni-dune3');
  if (oldSeed && oldSeed.stops?.some((s) => /호로록|미쳤다!!|반가워/.test(s.bubble || s.walkBubble || ''))) {
    const fresh = createDefaultSeedDate();
    fresh.status = oldSeed.status;
    fresh.review = oldSeed.review;
    fresh.routeLegs = oldSeed.routeLegs || [];
    await DataService.saveDate(fresh);
    await refreshAllDatesList();
  }

  if (state.dates.length === 0) {
    await DataService.saveDate(createDefaultSeedDate());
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
  await selectDate(latest, { showIntro: false, autoPlay: false });
}

async function boot() {
  cacheDom();
  initMap();
  bindEvents();
  await bootDataAndRender();
}

window.addEventListener('DOMContentLoaded', boot);
