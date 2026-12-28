// =====================================================
// spots_spiders.js — Spots and Spider Webs
// Board game adapted from Tay's PPT game
// (taysteachingtoolkit.com — educational, non-commercial).
//
// Teams answer questions to roll the dice and race from
// START (0) to FINISH (39). Webs shoot forward, spots
// fall back.
// =====================================================

// ==============================
// BOARD DATA
// ==============================

// 40 positions (0 = START, 1–38 squares, 39 = FINISH).
// x/y are % of the 16:9 board image (board_background.webp),
// derived from the PPT slide and verified against the art.
const POS = {
    0:  { x: 6.00,  y: 90.47 },
    1:  { x: 17.57, y: 90.47 },
    2:  { x: 31.70, y: 90.47 },
    3:  { x: 44.83, y: 90.47 },
    4:  { x: 56.0,  y: 90.47 },
    5:  { x: 68.99, y: 90.47 },
    6:  { x: 79.96, y: 90.47 },
    7:  { x: 93.80, y: 90.47 },
    8:  { x: 93.80, y: 72.54 },
    9:  { x: 79.96, y: 72.54 },
    10: { x: 68.96, y: 72.54 },
    11: { x: 56.0,  y: 72.54 },
    12: { x: 44.83, y: 72.54 },
    13: { x: 31.70, y: 72.54 },
    14: { x: 17.57, y: 72.54 },
    15: { x: 6.00,  y: 72.54 },
    16: { x: 6.00,  y: 55.27 },
    17: { x: 17.57, y: 55.27 },
    18: { x: 31.70, y: 55.27 },
    19: { x: 44.83, y: 55.27 },
    20: { x: 56.0,  y: 55.27 },
    21: { x: 68.96, y: 55.27 },
    22: { x: 79.96, y: 55.27 },
    23: { x: 93.80, y: 55.27 },
    24: { x: 93.80, y: 34.83 },
    25: { x: 82.75, y: 32.45 },
    26: { x: 69.74, y: 32.45 },
    27: { x: 56.13, y: 38.09 },
    28: { x: 45.34, y: 37.65 },
    29: { x: 32.0,  y: 33.09 },
    30: { x: 20.67, y: 33.09 },
    31: { x: 6.82,  y: 32.09 },
    32: { x: 6.82,  y: 15.7  },
    33: { x: 20.67, y: 15.7  },
    34: { x: 31.61, y: 15.7  },
    35: { x: 43.36, y: 15.7  },
    36: { x: 58.85, y: 15.7  },
    37: { x: 69.74, y: 15.7  },
    38: { x: 83.15, y: 15.7  },
    39: { x: 93.5,  y: 15.7  }
};

const OFFSETS = {
    1:{x: -3.02, y: -4.5},
    2:{x: 0.2,   y: -4.5},
    3:{x: 3.38,  y: -4.5},
    4:{x: -3.02, y: 4.1 },
    5:{x: 0.2,   y: 4.1 },
    6:{x: 3.38,  y: 4.1 }
}

const FINISH = 39;

// Dawid's definitive teleport map.
const WEB_SQUARES = [2, 7, 11, 16, 25];      // land -> shoot FORWARD
const SPOT_SQUARES = [12, 21, 29, 32, 36];   // land -> fall BACK
const TELEPORTS = {
    2: 4,
    7: 10,
    11: 19,
    16: 33,
    25: 27,
    12: 1,
    21: 9,
    29: 17,
    32: 13,
    36: 24
};

// ==============================
// CHARACTER POOL
// ==============================

const CHARACTER_POOL = [
    { id: "c1", name: "Shadow",  image: "/static/images/games/spots_spiders/characters/_1.webp" },
    { id: "c2", name: "Spike",   image: "/static/images/games/spots_spiders/characters/_2.webp" },
    { id: "c3", name: "Circuit", image: "/static/images/games/spots_spiders/characters/_3.webp" },
    { id: "c4", name: "Mask",    image: "/static/images/games/spots_spiders/characters/_4.webp" },
    { id: "c5", name: "Robe",    image: "/static/images/games/spots_spiders/characters/_5.webp" },
    { id: "c6", name: "Scarlet", image: "/static/images/games/spots_spiders/characters/_6.webp" }
];

// ==============================
// HTML ELEMENTS
// ==============================

