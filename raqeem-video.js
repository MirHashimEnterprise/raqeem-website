/* Raqeem promo video pop-up.
   - Opens once per visit (per browser tab session), 1 second after the page loads.
   - Plays muted automatically (browsers block sound until the visitor taps), with a clear
     "Tap for sound" button. Tapping the video also turns sound on.
   - Close with the X, the Esc key, or a click outside the video. The video stays on the page
     in its own section, so visitors can watch it again any time.
   - Any link with data-rq-video opens the pop-up on demand.
   - Plain JS, no libraries. Respects "reduced motion" (no autoplay, no animation). */
(function () {
  var SRC = "/raqeem-promo.mp4", POSTER = "/raqeem-promo-poster.jpg", KEY = "rq_promo_seen";
  var ar = (document.documentElement.lang || "").toLowerCase().indexOf("ar") === 0;
  var T = ar ? { close: "إغلاق", sound: "اضغط لتشغيل الصوت", label: "فيديو راقم" }
             : { close: "Close video", sound: "Tap for sound", label: "Raqeem video" };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = ''
    + '.rqv{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;'
    + 'background:rgba(10,20,16,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity .25s ease,visibility 0s linear .25s}'
    + '.rqv.on{opacity:1;visibility:visible;transition:opacity .25s ease}'
    + '.rqv-box{position:relative;width:min(1000px,100%);transform:translateY(10px);transition:transform .25s ease}'
    + '.rqv.on .rqv-box{transform:none}'
    + '.rqv video{display:block;width:100%;aspect-ratio:16/9;background:#0b0f14;border-radius:18px;box-shadow:0 40px 90px -30px rgba(0,0,0,.6)}'
    + '.rqv-x{position:absolute;top:-16px;right:-16px;width:44px;height:44px;border-radius:50%;border:0;cursor:pointer;'
    + 'background:#fff;color:#0F2A22;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px -6px rgba(0,0,0,.45)}'
    + '.rqv-x:hover{background:#F1F5F3}.rqv-x:focus-visible,.rqv-snd:focus-visible{outline:3px solid #1D4ED8;outline-offset:3px}'
    + '.rqv-snd{position:absolute;left:16px;bottom:64px;display:inline-flex;align-items:center;gap:8px;border:0;cursor:pointer;'
    + 'background:rgba(15,42,34,.88);color:#fff;font:600 15px/1 system-ui,sans-serif;padding:12px 16px;border-radius:30px}'
    + '.rqv-snd[hidden]{display:none}'
    + '@media (max-width:640px){.rqv{padding:12px}.rqv-x{top:-54px;right:0}.rqv video{border-radius:12px}}'
    + '@media (prefers-reduced-motion:reduce){.rqv,.rqv-box{transition:none}}'
    + '[dir=rtl] .rqv-x{right:auto;left:-16px}[dir=rtl] .rqv-snd{left:auto;right:16px}'
    + '@media (max-width:640px){[dir=rtl] .rqv-x{left:0}}';
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var wrap, vid, snd, lastFocus;
  function build() {
    wrap = document.createElement("div");
    wrap.className = "rqv"; wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-modal", "true"); wrap.setAttribute("aria-label", T.label);
    wrap.innerHTML = '<div class="rqv-box">'
      + '<video playsinline muted preload="metadata" poster="' + POSTER + '" controls><source src="' + SRC + '" type="video/mp4"></video>'
      + '<button type="button" class="rqv-snd"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 8v4h3l4 3V5L6 8H3z" fill="currentColor"/><path d="M13.5 7.5a3.5 3.5 0 010 5M15.5 5a7 7 0 010 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' + T.sound + '</button>'
      + '<button type="button" class="rqv-x" aria-label="' + T.close + '"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>'
      + '</div>';
    document.body.appendChild(wrap);
    vid = wrap.querySelector("video"); snd = wrap.querySelector(".rqv-snd");
    wrap.querySelector(".rqv-x").addEventListener("click", close);
    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    snd.addEventListener("click", unmute);
    vid.addEventListener("volumechange", function () { if (!vid.muted) snd.hidden = true; });
    document.addEventListener("keydown", function (e) {
      if (!wrap.classList.contains("on")) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") { // keep keyboard focus inside the pop-up
        var f = wrap.querySelectorAll("button,video"), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
  }
  function unmute() { vid.muted = false; vid.volume = 1; snd.hidden = true; if (vid.paused) vid.play().catch(function () {}); }
  function open(withSound) {
    if (!wrap) build();
    lastFocus = document.activeElement;
    wrap.classList.add("on"); document.documentElement.style.overflow = "hidden";
    try { vid.currentTime = 0; } catch (e) {}
    if (withSound) { vid.muted = false; snd.hidden = true; } else { vid.muted = true; snd.hidden = false; }
    if (!reduce || withSound) vid.play().catch(function () { vid.muted = true; snd.hidden = false; vid.play().catch(function () {}); });
    wrap.querySelector(".rqv-x").focus({ preventScroll: true });
  }
  function close() {
    if (!wrap) return;
    wrap.classList.remove("on"); document.documentElement.style.overflow = "";
    vid.pause();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  // on-demand: any element with data-rq-video opens it with sound (the visitor clicked, so sound is allowed)
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-rq-video]");
    if (t) { e.preventDefault(); open(true); }
  });
  // automatic: once per session, after the page settles
  var seen = false;
  try { seen = sessionStorage.getItem(KEY) === "1"; sessionStorage.setItem(KEY, "1"); } catch (e) {}
  if (!seen) {
    var go = function () { setTimeout(function () { open(false); }, 1000); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go);
  }
  window.RaqeemVideo = { open: open, close: close };
})();
