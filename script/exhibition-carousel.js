document.addEventListener("DOMContentLoaded", function () {
  var currentSlide = 0;
  var cards = document.querySelectorAll(".exhibition__cards-card");
  var totalSlides = cards.length;
  var cardsContainer = document.querySelector(".exhibition__cards");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var carousel = document.querySelector(".exhibition__carousel");
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var autoPlayTimer = null;
  var touchStartX = 0;

  if (!cardsContainer || !prevBtn || !nextBtn || !carousel || totalSlides === 0) {
    return;
  }

  function getGap() {
    return parseFloat(window.getComputedStyle(cardsContainer).gap) || 16;
  }

  function getCardStep() {
    return cards[0].getBoundingClientRect().width + getGap();
  }

  function getMaxOffset() {
    var viewportWidth = carousel.getBoundingClientRect().width;
    var trackWidth = cardsContainer.scrollWidth;
    return Math.max(0, trackWidth - viewportWidth);
  }

  function getMaxIndex() {
    var step = getCardStep();
    if (step <= 0) return 0;
    return Math.max(0, Math.ceil(getMaxOffset() / step));
  }

  function getCurrentOffset() {
    var step = getCardStep();
    return Math.min(currentSlide * step, getMaxOffset());
  }

  function announceToScreenReader(message) {
    var announcement = document.createElement("div");
    announcement.setAttribute("aria-live", "polite");
    announcement.setAttribute("aria-atomic", "true");
    announcement.className = "sr-only";
    announcement.textContent = message;
    document.body.appendChild(announcement);

    window.setTimeout(function () {
      if (document.body.contains(announcement)) {
        document.body.removeChild(announcement);
      }
    }, 1000);
  }

  function updateCardVisibility() {
    var viewportRect = carousel.getBoundingClientRect();

    cards.forEach(function (cardEl) {
      var cardRect = cardEl.getBoundingClientRect();
      var isVisible =
        cardRect.right > viewportRect.left + 2 &&
        cardRect.left < viewportRect.right - 2;

      cardEl.setAttribute("aria-hidden", isVisible ? "false" : "true");
    });
  }

  function updateCarousel() {
    var maxIndex = getMaxIndex();
    var offset = getCurrentOffset();

    if (currentSlide > maxIndex) {
      currentSlide = maxIndex;
      offset = getCurrentOffset();
    }

    cardsContainer.style.transform = "translateX(-" + offset + "px)";
    updateCardVisibility();

    prevBtn.disabled = offset <= 0;
    nextBtn.disabled = offset >= getMaxOffset() - 1;
    prevBtn.setAttribute("aria-disabled", (offset <= 0).toString());
    nextBtn.setAttribute("aria-disabled", (offset >= getMaxOffset() - 1).toString());

    var statusElement = document.getElementById("carousel-status");
    if (!statusElement) {
      statusElement = document.createElement("div");
      statusElement.id = "carousel-status";
      statusElement.className = "sr-only";
      carousel.appendChild(statusElement);
    }

    var visibleCount = 0;
    cards.forEach(function (cardEl) {
      if (cardEl.getAttribute("aria-hidden") === "false") visibleCount++;
    });

    statusElement.textContent =
      visibleCount + " of " + totalSlides + " exhibition cards visible";
    carousel.setAttribute("aria-describedby", "carousel-status");
  }

  function nextSlide() {
    if (currentSlide < getMaxIndex()) {
      currentSlide++;
      updateCarousel();
    }
  }

  function prevSlide() {
    if (currentSlide > 0) {
      currentSlide--;
      updateCarousel();
    }
  }

  function handleCarouselKeydown(e) {
    switch (e.key) {
      case "ArrowLeft":
        e.preventDefault();
        prevSlide();
        break;
      case "ArrowRight":
        e.preventDefault();
        nextSlide();
        break;
      case "Home":
        e.preventDefault();
        currentSlide = 0;
        updateCarousel();
        break;
      case "End":
        e.preventDefault();
        currentSlide = getMaxIndex();
        updateCarousel();
        break;
    }
  }

  function handleButtonKeydown(e, direction) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (direction === "next") nextSlide();
      else prevSlide();
    }
  }

  function startAutoPlay() {
    stopAutoPlay();
    if (prefersReducedMotion.matches) return;

    autoPlayTimer = window.setInterval(function () {
      if (currentSlide < getMaxIndex()) {
        nextSlide();
      } else {
        currentSlide = 0;
        updateCarousel();
      }
    }, 5000);
  }

  function stopAutoPlay() {
    if (autoPlayTimer) {
      window.clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  function handleTouchStart(e) {
    touchStartX = e.touches[0].clientX;
    stopAutoPlay();
  }

  function handleTouchEnd(e) {
    var diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    startAutoPlay();
  }

  nextBtn.addEventListener("click", function () {
    stopAutoPlay();
    nextSlide();
    startAutoPlay();
  });

  prevBtn.addEventListener("click", function () {
    stopAutoPlay();
    prevSlide();
    startAutoPlay();
  });

  nextBtn.addEventListener("keydown", function (e) {
    handleButtonKeydown(e, "next");
  });

  prevBtn.addEventListener("keydown", function (e) {
    handleButtonKeydown(e, "prev");
  });

  carousel.addEventListener("keydown", handleCarouselKeydown);
  carousel.addEventListener("touchstart", handleTouchStart, { passive: true });
  carousel.addEventListener("touchend", handleTouchEnd);
  carousel.addEventListener("mouseenter", stopAutoPlay);
  carousel.addEventListener("mouseleave", startAutoPlay);
  carousel.setAttribute("tabindex", "0");
  carousel.setAttribute(
    "aria-label",
    "Exhibition features carousel. Use arrow buttons or keyboard arrows to navigate."
  );

  window.addEventListener("resize", function () {
    updateCarousel();
  });

  prefersReducedMotion.addEventListener("change", function () {
    if (prefersReducedMotion.matches) stopAutoPlay();
    else startAutoPlay();
  });

  updateCarousel();
  startAutoPlay();
});
