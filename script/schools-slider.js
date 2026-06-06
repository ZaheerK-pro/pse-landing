function initSchoolsSlider() {
  const rows = document.querySelectorAll(".schools__logo .row");
  const schoolsLogo = document.querySelector(".schools__logo");

  rows.forEach((row, index) => {
    const images = row.querySelectorAll("img");
    if (images.length === 0) return;

    const imageWidth = 270;
    let position = 0;
    let animationId = null;
    let isPaused = false;

    images.forEach((img) => {
      const clone = img.cloneNode(true);
      row.appendChild(clone);
    });

    const totalWidth = imageWidth * images.length;

    if (index === 1) {
      position = -totalWidth;
      row.style.transform = `translateX(${position}px)`;
    }

    function animate() {
      if (isPaused) {
        animationId = requestAnimationFrame(animate);
        return;
      }

      const speed = 0.5;

      if (index === 0) {
        // First row
        position -= speed;
        if (position <= -totalWidth) {
          position = 0;
        }
        row.style.transform = `translateX(${position}px)`;
      } else {
        // Second row
        position += speed;
        if (position >= 0) {
          position = -totalWidth;
        }
        row.style.transform = `translateX(${position}px)`;
      }

      animationId = requestAnimationFrame(animate);
    }

    function pauseMarquee() {
      isPaused = true;
    }

    function resumeMarquee() {
      isPaused = false;
    }

    schoolsLogo.addEventListener("mouseenter", pauseMarquee);
    schoolsLogo.addEventListener("mouseleave", resumeMarquee);
    schoolsLogo.addEventListener("focusin", pauseMarquee);
    schoolsLogo.addEventListener("focusout", resumeMarquee);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (animationId) {
          cancelAnimationFrame(animationId);
        }
      } else {
        animate();
      }
    });

    animate();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  initSchoolsSlider();
});
