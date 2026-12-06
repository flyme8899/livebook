// 第一章 第一节 地球的宇宙环境 · 课本七年级上册第 6 页图 1.1（太阳系和银河系示意）。
//
// 照图 1.1 摆：左边是太阳系——太阳在中心，八颗行星由近及远排在各自的轨道上，火星和木星之间是小行星带，
// 一颗彗星拖着尾巴；右边是银河系，两条虚线从太阳系连到银河系上（太阳系所在的那一点）。
// 学生（课本这一页要读懂的三件事）：
//   ① 太阳是一颗恒星，吸引着行星、小行星、彗星围绕它运行，组成太阳系 → 点一下太阳系，它立起来、开始运行；
//   ② 八颗行星由近及远的次序 → 逐个点行星，自己数一遍（读数是真实数据：距太阳多少天文单位、公转一周多少年）；
//   ③ 太阳系是银河系的一小部分 → 点一下银河系，视野拉远：整个太阳系缩成旋臂上的一个点。
// 模型：
//   行星次序、距太阳的距离（天文单位）、公转周期、自转周期、自转轴倾角都是真实数据（NASA Planetary Fact Sheet）；
//   公转按开普勒第三定律 T² ∝ a³ 的真实相对快慢：水星 0.241 年一圈，海王星 164.8 年一圈；自转也按真实周期（地球 3 秒一圈）；
//   行星受光：昼半球朝着太阳亮、夜半球暗，晨昏线柔和；太阳边缘发暗（临边昏暗）、外面裹着日冕；
//   彗星按开普勒第二定律走椭圆轨道（近日点快、远日点慢），离子尾背向太阳、尘埃尾略偏，尾巴越靠近太阳越长；
//   银河系：核球 + 四条旋臂上的恒星（粒子），太阳系在猎户臂上、离银心约 2.6 万光年（课本之外的补充，见面板说明）。
// 画面上做了两处简化，都在面板里写明：轨道半径按“越往外越疏”的趋势重新排过（真实距离从 0.387 到 30.07 天文单位，
// 相差 78 倍，照真实比例画，内行星会挤成一个点）；行星大小按真实比例的 0.45 次方压缩（否则木星比地球大 11 倍）。
// 合规：不画大陆、不画国界（PLAN-geo.md 第七节）。地球只有海洋、云和极冰；火星、木星等是示意花纹，不是真实地形图。
import * as THREE from 'three';
import { buttons, table } from './kit/ui.js';
import { draggable, clamp, lerp } from './kit/interact.js';
import { canvasTex, glowTexture } from './kit/props.js';
import { lessonBar } from './kit/lessonbar.js';
import { qaFlow, sandbox, wrapPointer, paperSheet, think, demoActs } from './kit/chemlesson.js';
import { sfx } from './kit/audio.js';
import { h } from '../ui/Panel.js';

const D2R = Math.PI / 180;
const TAU = Math.PI * 2;

// 真实数据：距太阳的平均距离（天文单位 AU）、公转周期（地球年）、赤道半径（千米）、自转周期（地球日，负数 = 逆向自转）、自转轴倾角（度）
const PLANETS = [
  { id: 'mercury', name: '水星', au: 0.387, yr: 0.241, r: 2440, day: 58.65, tilt: 0.03, color: 0xa9a29b, atmo: [0.55, 0.52, 0.48], atmoK: 0.1, phase: 90 },
  { id: 'venus', name: '金星', au: 0.723, yr: 0.615, r: 6052, day: -243.0, tilt: 177.4, color: 0xe2c48d, atmo: [1.0, 0.92, 0.7], atmoK: 0.55, phase: 200 },
  { id: 'earth', name: '地球', au: 1.000, yr: 1.000, r: 6371, day: 0.997, tilt: 23.4, color: 0x3d7fc9, atmo: [0.45, 0.68, 1.0], atmoK: 0.8, phase: 310 },
  { id: 'mars', name: '火星', au: 1.524, yr: 1.881, r: 3390, day: 1.026, tilt: 25.2, color: 0xc9653f, atmo: [1.0, 0.62, 0.42], atmoK: 0.35, phase: 60 },
  { id: 'jupiter', name: '木星', au: 5.204, yr: 11.862, r: 69911, day: 0.414, tilt: 3.1, color: 0xd8b98a, atmo: [0.95, 0.85, 0.7], atmoK: 0.3, phase: 170 },
  { id: 'saturn', name: '土星', au: 9.583, yr: 29.457, r: 58232, day: 0.444, tilt: 26.7, color: 0xe6d3a3, atmo: [0.98, 0.9, 0.72], atmoK: 0.3, phase: 280, ring: true },
  { id: 'uranus', name: '天王星', au: 19.19, yr: 84.01, r: 25362, day: -0.718, tilt: 97.8, color: 0x9fd8e0, atmo: [0.7, 0.95, 1.0], atmoK: 0.5, phase: 20 },
  { id: 'neptune', name: '海王星', au: 30.07, yr: 164.8, r: 24622, day: 0.671, tilt: 28.3, color: 0x4f7fd8, atmo: [0.45, 0.62, 1.0], atmoK: 0.55, phase: 130 },
];
// 轨道半径（场景里的示意值，米）：保持由近及远的次序和“越往外越疏”的趋势
const ORBIT = [0.022, 0.031, 0.040, 0.050, 0.066, 0.082, 0.098, 0.114];
const rShow = (km) => 0.003 * Math.pow(km / 6371, 0.45);          // 行星在场景里的大小（地球 3 毫米）
const R_SOLAR = 0.128, R_GAL = 0.058;                             // 太阳系轨道面、银河系银盘的半径
const R_SHELL_S = 0.138, R_SHELL_G = 0.08;                       // 两个主体的球：太阳系装在星空球里，银河系装在银晕球里
// 两个球都悬在书页上方：太阳系在左前、银河系在右后，前后错开
const SOLAR_C = new THREE.Vector3(-0.092, 0.156, 0.016), GAL_C = new THREE.Vector3(0.138, 0.098, -0.06), GAL_C2 = new THREE.Vector3(0.01, 0.172, 0.012);
const SOLAR_TILT = 0.3, GAL_TILT0 = 0.72, GAL_TILT1 = 0.2;      // 太阳系轨道面倾角；银河系近景 / 拉远后的倾角（弧度）
const YEAR_SEC = 14, DAY_SEC = 3;                                 // 地球公转一圈 14 秒、自转一圈 3 秒；其余按真实周期
const SUN_R = 0.0115, LIFT = 0.0016;                              // 太阳半径；行星浮在轨道面上方的高度
const BELT = [0.056, 0.062];                                      // 小行星带（火星和木星之间；真实 2.2–3.2 天文单位）
const COMET = { q: 0.021, Q: 0.123, tilt: -8 * D2R, period: 26 }; // 彗星：近日点、远日点、轨道面倾角、一圈多少秒
const COMET_A = (COMET.q + COMET.Q) / 2, COMET_E = (COMET.Q - COMET.q) / (COMET.Q + COMET.q);
const COMET_LIFT = COMET.Q * Math.abs(Math.sin(COMET.tilt)) + 0.0012;   // 轨道面倾斜以后整体抬高，最低点仍不穿到桌面以下
const GAL_K = 1.9;                                                // 拉远以后银河系放大多少倍
const SUN_IN_GAL = new THREE.Vector3(-0.0283, 0, -0.0012);          // 太阳系在银盘上的位置：离银心约 0.52 个银盘半径（2.6 万 / 5 万光年），在猎户臂上
const ease = (k) => k * k * (3 - 2 * k);
const auTxt = (v) => (v < 1 ? v.toFixed(2) : v < 10 ? v.toFixed(2) : v.toFixed(1));
const yrTxt = (v) => (v < 1 ? v.toFixed(3) : v < 10 ? v.toFixed(2) : v.toFixed(1));

