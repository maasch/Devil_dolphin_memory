import { levels } from './data/levels.js';
import { formatTime } from './utils.js';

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

levels.forEach((level, index) => {
  const levelStats = levelsStats.find((lvl) => lvl.id === level.id) || null;
  const levelsCnt = document.querySelector('.games');
  const levelCnt = document.createElement('a');
  levelCnt.href = `game.html?lv=${level.id}`;
  levelCnt.classList.add('game');
  levelCnt.style = `animation-delay: ${index * 0.1}s;`;
  levelCnt.innerHTML = `
          <div class="info">
            <div class = "num">${level.id}</div>
            <div class="tt-cnt" >
              <div class="title"> <span>${
                level.cardCount
              }</span>&nbsp; CARDS - ${level.mode}</div>
              <div class="pairs">${level.pairs} PAIRS</div>
            </div>
          </div>

          <div class="levNstr-cnt">
          <div class="crowns">
            <div class="crowns-cnt">
              <img class="crown l3 ${
                levelStats ? (levelStats.roundPlayed === 6 ? 'showed' : '') : ''
              }" src="assets/images/crowns/red-3.png" alt="Red" />


              <img class="crown l2 ${
                levelStats ? (levelStats.roundPlayed >= 3 ? 'showed' : '') : ''
              }" src="assets/images/crowns/gold-2.png" alt="Gold" />


              <img class="crown l1 ${
                levelStats ? (levelStats.roundPlayed >= 1 ? 'showed' : '') : ''
              }" src="assets/images/crowns/green-1.png" alt="Green" />
            </div>
          </div>

          <svg
            class="start"
            xmlns="http://www.w3.org/2000/svg"
            width="2.875em"
            height="2.875em"
            viewBox="0 0 16 16"
          >
            <path
              fill="#ff0000"
              d="M14.222 6.687a1.5 1.5 0 0 1 0 2.629l-10 5.499A1.5 1.5 0 0 1 2 13.5V2.502a1.5 1.5 0 0 1 2.223-1.314z"
            ></path>
          </svg>
          </div>
        `;

  levelsCnt.appendChild(levelCnt);
});

document.addEventListener('DOMContentLoaded', () => {
  const searchParams = new URLSearchParams(window.location.search);
  if (searchParams.get('vp') === 'score') {
    const score = JSON.parse(localStorage.getItem('lastScore'));
    score;
    if (score) {
      showScore(score);
    }
  }
});

function showScore(score) {
  const main = document.querySelector('main');
  const overlay = document.createElement('div');
  overlay.classList.add('overlay-score');
  overlay.innerHTML = `
      <div class="score-overlay">
        <div class="top-overlay">
          <svg
            class="done-icon"
            xmlns="http://www.w3.org/2000/svg"
            width="2em"
            height="2em"
            viewBox="0 0 24 24"
          >
            <path
              fill="#8b0000"
              stroke="#8b0000"
              strokeLinecap="round"
              strokeWidth="{2}"
              d="M19.548 7.267a2 2 0 1 0-3.096-2.533L8.666 14.25L6.2 12.4a2 2 0 0 0-2.4 3.2l3.233 2.425a3 3 0 0 0 4.122-.5z"
            ></path>
          </svg>
          <div class="level-info">
            <div class="level">LEVEL <span>${score.id}</span></div>

            <div class="info-scr">
                      <span>${score.cardCount}</span> CARDS - ${
    score.mode
  } (<span>${score.pairs}</span>pairs)
            </div>
          </div>
          <button id="close-score" >X</button>
        </div>

        <div class="stats-content">
          <div class="say">JUST LIKE THAT U LITTLE BASTARD</div>

          <div class="score-stats">
            All card pairs were found with ${score.misses} misses in ${
    score.moves
  } moves and ${score.accuracy}%
            accuracy! in ${formatTime(score.time) + 's'}
          </div>

          <div class="crowns-get">
            <img src="assets/images/crowns/red-3.png" alt="RED CROWN" />
            <img src="assets/images/crowns/gold-2.png" alt="GOLD CROWN" />
            <img
              id="crown-gain"
              src="assets/images/crowns/green-1.png"
              alt="GREEN CROWN"
            />
          </div>

          <div class="cnmt">
            Green crown! Complete the level ${
              score.id
            } tow more times and get a Gold
            crown.
          </div>
        </div>

        <a href="game.html?lv=${score.id}" class="bottom-overlay">Go again</a>
      </div>
  `;

  main.appendChild(overlay);

  overlay.querySelector('#close-score').addEventListener('click', () => {
    main.removeChild(overlay);
    // Optional: clean the flag in URL
    const url = new URL(window.location.href);
    url.searchParams.delete('vp');
    history.replaceState({}, '', url);
  });
}
// Calculate overall statistics for accuracy
// Now we can use the accumulated stats from levelsStats OR fall back to allMoves/allPairs
let totalMatchedPairs = 0;
let totalMoves = 0;
let totalMisses = 0;
let redCrowns = 0;
let goldCrowns = 0;
let greenCrowns = 0;

levelsStats.forEach((lvl) => {
  totalMatchedPairs += lvl.matchedPairs || 0;
  totalMoves += lvl.moves || 0;
  totalMisses += lvl.misses || 0;
  if (lvl.roundPlayed > 1 || lvl.roundPlayed === 1) {
    greenCrowns++;
  }
  if (lvl.roundPlayed > 3 || lvl.roundPlayed === 3) {
    goldCrowns++;
  }
  if (lvl.roundPlayed === 6) {
    redCrowns++;
  }
});
// Calculate overall accuracy using the accumulated stats
const overallAccuracy =
  totalMoves > 0 ? Math.floor((totalMatchedPairs / (totalMoves / 2)) * 100) : 0;
document.querySelector('#overall-accuracy').textContent = `${overallAccuracy}%`;
document.querySelector('#red-crowns').textContent = redCrowns;
document.querySelector('#gold-crowns').textContent = goldCrowns;
document.querySelector('#green-crowns').textContent = greenCrowns;

let bestScore = JSON.parse(localStorage.getItem('bestScore')) || {
  cards: 0,
  time: 0,
  moves: 0,
  misses: 0,
};
document.querySelector('.cards-bs span').textContent = bestScore.cards;
document.querySelector('.time-bs span').textContent = bestScore.time;
document.querySelector('.moves-bs span').textContent = bestScore.moves;
document.querySelector('.misses-bs span').textContent = bestScore.misses;
