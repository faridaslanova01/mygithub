(() => {
  const tree = document.querySelector("[data-skill-tree]");
  if (!tree) return;

  const storageKey = "farida-about-skill-nodes";
  const rewardPerNode = 5;
  const nodes = Array.from(tree.querySelectorAll("[data-skill-node]"));
  const progressText = tree.querySelector("[data-skill-progress-text]");
  const progressBar = tree.querySelector(".skill-tree-progress-track");
  const progressFill = tree.querySelector("[data-skill-progress-fill]");
  const detailTitle = tree.querySelector("[data-skill-detail-title]");
  const detailCopy = tree.querySelector("[data-skill-detail-copy]");
  const nodeIds = new Set(nodes.map((node) => node.dataset.skillNode));
  let unlocked = new Set();

  try {
    const savedNodes = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(savedNodes)) {
      unlocked = new Set(savedNodes.filter((id) => nodeIds.has(id)));
    }
  } catch (error) {
    console.warn("Could not read saved About skill nodes.", error);
  }

  function renderProgress() {
    const count = unlocked.size;
    progressText.textContent = `${count} / ${nodes.length} unlocked · ${count * rewardPerNode} / ${nodes.length * rewardPerNode} XP`;
    progressBar.setAttribute("aria-valuemax", String(nodes.length));
    progressBar.setAttribute("aria-valuenow", String(count));
    progressFill.style.width = `${(count / nodes.length) * 100}%`;

    nodes.forEach((node) => {
      const isUnlocked = unlocked.has(node.dataset.skillNode);
      node.classList.toggle("is-unlocked", isUnlocked);
      node.querySelector(".skill-node-state").textContent = isUnlocked
        ? "Unlocked ✓"
        : `Locked · ${rewardPerNode} XP`;
    });
  }

  function activateNode(node) {
    const id = node.dataset.skillNode;
    const isNew = !unlocked.has(id);

    nodes.forEach((item) => {
      const isActive = item === node;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    detailTitle.textContent = node.dataset.skillTitle;
    detailCopy.textContent = node.dataset.skillDescription;

    if (!isNew) return;

    unlocked.add(id);
    renderProgress();
    detailCopy.textContent = `${node.dataset.skillDescription} +${rewardPerNode} XP`;

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(Array.from(unlocked)));
    } catch (error) {
      console.warn("Could not save About skill nodes.", error);
    }

    document.dispatchEvent(new CustomEvent("portfolio:xp", { detail: { amount: rewardPerNode } }));
  }

  nodes.forEach((node) => node.addEventListener("click", () => activateNode(node)));
  renderProgress();

  if (unlocked.size === nodes.length) {
    detailTitle.textContent = "PROFILE COMPLETE";
    detailCopy.textContent = "All three profile nodes are unlocked. Choose one to revisit its details.";
  }
})();
