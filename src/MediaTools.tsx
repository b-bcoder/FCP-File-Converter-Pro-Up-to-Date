import React, { useEffect, useRef, useState } from 'react';
import { t } from './i18n';
import { capturePostHogEvent } from './posthog';

type ToolMode = 'remove-audio' | 'add-audio' | 'filters';
type ExistingAudioMode = 'replace' | 'preserve' | 'mix';
type ColorFilter = 'sepia' | 'black-white' | 'cinematic' | 'vintage';

const videoExtensions = /\.(mp4|m4v|mov|mkv|webm|avi|wmv|flv|mpeg|mpg|ts|gif)$/i;
const imageExtensions = /\.(jpg|jpeg|png|webp|bmp|tif|tiff)$/i;

const MediaTools: React.FC = () => {
  const [language] = useState(() => localStorage.getItem('language') || 'en');
  const [mode, setMode] = useState<ToolMode>('remove-audio');
  const [video, setVideo] = useState<File | null>(null);
  const [audio, setAudio] = useState<File | null>(null);
  const [filterFile, setFilterFile] = useState<File | null>(null);
  const [audioMode, setAudioMode] = useState<ExistingAudioMode>('replace');
  const [colorFilter, setColorFilter] = useState<ColorFilter>('sepia');
  const [contrast, setContrast] = useState(1.15);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [savedPath, setSavedPath] = useState('');
  const videoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const filterInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const darkMode = savedTheme ? savedTheme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', darkMode);
  }, []);

  const clearResult = () => {
    setError('');
    setSavedPath('');
  };

  const closeWindow = () => {
    void window.electronAPI.closeMediaToolsWindow();
  };

  const process = async () => {
    clearResult();
    const videoFile = mode === 'filters' ? filterFile : video;
    if (!videoFile) {
      setError(t(mode === 'filters' ? 'media_tools_select_media_error' : 'media_tools_select_video_error', language));
      return;
    }
    if (mode === 'add-audio' && !audio) {
      setError(t('media_tools_select_audio_error', language));
      return;
    }

    setIsProcessing(true);
    try {
      const sourcePath = window.electronAPI.getFilePath(videoFile);
      if (!sourcePath) throw new Error(t('media_tools_source_path_error', language));
      const audioPath = audio ? window.electronAPI.getFilePath(audio) : undefined;
      if (mode === 'add-audio' && !audioPath) throw new Error(t('media_tools_source_path_error', language));

      const result = await window.electronAPI.processMediaTool({
        mode,
        videoPath: sourcePath,
        audioPath,
        audioMode,
        filter: colorFilter,
        contrast,
      });
      if (result) {
        setSavedPath(result);
        capturePostHogEvent('media_tool_completed', {
          tool_mode: mode,
          audio_mode: mode === 'add-audio' ? audioMode : undefined,
          color_filter: mode === 'filters' ? colorFilter : undefined,
          contrast: mode === 'filters' && colorFilter === 'black-white' ? contrast : undefined,
        });
      }
    } catch (processingError) {
      capturePostHogEvent('media_tool_failed', {
        tool_mode: mode,
        audio_mode: mode === 'add-audio' ? audioMode : undefined,
        color_filter: mode === 'filters' ? colorFilter : undefined,
      });
      setError(processingError instanceof Error ? processingError.message : String(processingError));
    } finally {
      setIsProcessing(false);
    }
  };

  const fieldClass = 'mt-2 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white';
  const selectedFile = (file: File | null) => file?.name || t('media_tools_no_file_selected', language);

  return (
    <main className="min-h-screen overflow-y-auto bg-gray-100 p-5 text-gray-900 dark:bg-gray-900 dark:text-white sm:p-8">
      <section className="mx-auto max-w-3xl space-y-6 rounded-xl border border-gray-200 bg-white p-5 shadow-xl dark:border-gray-700 dark:bg-gray-800 sm:p-8">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">{t('media_tools', language)}</h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{t('media_tools_subtitle', language)}</p>
          </div>
          <button type="button" onClick={closeWindow} className="rounded-md bg-gray-200 px-4 py-2 font-semibold hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600">
            {t('media_tools_close', language)}
          </button>
        </header>

        <nav className="grid grid-cols-1 gap-2 sm:grid-cols-3" aria-label={t('media_tools', language)}>
          {([
            ['remove-audio', 'media_tools_remove_audio'],
            ['add-audio', 'media_tools_add_audio'],
            ['filters', 'media_tools_color_filters'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => { setMode(key); clearResult(); }}
              aria-pressed={mode === key}
              className={`rounded-md px-3 py-3 text-sm font-semibold transition-colors ${mode === key ? 'bg-cyan-600 text-white' : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'}`}
            >
              {t(label, language)}
            </button>
          ))}
        </nav>

        {mode !== 'filters' ? (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold">{t('media_tools_video', language)}</label>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <button type="button" onClick={() => videoInputRef.current?.click()} className="rounded-md bg-gray-200 px-4 py-2 font-semibold hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600">
                  {t('media_tools_choose_video', language)}
                </button>
                <span className="break-all text-sm text-gray-600 dark:text-gray-300">{selectedFile(video)}</span>
              </div>
              <input ref={videoInputRef} type="file" accept="video/*,.mkv,.avi,.wmv,.flv,.mpeg,.mpg,.ts" className="hidden" onChange={event => { setVideo(event.target.files?.[0] || null); clearResult(); }} />
            </div>

            {mode === 'remove-audio' ? (
              <p className="rounded-md bg-cyan-50 p-4 text-sm text-cyan-900 dark:bg-cyan-950/40 dark:text-cyan-100">{t('media_tools_remove_description', language)}</p>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-semibold">{t('media_tools_audio', language)}</label>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <button type="button" onClick={() => audioInputRef.current?.click()} className="rounded-md bg-gray-200 px-4 py-2 font-semibold hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600">
                      {t('media_tools_choose_audio', language)}
                    </button>
                    <span className="break-all text-sm text-gray-600 dark:text-gray-300">{selectedFile(audio)}</span>
                  </div>
                  <input ref={audioInputRef} type="file" accept="audio/*,.mp3,.wav,.flac,.m4a,.aac,.ogg,.opus" className="hidden" onChange={event => { setAudio(event.target.files?.[0] || null); clearResult(); }} />
                </div>
                <div>
                  <label htmlFor="existing-audio-mode" className="block text-sm font-semibold">{t('media_tools_existing_audio', language)}</label>
                  <select id="existing-audio-mode" value={audioMode} onChange={event => setAudioMode(event.target.value as ExistingAudioMode)} className={fieldClass}>
                    <option value="replace">{t('media_tools_replace_audio', language)}</option>
                    <option value="preserve">{t('media_tools_preserve_audio', language)}</option>
                    <option value="mix">{t('media_tools_mix_audio', language)}</option>
                  </select>
                </div>
                <p className="rounded-md bg-cyan-50 p-4 text-sm text-cyan-900 dark:bg-cyan-950/40 dark:text-cyan-100">{t('media_tools_add_description', language)}</p>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold">{t('media_tools_image_or_video', language)}</label>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <button type="button" onClick={() => filterInputRef.current?.click()} className="rounded-md bg-gray-200 px-4 py-2 font-semibold hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600">
                  {t('media_tools_choose_media', language)}
                </button>
                <span className="break-all text-sm text-gray-600 dark:text-gray-300">{selectedFile(filterFile)}</span>
              </div>
              <input ref={filterInputRef} type="file" accept="image/*,video/*,.mkv,.avi,.wmv,.flv,.mpeg,.mpg,.ts" className="hidden" onChange={event => { setFilterFile(event.target.files?.[0] || null); clearResult(); }} />
            </div>
            <div>
              <label htmlFor="color-filter" className="block text-sm font-semibold">{t('media_tools_filter', language)}</label>
              <select id="color-filter" value={colorFilter} onChange={event => setColorFilter(event.target.value as ColorFilter)} className={fieldClass}>
                <option value="sepia">{t('media_tools_filter_sepia', language)}</option>
                <option value="black-white">{t('media_tools_filter_bw', language)}</option>
                <option value="cinematic">{t('media_tools_filter_cinematic', language)}</option>
                <option value="vintage">{t('media_tools_filter_vintage', language)}</option>
              </select>
            </div>
            {colorFilter === 'black-white' && (
              <div>
                <label htmlFor="filter-contrast" className="flex justify-between text-sm font-semibold">
                  <span>{t('media_tools_contrast', language)}</span><span>{contrast.toFixed(2)}</span>
                </label>
                <input id="filter-contrast" type="range" min="0.5" max="2" step="0.05" value={contrast} onChange={event => setContrast(Number(event.target.value))} className="mt-3 w-full accent-cyan-600" />
              </div>
            )}
            <p className="rounded-md bg-cyan-50 p-4 text-sm text-cyan-900 dark:bg-cyan-950/40 dark:text-cyan-100">{t('media_tools_filter_description', language)}</p>
          </div>
        )}

        {error && <p role="alert" className="rounded-md border border-red-400 bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">{error}</p>}
        {savedPath && <p role="status" className="break-all rounded-md border border-green-400 bg-green-50 p-3 text-sm text-green-800 dark:bg-green-950/40 dark:text-green-200">{t('media_tools_saved', language)} {savedPath}</p>}

        <button type="button" onClick={() => void process()} disabled={isProcessing} className="w-full rounded-md bg-cyan-600 px-5 py-3 font-bold text-white hover:bg-cyan-700 disabled:cursor-wait disabled:opacity-60">
          {isProcessing ? t('media_tools_processing', language) : t('media_tools_process', language)}
        </button>
      </section>
    </main>
  );
};

export default MediaTools;
