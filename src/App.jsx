import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Search,
  Share2,
  Link2,
  Check,
  X,
  SlidersHorizontal,
  ExternalLink,
  Copy,
  Camera,
  Calendar,
  Maximize2,
  Eye,
  Tag,
  ShieldCheck,
  Server,
  RotateCcw,
  Image as ImageIcon,
  Code2,
  FileText,
  Download,
  FolderOpen,
  User,
  Plus,
  Pencil,
  ArrowUpDown,
  Lock,
  Loader2,
  AlertCircle
} from 'lucide-react';

/**
 * Flickr license definitions matching official Flickr API license IDs.
 */
const LICENSES = [
  { id: 'all', label: 'All Licenses', short: 'All', color: 'bg-slate-100 text-slate-700 border-slate-200' },
  { id: '4', label: 'CC BY 2.0 (Attribution)', short: 'CC BY', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { id: '5', label: 'CC BY-SA 2.0 (ShareAlike)', short: 'CC BY-SA', color: 'bg-teal-50 text-teal-700 border-teal-200' },
  { id: '2', label: 'CC BY-NC 2.0 (NonCommercial)', short: 'CC BY-NC', color: 'bg-sky-50 text-sky-700 border-sky-200' },
  { id: '9', label: 'CC0 1.0 (Public Domain)', short: 'CC0 / PD', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { id: '0', label: 'All Rights Reserved', short: 'Copyright', color: 'bg-amber-50 text-amber-800 border-amber-200' },
];

const ORIENTATIONS = [
  { id: 'all', label: 'All' },
  { id: 'landscape', label: 'Landscape' },
  { id: 'portrait', label: 'Portrait' },
  { id: 'square', label: 'Square' },
];

const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest Date Taken' },
  { id: 'oldest', label: 'Oldest Date Taken' },
  { id: 'title', label: 'Title A–Z' },
  { id: 'album', label: 'Album Name' },
];

const DEFAULT_ACCOUNT = {
  username: 'elena_rostova',
  displayName: 'Elena Rostova',
  nsid: '194827105@N03',
  bio: 'Landscape, street & studio photographer archiving curated albums for editorial licensing.'
};

/**
 * Curated albums belonging to the designated Flickr account.
 */
const INITIAL_ALBUMS = [
  {
    id: '721777203101',
    title: 'Alpine & Coastal Light',
    description: 'High-elevation ridges, glacial lakes, and misty shoreline long exposures gathered across northern expeditions.',
    dateSpan: 'Aug – Oct 2026',
  },
  {
    id: '721777203102',
    title: 'Urban Nocturnes & Street',
    description: 'Rain-soaked alleyways, neon crosswalks, and quiet commuter silhouettes after dusk and at first light.',
    dateSpan: 'Sep – Nov 2026',
  },
  {
    id: '721777203103',
    title: 'Architecture & Geometry',
    description: 'Minimal concrete facades, restored stairwells, and clean structural symmetry.',
    dateSpan: 'Sep – Nov 2026',
  },
  {
    id: '721777203104',
    title: 'Quiet Studio & Craft',
    description: 'Natural-light still life studies featuring stoneware ceramics, morning rituals, and tactile textures.',
    dateSpan: 'Jul – Oct 2026',
  },
];

/**
 * Curated mock dataset of 12 photos belonging to the single designated Flickr account.
 */
const INITIAL_PHOTOS = [
  {
    id: '53491820111',
    albumId: '721777203101',
    title: 'First Light Over the Dolomites',
    description: 'Golden hour breaking across jagged limestone peaks after an early autumn storm.',
    ownerName: 'Elena Rostova',
    dateTaken: '2026-10-14',
    tags: ['mountains', 'sunrise', 'landscape', 'italy', 'nature'],
    licenseId: '4',
    licenseLabel: 'CC BY 2.0',
    orientation: 'landscape',
    dimensions: '4800 × 3200',
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=85',
    flickrUrl: 'https://www.flickr.com/photos/elena_rostova/53491820111',
    views: 18420,
    camera: 'Sony A7R V'
  },
  {
    id: '53491820224',
    albumId: '721777203102',
    title: 'Quiet Rain in Kyoto Alleyway',
    description: 'Warm lantern reflections shimmering on wet cobblestones just after dusk.',
    ownerName: 'Elena Rostova',
    dateTaken: '2026-11-02',
    tags: ['street', 'japan', 'night', 'rain'],
    licenseId: '5',
    licenseLabel: 'CC BY-SA 2.0',
    orientation: 'portrait',
    dimensions: '3400 × 5100',
    imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&h=1200&q=85',
    flickrUrl: 'https://www.flickr.com/photos/elena_rostova/53491820224',
    views: 24910,
    camera: 'Fujifilm X-T5'
  },
  {
    id: '53491820338',
    albumId: '721777203103',
    title: 'Brutalist Geometry and Sky',
    description: 'Minimalist concrete facade catching crisp afternoon shadows downtown.',
    ownerName: 'Elena Rostova',
    dateTaken: '2026-09-21',
    tags: ['architecture', 'minimal', 'monochrome', 'urban'],
    licenseId: '9',
    licenseLabel: 'CC0 1.0',
    orientation: 'square',
    dimensions: '3600 × 3600',
    imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&h=1000&q=85',
    flickrUrl: 'https://www.flickr.com/photos/elena_rostova/53491820338',
    views: 9320,
    camera: 'Leica Q3'
  },
  {
    id: '53491820442',
    albumId: '721777203101',
    title: 'Pacific Coast Mist',
    description: 'Long exposure capturing soft tidal foam curling around basalt sea stacks.',
    ownerName: 'Elena Rostova',
    dateTaken: '2026-08-19',
    tags: ['ocean', 'landscape', 'nature', 'coast'],
    licenseId: '4',
    licenseLabel: 'CC BY 2.0',
    orientation: 'landscape',
    dimensions: '5400 × 3600',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85',
    flickrUrl: 'https://www.flickr.com/photos/elena_rostova/53491820442',
    views: 31050,
    camera: 'Nikon Z8'
  },
  {
    id: '53491820559',
    albumId: '721777203104',
    title: 'Artisan Espresso Pour',
    description: 'Morning light cutting across microfoam in a sunlit corner roastery.',
    ownerName: 'Elena Rostova',
    dateTaken: '2026-10-28',
    tags: ['coffee', 'morning', 'still-life', 'minimal'],
    licenseId: '2',
    licenseLabel: 'CC BY-NC 2.0',
    orientation: 'square',
    dimensions: '3000 × 3000',
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&h=1000&q=85',
    flickrUrl: 'https://www.flickr.com/photos/elena_rostova/53491820559',
    views: 7640,
    camera: 'Canon EOS R5'
  },
  {
    id: '53491820663',
    albumId: '721777203101',
    title: 'Autumn Canopy Corridor',
    description: 'Vibrant maple leaves arching overhead along a quiet forest boardwalk.',
    ownerName: 'Elena Rostova',
    dateTaken: '2026-10-30',
    tags: ['nature', 'autumn', 'forest', 'landscape'],
    licenseId: '9',
    licenseLabel: 'CC0 1.0',
    orientation: 'portrait',
    dimensions: '3600 × 5400',
    imageUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&h=1200&q=85',
    flickrUrl: 'https://www.flickr.com/photos/elena_rostova/53491820663',
    views: 14280,
    camera: 'Sony A7 IV'
  },
  {
    id: '53491820771',
    albumId: '721777203102',
    title: 'Neon Reflections in Shinjuku',
    description: 'Rain-soaked crosswalk glowing with magenta and cyan signage.',
    ownerName: 'Elena Rostova',
    dateTaken: '2026-11-11',
    tags: ['street', 'japan', 'night', 'urban', 'rain'],
    licenseId: '0',
    licenseLabel: 'All Rights Reserved',
    orientation: 'landscape',
    dimensions: '6000 × 4000',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=85',
    flickrUrl: 'https://www.flickr.com/photos/elena_rostova/53491820771',
    views: 42110,
    camera: 'Fujifilm X-T5'
  },
  {
    id: '53491820885',
    albumId: '721777203104',
    title: 'Ceramic Vessels in Studio',
    description: 'Hand-thrown stoneware drying on linen shelves beneath a north window.',
    ownerName: 'Elena Rostova',
    dateTaken: '2026-09-05',
    tags: ['still-life', 'minimal', 'craft', 'studio'],
    licenseId: '4',
    licenseLabel: 'CC BY 2.0',
    orientation: 'portrait',
    dimensions: '3200 × 4400',
    imageUrl: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&h=1150&q=85',
    flickrUrl: 'https://www.flickr.com/photos/elena_rostova/53491820885',
    views: 11890,
    camera: 'Nikon Zf'
  },
  {
    id: '53491820990',
    albumId: '721777203104',
    title: 'Desert Dunes at Dusk',
    description: 'Wind-swept ridges casting sharp indigo shadows across warm ochre sand.',
    ownerName: 'Elena Rostova',
    dateTaken: '2026-07-22',
    tags: ['desert', 'landscape', 'minimal', 'nature'],
    licenseId: '5',
    licenseLabel: 'CC BY-SA 2.0',
    orientation: 'landscape',
    dimensions: '5200 × 3466',
    imageUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=85',
    flickrUrl: 'https://www.flickr.com/photos/elena_rostova/53491820990',
    views: 16500,
    camera: 'Canon EOS R6 II'
  },
  {
    id: '53491821012',
    albumId: '721777203103',
    title: 'Spiral Staircase Symmetry',
    description: 'Looking straight up through a restored 1920s ironwork stairwell.',
    ownerName: 'Elena Rostova',
    dateTaken: '2026-11-18',
    tags: ['architecture', 'urban', 'minimal', 'monochrome'],
    licenseId: '2',
    licenseLabel: 'CC BY-NC 2.0',
    orientation: 'square',
    dimensions: '3800 × 3800',
    imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&h=1000&q=85',
    flickrUrl: 'https://www.flickr.com/photos/elena_rostova/53491821012',
    views: 20400,
    camera: 'Leica Q3'
  },
  {
    id: '53491821127',
    albumId: '721777203101',
    title: 'Alpine Lake Mirror',
    description: 'Zero wind at sunrise turning glacial water into a perfect reflection.',
    ownerName: 'Elena Rostova',
    dateTaken: '2026-08-03',
    tags: ['mountains', 'landscape', 'nature', 'sunrise'],
    licenseId: '4',
    licenseLabel: 'CC BY 2.0',
    orientation: 'landscape',
    dimensions: '5760 × 3840',
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85',
    flickrUrl: 'https://www.flickr.com/photos/elena_rostova/53491821127',
    views: 29870,
    camera: 'Sony A7R V'
  },
  {
    id: '53491821244',
    albumId: '721777203102',
    title: 'Golden Hour Cyclist',
    description: 'Silhouetted commuter crossing a quiet riverside bridge in late autumn.',
    ownerName: 'Elena Rostova',
    dateTaken: '2026-10-08',
    tags: ['street', 'urban', 'sunrise', 'morning'],
    licenseId: '9',
    licenseLabel: 'CC0 1.0',
    orientation: 'portrait',
    dimensions: '3300 × 4950',
    imageUrl: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=900&h=1200&q=85',
    flickrUrl: 'https://www.flickr.com/photos/elena_rostova/53491821244',
    views: 8940,
    camera: 'Nikon Z8'
  }
];

/**
 * Sanitizes a photo title into a clean, safe filename for downloads.
 */
function sanitizeFilename(title, fallbackId) {
  const raw = String(title || `flickr-photo-${fallbackId}`)
    .replace(/[\u0000-\u001f\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[. ]+|[. ]+$/g, '');
  const base = raw.replace(/\.(jpe?g|png|webp)$/i, '');
  return `${base || `flickr-photo-${fallbackId}`}.jpg`;
}

/**
 * Downloads an image using a sanitized photo title instead of Flickr's numeric filename.
 * Uses fetch -> Blob -> ObjectURL, with a clean fallback notice if CORS blocks the fetch.
 */
function asText(value, fallback = '') {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && '_content' in value) {
    return String(value._content ?? fallback);
  }
  if (value == null) return fallback;
  return String(value);
}

function normalizeFlickrPhoto(p, selectedAlbum, account) {
  const w = Number(p.o_width || p.width_l || p.width_m || 4);
  const h = Number(p.o_height || p.height_l || p.height_m || 3);
  let orientation = 'landscape';
  if (Math.abs(w - h) / Math.max(w, h) < 0.08) orientation = 'square';
  else if (h > w) orientation = 'portrait';

  const licenseMeta = getLicenseMeta(p.license ?? '0');
  return {
    id: String(p.id),
    albumId: selectedAlbum !== 'all' ? selectedAlbum : (p.album_id || ''),
    title: asText(p.title, 'Untitled Photo') || 'Untitled Photo',
    description: asText(p.description, ''),
    ownerName: asText(p.ownername, account.displayName) || account.displayName,
    dateTaken: asText(p.datetaken, '').slice(0, 10) || '',
    tags: p.tags ? asText(p.tags, '').split(/\s+/).filter(Boolean) : [],
    licenseId: String(p.license ?? '0'),
    licenseLabel: licenseMeta.short,
    orientation,
    dimensions: p.o_width && p.o_height ? `${p.o_width} × ${p.o_height}` : 'Standard',
    imageUrl: p.url_l || p.url_m || `https://live.staticflickr.com/${p.server}/${p.id}_${p.secret}_b.jpg`,
    originalUrl: p.url_o || '',
    flickrUrl: `https://www.flickr.com/photos/${account.nsid || account.username}/${p.id}`,
    views: Number(p.views || 0),
  };
}

function getApiBase(photosEndpoint = '/api/photos') {
  const trimmed = String(photosEndpoint || '/api/photos').trim();
  if (!trimmed || trimmed.startsWith('/')) {
    const idx = trimmed.indexOf('/api/');
    return idx >= 0 ? trimmed.slice(0, idx) : '';
  }
  try {
    const url = new URL(trimmed);
    const idx = url.pathname.indexOf('/api/');
    const prefix = idx >= 0 ? url.pathname.slice(0, idx) : '';
    return `${url.origin}${prefix}`;
  } catch {
    return '';
  }
}

async function downloadPhotoByTitle(photo, onStatus, proxyEndpoint = '', options = {}) {
  const filename = sanitizeFilename(photo.title, photo.id);
  const targetUrl = photo.originalUrl || photo.imageUrl;

  // Open Save As picker immediately on Chrome/Edge (must run inside the click gesture)
  let fileHandle = null;
  if (!options.skipSavePicker && typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function') {
    try {
      fileHandle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [
          {
            description: 'Image file',
            accept: { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'image/webp': ['.webp'] },
          },
        ],
      });
    } catch (err) {
      if (err?.name === 'AbortError') {
        onStatus?.(null);
        return { ok: false, cancelled: true, filename };
      }
      fileHandle = null;
    }
  }

  onStatus?.({ state: 'loading', filename });

  const saveBlob = async (blob) => {
    if (fileHandle) {
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
      onStatus?.({ state: 'success', filename: fileHandle.name || filename });
      return { ok: true, filename: fileHandle.name || filename };
    }
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    onStatus?.({ state: 'success', filename });
    return { ok: true, filename };
  };

  try {
    const response = await fetch(targetUrl, { mode: 'cors' });
    if (response.ok) return await saveBlob(await response.blob());
  } catch {
    // Expected on live.staticflickr.com when CORS blocks direct reads
  }

  if (proxyEndpoint) {
    try {
      const base = getApiBase(proxyEndpoint);
      const baseName = filename.replace(/\.jpg$/i, '');
      const proxyUrl = `${base}/api/download?url=${encodeURIComponent(targetUrl)}&title=${encodeURIComponent(baseName)}`;
      const proxyRes = await fetch(proxyUrl);
      if (proxyRes.ok) return await saveBlob(await proxyRes.blob());
    } catch {
      // Fall through to opening the image directly
    }
  }

  onStatus?.({
    state: 'cors',
    filename,
    message: `CORS prevented automatic rename to "${filename}". Opened image in a new tab so you can save it manually.`
  });
  window.open(targetUrl, '_blank', 'noopener,noreferrer');
  return { ok: false, filename };
}

