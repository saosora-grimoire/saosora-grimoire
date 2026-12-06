(() => {
  const errorPathCard = document.getElementById("errorPathCard");
  const errorPathValue = document.getElementById("errorPathValue");
  const errorBackButton = document.getElementById("errorBackButton");

  if (errorPathCard && errorPathValue) {
    const requestedPath = `${window.location.pathname}${window.location.search}`;
    if (requestedPath) {
      errorPathValue.textContent = requestedPath;
      errorPathCard.hidden = false;
    }
  }

  if (errorBackButton) {
    let isSameOriginReferrer = false;
    if (document.referrer) {
      try {
        const referrerUrl = new URL(document.referrer);
        isSameOriginReferrer = referrerUrl.origin === window.location.origin;
      } catch {
        isSameOriginReferrer = false;
      }
    }

    if (window.history.length > 1 && isSameOriginReferrer) {
      errorBackButton.hidden = false;
      errorBackButton.addEventListener("click", () => {
        window.history.back();
      });
    }
  }
})();
