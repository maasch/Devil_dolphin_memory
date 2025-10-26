import { cardsImages as pics } from './data/cards_images.js';
import { levels } from './data/levels.js';
import { formatTime, saveToLocalStorage, shuffle } from './utils.js';
function getLevelFromURL() {
  const params = new URLSearchParams(window.location.search);
  const levelId = parseInt(params.get('lv')) || 1;
  return levels.find((l) => l.id === levelId) || levels[0];
}

const level = getLevelFromURL();

// Initialize levelsStats as direct array
let levelsStats;
try {
  const storedLevelsData = localStorage.getItem('levelsStats');
  levelsStats = storedLevelsData ? JSON.parse(storedLevelsData) : [];
  // Ensure it's an array
  if (!Array.isArray(levelsStats)) {
    levelsStats = [];
  }
} catch (error) {
  console.warn('Error parsing levelsStats from localStorage:', error);
  levelsStats = [];
}

// Initialize lastScore as direct object
let lastScore;
try {
  const storedScoreData = localStorage.getItem('lastScore');
  lastScore = storedScoreData ? JSON.parse(storedScoreData) : {};
  // Ensure it's an object
  if (
    typeof lastScore !== 'object' ||
    lastScore === null ||
    Array.isArray(lastScore)
  ) {
    lastScore = {};
  }
} catch (error) {
  console.warn('Error parsing lastScore from localStorage:', error);
  lastScore = {};
}

// Initialize bestScore as direct object
let bestScore = JSON.parse(localStorage.getItem('bestScore')) || {
  cards: 0,
  time: 0,
  moves: 0,
  misses: 0,
};

// Memory Card Game Class
class MemoryCardGame {
  // Class fields - static values that don't change
  cards = [];
  flippedCards = [];
  matchedPairs = 0;
  moves = 0;
  misses = 0;

  constructor(levelConfig) {
    // Constructor - values that need DOM access or calculations
    this.level = levelConfig;
    this.images = this.getImagesForLevel();
    this.totalPairs = levelConfig.pairs;
    this.gameContainer = document.querySelector('.cards-cnt');
    this.scoreElement = {
      moves: document.getElementById('moves'),
      pairs: document.getElementById('pairs'),
      cancel: document.getElementById('cancel-btn'),
      misses: document.getElementById('misses'),
      accuracy: document.getElementById('accuracy'),
      time: document.getElementById('time'),
    };
    this.accuracy = 0;
    this.time = 0;
    this.previewDuration = Math.min(
      6000,
      1500 + levelConfig.gridSize.cols * levelConfig.gridSize.rows * 150
    );
  }

  static create(levelConfig) {
    const game = new MemoryCardGame(levelConfig);
    game.init();
    return game;
  }
  // Initialize the game
  init() {
    this.restScore();
    setTimeout(() => {
      this.startTime();
    }, this.previewDuration);
    this.setupGrid();
    this.createCards();
    this.renderCards();
    this.addEventListeners();
  }

  // Get images for current level, cycling through available images
  getImagesForLevel() {
    const images = [];
    for (let i = 0; i < this.level.pairs; i++) {
      images.push(pics[i]);
    }
    return images;
  }

  startTime() {
    this.intervalId = setInterval(() => {
      this.time++;
      this.scoreElement.time.textContent = formatTime(this.time) + 's';
    }, 1000);
  }

  // Setup grid based on level configuration
  setupGrid() {
    this.gameContainer.style.setProperty('--cols', this.level.gridSize.cols);
    this.gameContainer.style.setProperty('--rows', this.level.gridSize.rows);
    const totalPairsElement = document.getElementById('totalPairs');
    totalPairsElement.textContent = this.level.pairs;
    const gameTitleElement = document.querySelector('.game-title');
    gameTitleElement.innerHTML = `Level ${this.level.id} &nbsp;.&nbsp; ${this.level.cardCount} cards - ${this.level.mode}`;
  }

  // Create card objects
  createCards() {
    // Create pairs
    const cardData = [];
    this.images.forEach((image, index) => {
      cardData.push(
        { id: index * 2, image, pairId: index },
        { id: index * 2 + 1, image, pairId: index }
      );
    });

    // Shuffle the cards
    const shuffledCards = shuffle(cardData);

    this.cards = shuffledCards.map((cardData) => ({
      ...cardData,
      element: null,
      isFlipped: false,
      isMatched: false,
    }));
  }

