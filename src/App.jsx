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
  const base = (title || `flickr-photo-${fallbackId}`)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base || `flickr-photo-${fallbackId}`}.jpg`;
}

/**
 * Downloads an image using a sanitized photo title instead of Flickr's numeric filename.
 * Uses fetch -> Blob -> ObjectURL, with a clean fallback notice if CORS blocks the fetch.
 */
async function downloadPhotoByTitle(photo, onStatus) {
  const filename = sanitizeFilename(photo.title, photo.id);
  onStatus?.({ state: 'loading', filename });
  try {
    const response = await fetch(photo.imageUrl, { mode: 'cors' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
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
  } catch {
    onStatus?.({
      state: 'cors',
      filename,
      message: `CORS prevented automatic rename to "${filename}". Opened image in a new tab so you can save it manually.`
    });
    window.open(photo.imageUrl, '_blank', 'noopener,noreferrer');
    return { ok: false, filename };
  }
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
    const album = params.get('album') || 'all';
    const dateFrom = params.get('from') || '';
    const dateTo = params.get('to') || '';
    const sort = params.get('sort') || 'newest';
    return { q, tags, license, orientation, album, dateFrom, dateTo, sort };
  } catch {
    return {
      q: '',
      tags: [],
      license: 'all',
      orientation: 'all',
      album: 'all',
      dateFrom: '',
      dateTo: '',
      sort: 'newest'
    };
  }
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
  downloadStatus
}) {
  const [activeTab, setActiveTab] = useState('plain');
  const [copiedKey, setCopiedKey] = useState(null);
  const [newTagInput, setNewTagInput] = useState('');
  const [editingTag, setEditingTag] = useState(null);
  const [editingValue, setEditingValue] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (editingTag) {
          setEditingTag(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, editingTag]);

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
    const cleaned = newTagInput.trim().toLowerCase().replace(/^#+/, '').replace(/\s+/g, '-');
    if (!cleaned) return;
    onAddTag(photo.id, cleaned);
    setNewTagInput('');
  };

  const startEditingTag = (tag) => {
    setEditingTag(tag);
    setEditingValue(tag);
  };

  const commitEditTag = (oldTag) => {
    const cleaned = editingValue.trim().toLowerCase().replace(/^#+/, '').replace(/\s+/g, '-');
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

        {/* Left: High-res Photo Preview + Download Action */}
        <div className="lg:w-[54%] bg-slate-100 flex flex-col justify-between p-4 sm:p-6 gap-4">
          <div className="flex-1 flex items-center justify-center min-h-[260px]">
            <img
              src={photo.imageUrl}
              alt={photo.title}
              className="max-h-[56vh] lg:max-h-[68vh] w-auto max-w-full rounded-xl shadow-md object-contain"
            />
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

              <form onSubmit={handleAddTagSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  placeholder="Add a new tag..."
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
      setError('Enter your Node/Express proxy endpoint URL (e.g., http://localhost:3000/api/photos).');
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
              type="url"
              value={inputProxy}
              onChange={(e) => {
                setInputProxy(e.target.value);
                setError('');
              }}
              placeholder="http://localhost:3000/api/photos"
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

function getApiBase(photosEndpoint = "/api/photos") {
  const trimmed = String(photosEndpoint || "/api/photos").trim();
  if (!trimmed || trimmed.startsWith("/")) {
    const idx = trimmed.indexOf("/api/");
    return idx >= 0 ? trimmed.slice(0, idx) : "";
  }
  try {
    const url = new URL(trimmed);
    const idx = url.pathname.indexOf("/api/");
    const prefix = idx >= 0 ? url.pathname.slice(0, idx) : "";
    return `${url.origin}${prefix}`;
  } catch {
    return "";
  }
}

function sanitizeFilename(title = "flickr-photo") {
const cleaned = String(title)
  .replace(/[\u0000-\u001f\\/:*?"<>|]+/g, " ")
  .replace(/\s+/g, "-")
  .replace(/^-+|-+$/g, "");
  return cleaned || "flickr-photo";
}

function normalizeAlbum(raw) {
  return {
    id: String(raw.id),
    title: raw.title?._content ?? raw.title ?? "Untitled Album",
    description: raw.description?._content ?? raw.description ?? "",
    count: Number(raw.photos ?? raw.count ?? 0),
  };
}

function normalizePhoto(raw, albumsById = {}) {
  const tags = Array.isArray(raw.tags)
    ? raw.tags
    : String(raw.tags || "")
        .split(/\s+/)
        .map((t) => t.trim())
        .filter(Boolean);

  const albumId = raw.albumId ? String(raw.albumId) : "";
  const albumTitle = raw.albumTitle ?? albumsById[albumId]?.title ?? "";
  const bestUrl = raw.url_o || raw.url_l || raw.url_m || raw.url || "";
  const width = Number(raw.o_width || raw.width_l || raw.width_m || raw.width || 0);
  const height = Number(raw.o_height || raw.height_l || raw.height_m || raw.height || 0);

  return {
    id: String(raw.id),
    title: raw.title || "Untitled",
    description: raw.description?._content ?? raw.description ?? "",
    dateTaken: raw.datetaken || raw.dateTaken || "",
    tags,
    license: String(raw.license ?? "0"),
    albumId,
    albumTitle,
    url: bestUrl,
    thumbUrl: raw.url_m || raw.url_l || bestUrl,
    originalUrl: raw.url_o || "",
    width,
    height,
    flickrUrl:
      raw.flickrUrl ||
      (raw.owner ? `https://www.flickr.com/photos/${raw.owner}/${raw.id}/` : ""),
  };
}