const startButton = document.getElementById("start-game-btn");
const loadLessonButton = document.getElementById("load-lesson-btn");
const lessonFileInput = document.getElementById("lesson-file");
const lessonInfo = document.getElementById("lesson-info");
const lessonName = document.getElementById("lesson-name");
const lessonQuestionCount = document.getElementById("lesson-question-count");

const setupScreen = document.getElementById("setup-screen");
const mainScreen = document.getElementById("main-screen");

const board = document.getElementById("board");
const pieceLayer = document.getElementById("piece-layer");
const questionGrid = document.getElementById("question-grid");

const questionOverlay = document.getElementById("question-overlay");
const questionBox = document.getElementById("question-box");
const questionImage = document.getElementById("question-image");
const answerBox = document.getElementById("answer-box");
const instruction = document.getElementById("instruction");
const showAnswerButton = document.getElementById("show-answer-btn");
const incorrectButton = document.getElementById("incorrect-btn");
const correctButton = document.getElementById("correct-btn");

const turnResultOverlay = document.getElementById("turn-result-overlay");
const turnResultTitle = document.getElementById("turn-result-title");
const turnResultMessage = document.getElementById("turn-result-message");
const turnResultButton = document.getElementById("turn-result-btn");

const continueOverlay = document.getElementById("continue-overlay");
const continueYesButton = document.getElementById("continue-yes-btn");
const continueNoButton = document.getElementById("continue-no-btn");

// ==============================
// AUDIO
// ==============================

const SOUND_PATHS = "/static/audio/sounds/spots_spiders/";
const MUSIC_PATHS = "/static/audio/music/spots_spiders/";

const sounds = {
    music: new Audio(MUSIC_PATHS + "Cape_Quip_and_Skyline.mp3"),
    move: new Audio(SOUND_PATHS + "move.wav"),
    showAnswer: new Audio(SOUND_PATHS + "show_answer.wav"),
    spot: new Audio(SOUND_PATHS + "spot.mp3"),
    webs: new Audio(SOUND_PATHS + "webs.mp3")
};

sounds.music.loop = true;
sounds.music.volume = 0.3;

// ==============================
// GAME STATE
// ==============================

const game = {
    numberOfTeams: 2,
    currentTeam: 0,
    teams: [],          // [{ score }] — score mirrors board position
    positions: [],      // board square per team
    pieceEls: [],       // piece DOM element per team
    diceMode: "virtual",
    diceCount: 1,
    physicalMin: 1,
    physicalMax: 6,
    questions: [],
    busy: false,
    gameOver: false
};

// ==============================
// HELPERS
// ==============================

function sleep(ms) {
    return new Promise(resolve => window.setTimeout(resolve, ms));
}

function playSound(audio) {
    try {
        audio.currentTime = 0;
        audio.play();
    } catch (error) {
        console.error(error);
    }
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
}

// Inactive pieces sit in their team's slot around the block
// (OFFSETS is keyed by team NUMBER 1-6). The active team always
// sits exactly on POS - the block's centre spot - so a piece never
// shifts position when its turn starts, it only scales up.
function squarePoint(position, teamIndex) {
    const point = POS[position];

    if (game.currentTeam === teamIndex) {
        return { x: point.x, y: point.y };
    }

    const offset = OFFSETS[teamIndex + 1] || { x: 0, y: 0 };
    return {
        x: point.x + offset.x,
        y: point.y + offset.y
    };
}

// ==============================
// SCREENS
// ==============================

function showMainScreen() {
    GameUI.showOnly(mainScreen, [setupScreen]);
}

// ==============================
// SETUP + CHARACTER SELECT
// ==============================

startButton.addEventListener("click", startGame);

function startGame() {

    const teamInput = document.getElementById("team-count");
    let teamCount = parseInt(teamInput.value, 10);

    if (isNaN(teamCount)) {
        teamCount = 2;
    }
    teamCount = Math.min(6, Math.max(2, teamCount));

    const diceChoice = document.querySelector(
        'input[name="dice-mode"]:checked'
    );
    game.diceMode = diceChoice ? diceChoice.value : "virtual";

    if (game.diceMode === "physical-1") {
        game.physicalMin = 1;
        game.physicalMax = 6;
    } else if (game.diceMode === "physical-2") {
        game.physicalMin = 2;
        game.physicalMax = 12;
    }

    game.numberOfTeams = teamCount;

    playSound(sounds.music);

    // First engine step after setup: every team picks a character
    // from the shared pool (shared component).
    CharacterSelect.show({
        characters: CHARACTER_POOL,
        teams: game.numberOfTeams,
        onComplete: (picks) => {
            beginGameWithCharacters(picks);
        }
    });
}

