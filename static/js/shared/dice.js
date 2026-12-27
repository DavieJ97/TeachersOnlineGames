// dice.js — SHARED CSS 3D DICE COMPONENT (zero images)
//
// Two modes:
//   1. Virtual dice:  backdrop + CSS 3D cube(s) + ROLL button.
//      Roll -> dice spin, shrink and bounce, land on the result faces.
//   2. Physical dice: backdrop with a grid of number buttons (2..12 or 1..6);
//      the teacher taps the number they rolled with real dice.
//
// After a virtual roll the game calls dismissBackdrop(): the dark backdrop
// fades away but the dice STAY on screen, then glide to the side of the
// board with dockTo(boardRect), still showing the result.
//
// Usage:
//   Dice.showVirtual({ count: 1, onResult: (values, total) => {...} });
//   Dice.showPhysical({ min: 2, max: 12, onResult: (value) => {...} });
//   Dice.dismissBackdrop();
//   Dice.dockTo(boardElement.getBoundingClientRect());
//   Dice.hide();
//
// Pair with: css/dice.css (include it in the game template).

const Dice = (function () {

    let overlay = null;   // dark backdrop (+ roll button / number grid)
    let stage = null;     // persistent dice stage (sibling of backdrop)
    let rollBtn = null;
    let numberGrid = null;

    let diceEls = [];     // .die cubes
    let rollerEls = [];   // .die-roller scale/bounce wrappers
    let dieCount = 1;

    let onResult = null;
    let busy = false;

    // ---------------- DOM BUILDING ----------------

    function ensureDom() {

        if (overlay) {
            return;
        }

        // Backdrop overlay.
        overlay = document.createElement("div");
        overlay.id = "dice-overlay";
        overlay.hidden = true;

        rollBtn = document.createElement("button");
        rollBtn.id = "dice-roll-btn";
        rollBtn.type = "button";
        rollBtn.textContent = "ROLL";

        rollBtn.addEventListener("click", rollVirtual);

        numberGrid = document.createElement("div");
        numberGrid.id = "dice-number-grid";
        numberGrid.hidden = true;

        overlay.appendChild(numberGrid);
        overlay.appendChild(rollBtn);

        // Persistent dice stage — OUTSIDE the backdrop so it can stay
        // on screen after the backdrop clears.
        stage = document.createElement("div");
        stage.id = "dice-stage";
        stage.hidden = true;

        document.body.appendChild(overlay);
        document.body.appendChild(stage);
    }

    function buildDie() {

        const roller = document.createElement("div");
        roller.className = "die-roller";

        const die = document.createElement("div");
        die.className = "die";
        die.dataset.show = "1";

        for (let face = 1; face <= 6; face++) {

            const faceEl = document.createElement("div");
            faceEl.className = "die-face";
            faceEl.dataset.face = String(face);

            const pipCells = PIP_CELLS[face];

            pipCells.forEach(cell => {
                const pip = document.createElement("span");
                pip.className = `pip c${cell}`;
                faceEl.appendChild(pip);
            });

            die.appendChild(faceEl);
        }

        roller.appendChild(die);

        return { roller, die };
    }

    // Which 3x3 grid cells hold pips for each face.
    const PIP_CELLS = {
        1: [5],
        2: [1, 9],
        3: [1, 5, 9],
        4: [1, 3, 7, 9],
        5: [1, 3, 5, 7, 9],
        6: [1, 3, 4, 6, 7, 9]
    };

    // ---------------- VIRTUAL MODE ----------------

    function showVirtual({ count = 1, onResult: callback } = {}) {

        ensureDom();

        dieCount = Math.max(1, parseInt(count, 10) || 1);
        onResult = typeof callback === "function" ? callback : null;
        busy = false;

        // (Re)build the dice.
        stage.innerHTML = "";
        diceEls = [];
        rollerEls = [];

        for (let i = 0; i < dieCount; i++) {

            const { roller, die } = buildDie();

            rollerEls.push(roller);
            diceEls.push(die);
            stage.appendChild(roller);
        }

        rollBtn.hidden = false;
        numberGrid.hidden = true;

        overlay.classList.remove("cleared");
        overlay.classList.remove("physical");
        overlay.hidden = false;

        // Centre the stage over the board again.
        stage.classList.remove("docked");
        stage.style.left = "50%";
        stage.style.top = "42%";
        stage.style.transform = "translate(-50%, -50%) scale(1)";
        stage.hidden = false;
    }

    function rollVirtual() {

        if (busy || !overlay || overlay.hidden) {
            return;
        }

        busy = true;
        rollBtn.disabled = true;

        const spinMs = 1500;

        diceEls.forEach(die => die.classList.add("rolling"));
        rollerEls.forEach(roller => roller.classList.add("rolling"));

        window.setTimeout(() => {

            const values = [];

            diceEls.forEach(die => {
                const value = 1 + Math.floor(Math.random() * 6);
                values.push(value);

                die.classList.remove("rolling");
                die.dataset.show = String(value);
            });

            rollerEls.forEach(roller => {
                roller.classList.remove("rolling");
                roller.classList.add("settled");
            });

            window.setTimeout(() => {

                busy = false;

                if (rollBtn) {
                    rollBtn.disabled = false;
                }

                if (onResult) {
                    const total = values.reduce((a, b) => a + b, 0);
                    onResult(values, total);
                }

            }, 520);

        }, spinMs);
    }

    // ---------------- PHYSICAL MODE ----------------

    function showPhysical({ min = 2, max = 12, onResult: callback } = {}) {

        ensureDom();

        onResult = typeof callback === "function" ? callback : null;

        stage.hidden = true;

        numberGrid.innerHTML = "";

        const lo = Math.max(1, parseInt(min, 10) || 1);
        const hi = Math.max(lo, parseInt(max, 10) || 12);

        for (let value = lo; value <= hi; value++) {

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "dice-number-btn";
            btn.textContent = String(value);

            btn.addEventListener("click", () => {
                overlay.hidden = true;
                stage.hidden = true;

                if (onResult) {
                    onResult(value);
                }
            });

            numberGrid.appendChild(btn);
        }

        numberGrid.hidden = false;
        rollBtn.hidden = true;

        overlay.classList.remove("cleared");
        overlay.classList.add("physical");
        overlay.hidden = false;
    }

    // ---------------- LIFECYCLE ----------------

    // Fade the dark backdrop away; virtual dice stay on screen.
    function dismissBackdrop() {

        if (!overlay) {
            return;
        }

        overlay.classList.add("cleared");

        window.setTimeout(() => {
            if (overlay && overlay.classList.contains("cleared")) {
                overlay.hidden = true;
            }
        }, 450);
    }

    // Glide the dice stage to the side of the board.
    // rect: DOMRect of the board element.
    function dockTo(rect) {

        if (!stage || stage.hidden) {
            return;
        }

        const margin = Math.max(70, window.innerWidth * 0.05);
        const size = 140;

        let x = rect.right + margin + size / 2;
        let y = rect.top + rect.height / 2;

        // If the board fills the screen, dock INSIDE its right edge.
        if (x + size / 2 > window.innerWidth - 8) {
            x = rect.right - size;
            y = rect.bottom - size;
        }

        x = Math.min(Math.max(x, size), window.innerWidth - size);
        y = Math.min(Math.max(y, size), window.innerHeight - size);

        stage.classList.add("docked");
        stage.style.left = `${x}px`;
        stage.style.top = `${y}px`;
        stage.style.transform = "translate(-50%, -50%) scale(.6)";
    }

    function hide() {

        if (overlay) {
            overlay.classList.remove("cleared");
            overlay.classList.remove("physical");
            overlay.hidden = true;
        }

        if (stage) {
            stage.hidden = true;
        }

        onResult = null;
        busy = false;
    }

    return {
        showVirtual,
        showPhysical,
        dismissBackdrop,
        dockTo,
        hide
    };

})();
