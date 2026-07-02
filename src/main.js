import { Game } from './core/GameState.js';

const game = new Game(document.getElementById('game'), document.getElementById('ui'));
game.start();

// Dev handle for automated play-testing (no gameplay code reads this).
window.__game = game;
