import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Film,
  Image as ImageIcon,
  Loader2,
  Music,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { SlideId, WrappedConfig } from '../data/wrappedData';
import { isVideoSrc } from '../utils/media';

interface DevTextEditorProps {
  open: boolean;
  activeSlideId: SlideId;
  activeSlideLabel: string;
  data: WrappedConfig;
  onChange: (next: WrappedConfig) => void;
  onReset: () => void;
  onPreviewAudioStart?: (seconds: number) => void;
  onClose: () => void;
}

type MediaPickerKind = 'photos' | 'illustrations' | 'audio' | 'video' | 'photo-or-video';

interface MediaLibrary {
  photos: string[];
  illustrations: string[];
  audio: string[];
  video: string[];
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  multiline?: boolean;
}) {
  return (
    <label className="block space-y-1">
      <span className="block text-[11px] font-semibold uppercase tracking-wide text-white/60">
        {label}
      </span>
      {multiline ? (
        <textarea
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-white/15 bg-white/8 px-3 py-2 text-[13px] text-white focus:border-white/45 focus:outline-none resize-y"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-white/15 bg-white/8 px-3 py-2 text-[13px] text-white focus:border-white/45 focus:outline-none"
        />
      )}
    </label>
  );
}

function getAcceptForKind(kind: MediaPickerKind): string {
  switch (kind) {
    case 'photos':
    case 'illustrations':
      return 'image/*';
    case 'audio':
      return 'audio/*,.mp3,.m4a,.wav,.ogg';
    case 'video':
      return 'video/*,.mp4,.mov,.webm,.m4v';
    case 'photo-or-video':
      return 'image/*,video/*,.mp4,.mov,.webm,.m4v';
  }
}

function fileBasename(p: string): string {
  if (!p) return 'None selected';
  const parts = p.split('/');
  return parts[parts.length - 1] || p;
}

interface MediaPickerProps {
  label: string;
  folder: MediaPickerKind;
  value: string;
  options: string[];
  secondaryOptions?: string[];
  emptyOptionLabel?: string;
  onSelect: (path: string, uploadedFileName?: string) => void;
  onUploadedRefresh: () => void;
}