// ---------------- 贴图：每颗行星一张等距柱状投影的花纹（示意图，不画真实地形；地球不画大陆） ----------------
const rnd = (() => { let s = 20261102; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();     // 固定的随机序列：每次打开花纹一样
const band = (g, W, H, y, hgt, col, a = 1) => { g.fillStyle = col; g.globalAlpha = a; g.fillRect(0, y * H - hgt * H / 2, W, hgt * H); g.globalAlpha = 1; };
const blot = (g, W, H, n, col, rmin, rmax, a) => { for (let i = 0; i < n; i++) { g.fillStyle = col; g.globalAlpha = a * (0.4 + 0.6 * rnd()); const r = (rmin + (rmax - rmin) * rnd()) * H; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, r * (0.8 + 0.8 * rnd()), r, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; };
const TEX = {
  sun: () => canvasTex(1024, 512, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffb347'); gr.addColorStop(0.5, '#ffd76a'); gr.addColorStop(1, '#ffb347');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    blot(g, W, H, 2600, '#fff3c4', 0.004, 0.014, 0.22);                                         // 米粒组织：一片片亮斑
    blot(g, W, H, 900, '#ff9a2e', 0.006, 0.02, 0.2);
    for (let i = 0; i < 9; i++) { const x = rnd() * W, y = H * (0.3 + 0.4 * rnd()), r = H * (0.012 + 0.018 * rnd()); g.fillStyle = 'rgba(120,58,12,0.55)'; g.beginPath(); g.ellipse(x, y, r * 1.5, r, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(60,26,4,0.7)'; g.beginPath(); g.ellipse(x, y, r * 0.7, r * 0.5, 0, 0, TAU); g.fill(); }   // 黑子
  }),
  mercury: () => canvasTex(512, 256, (g, W, H) => {
    g.fillStyle = '#a39b92'; g.fillRect(0, 0, W, H); blot(g, W, H, 60, '#8d857c', 0.03, 0.12, 0.5); blot(g, W, H, 40, '#b8b0a6', 0.03, 0.1, 0.4);
    for (let i = 0; i < 130; i++) { const x = rnd() * W, y = rnd() * H, r = H * (0.008 + 0.03 * rnd()); g.fillStyle = 'rgba(92,86,80,0.55)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(205,198,188,0.6)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x - r * 0.12, y - r * 0.12, r, 0, TAU); g.stroke(); }   // 陨石坑
  }),
  venus: () => canvasTex(512, 256, (g, W, H) => {
    g.fillStyle = '#e3c58c'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) band(g, W, H, 0.08 + 0.84 * rnd(), 0.03 + 0.05 * rnd(), rnd() > 0.5 ? '#f2dcae' : '#d1ae74', 0.35);   // 浓密大气里的云带
    blot(g, W, H, 30, '#f6e6c2', 0.05, 0.14, 0.25);
  }),
  earth: () => canvasTex(1024, 512, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a5f9e'); gr.addColorStop(0.5, '#2f74c4'); gr.addColorStop(1, '#2a5f9e');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    blot(g, W, H, 70, '#1f5a9c', 0.04, 0.16, 0.45); blot(g, W, H, 50, '#3f8ad6', 0.03, 0.1, 0.35);                     // 深浅不同的海（不画大陆）
    for (let i = 0; i < 170; i++) { const x = rnd() * W, y = H * (0.08 + 0.84 * rnd()), r = H * (0.012 + 0.05 * rnd()); g.fillStyle = `rgba(255,255,255,${0.35 + 0.45 * rnd()})`; g.beginPath(); g.ellipse(x, y, r * (1.6 + 2.4 * rnd()), r * 0.6, (rnd() - 0.5) * 0.5, 0, TAU); g.fill(); }   // 云
    g.fillStyle = '#f4f8fc'; g.fillRect(0, 0, W, H * 0.07); g.fillRect(0, H * 0.93, W, H * 0.07);                       // 极冰
  }),
  mars: () => canvasTex(512, 256, (g, W, H) => {
    g.fillStyle = '#c5653f'; g.fillRect(0, 0, W, H); blot(g, W, H, 46, '#8f4529', 0.05, 0.2, 0.5); blot(g, W, H, 40, '#dc8355', 0.03, 0.12, 0.4);
    g.fillStyle = '#f3ece4'; g.beginPath(); g.ellipse(W / 2, 0, W * 0.3, H * 0.07, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(W / 2, H, W * 0.22, H * 0.05, 0, 0, TAU); g.fill();   // 两极的冰帽
  }),
  jupiter: () => canvasTex(1024, 512, (g, W, H) => {
    const cols = ['#c9a678', '#e6cfa6', '#b98d5e', '#dcc096', '#a87c50', '#e9d6b0', '#c39a6a'];
    g.fillStyle = '#d8b98a'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) band(g, W, H, 0.04 + 0.92 * (i / 29), 0.02 + 0.035 * rnd(), cols[i % cols.length], 0.75);   // 纬向条纹
    for (let i = 0; i < 260; i++) { const y = H * (0.06 + 0.88 * rnd()); g.fillStyle = `rgba(255,244,220,${0.12 + 0.2 * rnd()})`; g.beginPath(); g.ellipse(rnd() * W, y, 6 + 26 * rnd(), 2 + 5 * rnd(), 0, 0, TAU); g.fill(); }   // 条纹里的湍流
    g.fillStyle = '#b4543a'; g.beginPath(); g.ellipse(W * 0.62, H * 0.64, H * 0.11, H * 0.065, 0, 0, TAU); g.fill(); g.strokeStyle = '#e9c9a0'; g.lineWidth = 3; g.stroke();     // 大红斑（南半球）
  }),
  saturn: () => canvasTex(512, 256, (g, W, H) => {
    g.fillStyle = '#e6d3a3'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 22; i++) band(g, W, H, 0.05 + 0.9 * (i / 21), 0.02 + 0.03 * rnd(), ['#f1e2bb', '#d6c08b', '#e9d8ab'][i % 3], 0.6);
  }),
  uranus: () => canvasTex(512, 256, (g, W, H) => { g.fillStyle = '#a6dce3'; g.fillRect(0, 0, W, H); for (let i = 0; i < 10; i++) band(g, W, H, 0.1 + 0.8 * (i / 9), 0.03, '#c4eaf0', 0.35); }),
  neptune: () => canvasTex(512, 256, (g, W, H) => {
    g.fillStyle = '#4a79d2'; g.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) band(g, W, H, 0.08 + 0.84 * (i / 13), 0.035, '#5d8de0', 0.4);
    g.fillStyle = 'rgba(28,48,128,0.7)'; g.beginPath(); g.ellipse(W * 0.4, H * 0.62, H * 0.13, H * 0.07, 0, 0, TAU); g.fill();        // 暗斑
    blot(g, W, H, 26, '#dbe8ff', 0.01, 0.035, 0.7);                                                                              // 高空的亮云
  }),
  ring: () => canvasTex(256, 4, (g, W, H) => {                                  // 土星环：沿半径方向的明暗（有环缝）
    const gr = g.createLinearGradient(0, 0, W, 0);
    gr.addColorStop(0, 'rgba(214,196,150,0.15)'); gr.addColorStop(0.18, 'rgba(232,216,176,0.85)'); gr.addColorStop(0.5, 'rgba(244,232,198,0.95)'); gr.addColorStop(0.66, 'rgba(180,160,120,0.3)'); gr.addColorStop(0.72, 'rgba(90,78,60,0.08)'); gr.addColorStop(0.8, 'rgba(226,208,170,0.7)'); gr.addColorStop(1, 'rgba(190,170,130,0.12)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }),
};

// 行星受光：昼半球朝着太阳亮、夜半球暗，晨昏线柔和；边缘有一圈大气；太阳没点亮时是屋里普通的光
const PLANET_VS = 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }';
const PLANET_FS = `uniform sampler2D map; uniform vec3 uSun; uniform float uOn; uniform vec3 uAtmo; uniform float uAtmoK; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
  void main(){
    vec3 base = texture2D(map, vUv).rgb; vec3 n = normalize(vN);
    float d = dot(n, normalize(uSun - vW)); float day = smoothstep(-0.14, 0.14, d);
    vec3 lit = base * (0.5 + 0.72 * max(d, 0.0)) * vec3(1.0, 0.98, 0.93);
    vec3 dark = base * vec3(0.13, 0.16, 0.25) + vec3(0.008, 0.01, 0.018);
    vec3 V = normalize(cameraPosition - vW); float rim = pow(1.0 - max(dot(n, V), 0.0), 2.6);
    vec3 sun = mix(dark, lit, day) + uAtmo * rim * uAtmoK * (0.25 + 0.75 * day);
    vec3 room = base * (0.82 + 0.2 * max(dot(n, normalize(vec3(-0.35, 0.9, 0.45))), 0.0)) + uAtmo * rim * uAtmoK * 0.35;
    gl_FragColor = vec4(mix(room, sun, uOn), 1.0);
    #include <colorspace_fragment>
  }`;
// 太阳：自己发光，中心亮、边缘暗（临边昏暗），表面花纹跟着自转走
const SUN_FS = `uniform sampler2D map; uniform float uOn; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
  void main(){
    vec3 base = texture2D(map, vUv).rgb; vec3 n = normalize(vN);
    vec3 V = normalize(cameraPosition - vW); float mu = max(dot(n, V), 0.0);
    vec3 glow = base * (0.42 + 0.75 * pow(mu, 0.55)) * vec3(1.0, 0.96, 0.86) * 1.18;
    vec3 off = base * 0.52 * vec3(0.92, 0.86, 0.76);
    gl_FragColor = vec4(mix(off, glow, uOn), 1.0);
    #include <colorspace_fragment>
  }`;

// 球壳（星空球 / 银晕球）：中间通透，能看清里面的东西；越靠边越实、越亮，球的轮廓清楚
const SHELL_FS = `uniform sampler2D map; uniform float uK; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
  void main(){
    vec3 tex = texture2D(map, vUv).rgb; vec3 n = normalize(vN); vec3 V = normalize(cameraPosition - vW);
    float rim = pow(1.0 - abs(dot(n, V)), 1.7);
    gl_FragColor = vec4(mix(tex, tex * 1.3 + vec3(0.16, 0.28, 0.52), rim), mix(0.26, 0.93, rim) * uK);
    #include <colorspace_fragment>
  }`;
const shellMat = (map) => new THREE.ShaderMaterial({ uniforms: { map: { value: map }, uK: { value: 1 } }, vertexShader: PLANET_VS, fragmentShader: SHELL_FS, transparent: true, depthWrite: false });
const skyTex = (c0, c1, c2, n) => canvasTex(1024, 512, (g, Wc, Hc) => {
  const gr = g.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, c0); gr.addColorStop(0.5, c1); gr.addColorStop(1, c2);
  g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(255,255,255,${0.18 + rnd() * 0.62})`; g.beginPath(); g.arc(rnd() * Wc, Hc * (0.06 + 0.88 * rnd()), 0.5 + rnd() * 1.7, 0, TAU); g.fill(); }
});

export default {
  id: 'cosmos',
  fig: '图1.1',
  title: '太阳系和银河系',
  style: 'real',
  flow: 'explore',
  ask: '太阳系有八颗行星。按照与太阳的距离由近及远，地球排第几？',
  guess: { options: ['第 2', '第 3', '第 5', '第 8'], answer: 1 },          // 动手看里的“先猜一下（可以不猜）”
  need: '把太阳系立起来，逐个点八颗行星，数出它们离太阳由近及远的次序；再点一下银河系把视野拉远，找到太阳系在旋臂上的位置',
  conclusion: {
    crops: [{ page: 10, rect: [138, 152, 460, 348] }, { page: 10, rect: [42, 558, 464, 600] }],
    quote: '晴朗的夜晚，我们仰望天空，可以看到很多星星。每颗星星都是宇宙中的一员。我们人类的家园——地球，也是宇宙中的一员。宇宙很大，地球在哪里呢？我们看到的星星，大多都是恒星。太阳就是一颗恒星。太阳吸引着行星、小行星、彗星等围绕它运行，组成太阳系。太阳系是银河系的一小部分（图1.1），而银河系也只是茫茫宇宙的一小部分。太阳系有八颗行星，按照与太阳的距离，由近及远依次是水星、金星、地球、火星、木星、土星、天王星和海王星。',
    why: '八颗行星由近及远是<b>水星、金星、地球、火星、木星、土星、天王星、海王星</b>——地球排<b>第 3</b>。前四颗（水星、金星、地球、火星）离太阳近、个头小；后四颗里木星、土星最大，天王星、海王星离得最远。<br>离太阳越近的行星跑得越快：水星 0.241 年就绕太阳一圈，地球要 1 年，海王星要 164.8 年。<br>课本之外的补充：银河系直径约 10 万光年，太阳系在一条旋臂（猎户臂）上，离银河系中心约 2.6 万光年——太阳系是银河系的一小部分，银河系又只是可观测宇宙里数不清的星系中的一个。',
    src: '课本七年级上册第 6 页 · 第一章 第一节 地球的宇宙环境（图 1.1 太阳系和银河系示意）',
  },

  create({ tag, look, back }) {
    const root = new THREE.Group(), group = new THREE.Group();
    root.add(group);
    let S = null, W = null;
    const status = (m) => { if (!S.demo) W?.status(m); else bar.caption(m); };
    const done = (id) => { if (!S.demo) bar.done(id); };

    paperSheet(group, { w: 0.42, d: 0.3, x: 0, z: 0.0 });

    // ================= 太阳系：悬在桌面上方、轨道面朝镜头倾斜 =================
    const shadowPlane = new THREE.Mesh(new THREE.CircleGeometry(0.27, 64), new THREE.ShadowMaterial({ opacity: 0.4 }));      // 两个球悬在书页上方，桌面上只有它们的影子
    shadowPlane.rotation.x = -Math.PI / 2; shadowPlane.position.set(0.02, 0.0012, 0); shadowPlane.receiveShadow = true; shadowPlane.renderOrder = 2; shadowPlane.raycast = () => {}; group.add(shadowPlane);
    const solar = new THREE.Group(); solar.position.copy(SOLAR_C); solar.rotation.set(SOLAR_TILT, 0, 0.05); group.add(solar);
    const shellTex = skyTex('#16284c', '#22406f', '#16284c', 900);
    const shellS = new THREE.Mesh(new THREE.SphereGeometry(R_SHELL_S, 64, 40), shellMat(shellTex)); shellS.raycast = () => {}; shellS.renderOrder = 10; solar.add(shellS);      // 太阳系装在这个星空球里
    const ringM = new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.5 });
    for (const r of ORBIT) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.00035, 6, 160), ringM); t.rotation.x = Math.PI / 2; t.position.y = 0.0012; t.raycast = () => {}; solar.add(t); }

    // 太阳：一颗恒星（自己发光）+ 日冕
    const sun = new THREE.Group(); sun.position.y = SUN_R + LIFT; solar.add(sun);
    const uSunOn = { value: 0 };
    const sunTex = TEX.sun();
    const sunBall = new THREE.Mesh(new THREE.SphereGeometry(SUN_R, 48, 32), new THREE.ShaderMaterial({ uniforms: { map: { value: sunTex }, uOn: uSunOn }, vertexShader: PLANET_VS, fragmentShader: SUN_FS }));
    sunBall.raycast = () => {}; sun.add(sunBall);
    const corona = new THREE.Mesh(new THREE.SphereGeometry(SUN_R * 1.16, 40, 28), new THREE.MeshBasicMaterial({ color: 0xffb84a, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide }));
    corona.raycast = () => {}; corona.renderOrder = 7; sun.add(corona);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0xffc24d, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.scale.setScalar(0.11); glow.renderOrder = 8; sun.add(glow);
    const rays = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g, Wc, Hc) => { for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + rnd() * 0.3, len = Wc * (0.3 + 0.18 * rnd()), wdt = 0.05 + 0.05 * rnd(); const gr = g.createLinearGradient(Wc / 2, Hc / 2, Wc / 2 + Math.cos(a) * len, Hc / 2 + Math.sin(a) * len); gr.addColorStop(0, 'rgba(255,236,170,0.55)'); gr.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(Wc / 2, Hc / 2); g.lineTo(Wc / 2 + Math.cos(a - wdt) * len, Hc / 2 + Math.sin(a - wdt) * len); g.lineTo(Wc / 2 + Math.cos(a + wdt) * len, Hc / 2 + Math.sin(a + wdt) * len); g.closePath(); g.fill(); } }), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    rays.scale.setScalar(0.075); rays.renderOrder = 8; sun.add(rays);

    // 八颗行星：轴倾角 → 自转 → 受光的球（+ 环）
    const uSunW = { value: new THREE.Vector3() };                             // 太阳的世界坐标（每帧更新，行星受光用）
    const planetTex = {};
    const planets = PLANETS.map((p, i) => {
      const r = rShow(p.r), g = new THREE.Group(); solar.add(g);
      const tilt = new THREE.Group(); tilt.rotation.z = -p.tilt * D2R; tilt.position.y = r + LIFT; g.add(tilt);
      const spin = new THREE.Group(); tilt.add(spin);
      const tex = (planetTex[p.id] = TEX[p.id]());
      const m = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, uSun: uSunW, uOn: uSunOn, uAtmo: { value: new THREE.Vector3(...p.atmo) }, uAtmoK: { value: p.atmoK } }, vertexShader: PLANET_VS, fragmentShader: PLANET_FS });
      const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), m); ball.castShadow = true; ball.raycast = () => {}; spin.add(ball);
      if (p.ring) {                                                          // 土星环：径向明暗的贴图，垂直于自转轴
        const r0 = r * 1.32, r1 = r * 2.35, geo = new THREE.RingGeometry(r0, r1, 128, 1), pos = geo.attributes.position, uv = geo.attributes.uv;
        for (let k = 0; k < pos.count; k++) uv.setXY(k, (Math.hypot(pos.getX(k), pos.getY(k)) - r0) / (r1 - r0), 0.5);
        const rg = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: TEX.ring(), transparent: true, side: THREE.DoubleSide, depthWrite: false })); rg.rotation.x = -Math.PI / 2; rg.castShadow = true; rg.raycast = () => {}; rg.renderOrder = 5; tilt.add(rg);
      }
      const pickR = Math.max(r * 1.15 + 0.0008, p.ring ? r * 2.0 : 0);            // 点得中整颗行星（带环的把环也算进去），又不至于盖住旁边那颗
      const pick = new THREE.Mesh(new THREE.CylinderGeometry(pickR, pickR, 0.03, 12), new THREE.MeshBasicMaterial({ visible: false })); pick.position.y = 0.016; pick.userData.pick = true; g.add(pick);
      const name = tag(p.name, 'pl-name'); name.loc(g, 0, (i % 2 ? -1 : 1) * (r * 2 + 0.008), 0);       // 一上一下错开，名字不叠在一起
      return { p, i, r, g, tilt, spin, pick, name, ang: p.phase * D2R };
    });

    // 小行星带：火星和木星之间一圈大小不一、形状不规则的小石块
    const belt = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0x9d958a, roughness: 0.95, metalness: 0.02, flatShading: true }), 420);
    const beltSeed = [];
    { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), v = new THREE.Vector3();
      for (let i = 0; i < 420; i++) { const a = (i / 420) * TAU + rnd() * 0.12, rr = lerp(BELT[0], BELT[1], rnd()), sz = 0.00035 + 0.0009 * rnd() * rnd(); e.set(rnd() * TAU, rnd() * TAU, rnd() * TAU); q.setFromEuler(e); s.set(sz * (0.7 + 0.7 * rnd()), sz * (0.6 + 0.6 * rnd()), sz * (0.7 + 0.8 * rnd())); v.set(Math.cos(a) * rr, 0.0018 + sz * 0.6, -Math.sin(a) * rr); m.compose(v, q, s); belt.setMatrixAt(i, m); beltSeed.push({ a, rr, sz }); } }
    belt.castShadow = true; belt.raycast = () => {}; solar.add(belt);
    const beltTag = tag('小行星带', 'pl-note'); beltTag.loc(solar, -0.058, 0.006, 0.012);

    // 彗星：不规则的彗核 + 发光的彗发 + 离子尾（背向太阳）+ 尘埃尾（略偏、略弯）
    const cometPlane = new THREE.Group(); cometPlane.position.y = COMET_LIFT; solar.add(cometPlane);      // 倾斜的轨道面，整体抬到桌面以上
    const comet = new THREE.Group(); cometPlane.add(comet);
    const nucleusGeo = new THREE.IcosahedronGeometry(0.0017, 1); { const pa = nucleusGeo.attributes.position; for (let k = 0; k < pa.count; k++) { const x = pa.getX(k), y = pa.getY(k), z = pa.getZ(k), f = 0.78 + 0.34 * rnd(); pa.setXYZ(k, x * f * 1.25, y * f * 0.85, z * f); } nucleusGeo.computeVertexNormals(); }
    const nucleus = new THREE.Mesh(nucleusGeo, new THREE.MeshStandardMaterial({ color: 0x8c8f98, roughness: 0.9, flatShading: true })); nucleus.position.y = 0.003; nucleus.castShadow = true; nucleus.raycast = () => {}; comet.add(nucleus);
    const coma = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0xbfe6ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); coma.position.y = 0.003; coma.scale.setScalar(0.012); coma.renderOrder = 9; comet.add(coma);
    const tailGeo = new THREE.ConeGeometry(1, 1, 16, 1, true); tailGeo.translate(0, -0.5, 0);        // 顶点在彗核，尾巴朝 +y 方向伸出去
    const ionM = new THREE.MeshBasicMaterial({ color: 0x7fb4ff, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const dustM = new THREE.MeshBasicMaterial({ color: 0xf3e3c0, transparent: true, opacity: 0.38, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const ionTail = new THREE.Mesh(tailGeo, ionM); ionTail.position.y = 0.003; ionTail.raycast = () => {}; ionTail.renderOrder = 8; comet.add(ionTail);
    const dustTail = new THREE.Mesh(tailGeo, dustM); dustTail.position.y = 0.003; dustTail.raycast = () => {}; dustTail.renderOrder = 7; comet.add(dustTail);
    const cometTag = tag('彗星', 'pl-note'); cometTag.loc(comet, 0, 0.011, 0);
    let cometTh = 0.9;                                                    // 彗星的真近点角（弧度）
    const cometPos = (th) => { const r = (COMET_A * (1 - COMET_E * COMET_E)) / (1 + COMET_E * Math.cos(th)); return new THREE.Vector3(Math.cos(th) * r, 0, -Math.sin(th) * r); };
    { const pts = []; for (let i = 0; i <= 96; i++) pts.push(cometPos((i / 96) * TAU).setY(0.001)); const c = new THREE.CatmullRomCurve3(pts, true); const path = new THREE.Mesh(new THREE.TubeGeometry(c, 120, 0.00022, 5, true), new THREE.MeshBasicMaterial({ color: 0x9fb6e0, transparent: true, opacity: 0.35 })); path.rotation.z = COMET.tilt; path.raycast = () => {}; cometPlane.add(path); }

    // ================= 银河系：按真实结构用三维分布的恒星粒子搭出来（不用平面贴图） =================
    // 银河系是棒旋星系：中心一个球状的核球，核球里横着一根棒，棒的两端伸出四条旋臂，旋臂所在的是有厚度的银盘，
    // 银盘外面裹着球形的银晕，银晕里散着几十个球状星团。太阳系在猎户臂上，离银心约 2.6 万光年。
    const galaxy = new THREE.Group(); galaxy.position.copy(GAL_C); galaxy.rotation.set(GAL_TILT0, 0.35, 0); group.add(galaxy);
    const haloTex = skyTex('#131d3a', '#1d2e56', '#131d3a', 420);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(R_SHELL_G, 48, 32), shellMat(haloTex)); halo.raycast = () => {}; halo.renderOrder = 10; galaxy.add(halo);      // 银晕球：银河系装在里面
    const R_D = R_GAL * 0.94;                                            // 银盘半径（真实直径约 10 万光年）
    const gauss = () => { let u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * rnd()); };
    const mkCloud = (n, fill, size) => {
      const p = new Float32Array(n * 3), c = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const v = fill(i); p.set([v[0], v[1], v[2]], i * 3); c.set([v[3], v[4], v[5]], i * 3); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: glowTexture(), vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
      pts.renderOrder = 3; galaxy.add(pts);
      return geo;
    };
    const BAR_ANG = 0.5;                                                  // 棒的方向（弧度）；四条旋臂从棒的两端伸出来
    const bulgeGeo = mkCloud(1700, () => {                                // 核球：中间那一团年老的恒星，球状
      const r = Math.abs(gauss()) * 0.13 * R_D, th = rnd() * TAU, ph = Math.acos(2 * rnd() - 1), w = rnd();
      return [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.72, r * Math.sin(ph) * Math.sin(th), 1.0, 0.86 + 0.1 * w, 0.6 + 0.14 * w];
    }, 0.0022);
    const barGeo = mkCloud(900, () => {                                   // 棒：穿过核球的一根长椭球
      const a = 0.34 * R_D, b = 0.075 * R_D; let x, y, z;
      do { x = (rnd() * 2 - 1) * a; y = (rnd() * 2 - 1) * b; z = (rnd() * 2 - 1) * b; } while ((x / a) ** 2 + (y / b) ** 2 + (z / b) ** 2 > 1);
      const w = rnd();
      return [x * Math.cos(BAR_ANG) - z * Math.sin(BAR_ANG), y, x * Math.sin(BAR_ANG) + z * Math.cos(BAR_ANG), 1.0, 0.88 + 0.08 * w, 0.66 + 0.12 * w];
    }, 0.002);
    const diskGeo = mkCloud(5200, (i) => {                                // 银盘：四条旋臂（对数螺线）上的年轻恒星，盘有厚度、内厚外薄；少数是粉色的恒星形成区
      const arm = i % 4, t = Math.pow(rnd(), 0.72), th = BAR_ANG + arm * (Math.PI / 2) + t * 3.3 + gauss() * (0.16 + 0.12 * t);
      const rr = (0.17 + t * 0.83) * R_D * (1 + gauss() * 0.045), w = rnd(), hot = rnd() < 0.06;
      return [Math.cos(th) * rr, gauss() * 0.01 * R_D * (1 + 2.2 * (1 - t)), -Math.sin(th) * rr, hot ? 1.0 : 0.72 + 0.2 * w, hot ? 0.62 : 0.82 + 0.12 * w, hot ? 0.74 : 1.0 - 0.16 * w];
    }, 0.002);
    const haloStarsGeo = mkCloud(1300, () => {                           // 银晕：银盘外面一圈球形、稀疏的年老恒星
      const r = (0.16 + 0.8 * Math.pow(rnd(), 1.4)) * R_SHELL_G, th = rnd() * TAU, ph = Math.acos(2 * rnd() - 1), w = rnd();
      return [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th), 0.8 + 0.12 * w, 0.66 + 0.1 * w, 0.5 + 0.1 * w];
    }, 0.0017);
    const gcGeo = mkCloud(46, () => {                                     // 球状星团：银晕里一团团密集的恒星
      const r = (0.22 + 0.68 * rnd()) * R_SHELL_G, th = rnd() * TAU, ph = Math.acos(2 * rnd() - 1);
      return [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th), 1.0, 0.93, 0.78];
    }, 0.0048);
    const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0xffe9b8, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));      // 银心那一点亮光
    core.scale.setScalar(R_D * 0.5); core.renderOrder = 4; galaxy.add(core);
    const galPick = new THREE.Mesh(new THREE.SphereGeometry(R_SHELL_G, 24, 16), new THREE.MeshBasicMaterial({ visible: false })); galPick.userData.pick = true; galaxy.add(galPick);      // 点这个球的任何地方都算点银河系
    const galTag = tag('银河系', 'pl-name'); galTag.loc(galaxy, 0, 0, R_SHELL_G + 0.008);
    // 太阳系在银河系里的那个点（拉远以后才看得见）
    const dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0xffd24d, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    dot.scale.setScalar(0.016); dot.renderOrder = 20; dot.position.set(SUN_IN_GAL.x, 0.002, SUN_IN_GAL.z); galaxy.add(dot);
    const dotRing = new THREE.Mesh(new THREE.RingGeometry(0.0034, 0.0042, 32), new THREE.MeshBasicMaterial({ color: 0xffb02e, transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
    dotRing.rotation.x = -Math.PI / 2; dotRing.position.set(SUN_IN_GAL.x, 0.0025, SUN_IN_GAL.z); dotRing.renderOrder = 21; galaxy.add(dotRing);
    const hereTag = tag('太阳系在这里', 'pl-here'); hereTag.loc(galaxy, SUN_IN_GAL.x, 0.008, SUN_IN_GAL.z);

    // 课本图 1.1 里从太阳系连到银河系的两条虚线（两头都跟着各自的倾斜）
    const linkM = new THREE.MeshBasicMaterial({ color: 0x4a90d9, transparent: true, opacity: 0.8 });
    const links = new THREE.Group(); group.add(links);
    const eS = new THREE.Euler(SOLAR_TILT, 0, 0.05), eG = new THREE.Euler(GAL_TILT0, 0.35, 0);
    for (const [a, b] of [[new THREE.Vector3(R_SHELL_S * 0.72, 0, -R_SHELL_S * 0.66).applyEuler(eS).add(SOLAR_C), new THREE.Vector3(-R_SHELL_G * 0.55, 0, -R_SHELL_G * 0.3).applyEuler(eG).add(GAL_C)],
      [new THREE.Vector3(R_SHELL_S * 0.72, 0, R_SHELL_S * 0.66).applyEuler(eS).add(SOLAR_C), new THREE.Vector3(-R_SHELL_G * 0.55, 0, R_SHELL_G * 0.55).applyEuler(eG).add(GAL_C)]]) {
      const v = b.clone().sub(a), n = Math.max(4, Math.round(v.length() / 0.006));
      for (let i = 0; i < n; i += 2) { const d = new THREE.Mesh(new THREE.BoxGeometry(v.length() / n, 0.0004, 0.0008), linkM); d.position.copy(a).addScaledVector(v, (i + 0.5) / n); d.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), v.clone().normalize()); d.raycast = () => {}; links.add(d); }
    }
    // 空间里的星星：散布在两个球之外的空间里，远近大小不一，给整个空间纵深
    const N_BG = 1300, bp = new Float32Array(N_BG * 3), bc = new Float32Array(N_BG * 3);
    for (let i = 0; i < N_BG; i++) {
      let x, y, z;
      do { x = (rnd() - 0.5) * 0.5; y = 0.012 + rnd() * rnd() * 0.3; z = -0.19 + rnd() * 0.34; }
      while (Math.hypot(x - SOLAR_C.x, y - SOLAR_C.y, z - SOLAR_C.z) < R_SHELL_S + 0.012 || Math.hypot(x - GAL_C.x, y - GAL_C.y, z - GAL_C.z) < R_SHELL_G + 0.012);      // 不撒进两个球里面
      bp.set([x, y, z], i * 3);
      const w = rnd(); bc.set([0.2 + 0.22 * w, 0.28 + 0.24 * w, 0.48 + 0.26 * w], i * 3);
    }
    const bgGeo = new THREE.BufferGeometry(); bgGeo.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bgGeo.setAttribute('color', new THREE.BufferAttribute(bc, 3));
    const bgStars = new THREE.Points(bgGeo, new THREE.PointsMaterial({ size: 0.0022, map: glowTexture(), vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true }));
    bgStars.renderOrder = 2; group.add(bgStars);

    const solarPick = new THREE.Mesh(new THREE.CylinderGeometry(R_SOLAR, R_SOLAR, 0.012, 32), new THREE.MeshBasicMaterial({ visible: false })); solarPick.position.y = 0.006; solarPick.userData.pick = true; solar.add(solarPick);
    const card = tag('', 'cond'); card.px = [0, -92];

    // ================= 状态 =================
    const fresh = () => ({ demo: false, up: false, upK: 0, t: 0, named: {}, zoom: false, zoomK: 0, sel: -1, selK: 0 });
    S = fresh();
    const setSel = (i) => { S.sel = i; S.selK = 0; };
    const Y = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3(), sunAtV = new THREE.Vector3();
    const place = () => {
      for (const q of planets) { const r = ORBIT[q.i]; q.g.position.set(Math.cos(q.ang) * r, 0, -Math.sin(q.ang) * r); }
      const c = cometPos(cometTh); comet.position.set(c.x, 0, c.z);
      comet.position.applyAxisAngle(new THREE.Vector3(0, 0, 1), COMET.tilt);
      const away = comet.position.clone().setY(0).normalize();                    // 尾巴背向太阳
      const rr = comet.position.length(), len = clamp(0.01 + 0.00042 / Math.max(0.02, rr), 0.01, 0.05);
      ionTail.quaternion.setFromUnitVectors(Y, away); ionTail.scale.set(0.0011, len, 0.0011);
      tmp.copy(away).applyAxisAngle(Y, 0.3);                                       // 尘埃尾：受辐射压和轨道运动影响，略微偏开
      dustTail.quaternion.setFromUnitVectors(Y, tmp); dustTail.scale.set(0.0026, len * 0.78, 0.0026);
      ionM.opacity = 0.6 * S.upK; dustM.opacity = 0.38 * S.upK; coma.material.opacity = 0.85 * S.upK;
      coma.scale.setScalar(clamp(0.007 + 0.00016 / Math.max(0.02, rr), 0.007, 0.016));
    };
    place();

    const A = {
      rise() {
        if (S.zoom) { A.zoom(); return; }
        S.up = !S.up; sfx.clink?.({ freq: 620, gain: 0.03 });
        if (S.up) { done('rise'); status('太阳系<b>运行</b>起来了：太阳发光，八颗行星、小行星带和彗星都围绕太阳运行。点一点每颗行星，看看它们离太阳的次序。'); }
        else status('停下来了。');
      },
      pick(i) {
        if (S.zoom) return;
        const q = planets[i]; if (!S.up) { S.up = true; done('rise'); }
        S.named[i] = true; setSel(i); sfx.clink?.({ freq: 880 + i * 60, gain: 0.025 });
        log(i);
        status(`<b>${q.p.name}</b>：离太阳第 <b>${i + 1}</b> 近，距太阳 <b>${auTxt(q.p.au)}</b> 天文单位，绕太阳一圈 <b>${yrTxt(q.p.yr)}</b> 年。`);
        if (Object.keys(S.named).length === 8) { done('name'); W?.t1.open(); status('八颗行星都点过了：由近及远是水星、金星、地球、火星、木星、土星、天王星、海王星。在左边作答。'); }
      },
      zoom() {
        S.zoom = !S.zoom; sfx.clink?.({ freq: S.zoom ? 420 : 760, gain: 0.03 });
        if (S.zoom) { done('zoom'); status('视野拉远了：整个太阳系缩成银河系旋臂上的<b>一个点</b>——太阳系是银河系的<b>一小部分</b>。再点一下回到太阳系。'); }
        else status('回到太阳系。');
      },
      reset() { W?.ui?.relock?.(); S = fresh(); W?.tbl.clear(); if (W) { W.t1.close(); W.t2.close(); W.next.hidden = true; } bar.undo('rise', 'name', 'zoom', 'think'); status('全部重新摆好了，记录也清空了。'); },
    };
    const log = (i) => { const q = planets[i]; if (!S.demo) W?.tbl.add([`第 <b>${i + 1}</b> 近`, `<b>${q.p.name}</b>`, `${auTxt(q.p.au)} 天文单位`, `${yrTxt(q.p.yr)} 年`]); };

    const drag = draggable(group, [], { taps: [
      { obj: solarPick, hint: () => (S.zoom ? '点一下：回到太阳系' : S.up ? '太阳系在运行' : '点一下：让太阳系运行起来'), onTap: () => A.rise() },
      { obj: galPick, hint: () => (S.zoom ? '点一下：回到太阳系' : '点一下：把视野拉远到银河系'), onTap: () => A.zoom() },
      ...planets.map((q) => ({ obj: q.pick, hint: () => `点一下：${S.zoom ? '回到太阳系再点' : '看这颗行星'}`, onTap: () => A.pick(q.i) })),
    ], tip: tag('', 'pill') });
    const act = demoActs(drag, group);

    const bar = lessonBar({
      look, back, group,
      steps: [
        { id: 'rise', title: '让太阳系运行', todo: '点一下<b>太阳系</b>，让它运行起来：太阳发光，行星、小行星带和彗星围绕太阳运行。', target: () => (S.up || S.zoom ? null : solarPick) },
        { id: 'name', title: '数一数八颗行星', todo: '逐个点<b>八颗行星</b>，读出它们离太阳由近及远的次序、距离和公转周期。', target: () => { const q = planets.find((x) => !S.named[x.i]); return S.zoom || !q ? null : q.pick; } },
        { id: 'zoom', title: '拉远到银河系', todo: '点一下右边的<b>银河系</b>，把视野拉远：看整个太阳系在银河系里占多大地方。', target: () => (S.zoom ? null : galPick) },
        { id: 'think', title: '想一想', todo: '在左边回答两个问题。' },
      ],
      reels: {
        demo: {
          seal: '演示', label: '老师演示',
          ...sandbox({ get: () => S, set: (s) => { S = s; }, fresh, bar: () => bar, apply: () => { place(); } }),
          shots: [
            { cap: '课本图 1.1：太阳系和银河系示意。左边是太阳系，右边是银河系。', dur: 4.5, cam: [[0, 0.1, 0.01], [0.05, 0.35, 1], 0.72] },
            { cap: '点一下太阳系，它就运行起来：太阳是一颗恒星，吸引着行星、小行星、彗星围绕它运行。', dur: 6, cam: [[SOLAR_C.x, 0.14, SOLAR_C.z], [0.1, 0.4, 1], 0.42], during: act.tap(solarPick, 0.15) },
            { cap: '八颗行星由近及远：水星、金星、地球、火星、木星、土星、天王星、海王星。', dur: 6.5, cam: [[SOLAR_C.x, 0.14, SOLAR_C.z], [0.06, 0.7, 1], 0.36], during: act.seq(...[2, 0, 4, 7].map((i, k) => act.tap(planets[i].pick, 0.12 + k * 0.2))) },
            { cap: '点一下银河系，视野拉远：整个太阳系缩成旋臂上的一个点——太阳系是银河系的一小部分。', dur: 7, cam: [[0, 0.12, 0.01], [0.04, 0.4, 1], 0.78], during: act.tap(galPick, 0.2) },
            { cap: '回到太阳系。演示完了，下面换你自己做。', dur: 4.5, cam: [[SOLAR_C.x, 0.14, SOLAR_C.z], [0.1, 0.4, 1], 0.42], during: act.tap(galPick, 0.12) },
          ],
        },
      },
    });
    const pointer = wrapPointer(drag, bar);

    // ================= 每帧 =================
    const step = (h) => {
      S.upK = clamp(S.upK + (S.up ? h * 1.4 : -h * 2.2), 0, 1);
      S.zoomK = clamp(S.zoomK + (S.zoom ? h * 0.55 : -h * 0.9), 0, 1);
      S.selK = Math.min(1, S.selK + h * 2.5);
      if (S.up) {
        S.t += h;
        for (const q of planets) {
          q.ang += (h * TAU) / (q.p.yr * YEAR_SEC);                                     // 公转：真实周期，离太阳越近越快
          q.spin.rotation.y += (h * TAU) / (q.p.day * DAY_SEC);                        // 自转：真实周期（负数 = 逆向）
        }
        sunBall.rotation.y += h * 0.35;                                                 // 太阳也在自转
        cometTh += (h * TAU / COMET.period) * (COMET_A * COMET_A * Math.sqrt(1 - COMET_E * COMET_E)) / Math.pow(cometPos(cometTh).length(), 2);   // 开普勒第二定律（面积速度守恒）：近日点快、远日点慢
        if (cometTh > TAU) cometTh -= TAU;
      }
      place();
      // 太阳：运行起来才发光
      uSunOn.value = S.upK;
      const breathe = 1 + 0.035 * Math.sin(S.t * 2.2);
      glow.material.opacity = 0.9 * S.upK; glow.scale.setScalar(0.11 * breathe);
      rays.material.opacity = 0.75 * S.upK; rays.material.rotation += h * 0.12;
      corona.material.opacity = 0.24 * S.upK; corona.scale.setScalar(breathe);
      ringM.opacity = 0.32 + 0.3 * S.upK;
      // 尺度：太阳系缩进银河系
      const k = ease(S.zoomK);
      galaxy.scale.setScalar(lerp(1, GAL_K, k)); galaxy.position.lerpVectors(GAL_C, GAL_C2, k); galaxy.rotation.set(lerp(GAL_TILT0, GAL_TILT1, k), 0.35, 0);
      const sunAt = sunAtV.copy(SUN_IN_GAL).applyEuler(galaxy.rotation).multiplyScalar(galaxy.scale.x).add(galaxy.position);
      solar.scale.setScalar(lerp(1, 0.024, k)); solar.position.lerpVectors(SOLAR_C, sunAt, k);
      links.visible = k < 0.02;
      dot.material.opacity = clamp((k - 0.55) * 2.4, 0, 1); dotRing.material.opacity = clamp((k - 0.7) * 3, 0, 1);
      dotRing.scale.setScalar(1 + 0.25 * Math.sin(S.t * 3));
      // 太阳的世界坐标（行星受光用）
      sun.getWorldPosition(uSunW.value);
      // 标签
      const near = k < 0.25;
      for (const q of planets) q.name.show(near);
      beltTag.show(near && S.upK > 0.4); cometTag.show(near && S.upK > 0.4);
      galTag.show(k < 0.3); hereTag.show(k > 0.8);
      // 读数卡片
      const q = planets[S.sel];
      if (q && near && !bar.playing) {
        card.text(`<div class="cc"><div class="cc-t"><span class="cc-name">${q.p.name}</span></div><div class="cc-more">`
          + `<div class="cc-obs">离太阳第 <b>${q.i + 1}</b> 近</div>`
          + `<div class="cc-obs">距太阳 <b>${auTxt(q.p.au)}</b> 天文单位</div>`
          + `<div class="cc-obs">绕太阳一圈 <b>${yrTxt(q.p.yr)}</b> 年</div></div></div>`).loc(q.g, 0, q.r * 2 + 0.014, 0).show(true);
      } else card.show(false);
    };

    return {
      group: root,
      pointer,
      card: false,
      toggles: ['cards', 'steps'],
      size: { w: 0.48, d: 0.36, h: 0.3 },
      view: { elev: 24, azim: -12, lookY: 0.5, frameMargin: 1.05 },
      mount(ui) {
        ui.el.classList.add('xuean');
        const ctx = () => [...W.tbl.el.querySelectorAll('tbody tr')].map((tr) => `<div>${tr.children[0].innerHTML}：${tr.children[1].innerHTML}（${tr.children[2].innerHTML}，${tr.children[3].innerHTML}）</div>`).join('');
        const t2 = think({ title: '想一想', ctx, status: (m) => ui.status(m),
          q: '太阳系和银河系是什么关系？',
          options: ['太阳系是银河系的一小部分', '太阳系和银河系一样大', '银河系是太阳系的一小部分'],
          wrong: ['把视野拉远看看：整个太阳系在银河系里占多大地方？', '看图 1.1：太阳系只是银河系里的一个点。'],
          ok: '对：太阳系是银河系的一小部分，而银河系也只是茫茫宇宙的一小部分。可以掀开结论看看。',
          onOk: () => { next.hidden = false; done('think'); } });
        const t1 = think({ title: '想一想', ctx, status: (m) => ui.status(m),
          q: '太阳系有八颗行星，按照与太阳的距离由近及远，地球排第几？',
          options: ['第 3', '第 2', '第 5', '第 8'],
          wrong: ['看记录表：由近及远是水星、金星、地球……地球前面有几颗？', '比地球离太阳更近的只有水星和金星两颗。', '由近及远是水星、金星、地球、火星、木星、土星、天王星、海王星。'],
          ok: '对：由近及远是水星、金星、地球、火星、木星、土星、天王星、海王星，地球排第 3。',
          onOk: () => t2.open() });
        const next = h('button', { class: 'go big-next', hidden: true, onclick: () => ui.go(2) }, '对照课本原文 →');
        const tbl = table(['离太阳', '行星', '距离', '公转周期']);
        const more = h('details', { class: 'more' }, h('summary', {}, '更多'), buttons([{ text: '全部重来（清空记录）', ghost: true, onClick: () => A.reset() }]).el);
        const note = h('p', { class: 'fineprint', html: '说明：行星的次序、距太阳的距离（天文单位，1 天文单位 ≈ 1.5 亿千米）、公转周期、自转周期和自转轴倾角都是真实数据（NASA Planetary Fact Sheet）；公转快慢按真实周期算，所以水星一圈只要 0.241 年，海王星要 164.8 年。<br>画面做了两处简化：轨道半径重新排过（真实距离从 0.387 到 30.07 天文单位，相差 78 倍，照真实比例画内行星会挤成一个点）；行星大小按真实比例的 0.45 次方压缩（否则木星比地球大 11 倍）。行星表面的花纹是示意，不是真实地形图；地球只画了海洋、云和极冰，没有画大陆。<br>银河系直径约 10 万光年，太阳系在猎户臂上、离银河系中心约 2.6 万光年——这两条是课本之外的补充。' });
        ui.controls.append(t1.el, t2.el, next, more, note);
        ui.data.append(tbl.el);
        const dt = ui.data.previousElementSibling; if (dt?.classList.contains('bar-title')) dt.textContent = '观察记录';
        W = { ui, tbl, t1, t2, next, status: (m) => ui.status(m) };
        bar.attach(ui);
        ui.status('图 1.1：太阳系和银河系示意。可以先看<b>老师演示</b>，也可以直接动手：先点一下左边的<b>太阳系</b>，让它运行起来。');
      },
      update(dt) { const k = bar.update(dt); step(Math.min(dt, 1 / 30) * k); },
      dispose() { bar.dispose(); sunTex.dispose(); shellTex.dispose(); haloTex.dispose(); bulgeGeo.dispose(); barGeo.dispose(); diskGeo.dispose(); haloStarsGeo.dispose(); gcGeo.dispose(); bgGeo.dispose(); for (const t of Object.values(planetTex)) t.dispose(); },
      debug: { get S() { return S; }, A, bar, picks: { solar: solarPick, galaxy: galPick, planets: planets.map((q) => q.pick) },
        qa: qaFlow(drag, [
          { name: '让太阳系运行', tap: solarPick, wait: 2 },
          ...planets.map((q) => ({ name: `点${q.p.name}`, tap: q.pick, wait: 0.5 })),
          { name: '拉远到银河系', tap: galPick, wait: 3 },
          { name: '答第一题', run: () => W.t1.el.querySelector('button').click() },
          { name: '答第二题', run: () => W.t2.el.querySelector('button').click() },
        ]) },
    };
  },
};
