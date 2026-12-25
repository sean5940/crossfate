/** 옻칠과 자개의 빛이다. 방 안의 불빛(창호 창 하나와 옆 창 둘)도 여기서 식으로 만든다. */
export const VERT = /* glsl */ `
attribute vec2 aUv; attribute vec2 aTag; attribute vec3 aTan;
uniform vec2 uJitter;
varying vec3 vP, vN, vT; varying vec2 vUv; varying vec2 vTag;
void main(){
  vP = position; vN = normal; vT = aTan; vUv = aUv; vTag = aTag;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
  gl_Position.xy += uJitter * gl_Position.w;
}`;

export const FRAG = /* glsl */ `
precision highp float; precision highp int;
varying vec3 vP, vN, vT; varying vec2 vUv; varying vec2 vTag;
uniform sampler2D uMask, uId; uniform sampler2D uShadow;
uniform mat4 uLight; uniform vec3 uLightDir; uniform vec2 uTexel;
uniform float uSteps, uOut, uPhase; uniform vec2 uTilt;
#define PI 3.14159265

float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float hash2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash2(i), hash2(i+vec2(1,0)), f.x), mix(hash2(i+vec2(0,1)), hash2(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.0, w = 0.5; for (int i = 0; i < 4; i++){ a += w * noise(p); p = p * 2.03 + 7.1; w *= 0.5; } return a; }

// 네모난 빛. soft 가 클수록 거친 면에 비친 것처럼 번진다.
float box(vec3 d, vec3 c, vec3 up, vec2 size, float soft, bool lattice){
  vec3 z = normalize(c), x = normalize(cross(up, z)), y = cross(z, x);
  float k = dot(d, z); if (k < 0.02) return 0.0;
  vec2 q = vec2(dot(d, x), dot(d, y)) / k;
  vec2 e = smoothstep(size + soft, size - soft, abs(q));
  float l = e.x * e.y;
  if (lattice){ // 창호의 살
    vec2 g = abs(fract((q / size) * vec2(1.5, 3.0) + vec2(0.5, 0.0)) - 0.5) / vec2(1.5, 3.0) * size;
    float bar = min(g.x, g.y);
    l *= mix(1.0, smoothstep(0.012 - soft, 0.02 + soft, bar), clamp(1.0 - soft * 5.0, 0.0, 1.0));
  }
  return l;
}
vec3 env(vec3 d, float r){
  float s = 0.012 + r;
  vec3 c = vec3(0.012, 0.012, 0.014) + vec3(0.03, 0.034, 0.04) * smoothstep(-0.2, 1.0, d.y);
  c += vec3(0.93, 1.0, 0.985) * 5.0 * box(d, vec3(-0.74, 0.40, 0.56), vec3(0,1,0), vec2(0.20, 0.66), s, true) * smoothstep(-0.35, 0.75, d.y);
  c += vec3(0.86, 0.88, 1.0) * 2.6 * box(d, vec3(0.97, 0.10, 0.02), vec3(0,1,0), vec2(0.16, 1.6), s * 1.6 + 0.05, false) * smoothstep(-0.9, 0.8, d.y);
  c += vec3(0.80, 0.96, 0.95) * 2.2 * box(d, vec3(-0.80, 0.10, -0.60), vec3(0,1,0), vec2(0.15, 1.4), s * 1.6 + 0.05, false) * smoothstep(-0.9, 0.8, d.y);
  c += vec3(1.0, 0.90, 0.95) * 0.8 * box(d, vec3(0.35, 0.95, 0.25), vec3(0,0,1), vec2(0.7, 0.5), s * 2.0, false);
  return c;
}
// 전복 자개의 빛: 청록, 물빛, 보라, 분홍, 은백을 돈다. 금색은 없다.
vec3 abalone(float t){
  t = fract(t) * 6.0;
  vec3 c0 = vec3(0.07,0.50,0.46), c1 = vec3(0.26,0.80,0.68), c2 = vec3(0.70,0.90,0.88), c3 = vec3(0.34,0.50,0.88), c4 = vec3(0.62,0.40,0.80), c5 = vec3(0.95,0.56,0.68);
  float f = smoothstep(0.0, 1.0, fract(t));
  if (t < 1.0) return mix(c0, c1, f); if (t < 2.0) return mix(c1, c2, f); if (t < 3.0) return mix(c2, c3, f);
  if (t < 4.0) return mix(c3, c4, f); if (t < 5.0) return mix(c4, c5, f); return mix(c5, c0, f);
}
float seam(float d, float w){ float a = fwidth(d) * 0.7; return smoothstep(w - a, w + a, d); }

void main(){
  float kind = floor(vTag.x + 0.5), step_ = floor(vTag.y + 0.5);
  vec3 N = normalize(gl_FrontFacing ? vN : -vN), T = normalize(vT - N * dot(vT, N)), B = cross(N, T);
  vec3 V = normalize(cameraPosition - vP);
  float mask = 0.0, id = 0.0, ang = 0.0, dentX = 0.0, dentY = 0.0; vec2 q = vP.xy;
  if (kind == 0.0){
    if (vUv.x > 0.001 && vUv.x < 0.999 && vUv.y < 0.999){
      mask = texture2D(uMask, vUv).r;
      vec4 t = texture2D(uId, vUv);
      step_ = floor(t.r * 255.0 / 7.0 + 0.5); id = t.g * 255.0; ang = t.b * PI;
      // 자개가 없을 때 남는 새김: 무늬의 가장자리만 얕게 판다.
      vec2 e = uTexel * 2.0;
      dentX = texture2D(uMask, vUv + vec2(e.x, 0)).r - texture2D(uMask, vUv - vec2(e.x, 0)).r;
      dentY = texture2D(uMask, vUv + vec2(0, e.y)).r - texture2D(uMask, vUv - vec2(0, e.y)).r;
    }
    q = vUv * vec2(3.84, 3.42);
  } else if (kind == 1.0){ // 꼭지: 봉오리에 여덟 잎
    float v = vUv.y, n = 8.0, a = vUv.x * n, k = floor(a), f = abs(fract(a) - 0.5);
    if (v < 0.26){ mask = seam(0.26 - v, 0.02); id = 11.0 + step_ * 7.0; }
    else if (v < 0.86){ float w = (v - 0.26) / 0.6; mask = seam(0.5 - f, 0.045) * seam(w, 0.04) * seam(1.0 - w, 0.05); id = k * 17.0 + step_ * 31.0 + 3.0; }
    ang = vUv.x * 6.28; q = vec2(vUv.x * 0.25, v * 0.1);
  } else if (kind == 2.0){ // 비늘
    vec2 c = vec2(vUv.x / 0.036, vUv.y * 13.0); float row = floor(c.x); c.y += 0.5 * mod(row, 2.0);
    vec2 g = fract(c) - 0.5; float d = 0.5 - max(abs(g.y) + max(g.x, 0.0) * g.x * 1.3, abs(g.x));
    mask = seam(d, 0.075); id = hash2(vec2(row, floor(mod(c.y, 13.0)))) * 255.0; ang = id; q = vec2(vUv.x, vUv.y * 0.5);
  } else if (kind == 3.0){ // 음통: 마디마다 꽃잎 줄과 띠
    float v = vUv.x / 0.83 * 4.0, row = floor(v), h = fract(v);
    if (h > 0.2 && h < 0.84){ float n = 14.0, a = vUv.y * n + 0.5 * mod(row, 2.0), w = (h - 0.2) / 0.64; float f = abs(fract(a) - 0.5);
      float half_ = 0.47 * pow(sin(PI * min(1.0, 0.2 + w * 0.8)), 0.6); mask = seam(half_ - f, 0.03) * seam(w, 0.03) * seam(f + 0.02, 0.025); id = hash2(vec2(floor(a * 2.0), row)) * 255.0; }
    else { float n = 26.0, a = vUv.y * n, w = h < 0.5 ? h / 0.2 : (h - 0.84) / 0.16; mask = seam(0.5 - abs(fract(a) - 0.5), 0.07) * seam(0.5 - abs(w - 0.5), 0.24); id = hash2(vec2(floor(a), row + 9.0)) * 255.0; }
    ang = id; q = vec2(vUv.y * 0.8, vUv.x);
  } else if (kind == 4.0){ // 갈기·발톱·뿔
    float a = vUv.x / 0.034 + abs(vUv.y - 0.5) * 0.7; mask = seam(0.5 - abs(fract(a) - 0.5), 0.07); id = hash2(vec2(floor(a), floor(vP.y * 40.0))) * 255.0; ang = 0.4; q = vUv;
  } else if (kind == 5.0 && step_ > 0.0){ // 용의 얼굴: 결을 따라 자른 조각
    vec2 c = vec2(vUv.x * 34.0, vUv.y * 22.0); vec2 b0 = floor(c); float d1 = 9.0, d2 = 9.0; vec2 who = b0;
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++){ vec2 g = b0 + vec2(i, j); vec2 w = vec2(g.x, mod(g.y, 22.0)); vec2 o = g + 0.5 + 0.42 * (vec2(hash2(w), hash2(w + 9.0)) - 0.5) * 2.0; float d = length(o - c); if (d < d1){ d2 = d1; d1 = d; who = w; } else if (d < d2) d2 = d; }
    mask = seam(d2 - d1, 0.07); id = hash2(who) * 255.0; ang = id; q = vP.xy;
  } else if (kind == 6.0){ mask = 1.0; id = 60.0; q = vUv * 0.1; }


  bool on = step_ > 0.5 && step_ <= uSteps + 0.5;
  // 그늘: 한 번에 한 방향씩 재어 여러 번 그린 값을 더한다.
  vec4 sp = uLight * vec4(vP + N * 0.012, 1.0); vec3 sc = sp.xyz / sp.w * 0.5 + 0.5;
  float lit = 1.0;
  if (sc.x > 0.0 && sc.x < 1.0 && sc.y > 0.0 && sc.y < 1.0) lit = texture2D(uShadow, sc.xy).r < sc.z - 0.0016 ? 0.0 : 1.0;
  float nl = max(dot(N, uLightDir), 0.0);
  float open_ = lit * nl * 2.0;                      // 평균 1 안팎
  float ao = mix(0.22, 1.0, clamp(open_, 0.0, 1.6));

  vec3 col;
  float fres = 0.045 + 0.955 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  if (kind == 7.0 || kind == 9.0){ // 소나무
    vec2 g = kind == 7.0 ? vec2(vUv.x * 1.6, vUv.y * 26.0) : vec2(cos(vUv.x * 6.2832), sin(vUv.x * 6.2832)) * vUv.y * 2.0;
    float w = kind == 7.0 ? fbm(vec2(g.x, g.y) + 2.0 * fbm(g * vec2(1.0, 0.2))) : 0.45 + 0.4 * sin(vUv.y * 46.0 + 5.0 * fbm(g * 1.3));
    float crack = kind == 7.0 ? smoothstep(0.74, 0.80, fbm(vec2(vUv.x * 1.1, vUv.y * 34.0) + 5.0)) : 0.0;
    vec3 base = mix(vec3(0.014, 0.0085, 0.006), vec3(0.060, 0.038, 0.026), w) * (1.0 - 0.7 * crack);
    vec3 Nw = normalize(N + 0.10 * T * (fbm(g * 3.0) - 0.5));
    col = base * (0.25 + 5.2 * env(Nw, 0.7)) * ao + fres * 0.35 * env(reflect(-V, Nw), 0.32) * ao;
  } else if (kind == 8.0){
    float tw = 0.5 + 0.5 * sin((vUv.x * 55.0 + vUv.y) * 6.283);
    col = mix(vec3(0.012, 0.010, 0.009), vec3(0.060, 0.050, 0.043), tw) * (0.2 + 1.8 * env(N, 0.8)) * ao;
  } else if (kind == 10.0){
    col = vec3(0.004);
  } else {
    // 옻칠: 검은 바탕 위 맑은 칠. 칠 아래로 붉은 기가 아주 옅게 비친다.
    vec3 Nl = N;
    if (kind == 0.0 && !on) Nl = normalize(N - 0.20 * (T * dentX + B * dentY * -1.0) * 1.0);
    vec3 lacq = vec3(0.0048, 0.0032, 0.0029) * (0.5 + 1.5 * env(N, 0.8)) * ao;
    float cavity = on ? 1.0 : mix(0.55, 1.0, mask) ;
    if (kind == 0.0 && mask < 0.001 && abs(dentX) + abs(dentY) < 0.001) cavity = 1.0;
    lacq *= cavity;
    // 자개가 붙을 자리는 칠이 한 겹 옅어 희미하게 보인다.
    lacq += on ? vec3(0.0) : vec3(0.021, 0.0285, 0.0285) * mask * (0.75 + 2.0 * env(N, 0.8)) * mix(0.5, 1.0, ao);
    // 굽이가 급한 용과 음통은 빛이 한 점에 몰려 쇠처럼 보이므로 칠의 반짝임을 누그러뜨린다.
    float gloss = kind == 0.0 ? 1.0 : 0.42, rough = kind == 0.0 ? 0.02 : 0.09;
    col = lacq + gloss * fres * env(reflect(-V, Nl), rough) * mix(0.25, 1.0, clamp(open_, 0.0, 1.0));
    if (on){
      float h1 = hash(id + 1.3), h2 = hash(id + 7.7), h3 = hash(id + 3.1);
      float ca = cos(ang + h3 * 1.2), sa = sin(ang + h3 * 1.2); vec2 g = mat2(ca, -sa, sa, ca) * q;
      float wave = fbm(g * vec2(9.0, 46.0) + h1 * 40.0), fine = noise(g * vec2(30.0, 520.0) + h2 * 90.0);
      vec3 Np = normalize(N + T * ((h1 - 0.5) * 0.46 + (wave - 0.5) * 0.42) + B * ((h2 - 0.5) * 0.46 + (fine - 0.5) * 0.07));
      float c = max(dot(Np, V), 0.0);
      float t = h1 * 0.42 + wave * 0.62 + (1.0 - c) * 1.25 + uPhase + dot(uTilt, vec2(0.6, 0.5)) + 0.10 * (vP.y + vP.x);
      vec3 pearl = abalone(t);
      vec3 sheen = env(reflect(-V, Np), 0.42);
      float glow = dot(sheen, vec3(0.333));
      vec3 shell = mix(pearl, vec3(0.80, 0.90, 0.88), 0.08) * (0.26 + 0.95 * glow) * (0.72 + 0.56 * fine) + pow(glow, 1.4) * 0.07 * vec3(0.9, 1.0, 1.0);
      if (kind == 6.0) { // 눈: 흰 자개 알에 세로로 선 검은 눈동자
        float a = vUv.x * 6.283, r = vUv.y; vec2 e = r * vec2(cos(a), sin(a));
        float pupil = smoothstep(0.075, 0.12, length(e * vec2(1.5, 0.6)));
        shell = mix(vec3(0.0), vec3(1.0, 0.97, 1.0) * (1.05 + 0.6 * glow), pupil); }
      shell *= mix(0.45, 1.0, clamp(open_, 0.0, 1.0));
      col = mix(col, shell + gloss * fres * 0.8 * env(reflect(-V, N), rough) * mix(0.35, 1.0, clamp(open_, 0.0, 1.0)), mask);
    }
  }
  if (uOut > 0.5) { // 움직이는 빛을 그릴 때 쓰는 자료 장
    if (uOut < 1.5) gl_FragColor = vec4(step_ / 40.0, id / 255.0, mask, 1.0);
    else gl_FragColor = vec4(N * 0.5 + 0.5, 1.0);
    return;
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export const DEPTH_FRAG = "void main(){ gl_FragColor = vec4(1.0); }";
export const DEPTH_VERT = "void main(){ gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }";