function beginGameWithCharacters(picks) {

    game.teams = [];
    game.positions = [];
    game.pieceEls = [];
    game.currentTeam = 0;
    game.gameOver = false;
    game.busy = false;

    pieceLayer.innerHTML = "";

    for (let i = 0; i < game.numberOfTeams; i++) {

        game.teams.push({ score: 0 });
        game.positions.push(0);

        const piece = document.createElement("div");
        piece.className = "piece";

        const img = document.createElement("img");
        const character = CHARACTER_POOL.find(c => c.id === picks[i]);
        img.src = character ? character.image : CHARACTER_POOL[0].image;
        img.alt = character ? character.name : "Character";
        img.draggable = false;

        piece.appendChild(img);
        placePiece(piece, 0, i);

        pieceLayer.appendChild(piece);
        game.pieceEls.push(piece);
    }

    createQuestionGrid();
    UndoSystem.clearHistory();
    UndoSystem.setRestoreCallback(restoreSnapshot);
    showMainScreen();
    applyPieceStates();
}

// ==============================
// PIECE STATES
// ==============================

// The active team's character is bigger and always the topmost
// piece; the others shrink into their offset slots around the
// block. A turn change moves pieces between the centre and offset
// slots, so every piece re-places itself here.
function applyPieceStates() {

    game.pieceEls.forEach((piece, index) => {
        piece.classList.toggle(
            "active",
            index === game.currentTeam && !game.gameOver
        );
        piece.classList.toggle(
            "inactive",
            index !== game.currentTeam && !game.gameOver
        );

        placePiece(piece, game.positions[index], index);
    });
}


// ==============================
// QUESTION GRID
// ==============================

function createQuestionGrid() {

    QuestionGrid.render({
        container: questionGrid,
        items: game.questions,
        getLabel: (question, index) => index + 1,
        isUsed: (question) => question.used,
        onSelect: ({ item, index }) => {

            if (game.busy || game.gameOver) {
                return;
            }

            item.used = true;
            createQuestionGrid();
            openQuestion(index);
        }
    });
}

function allQuestionsUsed() {
    return game.questions.length > 0 &&
        game.questions.every(question => question.used);
}

// ==============================
// QUESTION OVERLAY
// ==============================

function openQuestion(index) {

    const question = game.questions[index];

    instruction.textContent = question.instruction || "";

    questionImage.hidden = true;

    if (question.image) {
        questionImage.src = question.image;
        questionImage.hidden = false;
        questionBox.innerHTML = "";
        questionBox.appendChild(questionImage);
    } else {
        // Show the question text; fall back to a prompt mark.
        const text = question.question || "?";
        questionBox.innerHTML =
            `<span id="question-text">${escapeHtml(text)}</span>`;
    }

    answerBox.textContent = question.answer || "";
    answerBox.style.display = "none";

    game.busy = true;

    // Duck the music while the question overlay is up (like the other games).
    sounds.music.volume = 0.1;

    questionOverlay.classList.add("show");
}

function closeQuestion() {
    questionOverlay.classList.remove("show");
    answerBox.style.display = "none";

    // Back to the normal music level once the overlay is gone.
    sounds.music.volume = 0.3;
}

incorrectButton.addEventListener("click", () => {
    if (!questionOverlay.classList.contains("show")) {
        return;
    }

    closeQuestion();
    finishTurn();
});

correctButton.addEventListener("click", () => {
    if (!questionOverlay.classList.contains("show")) {
        return;
    }

    closeQuestion();
    rollDice();
});

showAnswerButton.addEventListener("click", () => {
    playSound(sounds.showAnswer);
    answerBox.style.display = "flex";
});

// ==============================
// DICE
// ==============================