/**
 * Main App Component
 */
export default function App() {
  const initialFilters = useMemo(() => readFiltersFromURL(), []);

  // Designated account scope
  const [account, setAccount] = useState(DEFAULT_ACCOUNT);

  // Filter & Sort state synced with window.location.search
  const [searchQuery, setSearchQuery] = useState(initialFilters.q);
  const [selectedTags, setSelectedTags] = useState(initialFilters.tags);
  const [selectedLicense, setSelectedLicense] = useState(initialFilters.license);
  const [selectedOrientation, setSelectedOrientation] = useState(initialFilters.orientation);
  const [selectedAlbum, setSelectedAlbum] = useState(initialFilters.album);
  const [dateFrom, setDateFrom] = useState(initialFilters.dateFrom);
  const [dateTo, setDateTo] = useState(initialFilters.dateTo);
  const [sortBy, setSortBy] = useState(initialFilters.sort);

  // Data state
  const [dataMode, setDataMode] = useState('demo');
  const [proxyUrl, setProxyUrl] = useState('');
  const [albums] = useState(INITIAL_ALBUMS);
  const [photos, setPhotos] = useState(INITIAL_PHOTOS);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');

  // UI state
  const [activePhotoId, setActivePhotoId] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copiedViewLink, setCopiedViewLink] = useState(false);
  const [downloadStatuses, setDownloadStatuses] = useState({});
  const [toastMessage, setToastMessage] = useState('');

  const fetchAlbums = useCallback(
  async ({ signal } = {}) => {
    const base = getApiBase(liveConfig.endpoint);
    const params = new URLSearchParams();
    if (liveConfig.userId) params.set("user_id", liveConfig.userId);

    const res = await fetch(`${base}/api/albums?${params.toString()}`, { signal });
    if (!res.ok) throw new Error(`Albums request failed (${res.status})`);

    const data = await res.json();
    if (data.stat && data.stat !== "ok") {
      throw new Error(data.message || "Flickr returned an album error");
    }

    const rawList = data.photosets?.photoset ?? data.albums ?? [];
    const normalized = rawList.map(normalizeAlbum);
    setAlbums(normalized);
    return normalized;
  },
  [liveConfig.endpoint, liveConfig.userId]
);

const fetchPhotos = useCallback(
  async ({
    q = "",
    tags = [],
    album = "",
    minDate = "",
    maxDate = "",
    page = 1,
    perPage = 60,
    albumsById = {},
    signal,
  } = {}) => {
    const endpoint = liveConfig.endpoint || "/api/photos";
    const url = new URL(endpoint, window.location.origin);

    if (liveConfig.userId) url.searchParams.set("user_id", liveConfig.userId);
    if (album) url.searchParams.set("album", album);
    if (q.trim()) url.searchParams.set("q", q.trim());
    if (tags.length) url.searchParams.set("tags", [...tags].sort().join(","));
    if (minDate) url.searchParams.set("minDate", minDate);
    if (maxDate) url.searchParams.set("maxDate", maxDate);
    url.searchParams.set("page", String(page));
    url.searchParams.set("perPage", String(perPage));

    const res = await fetch(url.toString(), { signal });
    if (!res.ok) throw new Error(`Photos request failed (${res.status})`);

    const data = await res.json();
    if (data.stat && data.stat !== "ok") {
      throw new Error(data.message || "Flickr returned a photo error");
    }

    const container = data.photoset ?? data.photos ?? {};
    const rawPhotos = container.photo ?? data.photos ?? [];
    const normalized = rawPhotos.map((item) =>
      normalizePhoto(
        {
          ...item,
          albumId: item.albumId || album || "",
        },
        albumsById
      )
    );

    setPhotos(normalized);
    setPagination({
      page: Number(container.page ?? page),
      pages: Number(container.pages ?? 1),
      total: Number(container.total ?? normalized.length),
    });

    return normalized;
  },
  [liveConfig.endpoint, liveConfig.userId]
);

