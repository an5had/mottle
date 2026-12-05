// WebGL blend renderer: one fragment shader implements every blend mode.
const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos*0.5+0.5; gl_Position = vec4(aPos,0.0,1.0); }`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uBase;
uniform sampler2D uTex;
uniform int uMode;
uniform float uOpacity;
uniform float uScale;      // texture scale multiplier
uniform float uRot;        // radians
uniform vec2 uOffset;      // normalized offset
uniform float uFlip;       // 1 or -1
uniform float uFill;       // 0 cover, 1 pattern, 2 mirror pattern
uniform float uHwWrap;     // 1 when the sampler wraps in hardware
uniform float uInvert;
uniform float uNeutral;   // 1 = remove colour + re-level per blend group
uniform vec3 uLevels;     // texture lum: p2, mean, p98
uniform float uContrast;   // -1..1
uniform float uBright;     // -1..1
uniform vec2 uBaseSize;    // base px
uniform vec2 uTexSize;     // tex px
uniform float uSeed;
uniform vec4 uView;        // visible window in base uv: x0,y0,x1,y1
// print simulation
// style layer: a graphic layer the size of the photo, blended under the texture
uniform sampler2D uStyle;
uniform float uStyleOn, uStyleOp;
uniform int uStyleMode;
uniform float uDistress, uAmount;
uniform float uHtOn, uHtSize, uHtAngle, uHtStyle, uHtGain, uHtRough; // style 0 dots, 1 lines, 2 cmyk
uniform float uPaperAmt, uMottle, uWear, uWearScale, uGrit, uEdge, uMisreg, uPxScale, uPaperMean;
uniform vec3 uPaper, uInk;
uniform sampler2D uPaperTex, uWearTex;

float lum(vec3 c){ return dot(c, vec3(0.3,0.59,0.11)); }
vec3 clipColor(vec3 c){
  float l = lum(c); float n = min(min(c.r,c.g),c.b); float x = max(max(c.r,c.g),c.b);
  if(n < 0.0) c = l + (c-l)*l/max(l-n,1e-5);
  if(x > 1.0) c = l + (c-l)*(1.0-l)/max(x-l,1e-5);
  return c;
}
vec3 setLum(vec3 c, float l){ return clipColor(c + (l - lum(c))); }
float sat(vec3 c){ return max(max(c.r,c.g),c.b) - min(min(c.r,c.g),c.b); }
vec3 setSat(vec3 c, float s){
  float mx = max(max(c.r,c.g),c.b); float mn = min(min(c.r,c.g),c.b);
  float d = mx - mn;
  if(d <= 1e-5) return vec3(0.0);
  return (c - mn) * s / d;
}
float softL(float b, float s){
  float d = b <= 0.25 ? ((16.0*b-12.0)*b+4.0)*b : sqrt(b);
  return s <= 0.5 ? b - (1.0-2.0*s)*b*(1.0-b) : b + (2.0*s-1.0)*(d-b);
}
float burn(float b, float s){ if(b >= 1.0) return 1.0; if(s <= 0.0) return 0.0; return 1.0 - min(1.0,(1.0-b)/s); }
float dodge(float b, float s){ if(b <= 0.0) return 0.0; if(s >= 1.0) return 1.0; return min(1.0, b/(1.0-s)); }
float vivid(float b, float s){ return s <= 0.5 ? burn(b, 2.0*s) : dodge(b, 2.0*(s-0.5)); }
float pin(float b, float s){ return s <= 0.5 ? min(b, 2.0*s) : max(b, 2.0*s-1.0); }
float hardL(float b, float s){ return s <= 0.5 ? b*2.0*s : 1.0-(1.0-b)*(1.0-(2.0*s-1.0)); }

#define SEP(F) vec3(F(b.r,s.r),F(b.g,s.g),F(b.b,s.b))

vec3 blend(vec3 b, vec3 s, int m){
  if(m==0||m==1) return s;
  if(m==2) return min(b,s);
  if(m==3) return b*s;
  if(m==4) return SEP(burn);
  if(m==5) return max(b+s-1.0, 0.0);
  if(m==6) return lum(s) < lum(b) ? s : b;
  if(m==7) return max(b,s);
  if(m==8) return 1.0-(1.0-b)*(1.0-s);
  if(m==9) return SEP(dodge);
  if(m==10) return min(b+s, 1.0);
  if(m==11) return lum(s) > lum(b) ? s : b;
  if(m==12) return vec3(hardL(s.r,b.r),hardL(s.g,b.g),hardL(s.b,b.b));
  if(m==13) return SEP(softL);
  if(m==14) return SEP(hardL);
  if(m==15) return clamp(SEP(vivid),0.0,1.0);
  if(m==16) return clamp(b + 2.0*s - 1.0, 0.0, 1.0);
  if(m==17) return SEP(pin);
  if(m==18) return step(vec3(0.5), clamp(SEP(vivid),0.0,1.0));
  if(m==19) return abs(b-s);
  if(m==20) return b + s - 2.0*b*s;
  if(m==21) return max(b - s, 0.0);
  if(m==22) return vec3(s.r<=0.0?1.0:min(1.0,b.r/s.r), s.g<=0.0?1.0:min(1.0,b.g/s.g), s.b<=0.0?1.0:min(1.0,b.b/s.b));
  if(m==23) return setLum(setSat(s, sat(b)), lum(b));
  if(m==24) return setLum(setSat(b, sat(s)), lum(b));
  if(m==25) return setLum(s, lum(b));
  if(m==26) return setLum(b, lum(s));
  return s;
}
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)+uSeed); p += dot(p, p+45.32); return fract(p.x*p.y); }

vec3 composite(vec2 uv){
  vec4 base = texture2D(uBase, uv);
  if(uStyleOn > 0.5){ vec4 st = texture2D(uStyle, uv); base.rgb = mix(base.rgb, clamp(blend(base.rgb, st.rgb, uStyleMode), 0.0, 1.0), uStyleOp * st.a); }
  // texture coordinates in base pixel space, centred
  vec2 p = (uv - 0.5 - uOffset) * uBaseSize;
  float c = cos(uRot), s = sin(uRot);
  p = vec2(c*p.x + s*p.y, -s*p.x + c*p.y);
  p.x *= uFlip;
  vec2 tuv;
  if(uFill > 0.5){
    // tile size = fraction of base short side
    float tile = min(uBaseSize.x,uBaseSize.y) * 0.5 * uScale;
    vec2 t = vec2(tile * uTexSize.x / max(uTexSize.x,uTexSize.y), tile * uTexSize.y / max(uTexSize.x,uTexSize.y));
    vec2 q = p / t + 0.5;
    // with hardware wrap (WebGL2) the GPU repeats/mirrors, so mipmapping has no seams at tile edges
    if(uHwWrap > 0.5){ tuv = q; } else if(uFill > 1.5){ tuv = 1.0 - abs(mod(q, 2.0) - 1.0); } else { tuv = fract(q); }
  } else {
    // cover the (rotated) frame
    float ca = abs(c), sa = abs(s);
    vec2 need = vec2(ca*uBaseSize.x + sa*uBaseSize.y, sa*uBaseSize.x + ca*uBaseSize.y);
    float k = max(need.x/uTexSize.x, need.y/uTexSize.y) * uScale;
    tuv = p / (uTexSize * k) + 0.5;
  }
  vec4 tex = texture2D(uTex, tuv);
  float inside = (uFill > 0.5) ? 1.0 : step(0.0,tuv.x)*step(tuv.x,1.0)*step(0.0,tuv.y)*step(tuv.y,1.0);
  vec3 t = tex.rgb;
  if(uNeutral > 0.5){
    float l = lum(t);
    // re-level so the blend's neutral point matches the texture's background / average
    if(uMode >= 2 && uMode <= 6) l = l / max(uLevels.z, 0.05);                       // darken: background -> white
    else if(uMode >= 7 && uMode <= 11) l = (l - uLevels.x) / max(1.0 - uLevels.x, 0.05); // lighten: background -> black
    else if(uMode >= 12 && uMode <= 18) l = l - uLevels.y + 0.5;                       // contrast: average -> mid-grey
    t = vec3(clamp(l, 0.0, 1.0));
  }
  t = clamp((t - 0.5) * (1.0 + uContrast * (uContrast > 0.0 ? 2.0 : 1.0)) + 0.5 + uBright*0.5, 0.0, 1.0);
  if(uInvert > 0.5) t = 1.0 - t;
  float a = uOpacity * tex.a * inside;
  vec3 r;
  if(uMode == 1){
    r = hash(gl_FragCoord.xy) < a ? t : base.rgb;
  } else {
    r = mix(base.rgb, clamp(blend(base.rgb, t, uMode),0.0,1.0), a);
  }
  return r;
}

// ---------------- print simulation ----------------
float vnoise(vec2 x){
  vec2 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
  float a = hash(i), b = hash(i+vec2(1,0)), c = hash(i+vec2(0,1)), d = hash(i+vec2(1,1));
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
}
float fbm(vec2 x){ float v = 0.0, a = 0.5; for(int i=0;i<4;i++){ v += a*vnoise(x); x = x*2.03 + 17.1; a *= 0.5; } return v; }
float paperVar(vec2 nq){ return lum(texture2D(uPaperTex, nq * 1.15).rgb) / max(uPaperMean, 0.05); }
float wearAt(vec2 q){ return lum(texture2D(uWearTex, q).rgb); }
float wearSoft(vec2 q){ return lum(texture2D(uWearTex, q, 1.5).rgb); }
vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c*p.x + s*p.y, -s*p.x + c*p.y); }

// tone (0..1 ink) of the screen cell that contains bp, sampled at the cell centre like real AM screening
vec2 cellCentreUv(vec2 bp, float ang, float cell){
  vec2 r = rot(bp, ang);
  vec2 cc = (floor(r / cell) + 0.5) * cell;
  return rot(cc, -ang) / uBaseSize;
}
// coverage mask of one screen. Euclidean spot function: dots grow, touch at 50%, merge to holes above.
float screenMask(vec2 bp, float ang, float cell, float tone, float aa){
  vec2 r = rot(bp, ang);
  vec2 g = fract(r / cell) - 0.5;
  float cov = clamp(tone + uHtGain * tone * (1.0 - tone), 0.0, 1.0);
  float s = (uHtStyle > 0.5 && uHtStyle < 1.5) ? cos(6.28318 * g.y) : 0.5 * (cos(6.28318 * g.x) + cos(6.28318 * g.y));
  s += (vnoise(bp / max(cell * 0.16, 1.0)) - 0.5) * uHtRough * 0.6;           // ragged ink edge
  float t = 1.0 - 2.0 * cov;
  float w = 3.14159 * aa / cell + 0.02;
  float m = smoothstep(t - w, t + w, s);
  // dots smaller than a few screen pixels: show their average tone instead of moire
  return mix(cov, m, smoothstep(1.6, 3.2, cell / max(uPxScale, 1e-3)));
}
float inkOf(vec3 c){ return clamp(1.0 - lum(c), 0.0, 1.0); }

void main(){
  vec2 uv = mix(uView.xy, uView.zw, vec2(vUv.x, 1.0 - vUv.y));
  float shortSide = min(uBaseSize.x, uBaseSize.y);
  vec3 col;
  if(uDistress > 0.5 && uMisreg > 0.0){
    vec2 o = vec2(0.86, 0.5) * uMisreg * shortSide * 0.004 / uBaseSize;
    col = vec3(composite(uv + o).r, composite(uv).g, composite(uv - o).b);
  } else {
    col = composite(uv);
  }
  if(uDistress > 0.5){
    vec2 bp = uv * uBaseSize;
    vec2 nq = bp / shortSide;
    float aa = max(uPxScale, 0.35) * 0.7;

    // paper: real paper scan for fibre and foxing, tinted by the chosen stock
    vec3 paper = mix(vec3(1.0), uPaper * mix(1.0, paperVar(nq), 0.6), uPaperAmt);

    // ink density mottle (uneven ink lay-down)
    float mt = wearSoft(nq * 3.1 + vec2(0.42, 0.09)) * 0.6 + lum(texture2D(uWearTex, nq * 0.8 + vec2(0.2, 0.7), 4.0).rgb) * 0.4;
    float dens = 1.0 - uMottle * 0.45 * smoothstep(0.35, 0.85, mt);
    // ink loss driven by a real scanned surface (stucco, histogram-equalized).
    // A coarse field decides WHERE the print is worn; inside those regions the ink thins along the
    // fine surface. Loss is partial: worn ink fades towards the paper rather than punching white holes.
    float coarse = fbm(nq * (1.2 + (1.0 - uWearScale) * 2.0) + 5.3);
    float fine = wearSoft(nq * (1.4 + (1.0 - uWearScale) * 2.2) + vec2(0.13, 0.52));
    float region = smoothstep(0.72 - uWear * 0.3, 0.92 - uWear * 0.3, coarse);
    float loss = uWear > 0.0 ? region * (0.2 + 0.5 * smoothstep(0.45, 0.9, fine)) : 0.0;
    // edge wear: a soft, irregular fade where the print has rubbed at the borders
    vec2 e = min(uv, 1.0 - uv) * uBaseSize / shortSide;
    float d = min(e.x, e.y);
    float ew = uEdge * 0.045 * (0.4 + 1.2 * wearAt(nq * 0.9 + vec2(0.71, 0.33)));
    float edgeLoss = uEdge > 0.0 ? (1.0 - smoothstep(0.0, ew, d)) * (0.55 + 0.45 * smoothstep(0.3, 0.8, fine)) : 0.0;
    loss = max(loss, edgeLoss * 0.9);
    // grit: sparse specks from the extremes of the scanned surface, sized to stay above pixel noise
    float gl = wearAt(nq * 5.0 + vec2(0.37, 0.81));
    float gPaper = uGrit > 0.0 ? smoothstep(1.0 - uGrit * 0.01, 1.0 - uGrit * 0.01 + 0.006, gl) * 0.75 : 0.0;
    float gInk = uGrit > 0.0 ? (1.0 - smoothstep(uGrit * 0.006, uGrit * 0.006 + 0.006, gl)) * 0.6 : 0.0;
    float inkAmt = dens * (1.0 - loss) * (1.0 - gPaper);

    vec3 printed;
    if(uHtOn > 0.5){
      float cell = max(uHtSize * shortSide, 2.0);
      if(uHtStyle > 1.5){
        // CMYK: four screens at traditional angles, each sampled at its own cell centre
        vec3 cC = composite(cellCentreUv(bp, uHtAngle + 0.2618, cell));
        vec3 cM = composite(cellCentreUv(bp, uHtAngle + 1.3090, cell));
        vec3 cY = composite(cellCentreUv(bp, uHtAngle, cell));
        vec3 cK = composite(cellCentreUv(bp, uHtAngle + 0.7854, cell));
        float kC = 1.0 - max(max(cC.r,cC.g),cC.b), kM = 1.0 - max(max(cM.r,cM.g),cM.b), kY = 1.0 - max(max(cY.r,cY.g),cY.b), kK = 1.0 - max(max(cK.r,cK.g),cK.b);
        float c_ = (1.0 - cC.r - kC) / max(1.0 - kC, 1e-3);
        float m_ = (1.0 - cM.g - kM) / max(1.0 - kM, 1e-3);
        float y_ = (1.0 - cY.b - kY) / max(1.0 - kY, 1e-3);
        float mc = screenMask(bp, uHtAngle + 0.2618, cell, clamp(c_,0.0,1.0), aa) * inkAmt;
        float mm = screenMask(bp, uHtAngle + 1.3090, cell, clamp(m_,0.0,1.0), aa) * inkAmt;
        float my = screenMask(bp, uHtAngle, cell, clamp(y_,0.0,1.0), aa) * inkAmt;
        float mk = screenMask(bp, uHtAngle + 0.7854, cell, clamp(kK * 0.9,0.0,1.0), aa) * inkAmt;
        // process inks as transmittance filters
        printed = paper * mix(vec3(1.0), vec3(0.0, 0.62, 0.92), mc) * mix(vec3(1.0), vec3(0.93, 0.0, 0.55), mm)
                        * mix(vec3(1.0), vec3(1.0, 0.94, 0.0), my) * mix(vec3(1.0), uInk, mk);
      } else {
        float tone = inkOf(composite(cellCentreUv(bp, uHtAngle, cell)));
        float m = screenMask(bp, uHtAngle, cell, tone, aa) * inkAmt;
        printed = paper * mix(vec3(1.0), uInk, m);
      }
    } else {
      // continuous-tone print: the image is the ink film on the paper
      printed = paper * mix(vec3(1.0), col, inkAmt);
    }
    printed = mix(printed, paper * uInk, gInk * 0.85);
    col = mix(col, printed, uAmount);
  }
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export class BlendRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.src = {};            // last uploaded sources, re-uploaded if the GPU context is lost
    this.paperMean = 0.85;
    this.baseSize = [1,1]; this.texSize = [1,1];
    this.onRestore = null;
    // iOS discards WebGL contexts when the app is backgrounded or memory is tight: keep the canvas alive and rebuild
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => { this._init(); this._reupload(); this.onRestore?.(); });
    this._init();
  }
  _init() {
    const opts = { preserveDrawingBuffer: true, premultipliedAlpha: false, antialias: false };
    // WebGL2 allows mipmaps on any image size: the fit-to-screen preview then averages fine grain and paper
    // detail the way the exported file looks when viewed small, instead of aliasing it
    let gl = this.canvas.getContext('webgl2', opts);
    this.gl2 = !!gl;
    if (!gl) gl = this.canvas.getContext('webgl', opts);
    if (!gl) throw new Error('WebGL not supported');
    this.gl = gl;
    this.maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const prog = this._program(VERT, FRAG);
    this.prog = prog;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = {};
    ['uBase','uTex','uHwWrap','uMode','uOpacity','uScale','uRot','uOffset','uFlip','uInvert','uNeutral','uLevels','uFill','uContrast','uBright','uBaseSize','uTexSize','uSeed','uView','uDistress','uAmount','uHtOn','uHtSize','uHtAngle','uHtStyle','uHtGain','uHtRough','uPaperAmt','uMottle','uWear','uWearScale','uGrit','uEdge','uMisreg','uPxScale','uPaperMean','uPaper','uInk','uPaperTex','uWearTex','uStyle','uStyleOn','uStyleOp','uStyleMode']
      .forEach(n => this.u[n] = gl.getUniformLocation(prog, n));
    this.baseTex = this._tex();
    this.texTex = this._tex();
    gl.uniform1i(this.u.uBase, 0);
    gl.uniform1i(this.u.uTex, 1);
    this.paperTex = this._tex(); this.wearTex = this._tex();
    gl.uniform1i(this.u.uPaperTex, 2); gl.uniform1i(this.u.uWearTex, 3);
    this.styleTex = this._tex(); gl.uniform1i(this.u.uStyle, 4);
  }
  _reupload() {
    const s = this.src;
    if (s.base) this.setBase(...s.base);
    if (s.tex) this.setTexture(...s.tex);
    if (s.paper) this.setPaperStock(...s.paper);
    if (s.wear) this.setWearSource(...s.wear);
    if (s.style) this.setStyle(...s.style);
  }
  get lost() { return this.gl.isContextLost(); }
  _program(vs, fs) {
    const gl = this.gl;
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }
  _tex() {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128,128,128,0]));
    return t;
  }
  _upload(tex, src, mip = true) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height;
    const pot = (w & (w - 1)) === 0 && (h & (h - 1)) === 0;
    if (mip && (this.gl2 || pot)) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }
  setBase(src, w, h) { this.src.base = [src, w, h]; this._upload(this.baseTex, src); this.baseSize = [w, h]; }
  setTexture(src, w, h, levels) { this.src.tex = [src, w, h, levels]; this._upload(this.texTex, src); this.texSize = [w, h]; this.levels = levels; this.hasTexture = true; }
  setPaperStock(src, mean) {
    this.src.paper = [src, mean]; this._upload(this.paperTex, src); this.paperMean = mean;
    const gl = this.gl;                                   // 1024² seamless scan: repeat in hardware
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  }
  setWearSource(src) {
    // power-of-two seamless tile, mipmapped: wear stays soft at fit view and crisp at 1:1
    this.src.wear = [src];
    const gl = this.gl; this._upload(this.wearTex, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  }
  setStyle(src) { this.src.style = [src]; this._upload(this.styleTex, src); this.hasStyle = true; }
  clearStyle() {
    delete this.src.style; this.hasStyle = false;
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.styleTex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0,0,0,0]));
  }
  clearTexture() {
    delete this.src.tex;
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.texTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128,128,128,0]));
    this.hasTexture = false;
  }
  render(p, w, h) {
    const gl = this.gl;
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.useProgram(this.prog);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.baseTex);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.texTex);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.paperTex);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.wearTex);
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.styleTex);
    const u = this.u;
    const st = this.hasStyle && p.style && !p.compare;
    gl.uniform1f(u.uStyleOn, st ? 1 : 0);
    if (st) { gl.uniform1i(u.uStyleMode, p.style.mode); gl.uniform1f(u.uStyleOp, p.style.opacity); }
    const v = p.view || [0, 0, 1, 1];
    gl.uniform4f(u.uView, v[0], v[1], v[2], v[3]);
    gl.uniform1i(u.uMode, p.compare ? 0 : p.mode);
    gl.uniform1f(u.uOpacity, p.compare || !this.hasTexture ? 0 : p.opacity);
    gl.uniform1f(u.uScale, p.scale);
    gl.uniform1f(u.uRot, p.rotation * Math.PI / 180);
    gl.uniform2f(u.uOffset, p.offsetX || 0, p.offsetY || 0);
    gl.uniform1f(u.uFlip, p.flip ? -1 : 1);
    gl.uniform1f(u.uFill, { cover: 0, pattern: 1, mirror: 2 }[p.fill] ?? 0);
    const hw = this.gl2 && p.fill !== 'cover';
    gl.uniform1f(u.uHwWrap, hw ? 1 : 0);
    gl.activeTexture(gl.TEXTURE1);
    const wrap = hw ? (p.fill === 'mirror' ? gl.MIRRORED_REPEAT : gl.REPEAT) : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.uniform1f(u.uInvert, p.invert ? 1 : 0);
    gl.uniform1f(u.uNeutral, p.neutral ? 1 : 0);
    gl.uniform3f(u.uLevels, ...(this.levels || [0, 0.5, 1]));
    gl.uniform1f(u.uContrast, p.contrast || 0);
    gl.uniform1f(u.uBright, p.brightness || 0);
    gl.uniform2f(u.uBaseSize, this.baseSize[0], this.baseSize[1]);
    gl.uniform2f(u.uTexSize, this.texSize[0], this.texSize[1]);
    gl.uniform1f(u.uSeed, 0.37);
    const d = p.distress;
    const on = !!d && !p.compare && d.amount > 0 && (d.htOn || d.paperAmt > 0 || d.mottle > 0 || d.wear > 0 || d.grit > 0 || d.edge > 0 || d.misreg > 0);
    gl.uniform1f(u.uDistress, on ? 1 : 0);
    if (on) {
      gl.uniform1f(u.uAmount, d.amount);
      gl.uniform1f(u.uHtOn, d.htOn ? 1 : 0);
      gl.uniform1f(u.uHtSize, d.htSize);
      gl.uniform1f(u.uHtAngle, d.htAngle * Math.PI / 180);
      gl.uniform1f(u.uHtStyle, { dots: 0, lines: 1, cmyk: 2 }[d.htStyle] ?? 0);
      gl.uniform1f(u.uHtGain, d.gain); gl.uniform1f(u.uHtRough, d.rough);
      gl.uniform1f(u.uPaperAmt, d.paperAmt); gl.uniform1f(u.uMottle, d.mottle);
      gl.uniform1f(u.uWear, d.wear); gl.uniform1f(u.uWearScale, d.wearScale);
      gl.uniform1f(u.uGrit, d.grit); gl.uniform1f(u.uEdge, d.edge); gl.uniform1f(u.uMisreg, d.misreg);
      const vw = (v[2] - v[0]) * this.baseSize[0];
      gl.uniform1f(u.uPxScale, vw / w);
      gl.uniform1f(u.uPaperMean, this.paperMean);
      gl.uniform3f(u.uPaper, ...d.paper); gl.uniform3f(u.uInk, ...d.ink);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  readPixels(w, h) {
    const gl = this.gl, out = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, out);
    return out;
  }
}
