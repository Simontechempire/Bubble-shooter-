const COLORS = ['#ff5f83','#55c8ff','#65e6a3','#ffd45f','#ad83ff','#ff9b55'];
const ROWS = 9, COLS = 8, R = 17;
const STORE = 'bubble-shooter-save-v1';

export class BubbleShooter {
  constructor(canvas, nextCanvas, callbacks = {}) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d');
    this.nextCanvas = nextCanvas; this.nextCtx = nextCanvas.getContext('2d');
    this.callbacks = callbacks; this.grid = []; this.score = 0; this.level = 1;
    this.best = Number(localStorage.getItem(STORE) || 0);
    this.running = false; this.paused = false; this.sound = true;
    this.projectile = null; this.shots = 0; this.angle = -Math.PI / 2;
    this.currentColor = 0; this.nextColor = 1; this.particles = [];
    this.lastTime = 0; this.animation = 0; this.pointer = null;
    this.boundPointer = e => this.handlePointer(e);
    canvas.addEventListener('pointerdown', this.boundPointer);
    canvas.addEventListener('pointermove', this.boundPointer);
    canvas.addEventListener('pointerup', this.boundPointer);
    canvas.addEventListener('pointercancel', this.boundPointer);
    this.resize();
    this.callbacks.onUpdate?.(this.stats());
    this.drawNext();
  }
  stats() { return {score:this.score,level:this.level,best:this.best}; }
  isRunning() { return this.running && !this.paused; }
  setSound(value) { this.sound = value; }
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width; this.height = rect.height;
    this.canvas.width = Math.round(rect.width*dpr); this.canvas.height = Math.round(rect.height*dpr);
    this.ctx.setTransform(dpr,0,0,dpr,0,0);
    this.radius = Math.min(22, this.width/(COLS*2+1)*.9);
    this.boardLeft = (this.width-this.radius*17)/2;
    this.cellW = this.radius*2;
    this.top = 18;
    this.shooterY = this.height - this.radius*2.1;
    this.centerX = this.width/2;
    this.draw();
  }
  start() {
    this.score = 0; this.level = 1; this.shots = 0; this.projectile = null;
    this.grid = Array.from({length:ROWS},(_,r)=>Array.from({length:COLS},(_,c)=>r<5 ? Math.floor(Math.random()*4) : null));
    this.currentColor = this.randomColor(); this.nextColor = this.randomColor();
    this.running = true; this.paused = false; this.lastTime = 0;
    cancelAnimationFrame(this.animation); this.loop(0); this.update();
  }
  nextLevel() {
    this.level++; this.shots=0; this.projectile=null;
    const rows = Math.min(5 + Math.floor(this.level/2), ROWS-1);
    this.grid = Array.from({length:ROWS},(_,r)=>Array.from({length:COLS},(_,c)=>r<rows ? this.randomColor() : null));
    this.currentColor=this.randomColor(); this.nextColor=this.randomColor();
    this.running=true; this.paused=false; this.lastTime=0; this.loop(0); this.update();
  }
  pause() { this.paused=true; cancelAnimationFrame(this.animation); }
  resume() { if (!this.running) return; this.paused=false; this.lastTime=0; this.loop(0); }
  randomColor() { return Math.floor(Math.random()*Math.min(COLORS.length,4+Math.floor((this.level-1)/3))); }
  loop = time => {
    if (!this.running || this.paused) return;
    const dt = this.lastTime ? Math.min((time-this.lastTime)/1000,.032) : 0;
    this.lastTime=time; this.updateProjectile(dt); this.updateParticles(dt); this.draw();
    this.animation=requestAnimationFrame(this.loop);
  };
  handlePointer(e) {
    if (!this.running || this.paused) return;
    const rect=this.canvas.getBoundingClientRect();
    const x=e.clientX-rect.left, y=e.clientY-rect.top;
    if (e.type==='pointerdown') { this.pointer=e.pointerId; this.canvas.setPointerCapture?.(e.pointerId); this.setAim(x,y); }
    else if (e.type==='pointermove' && this.pointer===e.pointerId) this.setAim(x,y);
    else if (e.type==='pointerup' && this.pointer===e.pointerId) { this.setAim(x,y); this.shoot(); this.pointer=null; }
    else if (e.type==='pointercancel') this.pointer=null;
  }
  setAim(x,y) {
    const dx=x-this.centerX, dy=y-this.shooterY;
    this.angle=Math.atan2(dy,dx);
    this.angle=Math.max(-Math.PI+.18,Math.min(-.18,this.angle));
  }
  shoot() {
    if (this.projectile) return;
    const speed=Math.max(570,this.height*1.2);
    this.projectile={x:this.centerX,y:this.shooterY,vx:Math.cos(this.angle)*speed,vy:Math.sin(this.angle)*speed,color:this.currentColor};
    this.currentColor=this.nextColor; this.nextColor=this.randomColor(); this.drawNext();
    if (this.sound) this.beep(520,.045);
  }
  updateProjectile(dt) {
    if (!this.projectile) return;
    const p=this.projectile; p.x+=p.vx*dt; p.y+=p.vy*dt;
    if (p.x<this.radius) {p.x=this.radius;p.vx=Math.abs(p.vx);}
    if (p.x>this.width-this.radius) {p.x=this.width-this.radius;p.vx=-Math.abs(p.vx);}
    let hit=p.y<this.top+this.radius;
    if (!hit) for (let r=0;r<ROWS&&!hit;r++) for(let c=0;c<COLS;c++) {
      if(this.grid[r][c]===null) continue;
      const b=this.position(r,c);
      if(Math.hypot(p.x-b.x,p.y-b.y)<this.radius*1.92){hit=true;break;}
    }
    if(hit){this.landBubble(p);this.projectile=null;}
  }
  position(r,c) {
    const offset=r%2 ? this.radius : 0;
    return {x:this.boardLeft+this.radius+c*this.radius*2+offset,y:this.top+r*this.radius*1.72};
  }
  nearestCell(x,y) {
    let best=null,dist=Infinity;
    for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++) if(this.grid[r][c]===null){
      const p=this.position(r,c),d=Math.hypot(x-p.x,y-p.y);
      if(d<dist){dist=d;best={r,c};}
    }
    return best;
  }
  landBubble(p) {
    const cell=this.nearestCell(p.x,p.y);
    if(!cell){this.endGame();return;}
    this.grid[cell.r][cell.c]=p.color;
    const group=this.findGroup(cell.r,cell.c,p.color);
    if(group.length>=3){
      group.forEach(({r,c})=>{this.grid[r][c]=null;const pos=this.position(r,c);this.burst(pos.x,pos.y,p.color);});
      this.score+=group.length*10+(group.length>=5?25:0);
      this.removeFloating();
      if(this.sound)this.beep(760,.09);
    } else {
      this.shots++;
      if(this.shots%9===0)this.addRow();
    }
    this.update();
    if(this.grid.every(row=>row.every(v=>v===null))){this.running=false;cancelAnimationFrame(this.animation);this.callbacks.onLevelComplete?.(this.stats());return;}
    if(this.grid.some((row,r)=>row.some(v=>v!==null)&&this.position(r,0).y>=this.shooterY-this.radius*2)){this.endGame();}
  }
  neighbors(r,c) {
    const odd=r%2===1;
    return odd?[[r,c-1],[r,c+1],[r-1,c],[r-1,c+1],[r+1,c],[r+1,c+1]]:[[r,c-1],[r,c+1],[r-1,c-1],[r-1,c],[r+1,c-1],[r+1,c]];
  }
  findGroup(r,c,color) {
    const stack=[[r,c]],seen=new Set([r+','+c]),out=[];
    while(stack.length){const [rr,cc]=stack.pop();out.push({r:rr,c:cc});
      for(const [nr,nc] of this.neighbors(rr,cc)){
        const key=nr+','+nc;
        if(nr>=0&&nr<ROWS&&nc>=0&&nc<COLS&&!seen.has(key)&&this.grid[nr][nc]===color){seen.add(key);stack.push([nr,nc]);}
      }
    } return out;
  }
  removeFloating() {
    const connected=new Set(),stack=[];
    for(let c=0;c<COLS;c++)if(this.grid[0][c]!==null)stack.push([0,c]);
    while(stack.length){const [r,c]=stack.pop(),key=r+','+c;if(connected.has(key))continue;connected.add(key);
      for(const [nr,nc] of this.neighbors(r,c))if(nr>=0&&nr<ROWS&&nc>=0&&nc<COLS&&this.grid[nr][nc]!==null&&!connected.has(nr+','+nc))stack.push([nr,nc]);
    }
    let dropped=0;
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(this.grid[r][c]!==null&&!connected.has(r+','+c)){
      const color=this.grid[r][c],p=this.position(r,c);this.grid[r][c]=null;this.burst(p.x,p.y,color);dropped++;
    }
    this.score+=dropped*20;
  }
  addRow() {
    if(this.grid[ROWS-1].some(v=>v!==null)){this.endGame();return;}
    this.grid.pop();this.grid.unshift(Array.from({length:COLS},()=>this.randomColor()));
  }
  burst(x,y,color) {
    for(let i=0;i<7;i++){const a=Math.random()*Math.PI*2,s=35+Math.random()*100;this.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.45,max:.45,color:COLORS[color]});}
  }
  updateParticles(dt) {
    this.particles=this.particles.filter(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=130*dt;return p.life>0;});
  }
  update() {
    if(this.score>this.best){this.best=this.score;localStorage.setItem(STORE,String(this.best));}
    this.callbacks.onUpdate?.(this.stats());
  }
  endGame() {
    if(!this.running)return;this.running=false;cancelAnimationFrame(this.animation);
    this.callbacks.onGameOver?.(this.stats());
  }
  drawBubble(ctx,x,y,r,color) {
    const fill=COLORS[color]||COLORS[0];
    const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r);
    g.addColorStop(0,'#ffffff');g.addColorStop(.18,fill);g.addColorStop(1,this.shade(fill));
    ctx.save();ctx.shadowColor=fill;ctx.shadowBlur=8;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();ctx.restore();
    ctx.beginPath();ctx.ellipse(x-r*.28,y-r*.4,r*.22,r*.11,-.5,0,Math.PI*2);ctx.fillStyle='#ffffffa8';ctx.fill();
  }
  shade(hex) {
    const n=parseInt(hex.slice(1),16),r=Math.max(0,((n>>16)&255)-75),g=Math.max(0,((n>>8)&255)-75),b=Math.max(0,(n&255)-75);
    return '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
  }
  draw() {
    if(!this.ctx||!this.width)return;
    const c=this.ctx,w=this.width,h=this.height;c.clearRect(0,0,w,h);
    c.save();c.strokeStyle='#ffffff0a';c.lineWidth=1;
    for(let y=35;y<h;y+=44){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}c.restore();
    for(let r=0;r<ROWS;r++)for(let col=0;col<COLS;col++)if(this.grid[r]?.[col]!==null&&this.grid[r]?.[col]!==undefined){
      const p=this.position(r,col);this.drawBubble(c,p.x,p.y,this.radius*.92,this.grid[r][col]);
    }
    if(this.running&&!this.projectile){
      const len=Math.min(160,h*.24),ex=this.centerX+Math.cos(this.angle)*len,ey=this.shooterY+Math.sin(this.angle)*len;
      c.save();c.setLineDash([5,7]);c.strokeStyle='#d9faff99';c.lineWidth=2;c.beginPath();c.moveTo(this.centerX,this.shooterY);c.lineTo(ex,ey);c.stroke();c.restore();
    }
    c.save();c.translate(this.centerX,this.shooterY);c.rotate(this.angle+Math.PI/2);
    c.fillStyle='#a8f4ff';c.shadowColor='#5be5ff';c.shadowBlur=16;c.beginPath();c.roundRect(-this.radius*.48,-this.radius*2.4,this.radius*.96,this.radius*2.7,8);c.fill();c.restore();
    c.beginPath();c.arc(this.centerX,this.shooterY,this.radius*1.35,0,Math.PI*2);c.fillStyle='#293a69';c.fill();c.strokeStyle='#81eaf5';c.lineWidth=2;c.stroke();
    if(this.projectile)this.drawBubble(c,this.projectile.x,this.projectile.y,this.radius*.92,this.projectile.color);
    this.particles.forEach(p=>{c.globalAlpha=Math.max(0,p.life/p.max);c.fillStyle=p.color;c.beginPath();c.arc(p.x,p.y,3.2*(p.life/p.max),0,Math.PI*2);c.fill();});c.globalAlpha=1;
    if(this.running){c.strokeStyle='#ff7c91';c.setLineDash([5,5]);c.lineWidth=1.5;c.beginPath();c.moveTo(0,this.shooterY-this.radius*2.5);c.lineTo(w,this.shooterY-this.radius*2.5);c.stroke();c.setLineDash([]);}
  }
  drawNext() {
    const c=this.nextCtx;if(!c)return;c.clearRect(0,0,64,64);
    const g=c.createRadialGradient(23,19,2,32,33,24);g.addColorStop(0,'#ffffff');g.addColorStop(.25,COLORS[this.nextColor]);g.addColorStop(1,this.shade(COLORS[this.nextColor]));
    c.beginPath();c.arc(32,32,22,0,Math.PI*2);c.fillStyle=g;c.fill();
    c.beginPath();c.ellipse(25,23,5,2.8,-.5,0,Math.PI*2);c.fillStyle='#ffffffb5';c.fill();
  }
  beep(freq,duration) {
    try{const AC=window.AudioContext||window.webkitAudioContext;if(!this.audio)this.audio=new AC();if(this.audio.state==='suspended')this.audio.resume();
      const o=this.audio.createOscillator(),gain=this.audio.createGain();o.type='sine';o.frequency.value=freq;gain.gain.setValueAtTime(.055,this.audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,this.audio.currentTime+duration);o.connect(gain);gain.connect(this.audio.destination);o.start();o.stop(this.audio.currentTime+duration);
    }catch{}
  }
}