function getLicenseMeta(licenseId) {
  return LICENSES.find((l) => l.id === String(licenseId)) || LICENSES[0];
}

function formatViews(num) {
  if (!num && num !== 0) return '—';
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(num);
}

async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Reads initial filter, album, date range, and sort state from window.location.search.
 */
function readFiltersFromURL() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q') || '';
    const tagsParam = params.get('tags') || '';
    const tags = tagsParam
      ? tagsParam.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
      : [];
    const license = params.get('license') || 'all';
    const orientation = params.get('orientation') || 'all';
    const albumsParam = params.get('albums') || '';
    const legacyAlbum = params.get('album') || '';
    const albums = albumsParam
      ? albumsParam.split(',').map((a) => a.trim()).filter((a) => a && a !== 'all')
      : legacyAlbum && legacyAlbum !== 'all'
        ? [legacyAlbum.trim()]
        : [];
    const dateFrom = params.get('from') || '';
    const dateTo = params.get('to') || '';
    const untagged = params.get('untagged') === '1';
    const sort = params.get('sort') || 'newest';
    return { q, tags, license, orientation, albums, dateFrom, dateTo, untagged, sort };
  } catch {
    return {
      q: '',
      tags: [],
      license: 'all',
      orientation: 'all',
      albums: [],
      dateFrom: '',
      dateTo: '',
      untagged: false,
      sort: 'newest'
    };
  }
}

/**
 * Helpers for TagMyPhoto-style Roster & canonical tag management
 */
const DEFAULT_ROSTERS = [
  {
    id: 'default-roster',
    name: 'My Roster',
    entries: [],
  },
];

