(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

/* ---- SPA routing (used only in the single-file preview) ---- */
var spa=document.body.hasAttribute("data-spa");
function route(){
  if(!spa)return;
  var h=(location.hash||"#home").slice(1),pgs=$$(".pg"),ok=false;
  pgs.forEach(function(p){var on=p.id==="p-"+h;if(on)ok=true;p.hidden=!on});
  if(!ok){h="home";var f=$("#p-home");if(f)f.hidden=false}
  $$("nav ul a").forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#"+h)});
  var m=$("#menu");if(m)m.classList.remove("open");
  window.scrollTo(0,0);start();
}
window.addEventListener("hashchange",route);

/* ---- nav ---- */
var bg=$("#bg"),menu=$("#menu");
if(bg)bg.addEventListener("click",function(){var o=menu.classList.toggle("open");bg.setAttribute("aria-expanded",o)});
if(!spa){var cur=(location.pathname.split("/").pop()||"index.html");$$("nav ul a").forEach(function(a){if(a.getAttribute("href")===cur)a.classList.add("on")})}

/* ---- counters ---- */
function counters(){
  $$("[data-count]").forEach(function(el){
    if(el.dataset.done||el.offsetParent===null)return;el.dataset.done=1;
    var t=el.dataset.count,m=t.match(/\d+/);if(!m){el.textContent=t;return}
    var n=+m[0],suf=t.replace(/\d+/,""),i=0,st=40;
    var id=setInterval(function(){i++;el.textContent=Math.round(n*i/st)+suf;if(i>=st)clearInterval(id)},45);
  });
}

/* ---- connectivity slider ---- */
var sl=$("#slider");
if(sl){
  var imgs=$$(".slide img",sl),th=$$(".thumbs button",sl),cap=$(".cap b",sl),sub=$(".cap span",sl),idx=0,timer;
  function go(i){idx=(i+imgs.length)%imgs.length;imgs.forEach(function(m,k){m.classList.toggle("on",k===idx)});th.forEach(function(b,k){b.classList.toggle("on",k===idx)});cap.textContent=imgs[idx].alt;sub.textContent=imgs[idx].dataset.sub}
  function auto(){clearInterval(timer);timer=setInterval(function(){go(idx+1)},3800)}
  $(".nv.p",sl).onclick=function(){go(idx-1);auto()};$(".nv.n",sl).onclick=function(){go(idx+1);auto()};
  th.forEach(function(b,k){b.onclick=function(){go(k);auto()}});
  go(0);auto();
}

/* ---- gallery auto-slider ("chalta rahe") ---- */
var galTrack = $("#galSliderTrack");
var galViewport = $("#galViewport");
if (galTrack && galViewport) {
  var origSlides = Array.prototype.slice.call(galTrack.children);
  var origLen = origSlides.length;
  if (origLen > 0) {
    // Clone first 3 slides to the end for seamless infinite loop
    for (var c = 0; c < Math.min(4, origLen); c++) {
      var cl = origSlides[c].cloneNode(true);
      cl.classList.add("gal-clone");
      galTrack.appendChild(cl);
    }

    var galIdx = 0;
    var galTimer = null;
    var galBusy = false;
    var galInterval = 2800;

    function getVis() {
      return window.innerWidth <= 768 ? 1 : 3;
    }

    function moveGal(animate) {
      var vis = getVis();
      var pct = 100 / vis;
      if (animate) {
        galTrack.style.transition = "transform 0.65s cubic-bezier(0.25, 1, 0.5, 1)";
      } else {
        galTrack.style.transition = "none";
      }
      galTrack.style.transform = "translateX(-" + (galIdx * pct) + "%)";
    }

    function nextGal() {
      if (galBusy) return;
      galBusy = true;
      galIdx++;
      moveGal(true);
    }

    function prevGal() {
      if (galBusy) return;
      galBusy = true;
      if (galIdx <= 0) {
        galIdx = origLen;
        moveGal(false);
        galTrack.offsetHeight;
      }
      galIdx--;
      moveGal(true);
    }

    galTrack.addEventListener("transitionend", function() {
      galBusy = false;
      if (galIdx >= origLen) {
        galIdx = 0;
        moveGal(false);
      }
    });

    function startGal() {
      stopGal();
      galTimer = setInterval(nextGal, galInterval);
    }

    function stopGal() {
      if (galTimer) {
        clearInterval(galTimer);
        galTimer = null;
      }
    }

    galViewport.addEventListener("mouseenter", stopGal);
    galViewport.addEventListener("mouseleave", startGal);

    var nBtn = $("#galNext"), pBtn = $("#galPrev");
    if (nBtn) nBtn.addEventListener("click", function() { nextGal(); startGal(); });
    if (pBtn) pBtn.addEventListener("click", function() { prevGal(); startGal(); });

    // Touch support for mobile
    var tStart = 0;
    galViewport.addEventListener("touchstart", function(e) {
      stopGal();
      tStart = e.changedTouches[0].screenX;
    }, { passive: true });
    galViewport.addEventListener("touchend", function(e) {
      var diff = tStart - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) nextGal();
        else prevGal();
      }
      startGal();
    }, { passive: true });

    window.addEventListener("resize", function() {
      moveGal(false);
    });

    startGal();
  }
}

