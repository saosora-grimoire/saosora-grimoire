(() => {
  const youtubeEmbedOrigin = "https://www.youtube-nocookie.com";
  const youtubeIdPattern = /^[a-zA-Z0-9_-]{11}$/;
  let hasPreconnectedYoutube = false;

  function injectYoutubePreconnect() {
    if (hasPreconnectedYoutube || !document.head) return;
    hasPreconnectedYoutube = true;

    const preconnectLink = document.createElement("link");
    preconnectLink.rel = "preconnect";
    preconnectLink.href = youtubeEmbedOrigin;
    document.head.append(preconnectLink);
  }

  function createVideoIframe(videoId, videoTitle) {
    const iframe = document.createElement("iframe");
    iframe.className = "videoEmbed";
    iframe.src = `${youtubeEmbedOrigin}/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
    iframe.title = videoTitle;
    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allowFullscreen = true;
    return iframe;
  }

  function activateVideoFacade(facade, videoId, videoTitle) {
    if (facade.dataset.loaded === "true") return;
    facade.dataset.loaded = "true";

    const iframe = createVideoIframe(videoId, videoTitle);
    facade.replaceChildren(iframe);
    iframe.focus({ preventScroll: true });
  }

  function upgradeVideoTrigger(facade, fallbackTrigger, videoId, videoTitle) {
    const playButton = document.createElement("button");
    playButton.type = "button";
    playButton.className = "videoTrigger";

    const playBadge = fallbackTrigger.querySelector(".videoPlayBadge");
    if (playBadge) {
      playButton.append(playBadge);
    }

    const labelText = document.createElement("span");
    labelText.className = "visuallyHidden";
    labelText.textContent = `Reproducir video: ${videoTitle}`;
    playButton.append(labelText);

    playButton.addEventListener("pointerdown", injectYoutubePreconnect, {
      once: true,
      passive: true,
    });
    playButton.addEventListener("focusin", injectYoutubePreconnect, {
      once: true,
    });
    playButton.addEventListener(
      "click",
      () => {
        activateVideoFacade(facade, videoId, videoTitle);
      },
      { once: true },
    );

    fallbackTrigger.replaceWith(playButton);
  }

  function initVideoFacades() {
    const facades = document.querySelectorAll(".videoFacade[data-video-id]");
    for (const facade of facades) {
      const videoId = (facade.dataset.videoId || "").trim();
      if (!youtubeIdPattern.test(videoId)) continue;

      const videoTitle = (
        facade.dataset.videoTitle || "Video de YouTube"
      ).trim();
      const fallbackTrigger = facade.querySelector(".videoTrigger");
      if (!fallbackTrigger) continue;

      upgradeVideoTrigger(facade, fallbackTrigger, videoId, videoTitle);
    }
  }

  initVideoFacades();
})();
