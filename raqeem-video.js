/* Raqeem promo video: in-page player (no pop-up).
   Any .rq-player box gets a clean poster + big play button. One click plays with sound
   and shows the normal video controls. When the video ends, the play button comes back
   as "Watch again". Links with data-rq-video scroll to the video and start it.
   Plain JS, no libraries. */
(function () {
  var ar = (document.documentElement.lang || "").toLowerCase().indexOf("ar") === 0;
  var css = ''
    + '.rq-player{position:relative;width:100%;max-width:1120px;margin:0 auto;aspect-ratio:16/9;border-radius:24px;overflow:hidden;background:#0b0f14;'
    + 'box-shadow:0 0 0 1px rgba(15,42,34,.08),0 40px 90px -40px rgba(15,42,34,.55),0 18px 40px -24px rgba(29,78,216,.25)}'
    + '.rq-player video{display:block;width:100%;height:100%;object-fit:cover;background:#0b0f14}'
    + '.rq-play{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:flex-start;border:0;padding:clamp(14px,2.6vw,30px);cursor:pointer;font:inherit;'
    + 'background:linear-gradient(180deg,rgba(15,42,34,0) 55%,rgba(15,42,34,.22) 100%);transition:background .3s ease}'
    + '.rq-play:hover{background:linear-gradient(180deg,rgba(15,42,34,0) 45%,rgba(15,42,34,.3) 100%)}'
    + '.rq-play-in{display:inline-flex;align-items:center;gap:16px;padding:12px 26px 12px 12px;border-radius:60px;background:#fff;color:#0F2A22;'
    + 'box-shadow:0 24px 60px -18px rgba(0,0,0,.55);transition:transform .3s ease}'
    + '.rq-play:hover .rq-play-in{transform:translateY(-2px)}'
    + '.rq-play-i{width:56px;height:56px;border-radius:50%;background:#0E7A5A;display:flex;align-items:center;justify-content:center;flex:none}'
    + '.rq-play-t{font-weight:600;font-size:18px;line-height:1.2;text-align:start}.rq-play-t small{display:block;font-weight:500;font-size:13.5px;color:#5E6F68;margin-top:3px}'
    + '.rq-play:focus-visible{outline:none}.rq-play:focus-visible .rq-play-in{outline:3px solid #1D4ED8;outline-offset:4px}'
    + '.rq-player.playing .rq-play{display:none}'
    + '@media (max-width:640px){.rq-player{border-radius:16px}.rq-play-in{gap:10px;padding:6px 14px 6px 6px}.rq-play-i{width:36px;height:36px}.rq-play-i svg{width:14px;height:16px}.rq-play-t{font-size:13.5px}.rq-play-t small{display:none}}'
    + '@media (prefers-reduced-motion:reduce){.rq-play,.rq-play-in{transition:none}}';
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function setup(box) {
    var vid = box.querySelector("video"); if (!vid || box.querySelector(".rq-play")) return;
    vid.controls = false; vid.removeAttribute("controls");
    var b = document.createElement("button");
    b.type = "button"; b.className = "rq-play";
    var label = ar ? "شاهد الفيديو" : "Watch the video";
    var len = box.getAttribute("data-length") || "";
    b.setAttribute("aria-label", label);
    b.innerHTML = '<span class="rq-play-in"><span class="rq-play-i"><svg width="20" height="22" viewBox="0 0 20 22" aria-hidden="true"><path d="M3 2.2v17.6c0 .8.9 1.3 1.6.9l14-8.8a1 1 0 000-1.8l-14-8.8C3.9.9 3 1.4 3 2.2z" fill="#fff"/></svg></span>'
      + '<span class="rq-play-t"><span class="rq-play-l">' + label + '</span>' + (len ? '<small>' + len + (ar ? " · مع الصوت" : " · with sound") + '</small>' : "") + '</span></span>';
    box.appendChild(b);
    function play() {
      box.classList.add("playing"); vid.controls = true; vid.muted = false;
      if (vid.ended) { try { vid.currentTime = 0; } catch (e) {} }
      vid.play().catch(function () { box.classList.remove("playing"); vid.controls = false; });
    }
    b.addEventListener("click", play);
    box.rqPlay = play;
    vid.addEventListener("ended", function () {
      box.classList.remove("playing"); vid.controls = false;
      b.querySelector(".rq-play-l").textContent = ar ? "شاهد مرة أخرى" : "Watch again";
    });
  }
  function init() { Array.prototype.forEach.call(document.querySelectorAll(".rq-player"), setup); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  // "Watch" buttons elsewhere on the page: scroll to the video and start it
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-rq-video]"); if (!t) return;
    var box = document.querySelector(".rq-player"); if (!box) return;
    e.preventDefault();
    box.scrollIntoView({ behavior: "smooth", block: "center" });
    if (box.rqPlay) setTimeout(box.rqPlay, 450);
  });
})();