/* ---- lightbox ---- */
var lb=$("#lb"),items=[],li=0;
function show(i){li=(i+items.length)%items.length;$("img",lb).src=items[li].src;$("img",lb).alt=items[li].alt;$(".t",lb).textContent=items[li].alt}
function open(group,i){items=$$('[data-lb="'+group+'"] img, img[data-lb="'+group+'"]');if(!items.length)return;show(i);lb.classList.add("on");document.body.style.overflow="hidden"}
function close(){lb.classList.remove("on");document.body.style.overflow=""}
if(lb){
  $$("[data-lb]").forEach(function(el){el.addEventListener("click",function(){var g=el.dataset.lb,list=$$('[data-lb="'+g+'"] img, img[data-lb="'+g+'"]'),im=el.tagName==="IMG"?el:$("img",el);open(g,Math.max(0,list.indexOf(im)))})});
  $(".x",lb).onclick=close;$(".pv",lb).onclick=function(){show(li-1)};$(".nx",lb).onclick=function(){show(li+1)};
  lb.addEventListener("click",function(e){if(e.target===lb)close()});
  document.addEventListener("keydown",function(e){if(!lb.classList.contains("on"))return;if(e.key==="Escape")close();if(e.key==="ArrowLeft")show(li-1);if(e.key==="ArrowRight")show(li+1)});
}

/* ---- forms ---- */
$$("form.js-form").forEach(function(f){
  f.addEventListener("submit",function(e){
    e.preventDefault();var st=$(".fs",f),b=$("button[type=submit]",f),d={};
    new FormData(f).forEach(function(v,k){d[k]=v});d._subject=f.dataset.subject||"New enquiry - Ramayana City";d._template="table";
    b.disabled=true;var old=b.textContent;b.textContent="Sending...";st.className="fs";
    fetch("https://formsubmit.co/ajax/info@ramayanacity.com",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(d)})
      .then(function(r){if(!r.ok)throw 0;f.reset();st.textContent="Thank you! Your request has been sent. Our team will contact you shortly.";st.className="fs ok";var p=$("#pop");if(p&&p.contains(f))setTimeout(function(){p.classList.remove("on")},2200)})
      .catch(function(){st.textContent="Message could not be sent. Please try again or email info@ramayanacity.com.";st.className="fs er"})
      .finally(function(){b.disabled=false;b.textContent=old});
  });
});

/* ---- popup ---- */
var pop=$("#pop");
if(pop){
  $$("[data-pop]").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();pop.classList.add("on")})});
  $(".x",pop).onclick=function(){pop.classList.remove("on")};
  pop.addEventListener("click",function(e){if(e.target===pop)pop.classList.remove("on")});
  try{if(!sessionStorage.getItem("rc_pop")){setTimeout(function(){pop.classList.add("on");try{sessionStorage.setItem("rc_pop","1")}catch(x){}},6000)}}catch(x){}
}

