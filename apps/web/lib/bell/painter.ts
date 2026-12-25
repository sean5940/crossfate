/**
 * 구워 둔 종 그림을 겹쳐 그리는 작은 WebGL 붓이다. 브라우저에서만 쓴다.
 * 자개가 없는 종 위에 자개가 다 붙은 종을 조각 차례대로 드러내고, 당좌에서 퍼지는 빛과 기울기를 따라 도는 빛을 얹는다.
 * WebGL 이 없으면 null 이고 화면은 단계 그림(`bellStepSrc`)을 그대로 쓴다.
 */
import { BELL_BOX, BELL_LAYERS, DANGJWA } from "./art";

export interface BellFrame {
  /** 다 붙은 조각 수 */
  pieces: number;
  /** 지금 붙는 조각의 시작. `pieces` 와 같으면 새로 붙는 조각이 없다. */
  from: number;
  /** 친 뒤 지난 시간(초). 물결이 없으면 음수 */
  wave: number;
  /** 물결의 세기 0~1.3 */
  power: number;
  /** 자개 빛의 도는 정도. 1 이면 한 바퀴 */
  phase: number;
  /** 다 찬 종에 도는 빛 0~1 */
  glow: number;
}

export interface BellPainter {
  draw(frame: BellFrame): void;
}

/** 물결이 퍼지는 빠르기(세상 좌표/초) */
export const WAVE_SPEED = 2.6;

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
varying vec2 v;
uniform sampler2D uBase, uA, uB, uC, uMap;
uniform vec4 uBox;
uniform vec2 uHit;
uniform float uPieces, uFrom, uWave, uPower, uPhase, uGlow;
float tri(float x){ x = abs(fract(x) - 0.5) * 2.0; return x; }
void main(){
  vec2 uv = vec2(v.x, 1.0 - v.y);
  vec4 base = texture2D(uBase, uv);
  if (base.a < 0.004) { gl_FragColor = vec4(0.0); return; }
  vec4 m = texture2D(uMap, uv);
  float step_ = floor(m.r * 255.0 / 7.0 + 0.5);
  float id = m.g;
  vec2 world = mix(uBox.xy, uBox.zw, v);
  float d = distance(world, uHit);
  float inlay = step(0.5, step_);

  // 조각마다 조금씩 어긋나게 빛이 돈다.
  float p = fract(uPhase + id * 0.42 + world.y * 0.11 - world.x * 0.07) * 3.0;
  vec3 w = max(vec3(0.0), 1.0 - abs(vec3(p) - vec3(0.0, 1.0, 2.0)));
  w.x += max(0.0, p - 2.0);
  vec3 shell = (texture2D(uA, uv).rgb * w.x + texture2D(uB, uv).rgb * w.y + texture2D(uC, uv).rgb * w.z);

  float front = uWave * ${WAVE_SPEED.toFixed(1)};
  float behind = uWave < 0.0 ? 1.0 : smoothstep(0.0, 0.22, front - d);
  float ring = uWave < 0.0 ? 0.0 : exp(-pow((d - front) / 0.24, 2.0)) * exp(-uWave * 0.95) * uPower;
  float tail = uWave < 0.0 ? 0.0 : smoothstep(0.0, 0.1, front - d) * exp(-max(0.0, uWave - d / ${WAVE_SPEED.toFixed(1)}) * 1.5) * uPower;

  float old = inlay * step(step_, uFrom + 0.5);
  float fresh = inlay * step(step_, uPieces + 0.5) * (1.0 - old);
  float on = old + fresh * behind;
  // 아직 안 붙은 자리도 물결이 지날 때 잠깐 비친다.
  float hint = inlay * (1.0 - on) * clamp(ring * 0.5, 0.0, 0.6);
  vec3 c = mix(base.rgb, shell, clamp(on + hint, 0.0, 1.0));

  float glint = pow(max(0.0, sin(6.2832 * (id * 5.0 + uPhase * 2.0 + world.y * 0.4))), 22.0);
  c += shell * on * (ring * 0.95 + fresh * tail * 0.9 + glint * (0.22 + uGlow * 0.5) + uGlow * 0.35);
  // 옻칠 위로 번지는 옅은 자개빛
  c += vec3(0.42, 0.55, 0.54) * base.a * ring * 0.16;
  gl_FragColor = vec4(min(c, vec3(base.a)), base.a);
}`;

async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.decoding = "async";
  image.src = src;
  await image.decode();
  return image;
}

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (shader === null) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/** 그림 다섯 장을 받아 붓을 만든다. 받지 못하거나 WebGL 이 없으면 null 이다. */
export async function createBellPainter(canvas: HTMLCanvasElement): Promise<BellPainter | null> {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (gl === null) return null;
  const vert = compile(gl, gl.VERTEX_SHADER, VERT), frag = compile(gl, gl.FRAGMENT_SHADER, FRAG), program = gl.createProgram();
  if (vert === null || frag === null || program === null) return null;
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  const sources = [BELL_LAYERS.base, ...BELL_LAYERS.shells, BELL_LAYERS.map];
  let images: HTMLImageElement[];
  try {
    images = await Promise.all(sources.map(loadImage));
  } catch {
    return null;
  }
  if (gl.isContextLost()) return null;
  const [base] = images;
  if (base === undefined) return null;
  canvas.width = base.naturalWidth;
  canvas.height = base.naturalHeight;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

  ["uBase", "uA", "uB", "uC", "uMap"].forEach((name, unit) => {
    const image = images[unit];
    if (image === undefined) return;
    const isMap = name === "uMap";
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    // 조각 차례는 숫자라 색 변환과 부드럽게 섞기를 모두 끈다.
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, isMap ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !isMap);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    const filter = isMap ? gl.NEAREST : gl.LINEAR;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
  });
  gl.uniform4f(gl.getUniformLocation(program, "uBox"), ...BELL_BOX);
  gl.uniform2f(gl.getUniformLocation(program, "uHit"), ...DANGJWA);
  const u = (name: string) => gl.getUniformLocation(program, name);
  const spots = { pieces: u("uPieces"), from: u("uFrom"), wave: u("uWave"), power: u("uPower"), phase: u("uPhase"), glow: u("uGlow") };

  return {
    draw(frame) {
      if (gl.isContextLost()) return;
      gl.uniform1f(spots.pieces, frame.pieces);
      gl.uniform1f(spots.from, frame.from);
      gl.uniform1f(spots.wave, frame.wave);
      gl.uniform1f(spots.power, frame.power);
      gl.uniform1f(spots.phase, frame.phase);
      gl.uniform1f(spots.glow, frame.glow);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
