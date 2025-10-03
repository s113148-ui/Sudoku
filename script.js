const gameBoard = document.getElementById('game-board');
const newGameBtn = document.getElementById('new-game-btn');
const winModal = document.getElementById('win-modal');
const closeModalBtn = document.querySelector('.close-button');
const playAgainBtn = document.getElementById('play-again-btn');
const mistakesCounter = document.getElementById('mistakes-counter');
const gameOverModal = document.getElementById('game-over-modal');
const tryAgainBtn = document.getElementById('try-again-btn');

let board = [];
let solution = [];
let mistakes = 0;
let mistakenCells = [];

class SudokuGenerator {
    constructor() {
        this.board = Array(9).fill(0).map(() => Array(9).fill(0));
    }

    generate() {
        this.fill(0, 0);
        const newSolution = JSON.parse(JSON.stringify(this.board)); // Deep copy
        this.createPuzzle();
        return { board: this.board, solution: newSolution };
    }

    fill(row, col) {
        if (row === 9) {
            return true; // Board is filled
        }

        const nextRow = col === 8 ? row + 1 : row;
        const nextCol = col === 8 ? 0 : col + 1;

        const numbers = this.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);

        for (const num of numbers) {
            if (this.isValid(row, col, num)) {
                this.board[row][col] = num;
                if (this.fill(nextRow, nextCol)) {
                    return true;
                }
                this.board[row][col] = 0; // Backtrack
            }
        }

        return false;
    }

    isValid(row, col, num) {
        // Check row
        for (let i = 0; i < 9; i++) {
            if (this.board[row][i] === num) {
                return false;
            }
        }

        // Check column
        for (let i = 0; i < 9; i++) {
            if (this.board[i][col] === num) {
                return false;
            }
        }

        // Check 3x3 subgrid
        const startRow = Math.floor(row / 3) * 3;
        const startCol = Math.floor(col / 3) * 3;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (this.board[startRow + i][startCol + j] === num) {
                    return false;
                }
            }
        }

        return true;
    }

    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    createPuzzle(difficulty = 40) { // difficulty is number of empty cells
        let removed = 0;
        while (removed < difficulty) {
            const row = Math.floor(Math.random() * 9);
            const col = Math.floor(Math.random() * 9);
            if (this.board[row][col] !== 0) {
                this.board[row][col] = 0;
                removed++;
            }
        }
    }
}

function generatePuzzle() {
    mistakes = 0;
    mistakenCells = [];
    mistakesCounter.textContent = mistakes;

    const generator = new SudokuGenerator();
    const newPuzzle = generator.generate();
    board = newPuzzle.board;
    solution = newPuzzle.solution;

    renderBoard();
}

function renderBoard() {
    gameBoard.innerHTML = '';
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            const cell = document.createElement('input');
            cell.classList.add('cell');
            cell.dataset.row = i;
            cell.dataset.col = j;
            if (board[i][j] !== 0) {
                cell.value = board[i][j];
                cell.classList.add('fixed');
                cell.disabled = true;
            } else {
                cell.addEventListener('input', handleInput);
            }
            gameBoard.appendChild(cell);
        }
    }
}

function handleInput(e) {
    const row = e.target.dataset.row;
    const col = e.target.dataset.col;
    const value = parseInt(e.target.value);

    e.target.classList.remove('correct', 'incorrect');

    if (value && !isNaN(value)) {
        if (solution[row][col] === value) {
            e.target.classList.add('correct');
            board[row][col] = value;
            if (isComplete()) {
                showWinModal();
            }
        } else {
            e.target.classList.add('incorrect');
            const cellId = `${row}-${col}`;
            if (!mistakenCells.includes(cellId)) {
                mistakenCells.push(cellId);
                mistakes++;
                mistakesCounter.textContent = mistakes;
                if (mistakes > 5) {
                    showGameOverModal();
                }
            }
        }
    } else {
        board[row][col] = 0;
    }
}

function isComplete() {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (board[i][j] !== solution[i][j]) {
                return false;
            }
        }
    }
    return true;
}

function showWinModal() {
    winModal.classList.remove('hidden');
    winModal.classList.add('is-visible');
    startConfetti();
}

function hideWinModal() {
    winModal.classList.remove('is-visible');
    winModal.classList.add('hidden');
}

function showGameOverModal() {
    gameOverModal.classList.remove('hidden');
    gameOverModal.classList.add('is-visible');
    // Disable all inputs
    const cells = document.querySelectorAll('.cell:not(.fixed)');
    cells.forEach(cell => {
        cell.disabled = true;
    });
}

function hideGameOverModal() {
    gameOverModal.classList.remove('is-visible');
    gameOverModal.classList.add('hidden');
}

newGameBtn.addEventListener('click', generatePuzzle);
playAgainBtn.addEventListener('click', () => {
    hideWinModal();
    generatePuzzle();
});
tryAgainBtn.addEventListener('click', () => {
    hideGameOverModal();
    generatePuzzle();
});
closeModalBtn.addEventListener('click', hideWinModal);

generatePuzzle();

// Confetti functionality will be in confetti.js
// Assuming confetti.js provides startConfetti() and stopConfetti()
// For now, let's create dummy functions if they don't exist
if (typeof startConfetti === 'undefined') {
    window.startConfetti = function() { console.log('Confetti!'); };
}
if (typeof stopConfetti === 'undefined') {
    window.stopConfetti = function() { console.log('Stop Confetti!'); };
}