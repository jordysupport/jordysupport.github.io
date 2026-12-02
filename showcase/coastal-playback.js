// Both films use the same timeline. The opening stroke ends on the first
// scroll pose, so either the viewer or the camera can make the first move.
const INTRO_SECONDS = 3.75;
const FPS = 24;
const FRAME_SECONDS = 1 / FPS;

export function createCoastalPlayback(canvas) {
  const video = document.createElement('video');
  const portrait = matchMedia('(max-width: 700px) and (orientation: portrait)');
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.disablePictureInPicture = true;
  video.preload = 'auto';
  video.setAttribute('aria-hidden', 'true');
  Object.assign(video.style, {
    position: 'absolute', inset: '0', width: '100%', height: '100%',
    objectFit: 'cover', pointerEvents: 'none', visibility: 'hidden'
  });
  canvas.after(video);
  canvas.hidden = true;
  canvas.dataset.mode = 'poster';

  let progress = 0;
  let playingIntro = false;
  let sawIntro = false;
  let animation = 0;
  let disposed = false;
  let request;
  let mediaURL;

  function stopIntro() {
    playingIntro = false;
    video.pause();
    cancelAnimationFrame(animation);
    animation = 0;
  }

  function synchronize() {
    if (disposed || playingIntro || !Number.isFinite(video.duration) || video.seeking) return;
    const end = Math.max(INTRO_SECONDS, video.duration - FRAME_SECONDS);
    const target = INTRO_SECONDS + progress * (end - INTRO_SECONDS);
    if (Math.abs(video.currentTime - target) > FRAME_SECONDS * .51) {
      video.currentTime = target;
    }
  }

  function tickIntro() {
    if (disposed || !playingIntro) return;
    if (video.currentTime + FRAME_SECONDS >= INTRO_SECONDS || video.ended) {
      stopIntro();
      synchronize();
    } else {
      animation = requestAnimationFrame(tickIntro);
    }
  }

  function onReady() {
    if (disposed) return;
    video.style.visibility = 'visible';
    canvas.dataset.mode = 'playback';
    if (progress > .0001 || sawIntro) {
      synchronize();
      return;
    }
    sawIntro = true;
    playingIntro = true;
    video.play().then(() => {
      // A scroll or a source swap may have interrupted play() before it resolved.
      if (playingIntro && !disposed) tickIntro();
    }).catch(() => {
      stopIntro();
      synchronize();
    });
  }

  function onError() {
    stopIntro();
    video.style.visibility = 'hidden';
    canvas.dataset.mode = 'poster';
  }

  function clearFilm() {
    request?.abort();
    video.removeAttribute('src');
    video.load();
    if (mediaURL) URL.revokeObjectURL(mediaURL);
    mediaURL = undefined;
  }

  async function selectFilm() {
    stopIntro();
    clearFilm();
    video.style.visibility = 'hidden';
    canvas.dataset.mode = 'poster';
    const name = portrait.matches ? 'coastal-portrait.mp4' : 'coastal-wide.mp4';
    const pending = new AbortController();
    request = pending;
    try {
      // Local static servers can serve a 200 response without byte ranges.
      // A complete Blob lets the media decoder seek backwards on those servers.
      const response = await fetch(new URL('media/' + name, import.meta.url), {signal:pending.signal});
      if (!response.ok) throw new Error('Could not load the coastal tour film.');
      const blob = await response.blob();
      if (disposed || pending.signal.aborted) return;
      mediaURL = URL.createObjectURL(blob);
      video.src = mediaURL;
      video.dataset.film = name;
      video.load();
    } catch {
      if (!pending.signal.aborted && !disposed) onError();
    }
  }

  function seek(value) {
    if (disposed || !Number.isFinite(value)) return;
    progress = Math.min(1, Math.max(0, value));
    if (progress > .0001) {
      sawIntro = true;
      if (playingIntro) stopIntro();
    }
    if (sawIntro) synchronize();
  }

  function dispose() {
    disposed = true;
    stopIntro();
    portrait.removeEventListener('change', selectFilm);
    video.removeEventListener('loadeddata', onReady);
    video.removeEventListener('seeked', synchronize);
    video.removeEventListener('error', onError);
    clearFilm();
    video.remove();
    if (canvas.dataset.mode === 'playback') canvas.dataset.mode = 'poster';
  }

  portrait.addEventListener('change', selectFilm);
  video.addEventListener('loadeddata', onReady);
  video.addEventListener('seeked', synchronize);
  video.addEventListener('error', onError);
  selectFilm();
  return { seek, dispose };
}
