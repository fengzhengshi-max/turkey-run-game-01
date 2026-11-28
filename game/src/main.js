// Gobble Escape — bootstrap. One canvas, one Game. A ?shot= query
// picks a frozen photo mode for screenshots; without it the game
// starts on its title screen and plays normally.
import { Game } from './game.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);

// Exposed for play-testing from a console or an automation script.
window.__game = game;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);
if (shot) {
  game.applyShot(shot, seed);
} else {
  game.run();
}
