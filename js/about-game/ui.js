function setText(root, selector, text) {
  root.querySelector(selector).textContent = text;
}

function createCheckpointItem(checkpoint, index, text) {
  const item = document.createElement("li");
  item.className = "fira-checkpoint";
  item.style.setProperty("--point", `${checkpoint.position}%`);
  item.setAttribute("aria-label", text.checkpointAriaLabel(index + 1, checkpoint.title));

  const marker = document.createElement("span");
  marker.className = "fira-checkpoint-marker";
  marker.textContent = String(index + 1);

  const title = document.createElement("span");
  title.className = "fira-checkpoint-title";
  title.textContent = checkpoint.title;

  item.append(marker, title);
  return item;
}

function createFish(position, index, emoji) {
  const fish = document.createElement("span");
  fish.className = "fira-fish";
  fish.dataset.fishId = String(index);
  fish.style.setProperty("--point", `${position}%`);
  fish.textContent = emoji;
  return fish;
}

function createTextCheckpoint(checkpoint) {
  const item = document.createElement("li");
  const title = document.createElement("h4");
  const copy = document.createElement("p");
  title.textContent = checkpoint.title;
  copy.textContent = checkpoint.text;
  item.append(title, copy);
  return item;
}

export function createUI(root, text, checkpoints, fishPositions) {
  const elements = {
    gameView: root.querySelector("[data-game-view]"),
    textView: root.querySelector("[data-text-view]"),
    stage: root.querySelector("[data-stage]"),
    cat: root.querySelector("[data-cat]"),
    scoreValue: root.querySelector("[data-score-value]"),
    progressBar: root.querySelector("[data-progress-bar]"),
    progressFill: root.querySelector("[data-progress-fill]"),
    progressCount: root.querySelector("[data-progress-count]"),
    liveStatus: root.querySelector("[data-live-status]"),
    popup: root.querySelector("[data-popup]"),
    popupTitle: root.querySelector("[data-popup-title]"),
    popupCopy: root.querySelector("[data-popup-copy]"),
    popupContinue: root.querySelector("[data-popup-continue]"),
    ending: root.querySelector("[data-ending]"),
    endingScore: root.querySelector("[data-ending-score]"),
    textToggle: root.querySelector("[data-text-toggle]"),
  };

  setText(root, "[data-story-kicker]", text.kicker);
  setText(root, "[data-story-heading]", text.heading);
  setText(root, "[data-story-intro]", text.intro);
  setText(root, "[data-score-label]", text.scoreLabel);
  setText(root, "[data-score-total]", `${text.scoreOf} ${fishPositions.length}`);
  setText(root, "[data-progress-label]", text.progressLabel);
  setText(root, "[data-instructions]", text.instructions);
  setText(root, "[data-text-heading]", text.textHeading);
  setText(root, "[data-text-intro]", text.textIntro);
  setText(root, "[data-popup-continue]", text.popupContinue);
  setText(root, "[data-ending-kicker]", text.endingKicker);
  setText(root, "[data-ending-title]", text.endingTitle);
  setText(root, "[data-ending-copy]", text.endingCopy);
  setText(root, "[data-ending-score-label]", text.endingScoreLabel);
  setText(root, "[data-github-link]", text.githubLink);
  setText(root, "[data-play-again]", text.playAgain);
  root.querySelector("[data-stage]").setAttribute("aria-label", text.stageAriaLabel);
  root.querySelector("[data-checkpoints]").setAttribute("aria-label", text.checkpointListAriaLabel);
  root.querySelector("[data-progress-bar]").setAttribute("aria-label", text.progressAriaLabel);
  root.querySelector("[data-move-left]").setAttribute("aria-label", text.moveLeftAriaLabel);
  root.querySelector("[data-move-right]").setAttribute("aria-label", text.moveRightAriaLabel);
  root.querySelector("[data-move-left]").textContent = text.moveLeft;
  root.querySelector("[data-move-right]").textContent = text.moveRight;
  root.querySelector("[data-cat]").textContent = text.catEmoji;
  root.querySelector("[data-github-link]").href = text.githubUrl;
  root.querySelector("[data-github-link]").setAttribute("aria-label", text.githubAriaLabel);

  const checkpointList = root.querySelector("[data-checkpoints]");
  checkpoints.forEach((checkpoint, index) => {
    checkpointList.append(createCheckpointItem(checkpoint, index, text));
  });

  const fishContainer = root.querySelector("[data-fish-container]");
  fishPositions.forEach((position, index) => {
    fishContainer.append(createFish(position, index, text.fishEmoji));
  });

  const textList = root.querySelector("[data-text-checkpoints]");
  checkpoints.forEach((checkpoint) => textList.append(createTextCheckpoint(checkpoint)));

  root.querySelector("[data-text-toggle]").textContent = text.skip;
  root.querySelector("[data-text-toggle]").setAttribute("aria-expanded", "false");
  root.hidden = false;

  function updateScore(score, announce = false) {
    elements.scoreValue.textContent = String(score);
    elements.progressCount.textContent = text.progressCount(score, fishPositions.length);
    elements.progressBar.setAttribute("aria-valuemax", String(fishPositions.length));
    elements.progressBar.setAttribute("aria-valuenow", String(score));
    elements.progressFill.style.width = `${(score / fishPositions.length) * 100}%`;
    if (announce) elements.liveStatus.textContent = text.progressCount(score, fishPositions.length);
  }

  function setPosition(position, direction, moving) {
    elements.cat.style.left = `${position}%`;
    elements.cat.style.transform = `translateX(-50%) scaleX(${direction < 0 ? -1 : 1})`;
    elements.cat.classList.toggle("is-moving", moving);
  }

  function collectFish(index) {
    const fish = root.querySelector(`[data-fish-id="${index}"]`);
    if (fish) fish.classList.add("is-collected");
  }

  function showCheckpoint(checkpoint, index) {
    setText(root, "[data-popup-step]", text.checkpointStep(index + 1, checkpoints.length));
    elements.popupTitle.textContent = checkpoint.title;
    elements.popupCopy.textContent = checkpoint.text;
    elements.liveStatus.textContent = text.checkpointStatus(checkpoint.title);
    elements.popup.showModal();
    elements.popupContinue.focus();
  }

  function setTextView(showText) {
    elements.gameView.hidden = showText;
    elements.textView.hidden = !showText;
    elements.textToggle.textContent = showText ? text.returnToGame : text.skip;
    elements.textToggle.setAttribute("aria-expanded", String(showText));
    if (showText) {
      root.querySelector("[data-text-heading]").focus();
    } else {
      elements.stage.focus();
    }
  }

  function showEnding(score) {
    elements.endingScore.textContent = text.endingScore(score, fishPositions.length);
    elements.gameView.hidden = true;
    elements.ending.hidden = false;
    elements.ending.focus();
  }

  function reset() {
    elements.ending.hidden = true;
    elements.textView.hidden = true;
    elements.gameView.hidden = false;
    elements.textToggle.textContent = text.skip;
    elements.textToggle.setAttribute("aria-expanded", "false");
    elements.popup.close();
    updateScore(0);
    root.querySelectorAll(".fira-fish").forEach((fish) => fish.classList.remove("is-collected"));
    elements.liveStatus.textContent = "";
    setPosition(4, 0, false);
    elements.stage.focus();
  }

  updateScore(0);

  root.querySelector("[data-text-toggle]").addEventListener("click", () => {
    setTextView(elements.textView.hidden);
  });

  return {
    elements,
    collectFish,
    reset,
    setPosition,
    showCheckpoint,
    showEnding,
    updateScore,
  };
}
