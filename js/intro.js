(() => {
  'use strict';
  const key = 'usbrin:intro:v1';
  if (!('HTMLDialogElement' in window) || location.hash || document.referrer.startsWith(location.origin + '/') || matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch { return; }
  const dialog = document.createElement('dialog');
  dialog.className = 'usbrin-intro';
  dialog.setAttribute('aria-label', 'Abertura institucional USBRIN');
  const video = document.createElement('video');
  video.muted = true; video.defaultMuted = true; video.playsInline = true;
  video.setAttribute('aria-hidden', 'true');
  video.preload = 'auto';
  const skip = document.createElement('button');
  skip.type = 'button'; skip.textContent = 'Pular abertura'; skip.autofocus = true;
  dialog.append(video, skip);
  document.body.append(dialog);
  let done = false, timer;
  function finish() {
    if (done) return;
    done = true; clearTimeout(timer); video.pause();
    if (!dialog.open) { dialog.remove(); return; }
    dialog.classList.add('usbrin-intro-out');
    setTimeout(() => { dialog.close(); dialog.remove(); }, 400);
  }
  skip.addEventListener('click', finish);
  dialog.addEventListener('cancel', e => { e.preventDefault(); finish(); });
  video.addEventListener('ended', finish);
  video.addEventListener('error', finish);
  video.addEventListener('playing', () => {
    if (done || dialog.open) return;
    try { dialog.showModal(); } catch { finish(); return; }
    clearTimeout(timer);
    timer = setTimeout(finish, 3400);
  });
  timer = setTimeout(finish, 1000);
  video.src = new URL('assets/usbrin-intro.mp4', document.baseURI).href;
  video.play().catch(finish);
})();
