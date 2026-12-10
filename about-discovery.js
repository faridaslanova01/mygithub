(() => {
  const quest = document.querySelector("[data-about-quest]");
  const chapters = Array.from(document.querySelectorAll("[data-about-chapter]"));
  if (!quest || !chapters.length) return;

  const storageKey = "farida-about-discoveries";
  const rewardPerChapter = 5;
  const progressOutput = quest.querySelector("[data-about-progress]");
  const progressBar = quest.querySelector(".about-quest-track");
  const progressFill = quest.querySelector("[data-about-progress-fill]");
  const message = quest.querySelector("[data-about-message]");
  const chapterIds = new Set(chapters.map((chapter) => chapter.dataset.aboutChapter));
  let discovered = new Set();

  try {
    const savedDiscoveries = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(savedDiscoveries)) {
      discovered = new Set(savedDiscoveries.filter((id) => chapterIds.has(id)));
    }
  } catch (error) {
    console.warn("Could not read saved About discoveries.", error);
  }

  function renderProgress() {
    const count = discovered.size;
    progressOutput.textContent = `${count} / ${chapters.length} found`;
    progressBar.setAttribute("aria-valuemax", String(chapters.length));
    progressBar.setAttribute("aria-valuenow", String(count));
    progressFill.style.width = `${(count / chapters.length) * 100}%`;
    if (count === chapters.length) {
      message.textContent = `All ${chapters.length} chapters found · ${count * rewardPerChapter} XP earned!`;
    } else if (count > 0) {
      message.textContent = `${count} chapter${count === 1 ? "" : "s"} found · keep exploring.`;
    } else {
      message.textContent = "Find the chapters as you scroll.";
    }

    chapters.forEach((chapter) => {
      const status = chapter.querySelector("[data-chapter-status]");
      if (!status) return;
      const isDiscovered = discovered.has(chapter.dataset.aboutChapter);
      status.textContent = isDiscovered ? "Discovered ✓" : `Undiscovered · ${rewardPerChapter} XP`;
      chapter.classList.toggle("is-discovered", isDiscovered);
    });
  }

  function discover(chapter) {
    const id = chapter.dataset.aboutChapter;
    if (discovered.has(id)) return;

    discovered.add(id);
    renderProgress();
    message.textContent = `${chapter.dataset.chapterLabel} discovered · +${rewardPerChapter} XP!`;

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(Array.from(discovered)));
    } catch (error) {
      console.warn("Could not save About discoveries.", error);
    }

    document.dispatchEvent(new CustomEvent("portfolio:xp", { detail: { amount: rewardPerChapter } }));
  }

  renderProgress();

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        discover(entry.target);
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.18 });

    chapters.forEach((chapter) => {
      if (discovered.has(chapter.dataset.aboutChapter)) return;
      observer.observe(chapter);
    });
    return;
  }

  function scanVisibleChapters() {
    chapters.forEach((chapter) => {
      if (discovered.has(chapter.dataset.aboutChapter)) return;
      const bounds = chapter.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < window.innerHeight) discover(chapter);
    });
  }

  window.addEventListener("scroll", scanVisibleChapters, { passive: true });
  window.addEventListener("resize", scanVisibleChapters);
  scanVisibleChapters();
})();
