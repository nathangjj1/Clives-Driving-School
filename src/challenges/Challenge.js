/**
 * Challenge base class — every level plugs in identically:
 * build() the scene, begin() after the intro dialogue, update(dt) each fixed
 * tick to check win/fail, then call this.complete(result). The Game layer
 * handles dialogue, results UI and saving.
 */
export class Challenge {
  static id = 'challenge';
  static title = 'Challenge';

  /** @param {import('../core/GameState.js').Game} game */
  constructor(game) {
    this.game = game;
    this.state = 'ready'; // ready -> running -> done
    this.timeLimit = 60;
    this.timeLeft = this.timeLimit;
    this.conesKnocked = 0;
    this.course = null; // set by build(): {world, carStart, update, reset, dispose}
  }

  /** Create world content. Must set this.course. */
  build() {}

  /** Intro dialogue lines (array of strings). */
  introLines() {
    return [];
  }

  /** Objective one-liner for the HUD. */
  objectiveText() {
    return '';
  }

  begin() {
    this.state = 'running';
    this.timeLeft = this.timeLimit;
  }

  /** Reset for instant retry (R / results Retry). */
  restart() {
    this.state = 'ready';
    this.timeLeft = this.timeLimit;
    this.conesKnocked = 0;
    this.course.reset();
    const s = this.course.carStart;
    this.game.physics.reset(s.x, s.z, s.heading);
  }

  update(dt) {
    if (this.state !== 'running') return;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.onTimeout();
    }
  }

  /** Live "stars still available" estimate for the HUD. Override. */
  previewStars() {
    return 3;
  }

  // Collision hooks (called by the Game wiring). Override as needed.
  onConeHit(cone) {}
  onWallHit(impact, solid) {}
  onGlassBreak(solid, impact, velX, velZ) {}
  onTimeout() {}

  /**
   * Finish the challenge (win or fail).
   * @param {{won:boolean, stars:number, timeMs:number, statLines:string[],
   *          outcomeLines:string[], badge?:boolean, score?:number}} result
   */
  complete(result) {
    if (this.state === 'done') return;
    this.state = 'done';
    this.game.onChallengeEnd(result);
  }

  dispose() {
    this.course?.dispose();
  }
}