function MediaPicker({
  label,
  folder,
  value,
  options,
  secondaryOptions,
  emptyOptionLabel,
  onSelect,
  onUploadedRefresh,
}: MediaPickerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const valueIsVideo = isVideoSrc(value);
  const showVisualPreview =
    folder === 'photos' || folder === 'illustrations' || folder === 'photo-or-video';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const targetFolder =
        folder === 'photo-or-video'
          ? file.type.startsWith('video/') || isVideoSrc(file.name)
            ? 'video'
            : 'photos'
          : folder;

      const url = `/__dev/upload-media?folder=${encodeURIComponent(
        targetFolder
      )}&filename=${encodeURIComponent(file.name)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: file,
      });
      const json = (await res.json()) as { ok: boolean; path?: string; error?: string };
      if (!res.ok || !json.ok || !json.path) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }
      onUploadedRefresh();
      onSelect(json.path, file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const allKnown = [...options, ...(secondaryOptions ?? [])];
  const mergedOptions = value && !allKnown.includes(value) ? [value, ...options] : options;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-white/60">
          {label}
        </span>

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1 rounded-md bg-white text-black hover:bg-white/90 px-2.5 py-1 text-[11px] font-semibold transition disabled:opacity-50 cursor-pointer"
        >
          {uploading ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <Upload className="h-3 w-3" />
              <span>Upload</span>
            </>
          )}
        </button>

        <input
          ref={inputRef}
          type="file"
          accept={getAcceptForKind(folder)}
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      <div className="flex items-center gap-2.5">
        {showVisualPreview ? (
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-black/40 flex items-center justify-center">
            {value ? (
              valueIsVideo ? (
                <video
                  src={value}
                  muted
                  loop
                  autoPlay
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <img src={value} alt="" className="h-full w-full object-cover" />
              )
            ) : (
              <ImageIcon className="h-4 w-4 text-white/40" />
            )}
          </div>
        ) : (
          <div className="h-10 w-10 shrink-0 rounded-lg border border-white/15 bg-white/8 flex items-center justify-center text-white/75">
            {folder === 'audio' ? (
              <Music className="h-4 w-4" />
            ) : (
              <Film className="h-4 w-4" />
            )}
          </div>
        )}

        <select
          value={value}
          onChange={(e) => onSelect(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-white/15 bg-[#1b1b22] px-2.5 py-2 text-[12.5px] text-white focus:border-white/45 focus:outline-none cursor-pointer"
        >
          {(emptyOptionLabel || !value) && (
            <option value="" className="bg-[#1b1b22] text-white">
              {emptyOptionLabel ?? `Select ${folder} file...`}
            </option>
          )}
          {folder === 'photo-or-video' ? (
            <>
              <optgroup label="Photos" className="bg-[#1b1b22] text-white">
                {mergedOptions.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#1b1b22] text-white">
                    {fileBasename(opt)}
                  </option>
                ))}
              </optgroup>
              {secondaryOptions && secondaryOptions.length > 0 && (
                <optgroup label="Videos (muted until fullscreen)" className="bg-[#1b1b22] text-white">
                  {secondaryOptions.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#1b1b22] text-white">
                      🎬 {fileBasename(opt)}
                    </option>
                  ))}
                </optgroup>
              )}
            </>
          ) : (
            mergedOptions.map((opt) => (
              <option key={opt} value={opt} className="bg-[#1b1b22] text-white">
                {fileBasename(opt)}
              </option>
            ))
          )}
        </select>
      </div>

      {error && <p className="text-[11px] text-rose-300">{error}</p>}
    </div>
  );
}

/**
 * Local-only slide text & media CMS (strictly rendered only under `import.meta.env.DEV`).
 * Uploads images, MP3s, and MP4s directly into `public/media/` and saves changes
 * straight into `src/data/wrappedData.ts`!
 */
export function DevTextEditor({
  open,
  activeSlideId,
  activeSlideLabel,
  data,
  onChange,
  onReset,
  onPreviewAudioStart,
  onClose,
}: DevTextEditorProps) {
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [library, setLibrary] = useState<MediaLibrary>({
    photos: [],
    illustrations: [],
    audio: [],
    video: [],
  });

  const refreshLibrary = useCallback(async () => {
    try {
      const res = await fetch('/__dev/list-media');
      if (!res.ok) return;
      const json = (await res.json()) as { ok: boolean } & MediaLibrary;
      if (json.ok) {
        setLibrary({
          photos: json.photos ?? [],
          illustrations: json.illustrations ?? [],
          audio: json.audio ?? [],
          video: json.video ?? [],
        });
      }
    } catch {
      // Ignore if dev endpoint unreachable
    }
  }, []);

  useEffect(() => {
    if (open) {
      refreshLibrary();
    }
  }, [open, refreshLibrary]);

  const persistToDisk = useCallback(async (payload: WrappedConfig) => {
    setSaveState('saving');
    setSaveError('');
    try {
      const res = await fetch('/__dev/save-wrapped-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: payload }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }
      setSaveState('saved');
      window.setTimeout(() => setSaveState('idle'), 2200);
    } catch (err) {
      setSaveState('error');
      setSaveError(err instanceof Error ? err.message : 'Save failed');
    }
  }, []);

  if (!open) return null;

  const update = (mutator: (draft: WrappedConfig) => void, autoSave = false) => {
    const clone: WrappedConfig = structuredClone(data);
    mutator(clone);
    onChange(clone);
    if (autoSave) {
      void persistToDisk(clone);
    } else if (saveState === 'saved' || saveState === 'error') {
      setSaveState('idle');
      setSaveError('');
    }
  };

  const handleCopy = async () => {
    const exportText = `export const wrappedData: WrappedConfig = ${JSON.stringify(data, null, 2)};\n`;
    await navigator.clipboard.writeText(exportText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const renderChapterFields = (chapterIdx: number) => {
    const chapter = data.chapters[chapterIdx];
    if (!chapter) return null;

    return (
      <div className="space-y-3">
        <Field
          label="Eyebrow"
          value={chapter.eyebrow}
          onChange={(v) => update((d) => { d.chapters[chapterIdx].eyebrow = v; })}
        />
        <Field
          label="Headline"
          value={chapter.headline}
          onChange={(v) => update((d) => { d.chapters[chapterIdx].headline = v; })}
        />
        <Field
          label="Subheadline"
          value={chapter.subheadline}
          multiline
          onChange={(v) => update((d) => { d.chapters[chapterIdx].subheadline = v; })}
        />
        <div className="pt-2 border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-white/70">
              Photos &amp; Videos ({chapter.photos.length})
            </span>
            <button
              type="button"
              onClick={() =>
                update((d) => {
                  d.chapters[chapterIdx].photos.push({
                    id: `${chapter.id}-${Date.now()}`,
                    src: '/media/photos/cover.jpg',
                    caption: 'New memory caption',
                    date: chapter.monthLabel,
                    location: 'Sudbury',
                  });
                }, true)
              }
              className="inline-flex items-center gap-1 rounded-md bg-white/12 hover:bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              Add Item
            </button>
          </div>

          {chapter.photos.map((photo, pIdx) => (
            <div key={photo.id} className="space-y-2.5 rounded-xl bg-white/5 p-3">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold text-white/75">
                  Item #{pIdx + 1}
                </p>
                {chapter.photos.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      update((d) => {
                        d.chapters[chapterIdx].photos.splice(pIdx, 1);
                      }, true)
                    }
                    className="inline-flex items-center gap-1 text-[11px] text-rose-300 hover:text-rose-200 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove
                  </button>
                )}
              </div>
              <MediaPicker
                label="Photo or Video"
                folder="photo-or-video"
                value={photo.src}
                options={library.photos}
                secondaryOptions={library.video}
                onUploadedRefresh={refreshLibrary}
                onSelect={(nextPath) =>
                  update((d) => {
                    d.chapters[chapterIdx].photos[pIdx].src = nextPath;
                  }, true)
                }
              />
              <Field
                label="Date"
                value={photo.date}
                onChange={(v) => update((d) => { d.chapters[chapterIdx].photos[pIdx].date = v; })}
              />
              <Field
                label="Location"
                value={photo.location ?? ''}
                onChange={(v) => update((d) => { d.chapters[chapterIdx].photos[pIdx].location = v; })}
              />
              <Field
                label="Caption"
                value={photo.caption}
                multiline
                onChange={(v) => update((d) => { d.chapters[chapterIdx].photos[pIdx].caption = v; })}
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderSlideFields = () => {
    switch (activeSlideId) {
      case 'intro':
        return (
          <div className="space-y-3">
            <MediaPicker
              label="Cover Photo"
              folder="photos"
              value={data.heroCoverPhoto}
              options={library.photos}
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) => update((d) => { d.heroCoverPhoto = p; }, true)}
            />
            <Field label="Recipient Name" value={data.recipientName} onChange={(v) => update((d) => { d.recipientName = v; })} />
            <Field label="Your Name" value={data.senderName} onChange={(v) => update((d) => { d.senderName = v; })} />
            <Field label="Couple Title" value={data.coupleTitle} onChange={(v) => update((d) => { d.coupleTitle = v; })} />
            <Field label="Date Span" value={data.anniversaryStartLabel} onChange={(v) => update((d) => { d.anniversaryStartLabel = v; })} />
            <Field label="Tap Hint" value={data.coverTapHint} onChange={(v) => update((d) => { d.coverTapHint = v; })} />
            <Field label="Countdown Teaser" value={data.countdownTeaser} multiline onChange={(v) => update((d) => { d.countdownTeaser = v; })} />
          </div>
        );
      case 'stats':
        return (
          <div className="space-y-3">
            <Field label="Lead Word" value={data.stats.leadWord} onChange={(v) => update((d) => { d.stats.leadWord = v; })} />
            <Field label="Days Together (number)" value={String(data.stats.daysTogether)} onChange={(v) => update((d) => { d.stats.daysTogether = Number(v) || 0; })} />
            <Field label="Unit Word" value={data.stats.unitWord} onChange={(v) => update((d) => { d.stats.unitWord = v; })} />
            <Field label="Bottom Headline" value={data.stats.bottomHeadline} multiline onChange={(v) => update((d) => { d.stats.bottomHeadline = v; })} />
            <Field label="Bottom Subline" value={data.stats.bottomSubline} multiline onChange={(v) => update((d) => { d.stats.bottomSubline = v; })} />
          </div>
        );
      case 'week-1':
        return renderChapterFields(0);
      case 'week-2':
        return renderChapterFields(1);
      case 'week-3':
        return renderChapterFields(2);
      case 'week-4':
        return renderChapterFields(3);
      case 'december':
        return renderChapterFields(4);
      case 'duo':
        return (
          <div className="space-y-3">
            <Field label="Eyebrow" value={data.duo.eyebrow} onChange={(v) => update((d) => { d.duo.eyebrow = v; })} />
            <Field label="Headline" value={data.duo.headline} onChange={(v) => update((d) => { d.duo.headline = v; })} />
            <Field label="Her Role" value={data.duo.herRole} onChange={(v) => update((d) => { d.duo.herRole = v; })} />
            <Field label="Her Zodiac" value={data.duo.herZodiac} onChange={(v) => update((d) => { d.duo.herZodiac = v; })} />
            <Field label="Her Birthday" value={data.duo.herBirthday} onChange={(v) => update((d) => { d.duo.herBirthday = v; })} />
            <Field label="Your Role" value={data.duo.hisRole} onChange={(v) => update((d) => { d.duo.hisRole = v; })} />
            <Field label="Your Zodiac" value={data.duo.hisZodiac} onChange={(v) => update((d) => { d.duo.hisZodiac = v; })} />
            <Field label="Your Birthday" value={data.duo.hisBirthday} onChange={(v) => update((d) => { d.duo.hisBirthday = v; })} />
            <Field
              label="Canada Staples (one per line)"
              value={data.duo.rituals.join('\n')}
              multiline
              onChange={(v) => update((d) => { d.duo.rituals = v.split('\n').filter(Boolean); })}
            />
            <Field label="Closing Line" value={data.duo.closingLine} multiline onChange={(v) => update((d) => { d.duo.closingLine = v; })} />
          </div>
        );
      case 'science-north':
        return (
          <div className="space-y-3">
            <MediaPicker
              label="Science North Photo"
              folder="photos"
              value={data.scienceNorth.imageSrc}
              options={library.photos}
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) => update((d) => { d.scienceNorth.imageSrc = p; }, true)}
            />
            <Field label="Eyebrow" value={data.scienceNorth.eyebrow} onChange={(v) => update((d) => { d.scienceNorth.eyebrow = v; })} />
            <Field label="Title" value={data.scienceNorth.title} onChange={(v) => update((d) => { d.scienceNorth.title = v; })} />
            <Field label="Subtitle" value={data.scienceNorth.subtitle} multiline onChange={(v) => update((d) => { d.scienceNorth.subtitle = v; })} />
            <Field label="Caption" value={data.scienceNorth.caption} multiline onChange={(v) => update((d) => { d.scienceNorth.caption = v; })} />
          </div>
        );
      case 'almost-kissed':
        return (
          <div className="space-y-3">
            <Field label="Eyebrow" value={data.almostKissed.eyebrow} onChange={(v) => update((d) => { d.almostKissed.eyebrow = v; })} />
            <Field label="Title" value={data.almostKissed.title} onChange={(v) => update((d) => { d.almostKissed.title = v; })} />
            <Field label="Subtitle" value={data.almostKissed.subtitle} multiline onChange={(v) => update((d) => { d.almostKissed.subtitle = v; })} />
            {data.almostKissed.entries.map((entry, idx) => (
              <div key={entry.rank} className="space-y-2 rounded-xl bg-white/5 p-3">
                <Field label={`#${entry.rank} Title`} value={entry.title} onChange={(v) => update((d) => { d.almostKissed.entries[idx].title = v; })} />
                <Field label={`#${entry.rank} Detail`} value={entry.detail} multiline onChange={(v) => update((d) => { d.almostKissed.entries[idx].detail = v; })} />
              </div>
            ))}
            <Field label="Footer Note" value={data.almostKissed.footerNote} onChange={(v) => update((d) => { d.almostKissed.footerNote = v; })} />
          </div>
        );
      case 'chihiro':
      case 'jellyfish': {
        const key = activeSlideId;
        const song = data.songs[key];
        return (
          <div className="space-y-3">
            <MediaPicker
              label="Album Cover Image"
              folder="photos"
              value={song.coverSrc}
              options={library.photos}
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) => update((d) => { d.songs[key].coverSrc = p; }, true)}
            />
            <Field label="Eyebrow" value={song.eyebrow} onChange={(v) => update((d) => { d.songs[key].eyebrow = v; })} />
            <Field label="Song Title" value={song.title} onChange={(v) => update((d) => { d.songs[key].title = v; })} />
            <Field label="Artist" value={song.artist} onChange={(v) => update((d) => { d.songs[key].artist = v; })} />
            <Field label="Subtitle" value={song.subtitle} onChange={(v) => update((d) => { d.songs[key].subtitle = v; })} />
            <Field label="Quote" value={song.lyricQuote} multiline onChange={(v) => update((d) => { d.songs[key].lyricQuote = v; })} />
          </div>
        );
      }
      case 'partners-in-crime':
        return (
          <div className="space-y-3">
            <MediaPicker
              label="Before Photo (Fresh Makeup)"
              folder="photos"
              value={data.partnersInCrime.beforeImageSrc}
              options={library.photos}
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) => update((d) => { d.partnersInCrime.beforeImageSrc = p; }, true)}
            />
            <MediaPicker
              label="After Photo (Ruined Makeup)"
              folder="photos"
              value={data.partnersInCrime.afterImageSrc}
              options={library.photos}
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) => update((d) => { d.partnersInCrime.afterImageSrc = p; }, true)}
            />
            <Field label="Eyebrow" value={data.partnersInCrime.eyebrow} onChange={(v) => update((d) => { d.partnersInCrime.eyebrow = v; })} />
            <Field label="Title" value={data.partnersInCrime.title} onChange={(v) => update((d) => { d.partnersInCrime.title = v; })} />
            <Field label="Tap Pill Text" value={data.partnersInCrime.tapPrompt} onChange={(v) => update((d) => { d.partnersInCrime.tapPrompt = v; })} />
            <Field label="Before Subtitle" value={data.partnersInCrime.beforeSubtitle} multiline onChange={(v) => update((d) => { d.partnersInCrime.beforeSubtitle = v; })} />
            <Field label="Before Caption" value={data.partnersInCrime.beforeCaption} multiline onChange={(v) => update((d) => { d.partnersInCrime.beforeCaption = v; })} />
            <Field label="After Subtitle" value={data.partnersInCrime.afterSubtitle} multiline onChange={(v) => update((d) => { d.partnersInCrime.afterSubtitle = v; })} />
            <Field label="After Caption" value={data.partnersInCrime.afterCaption} multiline onChange={(v) => update((d) => { d.partnersInCrime.afterCaption = v; })} />
          </div>
        );
      case 'new-friends':
        return (
          <div className="space-y-3">
            <MediaPicker
              label="Fullscreen Picture"
              folder="photos"
              value={data.newFriends.imageSrc}
              options={library.photos}
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) => update((d) => { d.newFriends.imageSrc = p; }, true)}
            />
            <Field label="Eyebrow (Optional)" value={data.newFriends.eyebrow} onChange={(v) => update((d) => { d.newFriends.eyebrow = v; })} />
            <Field label="Title" value={data.newFriends.title} onChange={(v) => update((d) => { d.newFriends.title = v; })} />
            <Field label="Subtitle" value={data.newFriends.subtitle} onChange={(v) => update((d) => { d.newFriends.subtitle = v; })} />
            <Field label="Extra Caption (Optional)" value={data.newFriends.caption ?? ''} multiline onChange={(v) => update((d) => { d.newFriends.caption = v; })} />
          </div>
        );
      case 'wildwood':
        return (
          <div className="space-y-3">
            <MediaPicker
              label="Wildwood Photo"
              folder="photos"
              value={data.wildwood.imageSrc}
              options={library.photos}
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) => update((d) => { d.wildwood.imageSrc = p; }, true)}
            />
            <Field label="Eyebrow" value={data.wildwood.eyebrow} onChange={(v) => update((d) => { d.wildwood.eyebrow = v; })} />
            <Field label="Title" value={data.wildwood.title} onChange={(v) => update((d) => { d.wildwood.title = v; })} />
            <Field label="Subtitle" value={data.wildwood.subtitle} multiline onChange={(v) => update((d) => { d.wildwood.subtitle = v; })} />
            <Field label="Date" value={data.wildwood.dateLabel} onChange={(v) => update((d) => { d.wildwood.dateLabel = v; })} />
            <Field label="Location" value={data.wildwood.locationLabel} onChange={(v) => update((d) => { d.wildwood.locationLabel = v; })} />
            <Field label="Caption" value={data.wildwood.caption} multiline onChange={(v) => update((d) => { d.wildwood.caption = v; })} />
          </div>
        );
      case 'video-moment':
        return (
          <div className="space-y-3">
            <MediaPicker
              label="Background Video (MP4 / MOV / WEBM)"
              folder="video"
              value={data.videoMoment.videoSrc}
              options={library.video}
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) => update((d) => { d.videoMoment.videoSrc = p; }, true)}
            />
            <MediaPicker
              label="Fallback Poster Image"
              folder="photos"
              value={data.videoMoment.posterSrc ?? ''}
              options={library.photos}
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) => update((d) => { d.videoMoment.posterSrc = p; }, true)}
            />
            <Field label="Eyebrow" value={data.videoMoment.eyebrow} onChange={(v) => update((d) => { d.videoMoment.eyebrow = v; })} />
            <Field label="Cool Title" value={data.videoMoment.title} onChange={(v) => update((d) => { d.videoMoment.title = v; })} />
            <Field label="Subtitle" value={data.videoMoment.subtitle} multiline onChange={(v) => update((d) => { d.videoMoment.subtitle = v; })} />
          </div>
        );
      case 'heart-care':
        return (
          <div className="space-y-3">
            <MediaPicker
              label="Full-Size Background Photo (Optional)"
              folder="photos"
              value={data.heartCare.optionalPhotoSrc ?? ''}
              options={library.photos}
              emptyOptionLabel="None (use warm gradient)"
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) =>
                update((d) => {
                  d.heartCare.optionalPhotoSrc = p || undefined;
                }, true)
              }
            />
            <Field label="Eyebrow" value={data.heartCare.eyebrow} onChange={(v) => update((d) => { d.heartCare.eyebrow = v; })} />
            <Field label="Title" value={data.heartCare.title} onChange={(v) => update((d) => { d.heartCare.title = v; })} />
            <Field label="Subtitle" value={data.heartCare.subtitle} multiline onChange={(v) => update((d) => { d.heartCare.subtitle = v; })} />
            <Field
              label="Paragraphs (blank line between paragraphs)"
              value={data.heartCare.paragraphs.join('\n\n')}
              multiline
              onChange={(v) => update((d) => { d.heartCare.paragraphs = v.split(/\n\s*\n/).filter(Boolean); })}
            />
            <Field label="Closing Note" value={data.heartCare.closingNote} onChange={(v) => update((d) => { d.heartCare.closingNote = v; })} />
          </div>
        );
      case 'favorite-photo':
        return (
          <div className="space-y-3">
            <MediaPicker
              label="Favorite Photo of Diana"
              folder="photos"
              value={data.favoritePhoto.imageSrc}
              options={library.photos}
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) => update((d) => { d.favoritePhoto.imageSrc = p; }, true)}
            />
            <Field label="Eyebrow" value={data.favoritePhoto.eyebrow} onChange={(v) => update((d) => { d.favoritePhoto.eyebrow = v; })} />
            <Field label="Title" value={data.favoritePhoto.title} onChange={(v) => update((d) => { d.favoritePhoto.title = v; })} />
            <Field label="Subtitle" value={data.favoritePhoto.subtitle} multiline onChange={(v) => update((d) => { d.favoritePhoto.subtitle = v; })} />
            <Field label="Caption" value={data.favoritePhoto.caption} multiline onChange={(v) => update((d) => { d.favoritePhoto.caption = v; })} />
          </div>
        );
      case 'christmas-songs':
        return (
          <div className="space-y-3">
            <MediaPicker
              label="Background Image (e.g. Bonfire)"
              folder="photos"
              value={data.christmasSongs.backgroundImageSrc ?? ''}
              options={library.photos}
              emptyOptionLabel="None (use holiday gradient)"
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) =>
                update((d) => {
                  d.christmasSongs.backgroundImageSrc = p || undefined;
                }, true)
              }
            />
            <Field label="Eyebrow" value={data.christmasSongs.eyebrow} onChange={(v) => update((d) => { d.christmasSongs.eyebrow = v; })} />
            <Field label="Title" value={data.christmasSongs.title} onChange={(v) => update((d) => { d.christmasSongs.title = v; })} />
            <Field label="Message" value={data.christmasSongs.message} multiline onChange={(v) => update((d) => { d.christmasSongs.message = v; })} />

            <div className="space-y-2.5 rounded-xl bg-white/5 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/75">
                Song 1 (Yours)
              </p>
              <Field label="Badge Label" value={data.christmasSongs.herSong.ownerLabel} onChange={(v) => update((d) => { d.christmasSongs.herSong.ownerLabel = v; })} />
              <Field label="Song Title" value={data.christmasSongs.herSong.title} onChange={(v) => update((d) => { d.christmasSongs.herSong.title = v; })} />
              <Field label="Artist" value={data.christmasSongs.herSong.artist} onChange={(v) => update((d) => { d.christmasSongs.herSong.artist = v; })} />
              <MediaPicker
                label="Cover Art"
                folder="photos"
                value={data.christmasSongs.herSong.coverSrc}
                options={library.photos}
                onUploadedRefresh={refreshLibrary}
                onSelect={(p) => update((d) => { d.christmasSongs.herSong.coverSrc = p; }, true)}
              />
              <MediaPicker
                label="Song MP3"
                folder="audio"
                value={data.christmasSongs.herSong.audioSrc}
                options={library.audio}
                onUploadedRefresh={refreshLibrary}
                onSelect={(p) =>
                  update((d) => {
                    d.christmasSongs.herSong.audioSrc = p;
                    d.slideAudio['christmas-songs'] = p;
                  }, true)
                }
              />
              <Field
                label="Start At (sec)"
                value={String(data.christmasSongs.herSong.startSeconds ?? 0)}
                onChange={(v) => update((d) => { d.christmasSongs.herSong.startSeconds = Math.max(0, Number(v) || 0); })}
              />
            </div>

            <div className="space-y-2.5 rounded-xl bg-white/5 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/75">
                Song 2 (Mine)
              </p>
              <Field label="Badge Label" value={data.christmasSongs.hisSong.ownerLabel} onChange={(v) => update((d) => { d.christmasSongs.hisSong.ownerLabel = v; })} />
              <Field label="Song Title" value={data.christmasSongs.hisSong.title} onChange={(v) => update((d) => { d.christmasSongs.hisSong.title = v; })} />
              <Field label="Artist" value={data.christmasSongs.hisSong.artist} onChange={(v) => update((d) => { d.christmasSongs.hisSong.artist = v; })} />
              <MediaPicker
                label="Cover Art"
                folder="photos"
                value={data.christmasSongs.hisSong.coverSrc}
                options={library.photos}
                onUploadedRefresh={refreshLibrary}
                onSelect={(p) => update((d) => { d.christmasSongs.hisSong.coverSrc = p; }, true)}
              />
              <MediaPicker
                label="Song MP3"
                folder="audio"
                value={data.christmasSongs.hisSong.audioSrc}
                options={library.audio}
                onUploadedRefresh={refreshLibrary}
                onSelect={(p) => update((d) => { d.christmasSongs.hisSong.audioSrc = p; }, true)}
              />
              <Field
                label="Start At (sec)"
                value={String(data.christmasSongs.hisSong.startSeconds ?? 0)}
                onChange={(v) => update((d) => { d.christmasSongs.hisSong.startSeconds = Math.max(0, Number(v) || 0); })}
              />
            </div>
          </div>
        );
      case 'vision':
        return (
          <div className="space-y-3">
            <MediaPicker
              label="Fullscreen Picture"
              folder="photos"
              value={data.vision.imageSrc}
              options={library.photos}
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) => update((d) => { d.vision.imageSrc = p; }, true)}
            />
            <Field label="Eyebrow (Optional)" value={data.vision.eyebrow} onChange={(v) => update((d) => { d.vision.eyebrow = v; })} />
            <Field label="Title" value={data.vision.title} onChange={(v) => update((d) => { d.vision.title = v; })} />
            <Field label="Subtitle" value={data.vision.subtitle} onChange={(v) => update((d) => { d.vision.subtitle = v; })} />
            <Field label="Extra Caption (Optional)" value={data.vision.caption ?? ''} multiline onChange={(v) => update((d) => { d.vision.caption = v; })} />
          </div>
        );
      case 'gift-1':
      case 'gift-2': {
        const gIdx = activeSlideId === 'gift-1' ? 0 : 1;
        const gift = data.illustrations[gIdx];
        return (
          <div className="space-y-3">
            <MediaPicker
              label={`Digital Illustration #${gIdx + 1}`}
              folder="illustrations"
              value={gift.imageSrc}
              options={library.illustrations}
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) =>
                update((d) => {
                  d.illustrations[gIdx].imageSrc = p;
                  const extMatch = p.match(/\.[a-z0-9]+$/i);
                  if (extMatch) {
                    d.illustrations[gIdx].downloadFileName = `diana-christmas-illustration-${gIdx + 1}${extMatch[0].toLowerCase()}`;
                  }
                }, true)
              }
            />
            <Field label="Title" value={gift.title} onChange={(v) => update((d) => { d.illustrations[gIdx].title = v; })} />
            <Field label="Subtitle" value={gift.subtitle} onChange={(v) => update((d) => { d.illustrations[gIdx].subtitle = v; })} />
            <Field label="Artist Note" value={gift.artistNote} multiline onChange={(v) => update((d) => { d.illustrations[gIdx].artistNote = v; })} />
          </div>
        );
      }
      case 'gift-3':
        return (
          <div className="space-y-3">
            <Field label="Envelope Title" value={data.letter.envelopeTitle} onChange={(v) => update((d) => { d.letter.envelopeTitle = v; })} />
            <Field label="Salutation" value={data.letter.salutation} onChange={(v) => update((d) => { d.letter.salutation = v; })} />
            <Field
              label="Letter Paragraphs (blank line between paragraphs)"
              value={data.letter.paragraphs.join('\n\n')}
              multiline
              onChange={(v) => update((d) => { d.letter.paragraphs = v.split(/\n\s*\n/).filter(Boolean); })}
            />
            <Field label="Sign-off" value={data.letter.signOff} onChange={(v) => update((d) => { d.letter.signOff = v; })} />
            <Field label="Signature" value={data.letter.signature} onChange={(v) => update((d) => { d.letter.signature = v; })} />
          </div>
        );
      case 'next-chapter':
        return (
          <div className="space-y-3">
            <Field label="Next Project Name" value={data.nextChapter.headline} onChange={(v) => update((d) => { d.nextChapter.headline = v; })} />
            <Field label="Director Name" value={data.nextChapter.directorName} onChange={(v) => update((d) => { d.nextChapter.directorName = v; })} />
            <Field label="Composer Name" value={data.nextChapter.composerName} onChange={(v) => update((d) => { d.nextChapter.composerName = v; })} />
            <Field label="Game Title" value={data.stats.gameTitle} onChange={(v) => update((d) => { d.stats.gameTitle = v; })} />
          </div>
        );
      case 'finale':
      case 'global-recap':
        return (
          <div className="space-y-3">
            <Field label="Finale Quote" value={data.finaleQuote} multiline onChange={(v) => update((d) => { d.finaleQuote = v; })} />
          </div>
        );
      case 'ichigo-ichie':
        return (
          <div className="space-y-3">
            <MediaPicker
              label="Full-Size Background Photo"
              folder="photos"
              value={data.ichigoIchie.backgroundImageSrc}
              options={library.photos}
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) => update((d) => { d.ichigoIchie.backgroundImageSrc = p; }, true)}
            />
            <Field label="Eyebrow" value={data.ichigoIchie.eyebrow} onChange={(v) => update((d) => { d.ichigoIchie.eyebrow = v; })} />
            <Field label="Kanji" value={data.ichigoIchie.kanji} onChange={(v) => update((d) => { d.ichigoIchie.kanji = v; })} />
            <Field label="Hiragana" value={data.ichigoIchie.hiragana} onChange={(v) => update((d) => { d.ichigoIchie.hiragana = v; })} />
            <Field label="Romaji" value={data.ichigoIchie.romaji} onChange={(v) => update((d) => { d.ichigoIchie.romaji = v; })} />
            <Field label="Headline" value={data.ichigoIchie.headline} multiline onChange={(v) => update((d) => { d.ichigoIchie.headline = v; })} />
            <Field label="Meaning" value={data.ichigoIchie.meaning} multiline onChange={(v) => update((d) => { d.ichigoIchie.meaning = v; })} />
            <Field label="Sign-off" value={data.ichigoIchie.signOff} onChange={(v) => update((d) => { d.ichigoIchie.signOff = v; })} />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      data-interactive="true"
      onClick={(e) => e.stopPropagation()}
      className="fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-[380px] flex-col border-l border-white/15 bg-[#121216]/96 backdrop-blur-xl text-white shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF9900]">
            Dev Slide Editor
          </p>
          <p className="text-[14px] font-semibold text-white">
            Slide: {activeSlideLabel}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close slide editor"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Per-slide Background Music Picker / Uploader */}
      <div className="border-b border-white/10 px-4 py-3 bg-white/[0.03] space-y-2.5">
        {activeSlideId === 'video-moment' ? (
          <p className="text-[12px] text-white/70">
            This slide uses the <strong className="text-white">video’s own audio</strong> automatically (background song pauses here).
          </p>
        ) : (
          <>
            <MediaPicker
              label="Slide Background Song (MP3)"
              folder="audio"
              value={data.slideAudio[activeSlideId] ?? ''}
              options={library.audio}
              emptyOptionLabel="Continue previous song (keep looping)"
              onUploadedRefresh={refreshLibrary}
              onSelect={(p) => update((d) => { d.slideAudio[activeSlideId] = p; }, true)}
            />
            {Boolean(data.slideAudio[activeSlideId]) && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-white/60">
                  Start At (sec)
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={data.slideAudioStart?.[activeSlideId] ?? 0}
                    onChange={(e) => {
                      const sec = Math.max(0, Number(e.target.value) || 0);
                      update((d) => {
                        d.slideAudioStart = d.slideAudioStart ?? {};
                        d.slideAudioStart[activeSlideId] = sec;
                      });
                    }}
                    className="w-20 rounded-lg border border-white/15 bg-white/8 px-2.5 py-1.5 text-[12.5px] text-white text-right focus:border-white/45 focus:outline-none"
                  />
                  {onPreviewAudioStart && (
                    <button
                      type="button"
                      onClick={() =>
                        onPreviewAudioStart(data.slideAudioStart?.[activeSlideId] ?? 0)
                      }
                      className="rounded-lg bg-white/15 hover:bg-white/25 px-2.5 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer"
                    >
                      Test
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Active Slide Editable Fields */}
      <div className="apple-scroll flex-1 overflow-y-auto px-4 py-4">
        {renderSlideFields()}
      </div>

      {/* Direct Save to Disk Footer */}
      <div className="border-t border-white/10 p-3 space-y-2 bg-black/30">
        <button
          type="button"
          onClick={() => void persistToDisk(data)}
          disabled={saveState === 'saving'}
          className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition cursor-pointer ${
            saveState === 'saved'
              ? 'bg-emerald-400 text-black'
              : saveState === 'error'
                ? 'bg-rose-500 text-white'
                : 'bg-white text-black hover:bg-white/90'
          }`}
        >
          {saveState === 'saved' ? (
            <>
              <Check className="h-4 w-4" />
              <span>Saved to wrappedData.ts!</span>
            </>
          ) : saveState === 'saving' ? (
            <span>Saving...</span>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>Save Changes to File</span>
            </>
          )}
        </button>

        {saveError && (
          <p className="text-[11px] text-rose-300">{saveError}</p>
        )}

        <div className="flex items-center justify-between text-[11px] text-white/60 pt-0.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            <span>{copied ? 'Copied' : 'Copy JSON'}</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Unsaved</span>
          </button>
        </div>
      </div>
    </div>
  );
}
