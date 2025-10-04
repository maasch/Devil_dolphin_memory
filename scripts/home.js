import { levels } from './data/levels.js';

levels.forEach((level, index) => {
  const levelsCnt = document.querySelector('.games');
  const levelCnt = document.createElement('a');
  levelCnt.href = `game.html?lv=${level.id}`;
  levelCnt.classList.add('game');
  levelCnt.style = `animation-delay: ${index * 0.1}s;`;
  console.log(index);
  levelCnt.innerHTML = `
          <div class="info">
            <div class = "num">${level.id}</div>
            <div class="tt-cnt" >
              <div class="title"> <span>${level.cardCount}</span>&nbsp; CARDS - FREE PLAY</div>
              <div class="pairs">${level.pairs} PAIRS</div>
            </div>
          </div>

          <div class="levNstr-cnt">
          <div class="crowns">
            <div class="crowns-cnt">
              <img class="crown l3" src="assets/images/crowns/red-3.png" alt="Red" />
              <img class="crown l2" src="assets/images/crowns/gold-2.png" alt="Gold" />
              <img class="crown l1" src="assets/images/crowns/green-1.png" alt="Green" />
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