function cleanCanonicalTag(raw = '') {
  return String(raw).trim().replace(/^#+/, '').replace(/\s+/g, ' ');
}

function parseRosterLines(text = '') {
  const results = [];
  const lines = String(text).split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    // Support TSV (Excel/Sheets), CSV, or plain name
    const parts = line.includes('\t')
      ? line.split('\t')
      : line.includes(',')
        ? line.split(',')
        : null;
    if (parts && parts.length >= 2) {
      const first = parts[0].trim().replace(/^#+/, '');
      const second = parts.slice(1).join(' ').trim();
      // Detect whether column 1 is a jersey number or name
      if (/^\d+[a-zA-Z]?$/.test(first) && second) {
        results.push({ number: first, name: cleanCanonicalTag(second) });
      } else if (/^\d+[a-zA-Z]?$/.test(second) && first) {
        results.push({ number: second, name: cleanCanonicalTag(first) });
      } else {
        results.push({ number: '', name: cleanCanonicalTag(`${first} ${second}`) });
      }
    } else {
      const match = line.match(/^#?(\d+[a-zA-Z]?)\s+(.+)$/);
      if (match) {
        results.push({ number: match[1], name: cleanCanonicalTag(match[2]) });
      } else {
        results.push({ number: '', name: cleanCanonicalTag(line) });
      }
    }
  }
  return results.filter((e) => e.name);
}

/**
 * Manage Roster Modal (Manual, CSV/TSV, JSON) modeled after TagMyPhoto Express
 */
function RosterManagerModal({
  isOpen,
  onClose,
  rosters,
  activeRosterId,
  onSelectRoster,
  onSaveRosters,
}) {
  const [tab, setTab] = useState('manual');
  const [draftRosters, setDraftRosters] = useState(rosters);
  const [selectedId, setSelectedId] = useState(activeRosterId);
  const [newRosterName, setNewRosterName] = useState('');
  const [entryNum, setEntryNum] = useState('');
  const [entryName, setEntryName] = useState('');
  const [csvText, setCsvText] = useState('');
  const [jsonText, setJsonText] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDraftRosters(rosters);
      setSelectedId(activeRosterId);
      setJsonText(JSON.stringify(rosters, null, 2));
      setFeedback('');
    }
  }, [isOpen, rosters, activeRosterId]);

  if (!isOpen) return null;

  const activeRoster =
    draftRosters.find((r) => r.id === selectedId) || draftRosters[0] || DEFAULT_ROSTERS[0];

  const updateActiveEntries = (updater) => {
    setDraftRosters((prev) =>
      prev.map((r) =>
        r.id === activeRoster.id ? { ...r, entries: updater(r.entries || []) } : r
      )
    );
  };

  const handleAddManual = (e) => {
    e.preventDefault();
    const name = cleanCanonicalTag(entryName);
    if (!name) return;
    const number = entryNum.trim().replace(/^#+/, '');
    updateActiveEntries((entries) => {
      if (entries.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
        return entries;
      }
      return [...entries, { number, name }];
    });
    setEntryNum('');
    setEntryName('');
    setFeedback(`Added "${name}"`);
  };

  const handleRemoveEntry = (name) => {
    updateActiveEntries((entries) => entries.filter((item) => item.name !== name));
  };

  const handleImportCsv = () => {
    const parsed = parseRosterLines(csvText);
    if (parsed.length === 0) {
      setFeedback('No valid names found. Paste one per line (or "12, Jane Doe").');
      return;
    }
    updateActiveEntries((entries) => {
      const map = new Map(entries.map((item) => [item.name.toLowerCase(), item]));
      for (const item of parsed) {
        map.set(item.name.toLowerCase(), item);
      }
      return Array.from(map.values());
    });
    setCsvText('');
    setFeedback(`Imported ${parsed.length} roster entries into "${activeRoster.name}".`);
  };

  const handleCreateRoster = () => {
    const name = newRosterName.trim();
    if (!name) return;
    const id = `roster-${Date.now()}`;
    setDraftRosters((prev) => [...prev, { id, name, entries: [] }]);
    setSelectedId(id);
    setNewRosterName('');
    setFeedback(`Created roster "${name}".`);
  };

  const handleDeleteRoster = () => {
    if (draftRosters.length <= 1) return;
    const remaining = draftRosters.filter((r) => r.id !== activeRoster.id);
    setDraftRosters(remaining);
    setSelectedId(remaining[0].id);
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error('JSON must be a non-empty array of rosters.');
      }
      const cleaned = parsed.map((r, i) => ({
        id: String(r.id || `roster-${Date.now()}-${i}`),
        name: String(r.name || `Roster ${i + 1}`),
        entries: Array.isArray(r.entries)
          ? r.entries
              .map((e) =>
                typeof e === 'string'
                  ? { number: '', name: cleanCanonicalTag(e) }
                  : { number: String(e.number || ''), name: cleanCanonicalTag(e.name || '') }
              )
              .filter((e) => e.name)
          : [],
      }));
      setDraftRosters(cleaned);
      setSelectedId(cleaned[0].id);
      setFeedback(`Loaded ${cleaned.length} roster(s) from JSON.`);
    } catch (err) {
      setFeedback(`Invalid JSON: ${err.message}`);
    }
  };

  const handleSave = () => {
    onSaveRosters(draftRosters);
    onSelectRoster(selectedId);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Manage Rosters &amp; Tag Lists</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Keep player names standardized for one-click tagging and autocomplete. Saved locally in this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Roster Selector + New Roster */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeRoster.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-800"
          >
            {draftRosters.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.entries.length})
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newRosterName}
            onChange={(e) => setNewRosterName(e.target.value)}
            placeholder="New roster (e.g., Wrestling)"
            className="flex-1 min-w-[140px] text-xs px-3 py-2 rounded-xl border border-slate-200"
          />
          <button
            type="button"
            onClick={handleCreateRoster}
            className="text-xs font-medium px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
          >
            + Add Roster
          </button>
          {draftRosters.length > 1 && (
            <button
              type="button"
              onClick={handleDeleteRoster}
              className="text-xs font-medium px-2.5 py-2 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              Delete
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-slate-200">
          {[
            { id: 'manual', label: 'Manual' },
            { id: 'csv', label: 'CSV / TSV' },
            { id: 'json', label: 'JSON Backup' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                if (t.id === 'json') setJsonText(JSON.stringify(draftRosters, null, 2));
              }}
              className={`text-xs font-medium px-3.5 py-2 border-b-2 transition cursor-pointer ${
                tab === t.id
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto space-y-3 min-h-[180px]">
          {tab === 'manual' && (
            <>
              <form onSubmit={handleAddManual} className="flex items-center gap-2">
                <input
                  type="text"
                  value={entryNum}
                  onChange={(e) => setEntryNum(e.target.value)}
                  placeholder="#"
                  className="w-16 text-xs px-2.5 py-2 rounded-xl border border-slate-200"
                />
                <input
                  type="text"
                  value={entryName}
                  onChange={(e) => setEntryName(e.target.value)}
                  placeholder="Player name (e.g., Jane Doe)"
                  className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200"
                />
                <button
                  type="submit"
                  className="text-xs font-medium px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                >
                  Add
                </button>
              </form>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeRoster.entries.length === 0 ? (
                  <p className="text-xs text-slate-400">No entries yet. Add a player above or paste a list in CSV / TSV.</p>
                ) : (
                  activeRoster.entries.map((entry) => (
                    <span
                      key={entry.name}
                      className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700"
                    >
                      {entry.number && <span className="font-mono text-slate-400">#{entry.number}</span>}
                      <span>{entry.name}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveEntry(entry.name)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>
            </>
          )}

          {tab === 'csv' && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500">
                Paste straight from Excel, Google Sheets, or a roster page—one per line (e.g.{' '}
                <code className="bg-slate-100 px-1 rounded">12, Jane Doe</code> or just{' '}
                <code className="bg-slate-100 px-1 rounded">Jane Doe</code>).
              </p>
              <textarea
                rows={7}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={'12, Jane Doe\n24, John Smith\nHead Coach'}
                className="w-full text-xs font-mono p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
              <button
                type="button"
                onClick={handleImportCsv}
                className="text-xs font-medium px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
              >
                Import into {activeRoster.name}
              </button>
            </div>
          )}

          {tab === 'json' && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500">
                Copy this JSON to share rosters with teammates, or paste a backup and click Import.
              </p>
              <textarea
                rows={8}
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                className="w-full text-[11px] font-mono p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
              <button
                type="button"
                onClick={handleImportJson}
                className="text-xs font-medium px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
              >
                Import JSON
              </button>
            </div>
          )}
        </div>

        {feedback && <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">{feedback}</p>}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium px-3.5 py-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="text-xs font-medium px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
          >
            Save Rosters
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Photo Detail, Tag Manager, Download-by-Title & Share-with-Attribution Modal
 */
function PhotoModal({
  photo,
  album,
  dataMode,
  onClose,
  onAddTag,
  onRemoveTag,
  onEditTag,
  onDownload,
  downloadStatus,
  rosters = DEFAULT_ROSTERS,
  activeRosterId = 'default-roster',
  onSelectRoster,
  onOpenRosterManager,
  allTags = [],
  onPrevPhoto,
  onNextPhoto,
}) {
  const [activeTab, setActiveTab] = useState('plain');
  const [copiedKey, setCopiedKey] = useState(null);
  const [newTagInput, setNewTagInput] = useState('');
  const [editingTag, setEditingTag] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(0);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setZoom(1);
  }, [photo.id]);

  const activeRoster = useMemo(
    () => rosters.find((r) => r.id === activeRosterId) || rosters[0] || DEFAULT_ROSTERS[0],
    [rosters, activeRosterId]
  );

  const photoTagSet = useMemo(
    () => new Set(photo.tags.map((t) => t.toLowerCase())),
    [photo.tags]
  );

  const suggestions = useMemo(() => {
    const q = newTagInput.trim().toLowerCase().replace(/^#+/, '');
    if (!q) return [];
    const seen = new Set();
    const out = [];
    for (const entry of activeRoster.entries || []) {
      const numMatch = entry.number && entry.number.toLowerCase().includes(q);
      const nameMatch = entry.name.toLowerCase().includes(q);
      if ((numMatch || nameMatch) && !photoTagSet.has(entry.name.toLowerCase())) {
        const key = entry.name.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          out.push({ tag: entry.name, number: entry.number, source: 'roster' });
        }
      }
    }
    for (const t of allTags) {
      const tagName = typeof t === 'string' ? t : t.tag;
      const key = tagName.toLowerCase();
      if (key.includes(q) && !photoTagSet.has(key) && !seen.has(key)) {
        seen.add(key);
        out.push({ tag: tagName, number: '', source: 'existing' });
      }
    }
    return out.slice(0, 8);
  }, [newTagInput, activeRoster, allTags, photoTagSet]);

  const alsoTagged = useMemo(() => {
    const rosterSet = new Set((activeRoster.entries || []).map((e) => e.name.toLowerCase()));
    return allTags
      .map((t) => (typeof t === 'string' ? t : t.tag))
      .filter((t) => !photoTagSet.has(t.toLowerCase()) && !rosterSet.has(t.toLowerCase()))
      .slice(0, 12);
  }, [allTags, photoTagSet, activeRoster]);

  useEffect(() => {
    setActiveSuggestionIdx(0);
  }, [newTagInput]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const tagName = e.target?.tagName;
      const isTyping = tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT';
      if (e.key === 'Escape') {
        if (editingTag) {
          setEditingTag(null);
        } else if (newTagInput) {
          setNewTagInput('');
        } else {
          onClose();
        }
      } else if (!isTyping && e.key === 'ArrowLeft' && onPrevPhoto) {
        e.preventDefault();
        onPrevPhoto();
      } else if (!isTyping && e.key === 'ArrowRight' && onNextPhoto) {
        e.preventDefault();
        onNextPhoto();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, editingTag, newTagInput, onPrevPhoto, onNextPhoto]);

  const licenseMeta = getLicenseMeta(photo.licenseId);
  const sanitizedName = sanitizeFilename(photo.title, photo.id);

  const snippets = useMemo(() => {
    const plain = `"${photo.title}" by ${photo.ownerName} (${album?.title || 'Flickr Album'}), licensed under ${photo.licenseLabel} via Flickr — ${photo.flickrUrl}`;
    const html = `<figure>\n  <a href="${photo.flickrUrl}" target="_blank" rel="noopener noreferrer">\n    <img src="${photo.imageUrl}" alt="${photo.title}" />\n  </a>\n  <figcaption>"${photo.title}" by ${photo.ownerName} (${photo.licenseLabel})</figcaption>\n</figure>`;
    const markdown = `[![${photo.title}](${photo.imageUrl})](${photo.flickrUrl})\n*“${photo.title}” by ${photo.ownerName} · ${photo.licenseLabel}*`;
    const link = photo.flickrUrl;
    return { plain, html, markdown, link };
  }, [photo, album]);

  const tabs = [
    { id: 'plain', label: 'Plain Text', icon: FileText },
    { id: 'html', label: 'HTML Embed', icon: Code2 },
    { id: 'markdown', label: 'Markdown', icon: Tag },
    { id: 'link', label: 'Direct Link', icon: Link2 },
  ];

  const handleCopy = async (key, value) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2000);
    }
  };

  const handleAddTagSubmit = (e) => {
    e.preventDefault();
    if (suggestions.length > 0 && newTagInput.trim()) {
      const chosen = suggestions[Math.min(activeSuggestionIdx, suggestions.length - 1)];
      // If user typed just a jersey number or partial match, auto-use the canonical roster tag
      const isNumericQuery = /^#?\d+[a-zA-Z]?$/.test(newTagInput.trim());
      if (isNumericQuery || chosen.tag.toLowerCase() === newTagInput.trim().toLowerCase()) {
        onAddTag(photo.id, chosen.tag);
        setNewTagInput('');
        return;
      }
    }
    const cleaned = cleanCanonicalTag(newTagInput);
    if (!cleaned) return;
    onAddTag(photo.id, cleaned);
    setNewTagInput('');
  };

  const startEditingTag = (tag) => {
    setEditingTag(tag);
    setEditingValue(tag);
  };

  const commitEditTag = (oldTag) => {
    const cleaned = cleanCanonicalTag(editingValue);
    if (cleaned && cleaned !== oldTag) {
      onEditTag(photo.id, oldTag, cleaned);
    }
    setEditingTag(null);
    setEditingValue('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-6xl max-h-[94vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col lg:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/95 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 shadow-sm transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: High-res Photo Preview + Zoom + Download Action */}
        <div className="lg:w-[54%] bg-slate-100 flex flex-col justify-between p-4 sm:p-6 gap-4">
          <div className="relative flex-1 min-h-[260px] max-h-[60vh] lg:max-h-[70vh] rounded-xl bg-slate-200/40 overflow-hidden flex">
            <div className={`flex-1 overflow-auto ${zoom === 1 ? 'flex items-center justify-center' : ''}`}>
              <img
                src={zoom > 1 && photo.originalUrl ? photo.originalUrl : photo.imageUrl}
                alt={photo.title}
                onClick={() => setZoom((z) => (z === 1 ? 2 : 1))}
                title={zoom === 1 ? 'Click to zoom in (2×)' : 'Click to reset zoom'}
                style={
                  zoom > 1
                    ? { width: `${zoom * 100}%`, maxWidth: 'none', maxHeight: 'none' }
                    : undefined
                }
                className={`rounded-xl shadow-md transition-all duration-150 ${
                  zoom > 1
                    ? 'h-auto cursor-zoom-out'
                    : 'max-h-[56vh] lg:max-h-[68vh] w-auto max-w-full object-contain cursor-zoom-in'
                }`}
              />
            </div>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1 bg-slate-900/80 backdrop-blur text-white text-[11px] font-medium px-2.5 py-1 rounded-full shadow-lg">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                disabled={zoom <= 1}
                aria-label="Zoom out"
                className="px-1.5 py-0.5 rounded hover:bg-white/15 disabled:opacity-40 cursor-pointer"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                title="Reset zoom"
                className="px-1.5 py-0.5 rounded hover:bg-white/15 min-w-[3.25rem] text-center cursor-pointer"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(4, Number((z + 0.5).toFixed(1))))}
                disabled={zoom >= 4}
                aria-label="Zoom in"
                className="px-1.5 py-0.5 rounded hover:bg-white/15 disabled:opacity-40 cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-sm rounded-xl border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Download Filename
              </div>
              <div className="text-xs font-mono text-slate-700 truncate mt-0.5">
                {sanitizedName}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDownload(photo)}
              disabled={downloadStatus?.state === 'loading'}
              className="inline-flex items-center justify-center gap-2 text-xs font-medium px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-500 text-white shadow-sm transition cursor-pointer shrink-0"
            >
              {downloadStatus?.state === 'loading' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : downloadStatus?.state === 'success' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>
                {downloadStatus?.state === 'loading'
                  ? 'Downloading...'
                  : downloadStatus?.state === 'success'
                  ? 'Saved!'
                  : 'Download by Title'}
              </span>
            </button>
          </div>
          {downloadStatus?.state === 'cors' && (
            <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{downloadStatus.message}</span>
            </div>
          )}
        </div>

        {/* Right: Metadata, Album Info, Editable Tags & Share Panel */}
        <div className="lg:w-[46%] p-5 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            {/* Badges & Title */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2.5 pr-8">
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${licenseMeta.color}`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {photo.licenseLabel}
                </span>
                {album && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    <FolderOpen className="w-3.5 h-3.5" />
                    {album.title}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 capitalize">
                  {photo.orientation}
                </span>
              </div>
              <h2
                id="share-modal-title"
                className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900"
              >
                {photo.title}
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                {photo.description}
              </p>
            </div>

            {/* Album Details Card */}
            {album && (
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    <FolderOpen className="w-3.5 h-3.5 text-indigo-600" />
                    Album: {album.title}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {album.photoCount} {album.photoCount === 1 ? 'photo' : 'photos'} · {album.dateSpan}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{album.description}</p>
              </div>
            )}

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs border-y border-slate-100 py-3.5">
              <div className="flex items-center gap-2 text-slate-600">
                <Camera className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <div className="text-slate-400">Photographer</div>
                  <div className="font-medium text-slate-800">{photo.ownerName}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <div className="text-slate-400">Date Taken</div>
                  <div className="font-medium text-slate-800">{photo.dateTaken}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Maximize2 className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <div className="text-slate-400">Dimensions</div>
                  <div className="font-medium text-slate-800">{photo.dimensions}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Eye className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <div className="text-slate-400">Views</div>
                  <div className="font-medium text-slate-800">{formatViews(photo.views)}</div>
                </div>
              </div>
            </div>

            {/* Editable Tags Panel */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  Manage Tags ({photo.tags.length})
                </span>
                <span className="text-[11px] text-slate-400">Click tag to rename</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {photo.tags.map((tag) =>
                  editingTag === tag ? (
                    <form
                      key={tag}
                      onSubmit={(e) => {
                        e.preventDefault();
                        commitEditTag(tag);
                      }}
                      className="inline-flex items-center gap-1 bg-indigo-50 border border-indigo-300 rounded-lg px-2 py-0.5"
                    >
                      <input
                        autoFocus
                        type="text"
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        onBlur={() => commitEditTag(tag)}
                        className="text-xs w-24 bg-transparent text-slate-900 focus:outline-none"
                      />
                      <button
                        type="submit"
                        aria-label="Save tag"
                        className="text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                    </form>
                  ) : (
                    <span
                      key={tag}
                      className="group/tag inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300 transition"
                    >
                      <button
                        type="button"
                        onClick={() => startEditingTag(tag)}
                        title="Click to rename tag"
                        className="inline-flex items-center gap-1 hover:text-indigo-600 cursor-pointer"
                      >
                        #{tag}
                        <Pencil className="w-2.5 h-2.5 opacity-0 group-hover/tag:opacity-70 transition" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveTag(photo.id, tag)}
                        aria-label={`Remove tag ${tag}`}
                        className="text-slate-400 hover:text-rose-600 ml-0.5 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )
                )}
              </div>

              <div className="relative">
                <form onSubmit={handleAddTagSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (suggestions.length === 0) return;
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setActiveSuggestionIdx((i) => (i + 1) % suggestions.length);
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setActiveSuggestionIdx((i) => (i - 1 + suggestions.length) % suggestions.length);
                      }
                    }}
                    placeholder="Type jersey #, player name, or tag..."
                    className="flex-1 text-xs px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 text-xs font-medium px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </form>

                {suggestions.length > 0 && (
                  <div className="absolute left-0 right-14 top-full mt-1 z-20 bg-white border border-slate-200 rounded-xl shadow-lg py-1 max-h-48 overflow-y-auto">
                    {suggestions.map((s, idx) => (
                      <button
                        key={s.tag}
                        type="button"
                        onClick={() => {
                          onAddTag(photo.id, s.tag);
                          setNewTagInput('');
                        }}
                        className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between gap-2 cursor-pointer ${
                          idx === activeSuggestionIdx ? 'bg-slate-100 text-slate-900' : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">
                          {s.number && <span className="font-mono text-slate-400 mr-1.5">#{s.number}</span>}
                          {s.tag}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {s.source === 'roster' ? 'Roster' : 'Existing'}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* TagMyPhoto-style Roster Quick-Picks */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <select
                      value={activeRoster.id}
                      onChange={(e) => onSelectRoster?.(e.target.value)}
                      className="text-[11px] font-medium px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 max-w-[160px]"
                    >
                      {rosters.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({r.entries.length})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onOpenRosterManager?.()}
                      className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer shrink-0"
                    >
                      Manage Roster
                    </button>
                  </div>
                  {(onPrevPhoto || onNextPhoto) && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={onPrevPhoto}
                        disabled={!onPrevPhoto}
                        className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                      >
                        ← Prev
                      </button>
                      <button
                        type="button"
                        onClick={onNextPhoto}
                        disabled={!onNextPhoto}
                        className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                      >
                        Next →
                      </button>
                    </div>
                  )}
                </div>

                {activeRoster.entries.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                    {activeRoster.entries.map((entry) => {
                      const isTagged = photoTagSet.has(entry.name.toLowerCase());
                      return (
                        <button
                          key={entry.name}
                          type="button"
                          onClick={() =>
                            isTagged ? onRemoveTag(photo.id, entry.name) : onAddTag(photo.id, entry.name)
                          }
                          className={`inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-lg border transition cursor-pointer ${
                            isTagged
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 font-medium'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          {isTagged && <Check className="w-3 h-3" />}
                          {entry.number && <span className="font-mono text-slate-400">#{entry.number}</span>}
                          <span>{entry.name}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    No players in this roster yet. Click <button type="button" onClick={() => onOpenRosterManager?.()} className="underline text-slate-600 cursor-pointer">Manage Roster</button> to add or paste CSV/TSV names.
                  </p>
                )}

                {alsoTagged.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                      Also tagged
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {alsoTagged.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => onAddTag(photo.id, t)}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                        >
                          + {t}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-slate-400 flex items-start gap-1.5 leading-snug">
                <Lock className="w-3 h-3 shrink-0 mt-0.5" />
                <span>
                  {dataMode === 'live'
                    ? `Live API mode: sends authenticated writes to POST /api/photos/${photo.id}/tags using OAuth 1.0a.`
                    : 'Demo mode: tag edits update instantly in local state. In Live API mode, this calls /api/photos/:id/tags via OAuth 1.0a.'}
                </span>
              </p>
            </div>

            {/* Share-with-Attribution Copy Tabs */}
            <div className="space-y-2.5 pt-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                Share with Attribution
              </span>
              <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex-1 min-w-[70px] inline-flex items-center justify-center gap-1.5 text-xs font-medium py-1.5 px-2 rounded-lg transition cursor-pointer ${
                        active
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="whitespace-nowrap">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <pre className="text-xs leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-700 overflow-x-auto whitespace-pre-wrap break-all font-mono">
                {snippets[activeTab]}
              </pre>
              <button
                type="button"
                onClick={() => handleCopy(activeTab, snippets[activeTab])}
                className="w-full inline-flex items-center justify-center gap-2 text-xs font-medium py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition cursor-pointer shadow-sm"
              >
                {copiedKey === activeTab ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    Copied to clipboard!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy {tabs.find((t) => t.id === activeTab)?.label}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Photo ID: {photo.id}</span>
            <a
              href={photo.flickrUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-slate-800 hover:text-indigo-600 transition"
            >
              View on Flickr
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Designated User Account & Live API Proxy Settings Modal
 */
function AccountSettingsModal({
  isOpen,
  onClose,
  account,
  onSaveAccount,
  proxyUrl,
  onSaveProxy,
  dataMode,
  onUseDemo
}) {
  const [username, setUsername] = useState(account.username);
  const [displayName, setDisplayName] = useState(account.displayName);
  const [nsid, setNsid] = useState(account.nsid);
  const [inputProxy, setInputProxy] = useState(proxyUrl || '');
  const [error, setError] = useState('');

  useEffect(() => {
    setUsername(account.username);
    setDisplayName(account.displayName);
    setNsid(account.nsid);
    setInputProxy(proxyUrl || '');
    setError('');
  }, [account, proxyUrl, isOpen]);

  if (!isOpen) return null;

  const handleSaveDemo = (e) => {
    e.preventDefault();
    onSaveAccount({
      ...account,
      username: username.trim() || DEFAULT_ACCOUNT.username,
      displayName: displayName.trim() || DEFAULT_ACCOUNT.displayName,
      nsid: nsid.trim() || DEFAULT_ACCOUNT.nsid,
    });
    onUseDemo();
    onClose();
  };

  const handleConnectLive = () => {
    const trimmed = inputProxy.trim();
    if (!trimmed) {
      setError('Enter your proxy endpoint path or URL (e.g., /api/photos).');
      return;
    }
    onSaveAccount({
      ...account,
      username: username.trim() || DEFAULT_ACCOUNT.username,
      displayName: displayName.trim() || DEFAULT_ACCOUNT.displayName,
      nsid: nsid.trim() || DEFAULT_ACCOUNT.nsid,
    });
    onSaveProxy(trimmed);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <User className="w-5 h-5 text-indigo-600" />
              Account Scope &amp; Data Source
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Restrict searches to one designated Flickr account and choose Demo or Live API Proxy mode.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSaveDemo} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Flickr Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Designated User NSID (Flickr ID)
            </label>
            <input
              type="text"
              value={nsid}
              onChange={(e) => setNsid(e.target.value)}
              placeholder="194827105@N03"
              className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div className="pt-3 border-t border-slate-100">
            <label htmlFor="proxy-url" className="text-xs font-medium text-slate-700 mb-1 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-slate-400" />
              Live API Proxy Endpoint (Optional)
            </label>
            <input
              id="proxy-url"
              type="text"
              value={inputProxy}
              onChange={(e) => {
                setInputProxy(e.target.value);
                setError('');
              }}
              placeholder="/api/photos"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
            {error && <p className="text-xs text-rose-600 mt-1.5">{error}</p>}
            <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
              Live requests automatically append <code className="bg-slate-100 px-1 rounded">user_id={nsid || 'NSID'}</code> to scope results strictly to this account.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between pt-2 gap-2">
            <button
              type="submit"
              className={`text-xs font-medium px-3.5 py-2 rounded-xl border transition cursor-pointer ${
                dataMode === 'demo'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Save &amp; Use Demo Dataset
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-medium px-3.5 py-2 rounded-xl text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConnectLive}
                className="text-xs font-medium px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition cursor-pointer"
              >
                Connect Live Proxy
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}


/**
 * Main App Component
 */
export default function App() {
  const initialFilters = useMemo(() => readFiltersFromURL(), []);

  // Load saved preferences so Live mode & account stay sticky across reloads
  const savedConfig = useMemo(() => {
    try {
      const raw = window.localStorage.getItem('flickr_gallery_config');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }, []);

  // Designated account scope (server env vars drive Live mode automatically)
  const [account, setAccount] = useState(() => ({
    ...DEFAULT_ACCOUNT,
    ...(savedConfig.account || {}),
  }));

  // Filter & Sort state synced with window.location.search
  const [searchQuery, setSearchQuery] = useState(initialFilters.q);
  const [selectedTags, setSelectedTags] = useState(initialFilters.tags);
  const [selectedLicense, setSelectedLicense] = useState(initialFilters.license);
  const [selectedOrientation, setSelectedOrientation] = useState(initialFilters.orientation);
  const [selectedAlbums, setSelectedAlbums] = useState(initialFilters.albums);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [untaggedOnly, setUntaggedOnly] = useState(initialFilters.untagged);
  const [albumFilterQuery, setAlbumFilterQuery] = useState('');
  const [tagFilterQuery, setTagFilterQuery] = useState('');
  const [selectedPhotoIds, setSelectedPhotoIds] = useState([]);
  const [lastSelectedPhotoId, setLastSelectedPhotoId] = useState(null);
  const [batchTagInput, setBatchTagInput] = useState('');
  const [batchWorking, setBatchWorking] = useState(false);
  const [dateFrom, setDateFrom] = useState(initialFilters.dateFrom);
  const [dateTo, setDateTo] = useState(initialFilters.dateTo);
  const [sortBy, setSortBy] = useState(initialFilters.sort);

  // Data state (defaults straight to Live mode via Vercel /api/photos)
  const [dataMode, setDataMode] = useState(savedConfig.dataMode || 'live');
  const [proxyUrl, setProxyUrl] = useState(savedConfig.proxyUrl || '/api/photos');
  const [albums, setAlbums] = useState(INITIAL_ALBUMS);
  const [photos, setPhotos] = useState(INITIAL_PHOTOS);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pageInfo, setPageInfo] = useState({ page: 1, pages: 1, total: 0 });
  const [fetchError, setFetchError] = useState('');

  // UI state
  const [activePhotoId, setActivePhotoId] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rosterManagerOpen, setRosterManagerOpen] = useState(false);
  const [rosters, setRosters] = useState(() => {
    try {
      const raw = window.localStorage.getItem('flickr_gallery_rosters');
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ROSTERS;
    } catch {
      return DEFAULT_ROSTERS;
    }
  });
  const [activeRosterId, setActiveRosterId] = useState(() => {
    try {
      return window.localStorage.getItem('flickr_gallery_active_roster') || 'default-roster';
    } catch {
      return 'default-roster';
    }
  });
  const [copiedViewLink, setCopiedViewLink] = useState(false);
  const [downloadStatuses, setDownloadStatuses] = useState({});
  const [toastMessage, setToastMessage] = useState('');


  // Persist rosters & active roster in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem('flickr_gallery_rosters', JSON.stringify(rosters));
      window.localStorage.setItem('flickr_gallery_active_roster', activeRosterId);
    } catch {
      // Ignore storage errors
    }
  }, [rosters, activeRosterId]);

  // Persist account & data source choice in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(
        'flickr_gallery_config',
        JSON.stringify({ account, dataMode, proxyUrl })
      );
    } catch {
      // Ignore storage errors (e.g., private browsing limits)
    }
  }, [account, dataMode, proxyUrl]);

  const isFirstRender = useRef(true);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((curr) => (curr === msg ? '' : curr)), 2600);
  }, []);

  // Enrich albums with live photo counts
  const albumsWithCounts = useMemo(() => {
    return albums.map((album) => ({
      ...album,
      photoCount:
        dataMode === 'live' && typeof album.remoteCount === 'number'
          ? album.remoteCount
          : photos.filter((p) => p.albumId === album.id).length,
    }));
  }, [albums, photos, dataMode]);

  const albumMap = useMemo(() => {
    const map = new Map();
    albumsWithCounts.forEach((a) => map.set(a.id, a));
    return map;
  }, [albumsWithCounts]);

  const activePhoto = useMemo(
    () => photos.find((p) => p.id === activePhotoId) || null,
    [photos, activePhotoId]
  );

  // Sync active filters and sort to URL query string
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (selectedAlbums.length > 0) params.set('albums', selectedAlbums.join(','));
      if (selectedTags.length > 0) params.set('tags', selectedTags.join(','));
      if (selectedLicense !== 'all') params.set('license', selectedLicense);
      if (selectedOrientation !== 'all') params.set('orientation', selectedOrientation);
      if (dateFrom) params.set('from', dateFrom);
      if (dateTo) params.set('to', dateTo);
      if (untaggedOnly) params.set('untagged', '1');
      if (sortBy !== 'newest') params.set('sort', sortBy);

      const qs = params.toString();
      const newUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', newUrl);
    } catch {
      // Ignore in restricted history contexts
    }
  }, [searchQuery, selectedAlbums, selectedTags, selectedLicense, selectedOrientation, dateFrom, dateTo, untaggedOnly, sortBy]);

  // Live API: fetch albums once when Live mode is enabled
  useEffect(() => {
    if (dataMode !== 'live' || !proxyUrl) return;
    const controller = new AbortController();

    const loadLiveAlbums = async () => {
      try {
        const base = getApiBase(proxyUrl);
        const params = new URLSearchParams();
        if (account.nsid) params.set('user_id', account.nsid);
        const res = await fetch(`${base}/api/albums?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`Albums request failed (HTTP ${res.status})`);
        const data = await res.json();
        if (data.stat && data.stat !== 'ok') {
          throw new Error(data.message || 'Flickr returned an error loading albums.');
        }

        const rawSets = data?.photosets?.photoset || [];
        setAlbums(
          rawSets.map((s) => ({
            id: String(s.id),
            title: asText(s.title, 'Untitled Album') || 'Untitled Album',
            description: asText(s.description, ''),
            dateSpan: s.count_photos ? `${s.count_photos} photos` : '',
            remoteCount: Number(s.count_photos ?? s.photos ?? 0),
          }))
        );
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setFetchError(err?.message || 'Unable to load albums from live proxy.');
        }
      }
    };

    loadLiveAlbums();
    return () => controller.abort();
  }, [dataMode, proxyUrl, account.nsid]);

  // Live API Proxy fetch scoped to designated user account (supports multi-album + 500/page)
  const selectedAlbumsKey = selectedAlbums.join(',');

  useEffect(() => {
    if (dataMode !== 'live' || !proxyUrl) return;
    const controller = new AbortController();

    const maybeAutoFillOwner = (rawList) => {
      if (!rawList || rawList.length === 0) return;
      const first = rawList[0];
      const realOwner = asText(first.ownername, '');
      const realNsid = asText(first.owner, '');
      setAccount((prev) => {
        const isDefaultPlaceholder = prev.displayName === DEFAULT_ACCOUNT.displayName;
        const nextDisplay = isDefaultPlaceholder && realOwner ? realOwner : prev.displayName;
        const nextNsid = prev.nsid === DEFAULT_ACCOUNT.nsid && realNsid ? realNsid : prev.nsid;
        const nextUser =
          prev.username === DEFAULT_ACCOUNT.username && realOwner
            ? realOwner.toLowerCase().replace(/\s+/g, '_')
            : prev.username;
        if (
          nextDisplay === prev.displayName &&
          nextNsid === prev.nsid &&
          nextUser === prev.username
        ) {
          return prev;
        }
        return { ...prev, displayName: nextDisplay, username: nextUser, nsid: nextNsid };
      });
    };

    const loadLivePhotos = async () => {
      setLoading(true);
      setFetchError('');
      try {
        if (selectedAlbums.length === 0) {
          const url = new URL(proxyUrl, window.location.origin);
          if (account.nsid) url.searchParams.set('user_id', account.nsid);
          url.searchParams.set('page', '1');
          url.searchParams.set('perPage', '500');

          const res = await fetch(url.toString(), { signal: controller.signal });
          if (!res.ok) throw new Error(`Proxy responded with HTTP ${res.status}`);
          const data = await res.json();
          if (data.stat && data.stat !== 'ok') {
            throw new Error(data.message || 'Flickr API returned an error.');
          }

          const container = data?.photoset || data?.photos || {};
          const rawList = container.photo || [];
          maybeAutoFillOwner(rawList);
          const normalized = rawList.map((p) => normalizeFlickrPhoto(p, 'all', account));

          setPhotos(normalized);
          setPageInfo({
            page: Number(container.page || 1),
            pages: Number(container.pages || 1),
            total: Number(container.total || normalized.length),
          });
        } else {
          // Multi-album parallel fetch + deduplicate by photo ID (preserving all album memberships)
          const responses = await Promise.all(
            selectedAlbums.map(async (albumId) => {
              const url = new URL(proxyUrl, window.location.origin);
              if (account.nsid) url.searchParams.set('user_id', account.nsid);
              url.searchParams.set('album', albumId);
              url.searchParams.set('page', '1');
              url.searchParams.set('perPage', '500');

              const res = await fetch(url.toString(), { signal: controller.signal });
              if (!res.ok) throw new Error(`Proxy responded with HTTP ${res.status}`);
              const data = await res.json();
              if (data.stat && data.stat !== 'ok') {
                throw new Error(data.message || 'Flickr API returned an error.');
              }
              const container = data?.photoset || data?.photos || {};
              return { albumId, container, rawList: container.photo || [] };
            })
          );

          const merged = new Map();
          let anyMorePages = false;
          for (const { albumId, container, rawList } of responses) {
            if (rawList.length > 0) maybeAutoFillOwner(rawList);
            if (Number(container.pages || 1) > 1) anyMorePages = true;
            for (const raw of rawList) {
              const norm = normalizeFlickrPhoto(raw, albumId, account);
              const existing = merged.get(norm.id);
              if (existing) {
                const nextIds = new Set([...(existing.albumIds || [existing.albumId]), albumId]);
                existing.albumIds = Array.from(nextIds);
              } else {
                merged.set(norm.id, { ...norm, albumIds: [albumId] });
              }
            }
          }

          const deduped = Array.from(merged.values());
          setPhotos(deduped);
          setPageInfo({
            page: 1,
            pages: selectedAlbums.length === 1 ? Number(responses[0].container.pages || 1) : 1,
            total:
              selectedAlbums.length === 1
                ? Number(responses[0].container.total || deduped.length)
                : deduped.length,
            hasMorePerAlbum: anyMorePages && selectedAlbums.length > 1,
          });
        }
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setFetchError(err?.message || 'Unable to connect to live proxy endpoint.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadLivePhotos();
    return () => controller.abort();
  }, [dataMode, proxyUrl, selectedAlbumsKey]);

  const handleLoadMore = useCallback(async () => {
    if (dataMode !== 'live' || !proxyUrl || loadingMore) return;
    if (selectedAlbums.length > 1) return;
    if (pageInfo.page >= pageInfo.pages) return;

    const activeAlbumId = selectedAlbums.length === 1 ? selectedAlbums[0] : 'all';
    const nextPage = pageInfo.page + 1;
    setLoadingMore(true);
    setFetchError('');
    try {
      const url = new URL(proxyUrl, window.location.origin);
      if (account.nsid) url.searchParams.set('user_id', account.nsid);
      if (activeAlbumId !== 'all') url.searchParams.set('album', activeAlbumId);
      url.searchParams.set('page', String(nextPage));
      url.searchParams.set('perPage', '500');

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error(`Proxy responded with HTTP ${res.status}`);
      const data = await res.json();
      if (data.stat && data.stat !== 'ok') {
        throw new Error(data.message || 'Flickr API returned an error.');
      }

      const container = data?.photoset || data?.photos || {};
      const rawList = container.photo || [];
      const incoming = rawList.map((p) => normalizeFlickrPhoto(p, activeAlbumId, account));

      setPhotos((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...incoming.filter((p) => !seen.has(p.id))];
      });
      setPageInfo({
        page: Number(container.page || nextPage),
        pages: Number(container.pages || pageInfo.pages),
        total: Number(container.total || pageInfo.total),
      });
    } catch (err) {
      setFetchError(err?.message || 'Failed to load more photos.');
    } finally {
      setLoadingMore(false);
    }
  }, [dataMode, proxyUrl, account, selectedAlbums, loadingMore, pageInfo]);

  // Extract sorted unique tags dynamically as user adds/edits/removes tags
  const allTags = useMemo(() => {
    const counts = new Map();
    photos.forEach((p) => {
      p.tags.forEach((t) => {
        const key = t.toLowerCase();
        counts.set(key, (counts.get(key) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([tag, count]) => ({ tag, count }));
  }, [photos]);

  // Filter & Sort photos
  const filteredPhotos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = photos.filter((photo) => {
      if (selectedAlbums.length > 0) {
        const photoAlbums = Array.isArray(photo.albumIds) ? photo.albumIds : [photo.albumId];
        if (!photoAlbums.some((id) => selectedAlbums.includes(id))) return false;
      }
      if (selectedLicense !== 'all' && String(photo.licenseId) !== String(selectedLicense)) return false;
      if (selectedOrientation !== 'all' && photo.orientation !== selectedOrientation) return false;
      if (dateFrom && photo.dateTaken < dateFrom) return false;
      if (dateTo && photo.dateTaken > dateTo) return false;
      if (untaggedOnly && photo.tags.length > 0) return false;
      if (selectedTags.length > 0) {
        const photoTagSet = new Set(photo.tags.map((t) => t.toLowerCase()));
        if (!selectedTags.every((t) => photoTagSet.has(t.toLowerCase()))) return false;
      }
      if (q) {
        const albumTitle = albumMap.get(photo.albumId)?.title || '';
        const haystack = [
          photo.title,
          photo.description,
          photo.ownerName,
          albumTitle,
          photo.tags.join(' '),
          photo.licenseLabel,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return a.dateTaken.localeCompare(b.dateTaken);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'album': {
          const albumA = albumMap.get(a.albumId)?.title || '';
          const albumB = albumMap.get(b.albumId)?.title || '';
          return albumA.localeCompare(albumB) || b.dateTaken.localeCompare(a.dateTaken);
        }
        case 'newest':
        default:
          return b.dateTaken.localeCompare(a.dateTaken);
      }
    });
  }, [photos, searchQuery, selectedAlbums, selectedTags, selectedLicense, selectedOrientation, dateFrom, dateTo, untaggedOnly, sortBy, albumMap]);

  // Tag Management handlers (syncs to Flickr via /api/tags in Live mode)
  const syncTagsToFlickr = useCallback(async (photoId, nextTags, prevTags, successMessage) => {
    if (dataMode !== 'live' || !proxyUrl) {
      showToast(successMessage);
      return;
    }

    try {
      const base = getApiBase(proxyUrl);
      const res = await fetch(`${base}/api/tags`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photoId, tags: nextTags }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.stat !== 'ok') {
        throw new Error(data.error || `Tag save failed (HTTP ${res.status})`);
      }
      showToast(`${successMessage} (saved to Flickr)`);
    } catch (err) {
      setPhotos((prev) =>
        prev.map((p) => (p.id === photoId ? { ...p, tags: prevTags } : p))
      );
      showToast(err?.message || 'Could not save tags to Flickr.');
    }
  }, [dataMode, proxyUrl, showToast]);

  const handleAddTag = useCallback((photoId, tag) => {
    const target = photos.find((p) => p.id === photoId);
    if (!target || target.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return;
    const prevTags = target.tags;
    const nextTags = [...prevTags, tag];

    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, tags: nextTags } : p))
    );
    syncTagsToFlickr(photoId, nextTags, prevTags, `Added tag #${tag}`);
  }, [photos, syncTagsToFlickr]);

  const handleRemoveTag = useCallback((photoId, tagToRemove) => {
    const target = photos.find((p) => p.id === photoId);
    if (!target) return;
    const prevTags = target.tags;
    const nextTags = prevTags.filter((t) => t.toLowerCase() !== tagToRemove.toLowerCase());

    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, tags: nextTags } : p))
    );
    syncTagsToFlickr(photoId, nextTags, prevTags, `Removed tag #${tagToRemove}`);
  }, [photos, syncTagsToFlickr]);

  const handleEditTag = useCallback((photoId, oldTag, newTag) => {
    const target = photos.find((p) => p.id === photoId);
    if (!target) return;
    const prevTags = target.tags;
    const nextTags = Array.from(
      new Set(prevTags.map((t) => (t === oldTag ? newTag : t)))
    );

    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, tags: nextTags } : p))
    );
    setSelectedTags((prev) => prev.map((t) => (t === oldTag ? newTag : t)));
    syncTagsToFlickr(photoId, nextTags, prevTags, `Renamed #${oldTag} → #${newTag}`);
  }, [photos, syncTagsToFlickr]);

  // Title-based download handler
  const handleDownload = useCallback((photo) => {
    downloadPhotoByTitle(
      photo,
      (status) => {
        setDownloadStatuses((prev) => ({ ...prev, [photo.id]: status }));
        if (status?.state === 'success') {
          showToast(`Downloaded "${status.filename}"`);
          setTimeout(() => {
            setDownloadStatuses((prev) => ({ ...prev, [photo.id]: null }));
          }, 2500);
        }
      },
      dataMode === 'live' ? proxyUrl : ''
    );
  }, [showToast, dataMode, proxyUrl]);

  const toggleTag = useCallback((tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  const toggleAlbum = useCallback((albumId) => {
    setSelectedAlbums((prev) =>
      prev.includes(albumId) ? prev.filter((id) => id !== albumId) : [...prev, albumId]
    );
  }, []);

  const untaggedCount = useMemo(
    () => photos.filter((p) => p.tags.length === 0).length,
    [photos]
  );

  const datePresets = useMemo(() => {
    const fmt = (d) => d.toISOString().slice(0, 10);
    const now = new Date();
    const last7 = new Date(now);
    last7.setDate(now.getDate() - 7);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const seasonYear = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
    const seasonStart = new Date(seasonYear, 7, 1); // Aug 1 academic athletics year start
    return [
      { id: '7d', label: 'Last 7 Days', from: fmt(last7), to: fmt(now) },
      { id: 'month', label: 'This Month', from: fmt(monthStart), to: fmt(now) },
      { id: 'season', label: 'This Season', from: fmt(seasonStart), to: fmt(now) },
    ];
  }, []);

  const applyDatePreset = useCallback((preset) => {
    if (dateFrom === preset.from && dateTo === preset.to) {
      setDateFrom('');
      setDateTo('');
    } else {
      setDateFrom(preset.from);
      setDateTo(preset.to);
    }
  }, [dateFrom, dateTo]);

  const togglePhotoSelect = useCallback((photoId, shiftKey = false) => {
    if (shiftKey && lastSelectedPhotoId) {
      const idxA = filteredPhotos.findIndex((p) => p.id === lastSelectedPhotoId);
      const idxB = filteredPhotos.findIndex((p) => p.id === photoId);
      if (idxA !== -1 && idxB !== -1) {
        const [start, end] = idxA < idxB ? [idxA, idxB] : [idxB, idxA];
        const rangeIds = filteredPhotos.slice(start, end + 1).map((p) => p.id);
        setSelectedPhotoIds((prev) => Array.from(new Set([...prev, ...rangeIds])));
        setLastSelectedPhotoId(photoId);
        return;
      }
    }
    setSelectedPhotoIds((prev) =>
      prev.includes(photoId) ? prev.filter((id) => id !== photoId) : [...prev, photoId]
    );
    setLastSelectedPhotoId(photoId);
  }, [filteredPhotos, lastSelectedPhotoId]);

  const handleBatchApplyTag = useCallback(async (rawTag) => {
    const tag = cleanCanonicalTag(rawTag);
    if (!tag || selectedPhotoIds.length === 0 || batchWorking) return;

    const targetIds = [...selectedPhotoIds];
    setBatchWorking(true);
    let updated = 0;
    let failed = 0;

    for (const id of targetIds) {
      const target = photos.find((p) => p.id === id);
      if (!target) continue;
      if (target.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) continue;

      const prevTags = target.tags;
      const nextTags = [...prevTags, tag];
      setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, tags: nextTags } : p)));

      if (dataMode === 'live' && proxyUrl) {
        try {
          const base = getApiBase(proxyUrl);
          const res = await fetch(`${base}/api/tags`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ photoId: id, tags: nextTags }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || data.stat !== 'ok') throw new Error(data.error || 'Failed');
          updated += 1;
        } catch {
          failed += 1;
          setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, tags: prevTags } : p)));
        }
      } else {
        updated += 1;
      }
    }

    setBatchTagInput('');
    setBatchWorking(false);
    if (failed > 0) {
      showToast(`Tagged ${updated} photo${updated === 1 ? '' : 's'} with "${tag}" (${failed} failed)`);
    } else if (updated === 0) {
      showToast(`All selected photos already have "${tag}"`);
    } else {
      showToast(
        `Applied "${tag}" to ${updated} photo${updated === 1 ? '' : 's'}${dataMode === 'live' ? ' (saved to Flickr)' : ''}`
      );
    }
  }, [selectedPhotoIds, batchWorking, photos, dataMode, proxyUrl, showToast]);

  const handleBatchDownload = useCallback(async () => {
    if (selectedPhotoIds.length === 0 || batchWorking) return;
    setBatchWorking(true);
    let okCount = 0;
    for (const id of selectedPhotoIds) {
      const target = photos.find((p) => p.id === id);
      if (!target) continue;
      const result = await downloadPhotoByTitle(
        target,
        (status) => setDownloadStatuses((prev) => ({ ...prev, [id]: status })),
        dataMode === 'live' ? proxyUrl : '',
        { skipSavePicker: true }
      );
      if (result?.ok) okCount += 1;
      await new Promise((r) => setTimeout(r, 250));
    }
    setBatchWorking(false);
    showToast(`Queued ${okCount} of ${selectedPhotoIds.length} photo download${selectedPhotoIds.length === 1 ? '' : 's'}`);
  }, [selectedPhotoIds, batchWorking, photos, dataMode, proxyUrl, showToast]);

  const resetAllFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedAlbums([]);
    setSelectedTags([]);
    setSelectedLicense('all');
    setSelectedOrientation('all');
    setDateFrom('');
    setDateTo('');
    setUntaggedOnly(false);
    setSortBy('newest');
    setAlbumFilterQuery('');
    setTagFilterQuery('');
  }, []);

  const activeFilterCount =
    selectedAlbums.length +
    selectedTags.length +
    (untaggedOnly ? 1 : 0) +
    (selectedLicense !== 'all' ? 1 : 0) +
    (selectedOrientation !== 'all' ? 1 : 0) +
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || activeFilterCount > 0 || sortBy !== 'newest';

  const handleCopyFilteredViewLink = async () => {
    const ok = await copyToClipboard(window.location.href);
    if (ok) {
      setCopiedViewLink(true);
      setTimeout(() => setCopiedViewLink(false), 2200);
    }
  };

  const activeAlbumObjs = useMemo(
    () => selectedAlbums.map((id) => albumMap.get(id)).filter(Boolean),
    [selectedAlbums, albumMap]
  );

  const visibleAlbums = useMemo(() => {
    const q = albumFilterQuery.trim().toLowerCase();
    if (!q) return albumsWithCounts;
    return albumsWithCounts.filter((a) => a.title.toLowerCase().includes(q));
  }, [albumsWithCounts, albumFilterQuery]);

  const visibleTags = useMemo(() => {
    const q = tagFilterQuery.trim().toLowerCase();
    if (!q) return allTags;
    return allTags.filter(({ tag }) => tag.toLowerCase().includes(q));
  }, [allTags, tagFilterQuery]);

  const filterRailContent = (
    <div className="space-y-5">
      {/* Rail Header */}
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filters
          {activeFilterCount > 0 && (
            <span className="ml-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-slate-900 text-white text-[10px] font-semibold">
              {activeFilterCount}
            </span>
          )}
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="text-[11px] font-medium text-rose-600 hover:text-rose-700 cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Show Untagged Only Toggle */}
      <button
        type="button"
        onClick={() => setUntaggedOnly((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition cursor-pointer ${
          untaggedOnly
            ? 'bg-amber-50 border-amber-300 text-amber-900'
            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${untaggedOnly ? 'bg-amber-500' : 'bg-slate-300'}`}
          />
          Show untagged only
        </span>
        <span
          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums ${
            untaggedOnly ? 'bg-amber-200/70 text-amber-900' : 'bg-white text-slate-500 border border-slate-200'
          }`}
        >
          {untaggedCount}
        </span>
      </button>

      {/* Multi-Select Albums */}
      <div className="space-y-2 pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <FolderOpen className="w-3.5 h-3.5 text-slate-400" />
            Albums
            {selectedAlbums.length > 0 && (
              <span className="text-[11px] font-medium text-indigo-600">
                ({selectedAlbums.length})
              </span>
            )}
          </span>
          {selectedAlbums.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedAlbums([])}
              className="text-[11px] font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              All
            </button>
          )}
        </div>

        {albumsWithCounts.length > 6 && (
          <input
            type="text"
            value={albumFilterQuery}
            onChange={(e) => setAlbumFilterQuery(e.target.value)}
            placeholder="Filter albums..."
            className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
        )}

        <div className="max-h-56 overflow-y-auto space-y-0.5 pr-1">
          {visibleAlbums.length === 0 ? (
            <p className="text-[11px] text-slate-400 py-1">No matching albums.</p>
          ) : (
            visibleAlbums.map((album) => {
              const checked = selectedAlbums.includes(album.id);
              return (
                <label
                  key={album.id}
                  className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs cursor-pointer transition ${
                    checked
                      ? 'bg-indigo-50 text-indigo-900 font-medium'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAlbum(album.id)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0"
                    />
                    <span className="truncate" title={album.title}>
                      {album.title}
                    </span>
                  </span>
                  <span className="text-[10px] text-slate-400 tabular-nums shrink-0">
                    {album.photoCount}
                  </span>
                </label>
              );
            })
          )}
        </div>
      </div>

      {/* Date Taken Range */}
      <div className="space-y-2 pt-3 border-t border-slate-100">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          Date Taken
        </span>
        <div className="flex flex-wrap gap-1.5">
          {datePresets.map((preset) => {
            const active = dateFrom === preset.from && dateTo === preset.to;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyDatePreset(preset)}
                className={`text-[11px] font-medium px-2 py-1 rounded-lg border transition cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              From
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="Date taken from"
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              To
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="Date taken to"
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
        </div>
      </div>

      {/* Orientation */}
      <div className="space-y-2 pt-3 border-t border-slate-100">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
          Orientation
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {ORIENTATIONS.map((ori) => {
            const active = selectedOrientation === ori.id;
            return (
              <button
                key={ori.id}
                type="button"
                onClick={() => setSelectedOrientation(ori.id)}
                className={`text-xs font-medium py-1.5 px-2.5 rounded-lg border transition cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {ori.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* License */}
      <div className="space-y-2 pt-3 border-t border-slate-100">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
          License
        </span>
        <select
          value={selectedLicense}
          onChange={(e) => setSelectedLicense(e.target.value)}
          aria-label="Filter by license"
          className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 cursor-pointer"
        >
          {LICENSES.map((lic) => (
            <option key={lic.id} value={lic.id}>
              {lic.label}
            </option>
          ))}
        </select>
      </div>

      {/* Multi-Select Tags */}
      <div className="space-y-2 pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Tag className="w-3.5 h-3.5 text-slate-400" />
            Tags
            {selectedTags.length > 0 && (
              <span className="text-[11px] font-medium text-indigo-600">
                ({selectedTags.length})
              </span>
            )}
          </span>
          {selectedTags.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedTags([])}
              className="text-[11px] font-medium text-rose-600 hover:text-rose-700 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {allTags.length > 10 && (
          <input
            type="text"
            value={tagFilterQuery}
            onChange={(e) => setTagFilterQuery(e.target.value)}
            placeholder="Filter tags..."
            className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
        )}

        <div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto pr-1">
          {visibleTags.length === 0 ? (
            <p className="text-[11px] text-slate-400 py-1">No matching tags.</p>
          ) : (
            visibleTags.map(({ tag }) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`text-[11px] font-medium px-2 py-1 rounded-full border transition cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  #{tag}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-slate-900 font-sans antialiased">
      {/* Header scoped to Designated Flickr Account */}
      <header className="sticky top-0 z-30 bg-[#FAF9F7]/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand + Active Designated Account */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm shrink-0">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-semibold tracking-tight text-slate-900 truncate">
                Flickr Gallery &amp; Manager
              </h1>
              <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                <span>Account:</span>
                <span className="font-medium text-slate-800">{account.displayName}</span>
                <span className="hidden md:inline font-mono text-[10px] text-slate-400">
                  (@{account.username})
                </span>
              </p>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-full border transition cursor-pointer ${
                dataMode === 'live'
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
              title="Switch designated user account or API proxy mode"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  dataMode === 'live' ? 'bg-indigo-500 animate-pulse' : 'bg-emerald-500'
                }`}
              />
              <span className="hidden sm:inline">
                {dataMode === 'live' ? 'Live Proxy' : 'Demo Account'}
              </span>
              <User className="w-3.5 h-3.5 opacity-60" />
            </button>

            <button
              type="button"
              onClick={handleCopyFilteredViewLink}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition cursor-pointer"
            >
              {copiedViewLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Copy Filtered View Link</span>
                  <span className="sm:hidden">Share View</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Desktop Sticky Left Filter Rail */}
          <aside className="hidden lg:block w-72 shrink-0 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4">
            {filterRailContent}
          </aside>

          {/* Mobile Slide-Over Filter Drawer */}
          {mobileFiltersOpen && (
            <div
              className="fixed inset-0 z-50 lg:hidden flex"
              role="dialog"
              aria-modal="true"
              onClick={() => setMobileFiltersOpen(false)}
            >
              <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" />
              <div
                className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl p-5 overflow-y-auto flex flex-col gap-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-sm font-semibold text-slate-900">Filter Photos</span>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1">{filterRailContent}</div>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium cursor-pointer"
                >
                  Show {filteredPhotos.length} {filteredPhotos.length === 1 ? 'photo' : 'photos'}
                </button>
              </div>
            </div>
          )}

          {/* Right Column: Slim Top Bar + Results + Gallery Grid */}
          <div className="flex-1 min-w-0 w-full space-y-5">
            {/* Compact Search & Sort Bar */}
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-3 sm:p-3.5 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl text-slate-800 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-slate-900 text-white text-[10px]">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <div className="flex-1 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${account.displayName}'s photos, albums, tags...`}
                  className="w-full pl-10 pr-9 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="relative sm:w-48 shrink-0">
                <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort photos"
                  className="w-full pl-9 pr-7 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 appearance-none cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {/* Active Album Info Banner / Selected Albums Pills */}
            {activeAlbumObjs.length === 1 && (
              <section className="bg-indigo-50/70 border border-indigo-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-indigo-600" />
                    <h2 className="text-base font-semibold text-slate-900">
                      {activeAlbumObjs[0].title}
                    </h2>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-white text-indigo-700 border border-indigo-200">
                      {activeAlbumObjs[0].photoCount} {activeAlbumObjs[0].photoCount === 1 ? 'photo' : 'photos'}
                    </span>
                    <span className="text-xs text-slate-500">{activeAlbumObjs[0].dateSpan}</span>
                  </div>
                  {activeAlbumObjs[0].description && (
                    <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                      {activeAlbumObjs[0].description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAlbums([])}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 transition cursor-pointer shrink-0 self-start sm:self-center"
                >
                  <X className="w-3.5 h-3.5" />
                  Show all albums
                </button>
              </section>
            )}

            {activeAlbumObjs.length > 1 && (
              <section className="bg-indigo-50/70 border border-indigo-200/80 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-900 mr-1">
                    <FolderOpen className="w-3.5 h-3.5 text-indigo-600" />
                    {activeAlbumObjs.length} albums selected:
                  </span>
                  {activeAlbumObjs.map((alb) => (
                    <button
                      key={alb.id}
                      type="button"
                      onClick={() => toggleAlbum(alb.id)}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-white border border-indigo-200 text-indigo-800 hover:bg-indigo-100 cursor-pointer"
                    >
                      {alb.title}
                      <X className="w-3 h-3" />
                    </button>
                  ))}
                  {pageInfo.hasMorePerAlbum && (
                    <span className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                      Showing first 500 per album
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAlbums([])}
                  className="text-xs font-medium text-indigo-700 hover:text-indigo-900 cursor-pointer"
                >
                  Clear albums
                </button>
              </section>
            )}

            {/* Result Count & Reset Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span className="font-semibold text-slate-900 tabular-nums">
                  {filteredPhotos.length}
                </span>
                <span>
                  {filteredPhotos.length === 1 ? 'photo' : 'photos'} in{' '}
                  <strong className="font-medium text-slate-800">{account.displayName}</strong>’s account
                  {hasActiveFilters ? ' matching filters' : ''}
                </span>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-full hover:bg-slate-50 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset all filters &amp; sort
                </button>
              )}
            </div>

            {/* Bulk Action Bar (appears when 1+ photos are selected) */}
            {selectedPhotoIds.length > 0 && (
              <section className="sticky top-[4.5rem] z-20 bg-slate-900 text-white rounded-2xl shadow-lg p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <span className="bg-indigo-500 text-white px-2 py-0.5 rounded-full tabular-nums">
                    {selectedPhotoIds.length} selected
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedPhotoIds(filteredPhotos.map((p) => p.id))}
                    className="text-slate-300 hover:text-white underline cursor-pointer"
                  >
                    Select all ({filteredPhotos.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPhotoIds([]);
                      setLastSelectedPhotoId(null);
                    }}
                    className="text-slate-300 hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 flex-1 justify-end min-w-[240px]">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleBatchApplyTag(batchTagInput);
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="text"
                      list="batch-roster-tags"
                      value={batchTagInput}
                      onChange={(e) => setBatchTagInput(e.target.value)}
                      placeholder="Tag selected photos..."
                      disabled={batchWorking}
                      className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 w-44"
                    />
                    <datalist id="batch-roster-tags">
                      {(rosters.find((r) => r.id === activeRosterId)?.entries || []).map((e) => (
                        <option key={e.name} value={e.name} />
                      ))}
                      {allTags.slice(0, 30).map((t) => (
                        <option key={t.tag} value={t.tag} />
                      ))}
                    </datalist>
                    <button
                      type="submit"
                      disabled={batchWorking || !batchTagInput.trim()}
                      className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white cursor-pointer"
                    >
                      <Tag className="w-3 h-3" />
                      {batchWorking ? 'Working…' : 'Apply Tag'}
                    </button>
                  </form>

                  <button
                    type="button"
                    onClick={handleBatchDownload}
                    disabled={batchWorking}
                    className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    Download ({selectedPhotoIds.length})
                  </button>
                </div>
              </section>
            )}

        {/* Live Proxy Error Banner */}
        {fetchError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 text-sm flex items-center justify-between gap-4">
            <span>
              <strong>Proxy Error:</strong> {fetchError}
            </span>
            <button
              type="button"
              onClick={() => {
                setDataMode('demo');
                setPhotos(INITIAL_PHOTOS);
                setFetchError('');
              }}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white border border-rose-200 hover:bg-rose-100 cursor-pointer shrink-0"
            >
              Revert to Demo
            </button>
          </div>
        )}

        {/* Gallery Grid */}
        {loading ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="break-inside-avoid rounded-2xl bg-slate-200/70 animate-pulse"
                style={{ height: idx % 2 === 0 ? 280 : 380 }}
              />
            ))}
          </div>
        ) : filteredPhotos.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 py-20 px-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <SlidersHorizontal className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">No photos match your filters</h2>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                Try adjusting the album, date range, tag chips, or keyword search.
              </p>
            </div>
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset All Filters
            </button>
          </div>
        ) : (
          <section className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {filteredPhotos.map((photo) => {
              const licenseMeta = getLicenseMeta(photo.licenseId);
              const album = albumMap.get(photo.albumId);
              const dlStatus = downloadStatuses[photo.id];
              const isSelected = selectedPhotoIds.includes(photo.id);
              const isUntagged = photo.tags.length === 0;
              return (
                <article
                  key={photo.id}
                  onClick={(e) => {
                    if (e.shiftKey || selectedPhotoIds.length > 0) {
                      togglePhotoSelect(photo.id, e.shiftKey);
                    } else {
                      setActivePhotoId(photo.id);
                    }
                  }}
                  className={`group relative break-inside-avoid rounded-2xl overflow-hidden bg-white border shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-indigo-500 border-indigo-500'
                      : 'border-slate-200/80'
                  }`}
                >
                  <div className="relative overflow-hidden bg-slate-100">
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      loading="lazy"
                      className="w-full h-auto block object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />

                    {/* Always-visible Bulk Select Checkbox + Tag-Status Badge */}
                    <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePhotoSelect(photo.id, e.shiftKey);
                        }}
                        title="Select photo (Shift-click for range)"
                        aria-label={isSelected ? 'Deselect photo' : 'Select photo'}
                        className={`w-6 h-6 rounded-lg border flex items-center justify-center shadow-sm transition cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'bg-white/90 border-slate-300 text-transparent hover:border-indigo-400'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>

                      {isUntagged ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100/95 text-amber-900 border border-amber-300 shadow-xs">
                          Untagged
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-900/70 text-white backdrop-blur-xs shadow-xs">
                          <Tag className="w-2.5 h-2.5" />
                          {photo.tags.length}
                        </span>
                      )}
                    </div>

                    {/* Hover Overlay with Download by Title & Share */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3.5">
                      <div className="flex items-start justify-end gap-2">
                        <span className="sr-only">{licenseMeta.short}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(photo);
                            }}
                            title={`Download as ${sanitizeFilename(photo.title, photo.id)}`}
                            className="inline-flex items-center justify-center p-2 rounded-full bg-white/95 text-slate-900 hover:bg-white shadow-md transition cursor-pointer"
                          >
                            {dlStatus?.state === 'loading' ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : dlStatus?.state === 'success' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Download className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActivePhotoId(photo.id);
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-white text-slate-900 hover:bg-slate-100 shadow-md transition cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            Manage
                          </button>
                        </div>
                      </div>

                      <div className="text-white">
                        <h3 className="text-base font-semibold leading-snug line-clamp-1">
                          {photo.title}
                        </h3>
                        <p className="text-xs text-slate-200 mt-0.5 flex items-center justify-between">
                          <span>{photo.dateTaken}</span>
                          <span className="tabular-nums opacity-85">
                            {formatViews(photo.views)} views
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Title, Album Badge, Compact Tags */}
                  <div className="p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-slate-900 truncate">
                          {photo.title}
                        </h3>
                        {album && (
                          <div className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 mt-0.5">
                            <FolderOpen className="w-3 h-3 shrink-0" />
                            <span className="truncate">{album.title}</span>
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(photo);
                        }}
                        title={`Download as ${sanitizeFilename(photo.title, photo.id)}`}
                        className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer sm:hidden"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {photo.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                        >
                          #{tag}
                        </span>
                      ))}
                      {photo.tags.length > 3 && (
                        <span className="text-[10px] font-medium text-slate-400 px-1">
                          +{photo.tags.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {dataMode === 'live' && photos.length > 0 && (
          <div className="mt-8 flex flex-col items-center gap-3">
            <p className="text-xs text-slate-500">
              Loaded {photos.length.toLocaleString()} of {Math.max(pageInfo.total, photos.length).toLocaleString()} photos
              {pageInfo.pages > 1 ? ` (Page ${pageInfo.page} of ${pageInfo.pages})` : ''}
            </p>
            {pageInfo.page < pageInfo.pages && (
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-medium shadow-sm transition cursor-pointer"
              >
                {loadingMore && <Loader2 className="w-4 h-4 animate-spin" />}
                {loadingMore
                  ? 'Loading more photos…'
                  : `Load More (${Math.max(0, pageInfo.total - photos.length).toLocaleString()} remaining)`}
              </button>
            )}
          </div>
        )}
          </div>
        </div>
      </main>

      {/* Subtle Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Photo Detail, Tag Manager, Download-by-Title & Share Modal */}
      {activePhoto && (
        <PhotoModal
          photo={activePhoto}
          album={albumMap.get(activePhoto.albumId)}
          dataMode={dataMode}
          onClose={() => setActivePhotoId(null)}
          onAddTag={handleAddTag}
          onRemoveTag={handleRemoveTag}
          onEditTag={handleEditTag}
          onDownload={handleDownload}
          downloadStatus={downloadStatuses[activePhoto.id]}
          rosters={rosters}
          activeRosterId={activeRosterId}
          onSelectRoster={setActiveRosterId}
          onOpenRosterManager={() => setRosterManagerOpen(true)}
          allTags={allTags}
          onPrevPhoto={(() => {
            const idx = filteredPhotos.findIndex((p) => p.id === activePhoto.id);
            return idx > 0 ? () => setActivePhotoId(filteredPhotos[idx - 1].id) : null;
          })()}
          onNextPhoto={(() => {
            const idx = filteredPhotos.findIndex((p) => p.id === activePhoto.id);
            return idx >= 0 && idx < filteredPhotos.length - 1
              ? () => setActivePhotoId(filteredPhotos[idx + 1].id)
              : null;
          })()}
        />
      )}

      {/* Designated Account & Live Proxy Settings Modal */}
      <RosterManagerModal
        isOpen={rosterManagerOpen}
        onClose={() => setRosterManagerOpen(false)}
        rosters={rosters}
        activeRosterId={activeRosterId}
        onSelectRoster={setActiveRosterId}
        onSaveRosters={setRosters}
      />

      <AccountSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        account={account}
        onSaveAccount={setAccount}
        proxyUrl={proxyUrl}
        dataMode={dataMode}
        onSaveProxy={(url) => {
          setProxyUrl(url);
          setDataMode('live');
        }}
        onUseDemo={() => {
          setDataMode('demo');
          setPhotos(INITIAL_PHOTOS);
          setFetchError('');
        }}
      />
    </div>
  );
}