  // Render cards to DOM
  renderCards() {
    // Preserve fullscreen button and timer elements
    const fullscreenBtn = this.gameContainer.querySelector('.fullscreen-btn');
    const timer = this.gameContainer.querySelector('.time');

    // Clear previous content
    this.gameContainer.innerHTML = '';

    // Re-add preserved elements if they exist
    if (fullscreenBtn) {
      this.gameContainer.appendChild(fullscreenBtn);
    }
    if (timer) {
      this.gameContainer.appendChild(timer);
    }

    // Create card elements directly with flexbox
    this.cards.forEach((card) => {
      const cardElement = document.createElement('div');
      cardElement.className = 'card hidden';
      cardElement.dataset.cardId = card.id;
      cardElement.dataset.image = card.image;
      this.gameContainer.appendChild(cardElement);
      card.element = cardElement;
      this.flipCard(card);
      setTimeout(() => {
        this.hideCard(card);
      }, this.previewDuration);
    });
  }

  // Add event listeners
  addEventListeners() {
    this.gameContainer.addEventListener('click', (e) => {
      if (e.target.classList.contains('card')) {
        this.handleCardClick(e.target);
      }
    });

    this.scoreElement.cancel.addEventListener('click', () => {
      cancelGame({
        matchedPairs: this.matchedPairs,
        moves: this.moves,
        misses: this.misses,
        accuracy: this.accuracy,
        time: this.time,
      });
      this.showScoreView();
    });
  }

  // Handle card click
  handleCardClick(cardElement) {
    const cardId = parseInt(cardElement.dataset.cardId);
    const card = this.cards.find((c) => c.id === cardId);

    // Don't allow clicking if card is already flipped or matched
    if (card.isFlipped || card.isMatched || this.flippedCards.length >= 2) {
      return;
    }
    this.flipCard(card);
    this.flippedCards.push(card);
    this.moves++;
    this.accuracy =
      this.moves === 0
        ? 0
        : Math.floor((this.matchedPairs / (this.moves / 2)) * 100);
    this.scoreElement.accuracy.textContent = this.accuracy;

    // Update moves display
    this.scoreElement.moves.textContent = this.moves;

    // Check for match when two cards are flipped
    if (this.flippedCards.length === 2) {
      setTimeout(() => {
        this.checkForMatch();
      }, 1000);
    }
  }

  // Flip a card
  flipCard(card) {
    card.isFlipped = true;
    card.element.classList.remove('hidden');
    card.element.classList.add('flipped');

    // Set background image after half flip (when card is at 90deg)
    setTimeout(() => {
      card.element.style.background = `url('${card.image}'), black`;
      card.element.style.backgroundPosition = 'center';
      card.element.style.backgroundClip = 'content-box';
      card.element.style.backgroundSize = '35% auto, cover';
      card.element.style.backgroundRepeat = 'no-repeat';
    }, 300); // Half of 600ms animation
  }

  // Hide a card
  hideCard(card) {
    card.isFlipped = false;
    card.element.classList.remove('flipped');
    card.element.classList.add('return');

    // Remove background image at half of return animation
    setTimeout(() => {
      card.element.style.background = '';
    }, 300);

    // Clean up classes after animation completes
    setTimeout(() => {
      card.element.classList.remove('return');
      card.element.classList.add('hidden');
    }, 600);
  }

  // Check if flipped cards match
  checkForMatch() {
    const [card1, card2] = this.flippedCards;

    if (card1.pairId === card2.pairId) {
      // Match found
      card1.isMatched = true;
      card2.isMatched = true;
      card1.element.classList.add('matched');
      card2.element.classList.add('matched');
      this.matchedPairs++;
      this.accuracy =
        this.moves === 0
          ? 0
          : Math.floor((this.matchedPairs / (this.moves / 2)) * 100);
      this.scoreElement.accuracy.textContent = this.accuracy;

      this.scoreElement.pairs.textContent = this.matchedPairs;

      // Check if game is complete
      if (this.matchedPairs === this.totalPairs) {
        setTimeout(() => {
          this.gameComplete();
        }, 500);
      }
    } else {
      // No match, flip cards back
      setTimeout(() => {
        this.misses++;
        this.scoreElement.misses.textContent = this.misses;
        this.hideCard(card1);
        this.hideCard(card2);
      }, 800);
    }

    this.flippedCards = [];
  }