async function rollDice() {

    const boardRect = board.getBoundingClientRect();

    if (game.diceMode === "virtual") {

        Dice.showVirtual({
            count: 1,
            onResult: async (values, total) => {
                Dice.dismissBackdrop();
                Dice.dockTo(boardRect);
                await beginMoveSequence();
                startMove(total);
            }
        });

    } else {

        Dice.showPhysical({
            min: game.physicalMin,
            max: game.physicalMax,
            onResult: async (value) => {
                await beginMoveSequence();
                startMove(value);
            }
        });
    }
}

// After any overlay closes: scroll to the top of the window so the
// board is fully visible, wait a moment, THEN let the character move
// (no more hopping hidden behind a fading overlay).
async function beginMoveSequence() {
    window.scrollTo({ top: 0, behavior: "smooth" });
    await sleep(2000);
}

// ==============================
// MOVEMENT
// ==============================

function placePiece(piece, position, teamIndex) {
    const point = squarePoint(position, teamIndex);
    piece.style.left = `${point.x}%`;
    piece.style.top = `${point.y}%`;
}

async function hopPiece(piece, position, teamIndex) {

    const point = squarePoint(position, teamIndex);

    playSound(sounds.move);

    piece.style.left = `${point.x}%`;
    piece.style.top = `${point.y}%`;

    // Restart the hop animation for EVERY square. The class from the
    // previous hop was removed after the browser's last paint, so
    // re-adding it alone looks like "no change" and the animation
    // never replays (first hop jumps, the rest slide). Forcing a
    // layout flush between remove and re-add makes every hop restart.
    piece.classList.remove("hopping");
    void piece.offsetWidth;
    piece.classList.add("hopping");

    await sleep(430);

    piece.classList.remove("hopping");
}

async function startMove(steps) {

    const teamIndex = game.currentTeam;
    const piece = game.pieceEls[teamIndex];

    UndoSystem.recordMove({
        positions: game.positions.slice(),
        currentTeam: game.currentTeam
    });

    game.busy = true;

    let position = game.positions[teamIndex];

    // Hop forward square by square. Overshooting FINISH is clamped:
    // reaching square 39 is enough to win.
    let hops = steps;
    while (hops > 0 && position < FINISH) {
        position++;
        game.positions[teamIndex] = position;
        await hopPiece(piece, position, teamIndex);
        hops--;
    }

    // Web / spot teleports (no chaining: targets are plain squares).
    const teleportTarget = TELEPORTS[position];

    if (teleportTarget !== undefined && position !== FINISH) {

        if (WEB_SQUARES.includes(position)) {

            playSound(sounds.webs);
            piece.classList.add("web-boost");
            await sleep(300);

            placePiece(piece, teleportTarget, teamIndex);
            await sleep(700);
            piece.classList.remove("web-boost");

        } else {

            playSound(sounds.spot);
            piece.classList.add("spot-fall");
            await sleep(850);

            placePiece(piece, teleportTarget, teamIndex);
            await sleep(300);
            piece.classList.remove("spot-fall");
        }

        position = teleportTarget;
        game.positions[teamIndex] = position;
    }

    // Turn result: win, teleport story, or plain move.
    Dice.hide();

    if (position >= FINISH) {
        showWin(teamIndex);
        return;
    }

    showTurnResult(teamIndex, position);
}

function showTurnResult(teamIndex, position) {

    let title = `Team ${teamIndex + 1}`;
    let message = `Moved to square ${position}.`;

    if (WEB_SQUARES.includes(position)) {
        title = "Spider Web! 🕸️";
        message =
            `Team ${teamIndex + 1} shot ahead ` +
            `${position} → ${TELEPORTS[position]}!`;
    } else if (SPOT_SQUARES.includes(position)) {
        title = "Ink Spot! 💧";
        message =
            `Team ${teamIndex + 1} fell back ` +
            `${position} → ${TELEPORTS[position]}.`;
    }

    turnResultTitle.textContent = title;
    turnResultMessage.textContent = message;
    turnResultOverlay.hidden = false;
}

turnResultButton.addEventListener("click", () => {
    turnResultOverlay.hidden = true;
    finishTurn();
});

function finishTurn() {

    game.busy = false;

    if (game.gameOver) {
        return;
    }

    if (allQuestionsUsed()) {
        continueOverlay.hidden = false;
        return;
    }

    nextTeam();
}

continueYesButton.addEventListener("click", () => {

    continueOverlay.hidden = true;

    // All question cards become active again.
    game.questions.forEach(question => {
        question.used = false;
    });
    createQuestionGrid();

    nextTeam();
});

