/* Raqeem promo video: full-screen player on arrival.
   - Opens once per visit (per browser-tab session), as soon as the page has loaded,
     filling the whole screen and playing straight away.
   - Tries to play WITH sound first. Browsers only allow that for some visitors; when they
     block it, the video plays muted with a big "Tap to watch with sound" button.
     One tap anywhere on the video turns the sound on and switches to true full screen
     (browsers only allow full screen after a tap, so that's the earliest it can happen).
   - Close with the X, the Esc key or the "Skip" link. The video stays on the page in its own
     section, and any element with data-rq-video re-opens it with sound.
   - Plain JS, no libraries. Respects "reduced motion" (no autoplay). */
(function () {
  var SRC = "/raqeem-promo.mp4", POSTER = "/raqeem-promo-poster.jpg", KEY = "rq_promo_seen";
  var ar = (document.documentElement.lang || "").toLowerCase().indexOf("ar") === 0;
  var T = ar ? { close: "إغلاق الفيديو", sound: "اضغط للمشاهدة مع الصوت", skip: "تخطي", label: "فيديو رقيم" }
             : { close: "Close video", sound: "Tap to watch with sound", skip: "Skip", label: "Raqeem video" };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = ''
    + '.rqv{position:fixed;inset:0;z-index:2147483000;background:#000;opacity:0;visibility:hidden;transition:opacity .3s ease,visibility 0s linear .3s}'
    + '.rqv.on{opacity:1;visibility:visible;transition:opacity .3s ease}'
    + '.rqv video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}'
    + '.rqv-x{position:absolute;top:max(16px,env(safe-area-inset-top));right:16px;z-index:3;width:48px;height:48px;border-radius:50%;border:0;cursor:pointer;'
    + 'background:rgba(255,255,255,.95);color:#0F2A22;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px -6px rgba(0,0,0,.5)}'
    + '.rqv-x:hover{background:#fff}.rqv-x:focus-visible,.rqv-snd:focus-visible,.rqv-skip:focus-visible{outline:3px solid #1D4ED8;outline-offset:3px}'
    + '.rqv-snd{position:absolute;left:50%;top:76%;transform:translate(-50%,-50%);z-index:2;display:inline-flex;align-items:center;gap:12px;border:0;cursor:pointer;white-space:nowrap;'
    + 'background:#fff;color:#0F2A22;font:600 clamp(17px,2.2vw,22px)/1 system-ui,sans-serif;padding:20px 30px;border-radius:60px;box-shadow:0 0 0 6px rgba(255,255,255,.25),0 20px 50px -12px rgba(0,0,0,.6)}'
    + '.rqv-snd[hidden]{display:none}'
    + '.rqv-skip{position:absolute;right:16px;bottom:max(16px,env(safe-area-inset-bottom));z-index:3;border:0;cursor:pointer;background:rgba(255,255,255,.14);color:#fff;'
    + 'font:600 15px/1 system-ui,sans-serif;padding:12px 18px;border-radius:30px}'
    + '.rqv-skip:hover{background:rgba(255,255,255,.24)}'
    + '.rqv.sound .rqv-skip{bottom:max(70px,calc(env(safe-area-inset-bottom) + 70px))}'
    + '[dir=rtl] .rqv-x{right:auto;left:16px}[dir=rtl] .rqv-skip{right:auto;left:16px}'
    + '@media (prefers-reduced-motion:reduce){.rqv{transition:none}}';
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var wrap, vid, snd, lastFocus;
  function build() {
    wrap = document.createElement("div");
    wrap.className = "rqv"; wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-modal", "true"); wrap.setAttribute("aria-label", T.label);
    wrap.innerHTML = '<video playsinline preload="auto" poster="' + POSTER + '"><source src="' + SRC + '" type="video/mp4"></video>'
      + '<button type="button" class="rqv-snd" hidden><svg width="22" height="22" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 8v4h3l4 3V5L6 8H3z" fill="currentColor"/><path d="M13.5 7.5a3.5 3.5 0 010 5M15.5 5a7 7 0 010 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' + T.sound + '</button>'
      + '<button type="button" class="rqv-x" aria-label="' + T.close + '"><svg width="20" height="20" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>'
      + '<button type="button" class="rqv-skip">' + T.skip + ' ›</button>';
    document.body.appendChild(wrap);
    vid = wrap.querySelector("video"); snd = wrap.querySelector(".rqv-snd");
    wrap.querySelector(".rqv-x").addEventListener("click", function (e) { e.stopPropagation(); close(); });
    wrap.querySelector(".rqv-skip").addEventListener("click", function (e) { e.stopPropagation(); close(); });
    // one tap anywhere on the video: sound on + true full screen
    wrap.addEventListener("click", function () { if (vid.muted || vid.paused) soundOn(); });
    vid.addEventListener("ended", close);
    document.addEventListener("keydown", function (e) {
      if (!wrap.classList.contains("on")) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") { // keep keyboard focus inside the player
        var f = wrap.querySelectorAll("button:not([hidden])"), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
  }
  function goFull() {
    try {
      if (wrap.requestFullscreen) wrap.requestFullscreen().catch(function () {});
      else if (wrap.webkitRequestFullscreen) wrap.webkitRequestFullscreen();
      else if (vid.webkitEnterFullscreen) vid.webkitEnterFullscreen(); // iPhone
    } catch (e) {}
  }
  function withSound() { snd.hidden = true; vid.controls = true; wrap.classList.add("sound"); }
  function soundOn() {
    vid.muted = false; vid.volume = 1; withSound();
    vid.play().catch(function () {});
    goFull();
  }
  function open(fromTap) {
    if (!wrap) build();
    lastFocus = document.activeElement;
    wrap.classList.add("on"); wrap.classList.remove("sound"); document.documentElement.style.overflow = "hidden";
    try { vid.currentTime = 0; } catch (e) {}
    vid.controls = false;
    if (fromTap) { soundOn(); }
    else if (!reduce) {
      vid.muted = false; vid.volume = 1;             // 1) try with sound
      snd.hidden = false;                            //    (button shows until we know sound is playing)
      vid.play().then(function () { if (!vid.muted) withSound(); })
        .catch(function () {                         // 2) blocked: play muted, ask for one tap
          vid.muted = true; snd.hidden = false;
          vid.play().catch(function () {});
        });
    } else { snd.hidden = false; }
    wrap.querySelector(".rqv-x").focus({ preventScroll: true });
  }
  function close() {
    if (!wrap) return;
    wrap.classList.remove("on"); document.documentElement.style.overflow = "";
    vid.pause();
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-rq-video]");
    if (t) { e.preventDefault(); open(true); }
  });
  var seen = false;
  try { seen = sessionStorage.getItem(KEY) === "1"; sessionStorage.setItem(KEY, "1"); } catch (e) {}
  if (!seen) {
    var go = function () { setTimeout(function () { open(false); }, 300); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go);
  }
  window.RaqeemVideo = { open: open, close: close };
})();
