document.addEventListener("DOMContentLoaded", function () {
  const sliderContainer = document.querySelector(".slider-container");
  const heroSlider = document.querySelector(".hero__wrapper-slider");

  if (!sliderContainer) return;

  function pauseSlider() {
    sliderContainer.style.animationPlayState = "paused";
  }

  function resumeSlider() {
    sliderContainer.style.animationPlayState = "running";
  }

  sliderContainer.addEventListener("mouseenter", pauseSlider);
  sliderContainer.addEventListener("mouseleave", resumeSlider);

  if (heroSlider) {
    heroSlider.addEventListener("focusin", pauseSlider);
    heroSlider.addEventListener("focusout", resumeSlider);
  }
});