/* ---- home image popup (5 second delay) ---- */
var imgPopup = $("#imagePopup");
if (imgPopup) {
  var closeImgPopup = function() {
    imgPopup.classList.remove("show");
    document.body.classList.remove("img-popup-open");
  };

  var openImgPopup = function() {
    imgPopup.classList.add("show");
    document.body.classList.add("img-popup-open");
  };

  // Open 5 seconds after website loads
  setTimeout(openImgPopup, 5000);

  var closeBtn = $("#imgPopupClose");
  if (closeBtn) closeBtn.addEventListener("click", closeImgPopup);

  imgPopup.addEventListener("click", function(e) {
    if (e.target.classList.contains("img-popup-backdrop") || e.target === imgPopup) {
      closeImgPopup();
    }
  });

  document.addEventListener("keydown", function(e) {
    if (e.key === "Escape" && imgPopup.classList.contains("show")) {
      closeImgPopup();
    }
  });
}

/* ---- brochure download lead modal ---- */
var bModal = $("#brochureModal");
if (bModal) {
  var openBModal = function(e) {
    if (e) e.preventDefault();
    bModal.classList.add("show");
    document.body.classList.add("img-popup-open");
    var firstInput = $("input[name=name]", bModal);
    if (firstInput) setTimeout(function() { firstInput.focus(); }, 150);
  };

  var closeBModal = function() {
    bModal.classList.remove("show");
    document.body.classList.remove("img-popup-open");
  };

  $$("[data-brochure-modal]").forEach(function(btn) {
    btn.addEventListener("click", openBModal);
  });

  var bClose = $("#bModalClose");
  if (bClose) bClose.addEventListener("click", closeBModal);

  bModal.addEventListener("click", function(e) {
    if (e.target.classList.contains("b-modal-backdrop") || e.target === bModal) {
      closeBModal();
    }
  });

  document.addEventListener("keydown", function(e) {
    if (e.key === "Escape" && bModal.classList.contains("show")) {
      closeBModal();
    }
  });

  var bForm = $("form.js-brochure-form", bModal);
  if (bForm) {
    bForm.addEventListener("submit", function(e) {
      e.preventDefault();
      var st = $(".fs", bForm);
      var b = $("button[type=submit]", bForm);
      var d = {};
      new FormData(bForm).forEach(function(v, k) { d[k] = v; });
      d._subject = bForm.dataset.subject || "Brochure Download Request - Ramayana City";
      d._template = "table";

      b.disabled = true;
      var oldHtml = b.innerHTML;
      b.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Downloading...';
      st.className = "fs";

      var triggerDownload = function() {
        var link = document.createElement("a");
        link.href = "img/ramayana-brochure.pdf";
        link.download = "ramayana-brochure.pdf";
        link.target = "_blank";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      };

      fetch("https://formsubmit.co/ajax/info@ramayanacity.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(d)
      })
      .then(function() {
        st.textContent = "Thank you, " + (d.name || "") + "! Your brochure download is starting now...";
        st.className = "fs ok";
        triggerDownload();
        setTimeout(function() {
          bForm.reset();
          closeBModal();
          st.className = "fs";
        }, 2800);
      })
      .catch(function() {
        st.textContent = "Thank you! Downloading brochure now...";
        st.className = "fs ok";
        triggerDownload();
        setTimeout(function() {
          bForm.reset();
          closeBModal();
          st.className = "fs";
        }, 2800);
      })
      .finally(function() {
        b.disabled = false;
        b.innerHTML = oldHtml;
      });
    });
  }
}
/* ---- hero background video ---- */
var hv = $(".hero video");
if (hv) {
  hv.muted = true;
  var playPromise = hv.play();
  if (playPromise !== undefined) {
    playPromise.catch(function() {
      // Autoplay fallback: retry on first interaction
      var playOnTouch = function() {
        hv.play();
        window.removeEventListener("touchstart", playOnTouch);
        window.removeEventListener("click", playOnTouch);
      };
      window.addEventListener("touchstart", playOnTouch, { passive: true });
      window.addEventListener("click", playOnTouch);
    });
  }
}

function start(){counters()}
route();
if(!spa&&"IntersectionObserver" in window){var st=$(".stats");if(st){new IntersectionObserver(function(en,ob){if(en[0].isIntersecting){counters();ob.disconnect()}}).observe(st)}}
})();