  // Game complete
  gameComplete() {
    clearInterval(this.intervalId);

    // Check if this level already exists in levelsStats
    const existingLevelIndex = levelsStats.findIndex(
      (item) => item.id === level.id
    );

    let currentRoundPlayed;

    if (existingLevelIndex !== -1) {
      // Level exists, increment roundPlayed (max 6)
      currentRoundPlayed = levelsStats[existingLevelIndex].roundPlayed;
      currentRoundPlayed++;

      // ACCUMULATE stats instead of overwriting
      const existingStats = levelsStats[existingLevelIndex];
      levelsStats[existingLevelIndex] = Object.assign(
        levelsStats[existingLevelIndex],
        {
          roundPlayed: currentRoundPlayed,
          matchedPairs: existingStats.matchedPairs + this.matchedPairs, // ACCUMULATE
          moves: existingStats.moves + this.moves, // ACCUMULATE
          misses: existingStats.misses + this.misses, // ACCUMULATE
          accuracy: this.accuracy, // Keep current game's accuracy
          time: this.time, // Keep current game's time
        }
      );
    } else {
      // Level doesn't exist yet - first time completing this level
      currentRoundPlayed = 1;

      // Create level stats with game completion data
      const levelStats = Object.assign({}, level, {
        roundPlayed: currentRoundPlayed,
        matchedPairs: this.matchedPairs,
        moves: this.moves,
        misses: this.misses,
        accuracy: this.accuracy,
        time: this.time,
      });

      levelsStats.push(levelStats);
    }

    // Always update lastScore with current game results and correct roundPlayed
    lastScore = Object.assign({}, level, {
      roundPlayed: currentRoundPlayed,
      matchedPairs: this.matchedPairs,
      moves: this.moves,
      misses: this.misses,
      accuracy: this.accuracy,
      time: this.time,
    });

    // Check if this is a new best score
    let isNewBest = false;

    if (level.cardCount > bestScore.cards) {
      // Higher card count = automatically better
      isNewBest = true;
    } else if (level.cardCount === bestScore.cards) {
      // Same card count, check performance metrics
      if (this.moves < bestScore.moves) {
        // Fewer moves = better
        isNewBest = true;
      } else if (this.moves === bestScore.moves) {
        if (this.misses < bestScore.misses) {
          // Same moves, fewer misses = better
          isNewBest = true;
        } else if (this.misses === bestScore.misses) {
          if (this.time < bestScore.time) {
            // Same moves and misses, faster time = better
            isNewBest = true;
          }
        }
      }
    }

    if (isNewBest) {
      bestScore = {
        cards: level.cardCount,
        moves: this.moves,
        misses: this.misses,
        time: this.time,
      };
    }
    saveToLocalStorage(bestScore, 'bestScore');
    saveToLocalStorage(levelsStats, 'levelsStats');
    saveToLocalStorage(lastScore, 'lastScore');
    this.showScoreView();
  }

  showScoreView() {
    setTimeout(() => {
      // Navigate to home page with score parameter to trigger overlay
      window.location.href = 'index.html?vp=score';
    }, 500);
  }

  restScore() {
    this.matchedPairs = 0;
    this.moves = 0;
    this.misses = 0;
    this.accuracy = 0;
    this.time = 0;
    this.flippedCards = [];
    this.scoreElement.moves.textContent = '0';
    this.scoreElement.misses.textContent = '0';
    this.scoreElement.pairs.textContent = '0';
    this.scoreElement.accuracy.textContent = '0';
    this.scoreElement.time.textContent = formatTime(this.time) + 's';
  }
}

