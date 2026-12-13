// Minimal dialogue box: speaker name + one line of text; Enter, Space or a click continues. The world is paused while it is open.
import { isTyping } from './util.js';
export class Dialogue {
  constructor(ui, sound) {
    Object.assign(this, { ui, sound, active: false, lines: [], i: 0, onLine: null, onEnd: null }); this.el = document.createElement('div'); this.el.className = 'gui';
    this.el.style.cssText = 'position:fixed;left:50%;bottom:9%;transform:translateX(-50%);width:min(760px,86vw);background:#0b0e14ee;border:1px solid #ffffff33;padding:16px 22px;color:#e8dcc0;font-family:Georgia,serif;font-size:19px;line-height:1.5;display:none;z-index:14;cursor:pointer';
    this.el.innerHTML = '<div style="color:#ffd27a;letter-spacing:2px;margin-bottom:6px"></div><div></div><div style="text-align:right;opacity:.55;font-size:13px;margin-top:8px">Enter / Space / click to continue</div>';
    this.who = this.el.children[0]; this.txt = this.el.children[1]; document.body.appendChild(this.el); this.el.onclick = () => this.advance();
    addEventListener('keydown', e => { if (this.active && !isTyping(e) && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); this.advance(); } });
  }
  start(lines, onLine, onEnd) { if (this.active) return; Object.assign(this, { lines, i: -1, onLine, onEnd, active: true }); this.ui.menu = true; document.exitPointerLock(); this.el.style.display = 'block'; this.advance(); }
  advance() {
    if (!this.active) return; this.i++;
    if (this.i >= this.lines.length) { this.active = false; this.el.style.display = 'none'; this.ui.menu = false; if (this.onEnd) this.onEnd(); return; }
    const l = this.lines[this.i]; this.who.textContent = l.who; this.txt.textContent = l.t; if (this.onLine) this.onLine(l, this.i);
  }
}
