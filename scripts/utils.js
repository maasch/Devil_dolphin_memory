import confetti from 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.4.0/dist/confetti.module.mjs';
export function formatTime(seconds) {
  seconds = Math.min(seconds, 3599);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs
    .toString()
    .padStart(2, '0')}`;
}

// Shuffle array utility
export function shuffle(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

//You win sounds play
export function youWin() {
  const youWinSound = new Audio('/assets/sounds/You win! Demonic Voice.mp3');
  const playBackSound = new Audio(
    '/assets/sounds/Scary Violin Sound Effect.mp3'
  );

  youWinSound.play().catch(() => {});
  playBackSound.play().catch(() => {});
  makeItRain();
}

//confetti animation
function makeItRain() {
  var end = Date.now() + 2 * 1000;

  // go Buckeyes!
  var colors = ['#8b0000', '#ffffff', '#000000'];

  function frame() {
    confetti({
      particleCount: 3,
      angle: 0,
      spread: 150,
      origin: { x: 0, y: 0 },
      colors: colors,
    });
    confetti({
      particleCount: 3,
      angle: 180,
      spread: 150,
      origin: { x: 0.8, y: 0 },
      colors: colors,
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }
  frame();
}

// save to loga  save to LocalStorage
export function saveToLocalStorage(thiss, inn) {
  try {
    localStorage.setItem(inn, JSON.stringify(thiss));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}