// Fullscreen toggle functionality
const fullscreenBtn = document.querySelector('.fullscreen-btn');

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const gameInstance = MemoryCardGame.create(level);
  const cardsContainer = document.querySelector('.cards-cnt');
  const timer = document.querySelector('.time');

  // Ensure all elements exist before manipulating DOM
  if (cardsContainer && timer && fullscreenBtn) {
    // Get the first card element after cards are created
    const firstCard = cardsContainer.querySelector('.card');

    if (firstCard) {
      // Insert fullscreen button before the first card
      cardsContainer.insertBefore(fullscreenBtn, firstCard);
      // Insert timer before the fullscreen button
      cardsContainer.insertBefore(timer, fullscreenBtn);
    } else {
      // If no cards exist, append to container
      cardsContainer.appendChild(fullscreenBtn);
      cardsContainer.appendChild(timer);
    }
  }

  updateButton(); // Set initial button state

  // Handle browser back button with popstate
  history.pushState(null, null, window.location.href);

  window.addEventListener('popstate', (event) => {
    // Only ask for confirmation if the game has started
    if (gameInstance && gameInstance.moves > 0) {
      // save the current game state and navigate to home with score
      cancelGame({
        matchedPairs: gameInstance.matchedPairs,
        moves: gameInstance.moves,
        misses: gameInstance.misses,
        accuracy: gameInstance.accuracy,
        time: gameInstance.time,
      });

      // Navigate to home page with score parameter
      window.location.href = 'index.html?vp=score';
    } else {
      // Game hasn't started - allow navigation without confirmation
      window.location.href = 'index.html';
    }
  });
});

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    // Enter fullscreen
    document.documentElement.requestFullscreen().catch((err) => {
      console.error(`Error attempting to enable fullscreen: ${err.message}`);
    });
  } else {
    // Exit fullscreen
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }
}

// Update button text when fullscreen state changes
function updateButton() {
  const header = document.querySelector('header');
  if (document.fullscreenElement) {
    header.style = 'display: none;';
    document.body.style.cssText = `
    padding-block-start: 10px;`;
    fullscreenBtn.innerHTML = `
     <svg
          class="exitFullcreen"
          xmlns="http://www.w3.org/2000/svg"
          width="2em"
          height="2em"
          viewBox="0 0 24 24"
        >
          <g fill="none">
            <path
              d="M24 0v24H0V0zM12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.019-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"
            ></path>
            <path
              fill="#e50000"
              d="M11 12a1 1 0 0 1 .993.883L12 13v5a1 1 0 0 1-1.993.117L10 18v-2.586l-5.293 5.293a1 1 0 0 1-1.497-1.32l.083-.094L8.586 14H6a1 1 0 0 1-.117-1.993L6 12zm8.293-8.707a1 1 0 0 1 1.497 1.32l-.083.094L15.414 10H18a1 1 0 0 1 .117 1.993L18 12h-5a1 1 0 0 1-.993-.883L12 11V6a1 1 0 0 1 1.993-.117L14 6v2.586z"
            ></path>
          </g>
        </svg>
    `;
  } else {
    header.style = 'display:intial;';
    document.body.style.cssText = `
    padding-block-start: 91.3px;`;
    fullscreenBtn.innerHTML = `
    <svg
          class="fullscreen"
          xmlns="http://www.w3.org/2000/svg"
          width="2em"
          height="2em"
          viewBox="0 0 24 24"
        >
          <g fill="none">
            <path
              d="M24 0v24H0V0zM12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.019-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"
            ></path>
            <path
              fill="#e50000"
              d="M9.793 12.793a1 1 0 0 1 1.497 1.32l-.083.094L6.414 19H9a1 1 0 0 1 .117 1.993L9 21H4a1 1 0 0 1-.993-.883L3 20v-5a1 1 0 0 1 1.993-.117L5 15v2.586zM20 3a1 1 0 0 1 .993.883L21 4v5a1 1 0 0 1-1.993.117L19 9V6.414l-4.793 4.793a1 1 0 0 1-1.497-1.32l.083-.094L17.586 5H15a1 1 0 0 1-.117-1.993L15 3z"
            ></path>
          </g>
        </svg>
    `;
  }
}

// When the user cancel the game
function cancelGame(score) {
  const existingLevelIndex = levelsStats.findIndex(
    (item) => item.id === level.id
  );

  let currentRoundPlayed;

  if (existingLevelIndex !== -1) {
    // Level exists, increment roundPlayed (max 6)
    currentRoundPlayed = levelsStats[existingLevelIndex].roundPlayed;
    lastScore = Object.assign({}, level, {
      roundPlayed: currentRoundPlayed,
      matchedPairs: score.matchedPairs,
      moves: score.moves,
      misses: score.misses,
      accuracy: score.accuracy,
      time: score.time,
    });
  } else {
    currentRoundPlayed = 0;
    lastScore = Object.assign({}, level, {
      roundPlayed: currentRoundPlayed,
      matchedPairs: score.matchedPairs,
      moves: score.moves,
      misses: score.misses,
      accuracy: score.accuracy,
      time: score.time,
    });
  }

  saveToLocalStorage(lastScore, 'lastScore');
}
// Add event listeners
fullscreenBtn.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', updateButton);
