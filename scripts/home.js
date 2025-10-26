import { levels } from './data/levels.js';
import { formatTime, youWin } from './utils.js';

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
                levelStats ? (levelStats.roundPlayed >= 6 ? 'showed' : '') : ''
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
    if (score) {
      showScore(score);
    }
  }
});

function showScore(score) {
  let crownWin = '';
  let stillToGet;
  let nextCrown;
  const main = document.querySelector('main');
  const overlay = document.createElement('div');
  overlay.classList.add('overlay-score');
  if (score.roundPlayed === 6) {
    crownWin = 'Red';
    nextCrown = '';
  } else if (score.roundPlayed === 0) {
    crownWin = '';
    nextCrown = 'Green';
  } else if (score.roundPlayed >= 3) {
    crownWin = 'Gold';
    nextCrown = 'Red';
  } else if (score.roundPlayed >= 1) {
    crownWin = 'Green';
    nextCrown = 'Gold';
  } else {
    crownWin = '';
  }
  if (score.roundPlayed === 0) {
    stillToGet = 'one';
  } else if (score.roundPlayed === 1) {
    stillToGet = 'two';
  } else if (score.roundPlayed === 2) {
    stillToGet = 'one';
  } else if (score.roundPlayed === 3) {
    stillToGet = 'three';
  } else if (score.roundPlayed === 4) {
    stillToGet = 'two';
  } else if (score.roundPlayed === 5) {
    stillToGet = 'one';
  } else {
    stillToGet = '';
  }

  if (score.cardCount / 2 === score.matchedPairs) {
    if (
      score.roundPlayed === 1 ||
      score.roundPlayed === 3 ||
      score.roundPlayed === 6
    ) {
      youWin();
    }
  } else {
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
          <div class="say">You didn't finish!</div>


          <div class="cnmt">
          ${
            score.roundPlayed >= 6
              ? 'But you already finished this level. Try next one!'
              : `Complete the level ${score.id}  ${stillToGet} more time${
                  stillToGet === 'one' ? '' : 's'
                } and get a ${nextCrown} crown.`
          }
          </div>
        </div>



        <a href="game.html?lv=${
          score.roundPlayed >= 6 ? score.id + 1 : score.id
        }" class="bottom-overlay">
        Go again
         <svg
            class="goAgain"
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 16 16"
          >
            <path
              fill="#8b0000"
              d="M14.222 6.687a1.5 1.5 0 0 1 0 2.629l-10 5.499A1.5 1.5 0 0 1 2 13.5V2.502a1.5 1.5 0 0 1 2.223-1.314z"
            ></path>
          </svg>
        </a>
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

    const goAgainBtn = document.querySelector('.bottom-overlay');

    setTimeout(() => {
      document.querySelector('.score-overlay').classList.add('moving-overlay');
      setTimeout(() => {
        goAgainBtn.style.cssText = 'display: flex ';
        document.querySelector('.goAgain').style.cssText = `
          animation-delay: 2s ;
          `;
      }, 2500);
    }, 1000);
    return;
  }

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
          <div class="say">JUST LIKE THAT U LITTLE <br> BASTARD</div>

          <div class="score-stats">
            <div>All pairs found in ${formatTime(score.time) + 's'} ⏱</div>

            <div class="stats-mma" >
              <div>Misses: ${
                score.misses
              } <svg xmlns="http://www.w3.org/2000/svg" width="1.6em" height="1.6em" viewBox="0 0 28 28"><path fill="#8b0000" d="M3.098 11.348a3.75 3.75 0 0 0 0 5.303l8.25 8.25a3.75 3.75 0 0 0 5.303 0l8.25-8.25a3.75 3.75 0 0 0 0-5.303l-8.25-8.25a3.75 3.75 0 0 0-5.303 0zm1.061 4.243a2.25 2.25 0 0 1 0-3.182l8.25-8.25a2.25 2.25 0 0 1 3.182 0l8.25 8.25a2.25 2.25 0 0 1 0 3.182l-8.25 8.25a2.25 2.25 0 0 1-3.182 0zM10.78 9.72a.75.75 0 1 0-1.06 1.06L12.94 14l-3.22 3.22a.75.75 0 1 0 1.06 1.06L14 15.06l3.22 3.22a.75.75 0 1 0 1.06-1.06L15.06 14l3.22-3.22a.75.75 0 1 0-1.06-1.06L14 12.94z"></path></svg></div>
              <div>-&#160;Moves: ${
                score.moves
              } <svg xmlns="http://www.w3.org/2000/svg" width="1.3em" height="1.3em" viewBox="0 0 32 32"><path fill="#01305b" d="M30.47 13.71h-1.52v-1.52h-1.52v-1.52H25.9v4.57h-6.09v1.52h6.09v4.57h1.53v-1.52h1.52v-1.52h1.52v-1.53H32v-1.52h-1.53zM16.76 25.9v-6.09h-1.52v6.09h-4.58v1.53h1.53v1.52h1.52v1.53h1.53V32h1.52v-1.52h1.52v-1.53h1.53v-1.52h1.52V25.9zM15.24 0v1.52h-1.53v1.53h-1.52v1.52h-1.53V6.1h4.58v6.09h1.52V6.1h4.57V4.57h-1.52V3.05h-1.53V1.52h-1.52V0zM4.57 10.67v1.52H3.05v1.52H1.52v1.53H0v1.52h1.52v1.53h1.53v1.52h1.52v1.52h1.52v-4.57h6.1v-1.52h-6.1v-4.57z"></path></svg></div>
              <div>-&#160;Accuracy: ${
                score.accuracy
              }% <svg xmlns="http://www.w3.org/2000/svg" width="1.2em" height="1.2em" viewBox="0 0 16 16"><path fill="#1ce172" d="M4.358.877a8 8 0 0 1 4.47-.834a.75.75 0 0 1-.155 1.492a6.5 6.5 0 0 0-3.632.678l-.222.118A6.5 6.5 0 0 0 2.244 4.98l-.112.225a6.5 6.5 0 0 0 1.272 7.392l.18.174a6.5 6.5 0 0 0 3.314 1.636l.248.037a6.5 6.5 0 0 0 3.65-.576l.224-.112a6.5 6.5 0 0 0 3.445-6.43l.746-.077l.746-.078a8 8 0 0 1-4.24 7.913l-.276.138a8 8 0 0 1-4.492.709l-.306-.047a8 8 0 0 1-4.077-2.012l-.222-.214A8 8 0 0 1 .777 4.56l.139-.276a8 8 0 0 1 3.17-3.26zM12.22.22a.75.75 0 0 1 1.28.53V2.5h1.75l.112.01a.75.75 0 0 1 .491 1.186l-.073.085l-3 3a.75.75 0 0 1-.53.22h-.38a4 4 0 0 1 .11 1.404l-.044.305a4 4 0 0 1-2.982 3.175l-.303.062a4 4 0 0 1-2.111-.223l-.283-.123a4 4 0 0 1-1.597-1.4l-.16-.264a4 4 0 0 1-.477-2.371l.046-.306a4 4 0 0 1 .933-1.907l.213-.224a4 4 0 0 1 1.861-1.02l.076-.015a.75.75 0 0 1 .27 1.474l-.185.051a2.5 2.5 0 0 0-.978.587l-.133.139c-.3.338-.5.751-.583 1.192l-.029.192a2.5 2.5 0 0 0 .298 1.482l.1.165a2.5 2.5 0 0 0 .998.874l.177.078a2.5 2.5 0 0 0 1.32.14l.189-.04a2.5 2.5 0 0 0 1.864-1.984l.027-.19A2.5 2.5 0 0 0 10.29 7h-.23L8.53 8.53a.75.75 0 1 1-1.06-1.06L9 5.94V3.75c0-.199.079-.39.22-.53zm2.913 6.283a.75.75 0 0 1 .824.668l-1.492.155a.75.75 0 0 1 .668-.823M10.5 4.061V5.5h1.44l1.5-1.5H12V2.56z"></path></svg></div>
            </div>
          </div>

          <div class="crowns-get">
            <img class=" crw l3 ${
              score.roundPlayed ? (score.roundPlayed >= 6 ? 'showed ' : '') : ''
            }${score.roundPlayed === 6 ? 'crown-gained' : ''}
            " src="assets/images/crowns/red-3.png" alt="RED CROWN" />

            <img class=" crw l2 ${
              score.roundPlayed ? (score.roundPlayed >= 3 ? 'showed ' : '') : ''
            }${score.roundPlayed === 3 ? 'crown-gained' : ''}
            " src="assets/images/crowns/gold-2.png" alt="GOLD CROWN" />

            <img class=" crw l1  ${
              score.roundPlayed ? (score.roundPlayed >= 1 ? 'showed ' : '') : ''
            }${score.roundPlayed === 1 ? 'crown-gained' : ''}
            " src="assets/images/crowns/green-1.png"alt="GREEN CROWN" />
          </div>

          <div class="cnmt">
          ${
            score.roundPlayed > 6
              ? 'You already finished this level. Try next one!'
              : ` ${crownWin} crown! ${
                  score.roundPlayed === 6
                    ? `<br>Congratulations you just complete the level ${score.id}<br> Move to the next level!`
                    : `Complete the level ${score.id} ${stillToGet} more time${
                        stillToGet === 'one' ? '' : 's'
                      } <br>and get a ${nextCrown} crown.`
                }`
          }
          </div>
        </div>

        <a href="game.html?lv=${
          score.roundPlayed >= 6 ? score.id + 1 : score.id
        }" class="bottom-overlay">
        Go again
         <svg
            class="goAgain"
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 16 16"
          >
            <path
              fill="#8b0000"
              d="M14.222 6.687a1.5 1.5 0 0 1 0 2.629l-10 5.499A1.5 1.5 0 0 1 2 13.5V2.502a1.5 1.5 0 0 1 2.223-1.314z"
            ></path>
          </svg>
        </a>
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

  const goAgainBtn = document.querySelector('.bottom-overlay');

  setTimeout(() => {
    document.querySelector('.score-overlay').classList.add('moving-overlay');
    setTimeout(() => {
      goAgainBtn.style.cssText = 'display: flex ';
      document.querySelector('.goAgain').style.cssText = `
        animation-delay: 2s ;
        `;
    }, 2500);
  }, 1000);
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
  if (lvl.roundPlayed >= 6) {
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
document.querySelector('.time-bs span').textContent = formatTime(
  bestScore.time
);
document.querySelector('.moves-bs span').textContent = bestScore.moves;
document.querySelector('.misses-bs span').textContent = bestScore.misses;