continueNoButton.addEventListener("click", () => {

    continueOverlay.hidden = true;
    endGame();
});

function nextTeam() {

    game.currentTeam++;

    if (game.currentTeam >= game.numberOfTeams) {
        game.currentTeam = 0;
    }

    applyPieceStates();
}

// ==============================
// WIN / END
// ==============================

function showWin(teamIndex) {

    game.gameOver = true;
    game.busy = false;

    const piece = game.pieceEls[teamIndex];
    piece.classList.add("finished");


    turnResultTitle.textContent =
        `Team ${teamIndex + 1} wins! 🏆`;
    turnResultMessage.textContent =
        "First to the FINISH web! Now beat the spider at " +
        "rock–paper–scissors to truly escape…";

    turnResultButton.textContent = "New Game";
    turnResultOverlay.hidden = false;

    turnResultButton.onclick = () => {
        turnResultButton.textContent = "Continue";
        turnResultButton.onclick = null;
        turnResultOverlay.hidden = true;
        location.reload();
    };
}

function endGame() {

    game.gameOver = true;

    const ranking = game.positions
        .map((position, index) => ({ position, index }))
        .sort((a, b) => b.position - a.position);

    const lines = ranking.map((entry, rank) =>
        `${rank + 1}. Team ${entry.index + 1} — square ${entry.position}`
    );

    turnResultTitle.textContent = "Game Over";
    turnResultMessage.textContent = lines.join("  ·  ");
    turnResultButton.textContent = "New Game";
    turnResultOverlay.hidden = false;

    turnResultButton.onclick = () => {
        turnResultButton.textContent = "Continue";
        turnResultButton.onclick = null;
        turnResultOverlay.hidden = true;
        location.reload();
    };
}

// ==============================
// UNDO
// ==============================

function restoreSnapshot(snapshot) {

    if (!snapshot || game.busy || game.gameOver) {
        return;
    }

    game.positions = snapshot.positions.slice();
    game.currentTeam = snapshot.currentTeam;

    game.positions.forEach((position, index) => {
        placePiece(game.pieceEls[index], position, index);
    });

    applyPieceStates();
}

// ==============================
// LESSON PACK
// ==============================

async function loadLessonPack(event) {

    const file = event.target.files[0];

    if (!file) {
        return;
    }

    try {

        const zip = await JSZip.loadAsync(file);

        const lessonFile = zip.file("lesson.json");

        if (!lessonFile) {
            throw new Error("No lesson.json in this pack.");
        }

        const lessonData = JSON.parse(await lessonFile.async("string"));

        if (!Array.isArray(lessonData.questions)) {
            throw new Error("No questions in this pack.");
        }

        for (const question of lessonData.questions) {

            question.used = false;

            if (question.image) {
                question.image = await LessonLoader.getObjectUrl(
                    zip,
                    "images/" + question.image
                );
            }
        }

        game.questions = lessonData.questions;

        lessonName.textContent =
            lessonData.name || "Untitled Lesson";
        lessonQuestionCount.textContent =
            game.questions.length;
        lessonInfo.hidden = false;

        createQuestionGrid();

        alert("Lesson loaded successfully!");

    } catch (error) {

        console.error(error);
        alert("Invalid lesson pack.");
    }
}

// ==============================
// DEMO QUESTIONS
// ==============================

game.questions = [
    {
        instruction: "Unscramble the word",
        question: "llohe",
        answer: "hello",
        used: false
    },
    {
        instruction: "Translate the word",
        question: "Cat",
        answer: "Cat",
        used: false
    },
    {
        instruction: "What is the opposite of big?",
        question: "",
        answer: "Small",
        used: false
    },
    {
        instruction: "Spell the word",
        question: "An animal with a trunk",
        answer: "Elephant",
        used: false
    },
    {
        instruction: "Complete the sentence",
        question: "I ___ to school every day.",
        answer: "go",
        used: false
    },
    {
        instruction: "Name a colour",
        question: "What colour is the sky on a clear day?",
        answer: "Blue",
        used: false
    }
];

// ==============================
// WIRING
// ==============================

bindLessonPackLoadButton(loadLessonButton, lessonFileInput);

lessonFileInput.addEventListener("change", loadLessonPack);
