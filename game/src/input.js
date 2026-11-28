// Gobble Escape — keyboard and mouse input. The game polls held keys
// every frame and consumes edge-triggered presses (jump, dash) once,
// so a held key never double-fires.
export class Input {
  constructor(canvas, onFirstGesture) {
    this.held = new Set();
    this.pressed = new Set();
    this.gestureDone = false;
    this.onFirstGesture = onFirstGesture || (() => {});
    this.pointer = { x: 0, y: 0, clicked: false };

    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.held.add(e.code);
      this.gesture();
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.code));
    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.pointer.x = (e.clientX - rect.left) * (canvas.width / rect.width);
      this.pointer.y = (e.clientY - rect.top) * (canvas.height / rect.height);
      this.pointer.clicked = true;
      this.pressed.add('Pointer');
      this.gesture();
    });
    window.addEventListener('blur', () => this.held.clear());
  }

  gesture() {
    if (!this.gestureDone) {
      this.gestureDone = true;
      this.onFirstGesture();
    }
  }

  // True once, on the frame the key went down; then forgotten.
  consume(code) {
    if (this.pressed.has(code)) {
      this.pressed.delete(code);
      return true;
    }
    return false;
  }

  consumeAny(codes) {
    for (const c of codes) if (this.consume(c)) return true;
    return false;
  }

  isDown(code) {
    return this.held.has(code);
  }

  endFrame() {
    this.pressed.clear();
    this.pointer.clicked = false;
  }
}
