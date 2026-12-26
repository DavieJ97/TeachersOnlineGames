// undo.js — shared Undo system for all games (navbar button lives in base_games.html)
//
// SCAFFOLD — structure only. ALL logic below is yours (PDP Day 7 practical).
// Pattern: module pattern — IIFE + private state + returned public API.
// Same shape you passed with D1–D3, so the stack stays private.
//
// The design contract (from Day 4):
//   - A game records a snapshot of its state BEFORE a move changes anything.
//   - Undo takes the newest snapshot off the stack and gives it back so the
//     game can restore itself.
//   - The navbar button is DISABLED whenever the stack is empty.

const UndoSystem = (function () {

    // TODO 1 (private state): create the undo stack — an empty array.
    //   Allowed APIs: array push(), array pop().
    const history_stack = [];
    let restoreCallback = null;

    // TODO 2 (private state): grab the navbar button ONCE, by its id
    //   ("undo-button"), and keep it in a variable here.
    const undo_btns = document.querySelectorAll(".game-undo-button");

    function setRestoreCallback(fn){
        restoreCallback = fn;
    }


    // TODO 3: write renderButton()
    //   The Day 4 affordance decision: the button must be DISABLED when the
    //   stack is empty, ENABLED otherwise.
    //   Allowed API: the element's disabled property.
    //   Call this every time the stack changes.
    function renderButton(){
        undo_btns.forEach(undo_btn => {
            if (history_stack.length !== 0){
                undo_btn.disabled = false;
            }else{
                undo_btn.disabled = true;
            }
        });
    }


    // TODO 4: write push(snapshot)
    //   Store the snapshot on the stack, then update the button.
    //   The CALLER decides what a snapshot is (a copy of the state taken
    //   before the move) — this function just stores it.
    function push(snapshot){
        history_stack.push(snapshot);
        renderButton();
    }

    // TODO 5: write undo()
    //   Take the newest snapshot off the stack (pop), update the button,
    //   and hand the snapshot back to whoever can restore it.
    //   Decide for yourself: what should happen when the stack is empty?
    //   (What does pop() return then — and is that good enough?)
    function undo(){
        const snap = history_stack.pop();
        renderButton();
        return snap
    }

    function clearHistory(){
        history_stack.length = 0;
        renderButton();
    }

    // TODO 6: wire the click
    //   Clicking the button should run undo() AND make the current game
    //   restore the snapshot. You need a bridge: a way for a game to
    //   register "here is how I restore a snapshot" (e.g. a restore
    //   callback the game sets once), or undo() handing the snapshot to
    //   a listener. Your design — pick one.
    undo_btns.forEach(undo_btn => {
        undo_btn.addEventListener("click", () => {
            const snap = undo();
            if (snap && restoreCallback){
                restoreCallback(snap)
            }
        });
    });


    // TODO 7: the public API (module pattern)
    //   Return an object exposing ONLY what games need:
    //     - record a move (what the game calls before every move)
    //     - register the restore callback (what the game calls once at setup)
    //   Nothing else — that's the encapsulation point of the module pattern.

    return {
        // your public API here
        recordMove: push,
        setRestoreCallback,
        clearHistory
    };
})();