const downloadPhotoByTitle = useCallback(
  async (photo) => {
    const targetUrl = photo.originalUrl || photo.url || photo.thumbUrl;
    if (!targetUrl) {
      setNotice({ type: "error", message: "No downloadable image URL is available." });
      return;
    }

    const baseFilename = sanitizeFilename(photo.title);
    const triggerBlobDownload = (blob, fallbackExt = "jpg") => {
      const extFromMime = blob.type.includes("png")
        ? "png"
        : blob.type.includes("webp")
          ? "webp"
          : fallbackExt;
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `${baseFilename}.${extFromMime}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    };

    // 1. Fast path: direct CORS-enabled fetch
    try {
      const directRes = await fetch(targetUrl, { mode: "cors" });
      if (directRes.ok) {
        triggerBlobDownload(await directRes.blob());
        return;
      }
    } catch {
      // Expected on live.staticflickr.com when CORS blocks direct reads
    }

    // 2. Fallback: Vercel proxy with Content-Disposition filename
    try {
      const base = getApiBase(liveConfig.endpoint);
      const proxyUrl = `${base}/api/download?url=${encodeURIComponent(targetUrl)}&title=${encodeURIComponent(baseFilename)}`;
      const proxyRes = await fetch(proxyUrl);

      if (proxyRes.ok) {
        triggerBlobDownload(await proxyRes.blob());
        return;
      }

      if (proxyRes.status === 413) {
        window.open(targetUrl, "_blank", "noopener,noreferrer");
        setNotice({
          type: "info",
          message: "Original exceeded proxy size limit; opened direct Flickr file in a new tab.",
        });
        return;
      }

      throw new Error(`Proxy download failed (${proxyRes.status})`);
    } catch {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
      setNotice({
        type: "warn",
        message: "Could not force a renamed download; opened the image in a new tab.",
      });
    }
  },
  [liveConfig.endpoint]
);
  
  const isFirstRender = useRef(true);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((curr) => (curr === msg ? '' : curr)), 2600);
  }, []);

  // Enrich albums with live photo counts
  const albumsWithCounts = useMemo(() => {
    return albums.map((album) => ({
      ...album,
      photoCount: photos.filter((p) => p.albumId === album.id).length,
    }));
  }, [albums, photos]);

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
      if (selectedAlbum !== 'all') params.set('album', selectedAlbum);
      if (selectedTags.length > 0) params.set('tags', selectedTags.join(','));
      if (selectedLicense !== 'all') params.set('license', selectedLicense);
      if (selectedOrientation !== 'all') params.set('orientation', selectedOrientation);
      if (dateFrom) params.set('from', dateFrom);
      if (dateTo) params.set('to', dateTo);
      if (sortBy !== 'newest') params.set('sort', sortBy);

      const qs = params.toString();
      const newUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', newUrl);
    } catch {
      // Ignore in restricted history contexts
    }
  }, [searchQuery, selectedAlbum, selectedTags, selectedLicense, selectedOrientation, dateFrom, dateTo, sortBy]);

  // Live API Proxy fetch scoped to designated user account
  useEffect(() => {
    if (dataMode !== 'live' || !proxyUrl) return;
    let cancelled = false;

    const loadLivePhotos = async () => {
      setLoading(true);
      setFetchError('');
      try {
        const url = new URL(proxyUrl);
        url.searchParams.set('user_id', account.nsid);
        if (searchQuery.trim()) url.searchParams.set('text', searchQuery.trim());
        if (selectedTags.length > 0) url.searchParams.set('tags', selectedTags.join(','));
        if (selectedLicense !== 'all') url.searchParams.set('license', selectedLicense);

        const res = await fetch(url.toString());
        if (!res.ok) throw new Error(`Proxy responded with HTTP ${res.status}`);
        const data = await res.json();
        const rawList = data?.photos?.photo || [];

        const normalized = rawList.map((p) => {
          const w = Number(p.o_width || p.width_l || p.width_m || 4);
          const h = Number(p.o_height || p.height_l || p.height_m || 3);
          let orientation = 'landscape';
          if (Math.abs(w - h) / Math.max(w, h) < 0.08) orientation = 'square';
          else if (h > w) orientation = 'portrait';

          const licenseMeta = getLicenseMeta(p.license ?? '0');
          return {
            id: String(p.id),
            albumId: p.album_id || INITIAL_ALBUMS[0].id,
            title: p.title || 'Untitled Photo',
            description: p.description?._content || 'Loaded via live Flickr API proxy.',
            ownerName: p.ownername || account.displayName,
            dateTaken: (p.datetaken || '').slice(0, 10) || '2026-01-01',
            tags: p.tags ? String(p.tags).split(/\s+/).filter(Boolean).slice(0, 8) : [],
            licenseId: String(p.license ?? '0'),
            licenseLabel: licenseMeta.short,
            orientation,
            dimensions: p.o_width && p.o_height ? `${p.o_width} × ${p.o_height}` : 'Standard',
            imageUrl: p.url_l || p.url_m || `https://live.staticflickr.com/${p.server}/${p.id}_${p.secret}_b.jpg`,
            flickrUrl: `https://www.flickr.com/photos/${account.username}/${p.id}`,
            views: Number(p.views || 0),
          };
        });

        if (!cancelled) setPhotos(normalized);
      } catch (err) {
        if (!cancelled) setFetchError(err?.message || 'Unable to connect to live proxy endpoint.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadLivePhotos();
    return () => {
      cancelled = true;
    };
  }, [dataMode, proxyUrl, account, searchQuery, selectedTags, selectedLicense]);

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
      if (selectedAlbum !== 'all' && photo.albumId !== selectedAlbum) return false;
      if (selectedLicense !== 'all' && String(photo.licenseId) !== String(selectedLicense)) return false;
      if (selectedOrientation !== 'all' && photo.orientation !== selectedOrientation) return false;
      if (dateFrom && photo.dateTaken < dateFrom) return false;
      if (dateTo && photo.dateTaken > dateTo) return false;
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
  }, [photos, searchQuery, selectedAlbum, selectedTags, selectedLicense, selectedOrientation, dateFrom, dateTo, sortBy, albumMap]);

  // Tag Management handlers
  const handleAddTag = useCallback((photoId, tag) => {
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== photoId || p.tags.includes(tag)) return p;
        return { ...p, tags: [...p.tags, tag] };
      })
    );
    showToast(`Added tag #${tag}`);
  }, [showToast]);

  const handleRemoveTag = useCallback((photoId, tagToRemove) => {
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== photoId) return p;
        return { ...p, tags: p.tags.filter((t) => t !== tagToRemove) };
      })
    );
    showToast(`Removed tag #${tagToRemove}`);
  }, [showToast]);

  const handleEditTag = useCallback((photoId, oldTag, newTag) => {
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== photoId) return p;
        const nextTags = p.tags.map((t) => (t === oldTag ? newTag : t));
        return { ...p, tags: Array.from(new Set(nextTags)) };
      })
    );
    setSelectedTags((prev) => prev.map((t) => (t === oldTag ? newTag : t)));
    showToast(`Renamed #${oldTag} → #${newTag}`);
  }, [showToast]);

  // Title-based download handler
  const handleDownload = useCallback((photo) => {
    downloadPhotoByTitle(photo, (status) => {
      setDownloadStatuses((prev) => ({ ...prev, [photo.id]: status }));
      if (status.state === 'success') {
        showToast(`Downloaded "${status.filename}"`);
        setTimeout(() => {
          setDownloadStatuses((prev) => ({ ...prev, [photo.id]: null }));
        }, 2500);
      }
    });
  }, [showToast]);

  const toggleTag = useCallback((tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  const resetAllFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedAlbum('all');
    setSelectedTags([]);
    setSelectedLicense('all');
    setSelectedOrientation('all');
    setDateFrom('');
    setDateTo('');
    setSortBy('newest');
  }, []);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedAlbum !== 'all' ||
    selectedTags.length > 0 ||
    selectedLicense !== 'all' ||
    selectedOrientation !== 'all' ||
    Boolean(dateFrom) ||
    Boolean(dateTo) ||
    sortBy !== 'newest';

  const handleCopyFilteredViewLink = async () => {
    const ok = await copyToClipboard(window.location.href);
    if (ok) {
      setCopiedViewLink(true);
      setTimeout(() => setCopiedViewLink(false), 2200);
    }
  };

  const activeAlbumObj = selectedAlbum !== 'all' ? albumMap.get(selectedAlbum) : null;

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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Search, Filter & Sort Toolbar */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5 space-y-4">
          {/* Row 1: Keyword Search, Album Dropdown, Sort Dropdown */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${account.displayName}'s photos, albums, tags...`}
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition"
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

            <div className="md:col-span-4 relative">
              <FolderOpen className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedAlbum}
                onChange={(e) => setSelectedAlbum(e.target.value)}
                aria-label="Filter by album"
                className="w-full pl-10 pr-8 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition appearance-none cursor-pointer"
              >
                <option value="all">All Albums ({photos.length})</option>
                {albumsWithCounts.map((album) => (
                  <option key={album.id} value={album.id}>
                    {album.title} ({album.photoCount})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 relative">
              <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort photos"
                className="w-full pl-10 pr-8 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition appearance-none cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Date Range, License, Orientation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center pt-1">
            <div className="lg:col-span-5 flex items-center gap-2">
              <div className="relative flex-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  aria-label="Date taken from"
                  className="w-full pl-8 pr-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
              <span className="text-xs text-slate-400">to</span>
              <div className="relative flex-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  aria-label="Date taken to"
                  className="w-full pl-8 pr-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
            </div>

            <div className="lg:col-span-3 relative">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedLicense}
                onChange={(e) => setSelectedLicense(e.target.value)}
                aria-label="Filter by license"
                className="w-full pl-9 pr-7 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 appearance-none cursor-pointer"
              >
                {LICENSES.map((lic) => (
                  <option key={lic.id} value={lic.id}>
                    {lic.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-4 flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
              {ORIENTATIONS.map((ori) => {
                const active = selectedOrientation === ori.id;
                return (
                  <button
                    key={ori.id}
                    type="button"
                    onClick={() => setSelectedOrientation(ori.id)}
                    className={`flex-1 whitespace-nowrap text-xs font-medium py-1.5 px-2.5 rounded-lg transition cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ori.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 3: Dynamic Multi-Select Tag Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-slate-100">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 mr-1">
              <Tag className="w-3.5 h-3.5" />
              Tags:
            </span>
            {allTags.map(({ tag }) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full border transition cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
            {selectedTags.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedTags([])}
                className="text-xs font-medium text-rose-600 hover:text-rose-700 px-2 py-1 rounded-full hover:bg-rose-50 transition cursor-pointer ml-auto"
              >
                Clear tags ({selectedTags.length})
              </button>
            )}
          </div>
        </section>

        {/* Active Album Info Banner */}
        {activeAlbumObj && (
          <section className="bg-indigo-50/70 border border-indigo-200/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <FolderOpen className="w-4 h-4 text-indigo-600" />
                <h2 className="text-base font-semibold text-slate-900">
                  {activeAlbumObj.title}
                </h2>
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-white text-indigo-700 border border-indigo-200">
                  {activeAlbumObj.photoCount} {activeAlbumObj.photoCount === 1 ? 'photo' : 'photos'}
                </span>
                <span className="text-xs text-slate-500">{activeAlbumObj.dateSpan}</span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                {activeAlbumObj.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedAlbum('all')}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 transition cursor-pointer shrink-0 self-start sm:self-center"
            >
              <X className="w-3.5 h-3.5" />
              Show all albums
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
              return (
                <article
                  key={photo.id}
                  onClick={() => setActivePhotoId(photo.id)}
                  className="group relative break-inside-avoid rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer"
                >
                  <div className="relative overflow-hidden bg-slate-100">
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      loading="lazy"
                      className="w-full h-auto block object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />

                    {/* Hover Overlay with Download by Title & Share */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-slate-800 shadow-sm">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          {licenseMeta.short}
                        </span>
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
        />
      )}

      {/* Designated Account & Live Proxy Settings Modal */}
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
