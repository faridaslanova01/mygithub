import { checkpoints, fishPositions, gameText } from "./data.js";
import { createUI } from "./ui.js";

const root = document.querySelector("[data-fira-story]");

if (root) {
  const ui = createUI(root, gameText, checkpoints, fishPositions);
  const state = {
    position: 4,
    direction: 0,
    score: 0,
    visited: new Set(),
    collectedFish: new Set(),
    paused: false,
    textView: false,
    ended: false,
    lastFrame: 0,
  };
  const speed = 16;
  const walkLeft = root.querySelector("[data-move-left]");
  const walkRight = root.querySelector("[data-move-right]");
  let pointerDirection = 0;

  function setDirection(direction) {
    state.direction = direction;
    ui.setPosition(state.position, direction, direction !== 0);
  }

  function moveBy(amount) {
    if (state.paused || state.textView || state.ended) return;
    const previousPosition = state.position;
    state.position = Math.max(4, Math.min(97, state.position + amount));
    checkCrossings(previousPosition, state.position);
    ui.setPosition(state.position, state.direction, state.direction !== 0);
  }

  function checkCrossings(previousPosition, nextPosition) {
    fishPositions.forEach((position, index) => {
      const crossed = Math.min(previousPosition, nextPosition) <= position
        && Math.max(previousPosition, nextPosition) >= position;
      if (crossed && !state.collectedFish.has(index)) {
        state.collectedFish.add(index);
        state.score += 1;
        ui.collectFish(index);
        ui.updateScore(state.score, true);
      }
    });

    const nextCheckpoint = checkpoints.find((checkpoint) => !state.visited.has(checkpoint.id));
    if (nextCheckpoint) {
      const crossed = (previousPosition <= nextCheckpoint.position && nextPosition >= nextCheckpoint.position)
        || (previousPosition >= nextCheckpoint.position && nextPosition <= nextCheckpoint.position);
      if (crossed) {
        state.position = nextCheckpoint.position;
        state.visited.add(nextCheckpoint.id);
        setDirection(0);
        state.paused = true;
        ui.setPosition(state.position, 0, false);
        ui.showCheckpoint(nextCheckpoint, checkpoints.indexOf(nextCheckpoint));
        return;
      }
    }

    if (state.visited.size === checkpoints.length && nextPosition >= 97) {
      state.position = 97;
      state.ended = true;
      setDirection(0);
      ui.setPosition(state.position, 0, false);
      ui.showEnding(state.score);
    }
  }

  function frame(timestamp) {
    if (state.lastFrame === 0) state.lastFrame = timestamp;
    const elapsed = Math.min((timestamp - state.lastFrame) / 1000, 0.05);
    state.lastFrame = timestamp;

    if (!state.paused && !state.textView && !state.ended && state.direction !== 0) {
      const previousPosition = state.position;
      state.position = Math.max(4, Math.min(97, state.position + state.direction * speed * elapsed));
      checkCrossings(previousPosition, state.position);
      ui.setPosition(state.position, state.direction, state.direction !== 0);
    }

    window.requestAnimationFrame(frame);
  }

  function bindWalkButton(button, direction) {
    button.addEventListener("pointerdown", (event) => {
      if (state.paused || state.textView || state.ended) return;
      event.preventDefault();
      pointerDirection = direction;
      button.setPointerCapture(event.pointerId);
      setDirection(direction);
      moveBy(direction * 3);
      if (state.paused || state.ended) {
        pointerDirection = 0;
        setDirection(0);
      }
    });

    const stopWalking = () => {
      if (pointerDirection !== direction) return;
      pointerDirection = 0;
      setDirection(0);
    };

    button.addEventListener("pointerup", stopWalking);
    button.addEventListener("pointercancel", stopWalking);
    button.addEventListener("lostpointercapture", stopWalking);
    button.addEventListener("click", (event) => {
      if (event.detail === 0) moveBy(direction * 3);
    });
  }

  bindWalkButton(walkLeft, -1);
  bindWalkButton(walkRight, 1);

  root.addEventListener("keydown", (event) => {
    if (state.paused || state.textView || state.ended) return;
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
      event.preventDefault();
      setDirection(-1);
    } else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
      event.preventDefault();
      setDirection(1);
    }
  });

  window.addEventListener("keyup", (event) => {
    if ((event.key === "ArrowLeft" || event.key.toLowerCase() === "a") && state.direction < 0) {
      setDirection(0);
    } else if ((event.key === "ArrowRight" || event.key.toLowerCase() === "d") && state.direction > 0) {
      setDirection(0);
    }
  });

  window.addEventListener("blur", () => {
    pointerDirection = 0;
    setDirection(0);
  });

  ui.elements.popup.addEventListener("close", () => {
    state.paused = false;
    ui.elements.stage.focus();
  });

  ui.elements.popupContinue.addEventListener("click", () => {
    ui.elements.popup.close();
  });

  ui.elements.ending.addEventListener("click", (event) => {
    if (event.target.closest("[data-play-again]")) {
      state.position = 4;
      state.direction = 0;
      state.score = 0;
      state.visited.clear();
      state.collectedFish.clear();
      state.paused = false;
      state.textView = false;
      state.ended = false;
      state.lastFrame = 0;
      ui.reset();
    }
  });

  root.querySelector("[data-text-toggle]").addEventListener("click", () => {
    state.textView = !state.textView;
    state.direction = 0;
    ui.setPosition(state.position, 0, false);
  });

  window.requestAnimationFrame(frame);
}
