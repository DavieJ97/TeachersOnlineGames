// character_select.js — SHARED COMPONENT
//
// Team character-picker overlay. Each team, one at a time, picks a board
// piece from a shared pool. A character taken by one team disappears from
// the pool for the remaining teams. Start/Confirm stays disabled until a
// pick is made for the current team; the overlay completes only after
// EVERY team has picked.
//
// Usage:
//   CharacterSelect.show({
//       characters: [ { id, image }, ... ],   // shared pool (image = URL)
//       teams: 4,                             // how many teams must pick
//       onComplete: (picks) => { ... }        // picks = [characterId, ...] per team
//   });
//
// Pair with: templates/components/games/character_select.html
//            css/character_select.css

const CharacterSelect = (function () {

    const overlay = document.getElementById("character-select-overlay");
    const titleEl = document.getElementById("character-select-title");
    const hintEl = document.getElementById("character-select-hint");
    const gridEl = document.getElementById("character-select-grid");
    const confirmBtn = document.getElementById("character-select-confirm");

    if (!overlay || !titleEl || !gridEl || !confirmBtn) {
        // Missing markup — expose a no-op so games fail soft.
        return {
            show: function () {
                console.error(
                    "CharacterSelect: overlay markup not found. Include " +
                    "templates/components/games/character_select.html."
                );
            }
        };
    }

    let characters = [];
    let available = [];
    let teamsRemaining = 0;
    let picks = [];
    let selectedId = null;
    let onComplete = null;

    function show({ characters: pool, teams, onComplete: callback }) {

        characters = Array.isArray(pool) ? pool.slice() : [];
        available = characters.slice();
        picks = [];
        selectedId = null;
        onComplete = typeof callback === "function" ? callback : null;

        const teamCount = Math.max(1, parseInt(teams, 10) || 1);
        teamsRemaining = teamCount;

        renderGrid(true);
        updateHeader();
        confirmBtn.disabled = true;

        overlay.hidden = false;
    }

    function updateHeader() {
        const teamNumber = picks.length + 1;
        titleEl.textContent = `Team ${teamNumber}: Choose Your Character`;
        const left = available.length;
        hintEl.textContent = left > 1
            ? `Pick a game piece for your team. ${left} characters available.`
            : "Last character available!";
    }

    function renderGrid(animate) {

        gridEl.innerHTML = "";

        available.forEach((character, index) => {

            const option = document.createElement("button");
            option.type = "button";
            option.className = "character-option";
            option.dataset.characterId = character.id;

            const img = document.createElement("img");
            img.src = character.image;
            img.alt = character.name || `Character ${index + 1}`;
            img.draggable = false;

            option.appendChild(img);

            if (animate) {
                option.classList.add("wheel-in");
                option.style.animationDelay = `${index * 90}ms`;
            }

            if (selectedId === character.id) {
                option.classList.add("selected");
                confirmBtn.disabled = false;
            }

            option.addEventListener("click", () => {
                selectOption(character.id, option);
            });

            gridEl.appendChild(option);
        });
    }

    function selectOption(characterId, optionEl) {

        selectedId = characterId;

        gridEl.querySelectorAll(".character-option").forEach(el => {
            el.classList.toggle("selected", el === optionEl);
        });

        confirmBtn.disabled = false;
    }

    function confirmPick() {

        if (selectedId === null) {
            return;
        }

        picks.push(selectedId);

        // The taken character disappears from the pool for other teams.
        available = available.filter(c => c.id !== selectedId);
        selectedId = null;
        teamsRemaining--;

        if (teamsRemaining > 0) {

            renderGrid(false);
            updateHeader();
            confirmBtn.disabled = true;

        } else {

            overlay.hidden = true;

            if (onComplete) {
                onComplete(picks.slice());
            }
        }
    }

    confirmBtn.addEventListener("click", confirmPick);

    return {
        show
    };

})();
