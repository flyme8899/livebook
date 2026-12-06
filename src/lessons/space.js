// 第一章 第一节 地球的宇宙环境 · 课本七年级上册第 9 页图 1.4（中国太空探索成就举例）。
//
// 照图 1.4 摆：六个航天器按实物造型立在桌上（东方红一号 1970、神舟五号 2003、嫦娥一号 2007、中国天眼 2016、
// 祝融号 2021、天宫空间站 2022），右边一条时间轴，轴上六个年份刻度各有一个圆座。
// 图 1.4 是竖图，所以整个场面沿纵向展开：左边六个航天器、右边六个展台，都照课本插图的顺序从上到下排（2022 在最上、1970 在最下）。
// 展台越新的越高，连起来是一条上升的时间线；学生要把航天器一个个拖到对应年份的展台上。
// 学生（课本这一页要读懂的两件事）：
//   ① 这六个成就分别是什么 → 逐个点开，读出年份和课本上的说法（记进观察记录），同时这个航天器会把它当年那件事演一遍（3 秒）；
//   ② 它们先后发生在哪一年 → 把六个航天器按年份拖到时间轴上对应的圆座里（拖对了落座并再演一遍，拖错了弹回去）。
// 模型（按实物的样子搭，都是示意尺寸，比例写在面板说明里）：
//   东方红一号：72 面体的球 + 4 根鞭状天线；
//   神舟五号：推进舱 + 钟形返回舱 + 轨道舱，两侧太阳能帆板；
//   嫦娥一号：箱体 + 两片帆板 + 定向天线；
//   中国天眼：500 米口径的球冠（碗）+ 6 座馈源塔 + 悬在中间的馈源舱；
//   祝融号：车体 + 蝴蝶形帆板 + 6 个车轮 + 桅杆和相机；
//   天宫空间站：T 字构型——天和核心舱 + 问天、梦天两个实验舱 + 帆板。
// 事件动画（3 秒，播完回到原样）：
//   东方红一号升空入轨、神舟五号升空绕飞、嫦娥一号升空后展开帆板、中国天眼的馈源舱沿碗面巡天、
//   祝融号从空中减速落到火星上并展开帆板、天宫空间站两个实验舱对接过来。
// 造型用实物的主要特征，不按真实比例（真实大小相差上千倍：中国天眼口径 500 米，东方红一号直径 1 米）。
import * as THREE from 'three';
import { buttons, table } from './kit/ui.js';
import { draggable, clamp } from './kit/interact.js';
import { canvasTex } from './kit/props.js';
import { lessonBar } from './kit/lessonbar.js';
import { qaFlow, sandbox, wrapPointer, paperSheet, think, demoActs } from './kit/chemlesson.js';
import { sfx } from './kit/audio.js';
import { paint, hull } from '../live/ink.js';
import { h } from '../ui/Panel.js';

const TAU = Math.PI * 2, Y = new THREE.Vector3(0, 1, 0);
const rnd = (() => { let s = 20261102; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();     // 固定的随机序列：每次打开舞台上的云、石头、山都一样
const mesh = (geo, color, opts) => new THREE.Mesh(geo, paint(color, { keep: true, ...opts }));
const solid = (geo, color, opts) => hull(mesh(geo, color, opts), 0.0004);                 // 带纸墨描边的实体
const rod = (r, len, color = 0x9aa0a8) => mesh(new THREE.CylinderGeometry(r, r, len, 8), color);
const put = (g, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };       // add() 返回的是组，位置要设在零件自己身上

// ---------------- 六个航天器：每个返回一个小 Group，底面贴在 y = 0；会动的零件记在 userData.parts 里 ----------------
function buildDFH() {                                   // 东方红一号：球 + 4 根鞭状天线
  const g = new THREE.Group(), C = 0.03, R = 0.011;
  const ball = put(g, solid(new THREE.IcosahedronGeometry(R, 1), 0xc5cad3), 0, C, 0);
  for (let i = 0; i < 4; i++) {
    const a = i * (Math.PI / 2) + Math.PI / 4, dir = new THREE.Vector3(Math.cos(a) * 0.8, -0.6, Math.sin(a) * 0.8).normalize();
    const ant = rod(0.00028, 0.03, 0x7d838c); ant.position.set(0, C, 0).addScaledVector(dir, R + 0.015); ant.quaternion.setFromUnitVectors(Y, dir); g.add(ant);
  }
  put(g, rod(0.0006, C - R), 0, (C - R) / 2, 0);
  g.userData.parts = { ball };
  return g;
}
function buildSZ5() {                                   // 神舟五号：推进舱 + 返回舱 + 轨道舱 + 帆板
  const g = new THREE.Group(), R = 0.009;
  put(g, solid(new THREE.CylinderGeometry(R, R, 0.013, 24), 0xd5dae0), 0, 0.0065, 0);
  put(g, solid(new THREE.CylinderGeometry(R * 0.6, R, 0.016, 24), 0xece4d2), 0, 0.021, 0);                 // 返回舱：钟形
  put(g, solid(new THREE.CylinderGeometry(R * 0.68, R * 0.68, 0.014, 24), 0xc3c9d1), 0, 0.036, 0);          // 轨道舱
  for (const s of [-1, 1]) put(g, solid(new THREE.BoxGeometry(0.02, 0.0007, 0.008), 0x2f4f8f), s * (R + 0.011), 0.007, 0);
  return g;
}
function buildCE1() {                                   // 嫦娥一号：箱体 + 帆板 + 定向天线
  const g = new THREE.Group(), H = 0.024, px = [0.0205, -0.0205], panels = [];
  put(g, solid(new THREE.BoxGeometry(0.015, 0.015, 0.019), 0xd8c9a2), 0, H, 0);
  for (const s of [-1, 1]) panels.push(put(g, solid(new THREE.BoxGeometry(0.024, 0.0007, 0.012), 0x2f4f8f), s * 0.0205, H, 0));
  const dish = mesh(new THREE.SphereGeometry(0.0065, 20, 8, 0, TAU, 0, 1.0), 0xece4d2, { side: THREE.DoubleSide }); dish.rotation.x = Math.PI; put(g, dish, 0, H + 0.0105, 0.006);
  put(g, rod(0.0006, H - 0.0075), 0, (H - 0.0075) / 2, 0);
  g.userData.parts = { panels, px };
  return g;
}
function buildFAST() {                                  // 中国天眼：球冠（碗）+ 6 座馈源塔 + 馈源舱
  const g = new THREE.Group(), R = 0.058, TH = 0.52;
  put(g, mesh(new THREE.SphereGeometry(R, 48, 16, 0, TAU, Math.PI - TH, TH), 0xdde3e9, { side: THREE.DoubleSide }), 0, R, 0);
  const rimR = R * Math.sin(TH), rimY = R - R * Math.cos(TH);                                                        // 碗口半径、碗口高度
  for (let i = 0; i < 6; i++) { const a = i * (TAU / 6); put(g, rod(0.0005, rimY + 0.012), Math.cos(a) * rimR * 1.1, (rimY + 0.012) / 2, Math.sin(a) * rimR * 1.1); }
  const cab = put(g, solid(new THREE.SphereGeometry(0.0035, 16, 12), 0xece4d2), 0, rimY + 0.011, 0);
  g.userData.parts = { cab, rimR, rimY };
  return g;
}
function buildZR() {                                    // 祝融号：车体 + 蝴蝶形帆板 + 6 轮 + 桅杆
  const g = new THREE.Group(), W = 0.02, D = 0.016, H = 0.007, Y0 = 0.0085, panels = [];
  put(g, solid(new THREE.BoxGeometry(W, H, D), 0xd9b56a), 0, Y0, 0);
  for (const [sx, sz, w, d] of [[-1, -1, 0.014, 0.012], [1, -1, 0.014, 0.012], [-1, 1, 0.012, 0.01], [1, 1, 0.012, 0.01]]) { const p = put(g, solid(new THREE.BoxGeometry(w, 0.0006, d), 0x2f4f8f), sx * (W / 2 + w / 2 - 0.002), Y0 + H / 2 + 0.0004, sz * (D / 2 + d / 2 - 0.002)); p.rotation.x = sz * 0.12; panels.push(p); }
  for (const sx of [-1, 1]) for (const z of [-D / 2 + 0.002, 0, D / 2 - 0.002]) { const w = solid(new THREE.CylinderGeometry(0.003, 0.003, 0.0025, 16), 0x555b66); w.rotation.z = Math.PI / 2; put(g, w, sx * (W / 2 + 0.0015), 0.003, z); }
  put(g, rod(0.0006, 0.012), 0, Y0 + H / 2 + 0.006, -D / 2 + 0.003);
  put(g, solid(new THREE.BoxGeometry(0.006, 0.0035, 0.003), 0xece4d2), 0, Y0 + H / 2 + 0.013, -D / 2 + 0.003);
  g.userData.parts = { panels };
  return g;
}
function buildTG() {                                    // 天宫空间站：T 字构型——核心舱 + 两个实验舱 + 帆板
  const g = new THREE.Group(), Y0 = 0.03, RC = 0.0058, labs = [], lz = [-0.017, 0.017], panels = [];
  const core = solid(new THREE.CylinderGeometry(RC, RC, 0.046, 20), 0xe9ecef); core.rotation.z = Math.PI / 2; put(g, core, 0, Y0, 0);
  put(g, solid(new THREE.SphereGeometry(RC * 1.15, 20, 14), 0xd5dae0), 0, Y0, 0);                          // 节点舱
  for (const s of [-1, 1]) {
    const lab = solid(new THREE.CylinderGeometry(RC * 0.92, RC * 0.92, 0.028, 20), 0xdfe4e9); lab.rotation.x = Math.PI / 2; put(g, lab, 0, Y0, s * 0.017); labs.push(lab);
    for (const e of [-1, 1]) { const p = put(g, solid(new THREE.BoxGeometry(0.006, 0.0006, 0.02), 0x2f4f8f), e * 0.0075, Y0 + 0.0004, s * 0.024); p.rotation.z = e * 0.25; panels.push(p); }
  }
  put(g, rod(0.0006, Y0 - RC), 0, (Y0 - RC) / 2, 0);
  g.userData.parts = { labs, lz, panels };
  return g;
}

// 年份、名称、课本上的说法（按年份先后）
const ITEMS = [
  { id: 'dfh', year: 1970, name: '东方红一号', what: '我国成功发射第一颗人造地球卫星', build: buildDFH },
  { id: 'sz5', year: 2003, name: '神舟五号', what: '“神舟五号”飞船圆满完成我国首次载人航天飞行', build: buildSZ5 },
  { id: 'ce1', year: 2007, name: '嫦娥一号', what: '我国成功发射首个月球探测器', build: buildCE1 },
  { id: 'fast', year: 2016, name: '中国天眼', what: '在贵州平塘建成世界上最大的单口径射电望远镜', build: buildFAST },
  { id: 'zr', year: 2021, name: '祝融号', what: '“祝融号”火星车成功着陆火星', build: buildZR },
  { id: 'tg', year: 2022, name: '天宫空间站', what: '我国“天宫”空间站全面建成', build: buildTG },
];
// 事件动画：k 从 0 走到 1（3 秒），k = 1 时所有零件都回到原样
const ANIM = {
  dfh: (m, k) => { const up = Math.sin(Math.min(1, k / 0.8) * Math.PI); m.body.position.y = up * 0.024; m.body.userData.parts.ball.rotation.y = k * TAU * 2; },            // 升空、入轨后自转
  sz5: (m, k) => { m.body.position.y = Math.sin(Math.min(1, k / 0.8) * Math.PI) * 0.026; m.body.rotation.y = k * TAU; },                                                     // 升空、绕地球飞行
  ce1: (m, k) => { const p = m.body.userData.parts, o = k < 0.3 ? 0 : Math.min(1, (k - 0.3) / 0.45); m.body.position.y = Math.sin(Math.min(1, k / 0.8) * Math.PI) * 0.024; p.panels.forEach((q, j) => { q.scale.x = 0.2 + 0.8 * o; q.position.x = p.px[j] * (0.2 + 0.8 * o); }); },   // 升空、展开帆板
  fast: (m, k) => { const p = m.body.userData.parts, a = k * TAU; p.cab.position.set(Math.cos(a) * p.rimR * 0.5, p.rimY + 0.011, Math.sin(a) * p.rimR * 0.5); },          // 馈源舱沿碗面巡天
  zr: (m, k) => { const p = m.body.userData.parts, fall = k < 0.6 ? 1 - k / 0.6 : 0, o = k < 0.6 ? 0 : Math.min(1, (k - 0.6) / 0.35); m.body.position.y = fall * fall * 0.042; p.panels.forEach((q) => q.scale.setScalar(0.15 + 0.85 * o)); },   // 减速下降、落在火星上、展开帆板
  tg: (m, k) => { const p = m.body.userData.parts, o = Math.min(1, k / 0.7), o2 = k < 0.7 ? 0 : Math.min(1, (k - 0.7) / 0.3); p.labs.forEach((q, j) => { q.position.z = p.lz[j] * (2.4 - 1.4 * o); }); p.panels.forEach((q) => { q.scale.z = 0.15 + 0.85 * o2; }); },   // 两个实验舱对接、帆板展开
};
const PLAY_SEC = 3;
// 动画播完：所有零件回到原样（不能只靠 k = 1，转过整圈的角度要显式归零）
const REST = {
  dfh: (m) => { m.body.position.y = 0; m.body.userData.parts.ball.rotation.y = 0; },
  sz5: (m) => { m.body.position.y = 0; m.body.rotation.y = 0; },
  ce1: (m) => { const p = m.body.userData.parts; m.body.position.y = 0; p.panels.forEach((q, j) => { q.scale.x = 1; q.position.x = p.px[j]; }); },
  fast: (m) => { const p = m.body.userData.parts; p.cab.position.set(0, p.rimY + 0.011, 0); },
  zr: (m) => { m.body.position.y = 0; m.body.userData.parts.panels.forEach((q) => q.scale.setScalar(1)); },
  tg: (m) => { const p = m.body.userData.parts; p.labs.forEach((q, j) => { q.position.z = p.lz[j]; }); p.panels.forEach((q) => { q.scale.z = 1; }); },
};
const SLOT_Z = [-0.225, -0.135, -0.045, 0.045, 0.135, 0.225];       // 六个展台的位置（沿纵向）
const STAND_H = ITEMS.map((_, i) => 0.03 + i * 0.012);              // 展台高度按年份递增：1970 最低（30mm），2022 最高（90mm）
const AXIS_X = 0.08, HOME_X = -0.08, SNAP = 0.042;                  // 时间轴的 x；一开始摆在左边的 x；离刻度多近算放上去
const ORDER = [5, 4, 3, 2, 1, 0];                                   // 一开始的摆放顺序：照课本图 1.4 的插图顺序（从上到下 2022 天宫、2021 祝融、2016 天眼、2007 嫦娥、2003 神舟、1970 东方红）
const LIMIT = { z: 0.255, x0: -0.135, x1: 0.115 };

export default {
  id: 'space',
  fig: '图1.4',
  title: '中国太空探索成就',
  style: 'real',
  flow: 'explore',
  ask: '我国第一颗人造地球卫星是哪一年发射的？',
  guess: { options: ['1970 年', '2003 年', '2007 年', '2016 年'], answer: 0 },          // 动手看里的“先猜一下（可以不猜）”
  need: '逐个点开六个航天器，读出它们的年份和成就；再把它们按年份先后拖到时间轴上对应的位置',
  conclusion: {
    crops: [{ page: 13, rect: [60, 45, 305, 158] }],
    quote: '我国太空探索，自20世纪60年代起稳步发展。经过多年努力，我国在人造地球卫星、载人航天与空间站建设、月球与火星探测、太空观测等领域取得一系列突破和成就（图1.4），为人类探索太空贡献了中国力量。',
    why: '图 1.4 的六个成就，按年份先后是：<b>1970 年</b>“东方红一号”——我国第一颗人造地球卫星；<b>2003 年</b>“神舟五号”——我国首次载人航天飞行；<b>2007 年</b>“嫦娥一号”——我国首个月球探测器；<b>2016 年</b>“中国天眼”——世界上最大的单口径射电望远镜；<b>2021 年</b>“祝融号”——火星车成功着陆火星；<b>2022 年</b>“天宫”空间站全面建成。<br>从 1970 年到 2022 年，一共 <b>52 年</b>；前 33 年只有一颗卫星，2003 年以后几乎每几年就有一个突破。',
    src: '课本七年级上册第 9 页 · 第一章 第一节 地球的宇宙环境（图 1.4 中国太空探索成就举例）',
  },

  create({ tag, look, back }) {
    const root = new THREE.Group(), group = new THREE.Group();
    root.add(group);
    let S = null, W = null;
    const status = (m) => { if (!S.demo) W?.status(m); else bar.caption(m); };
    const done = (id) => { if (!S.demo) bar.done(id); };

    paperSheet(group, { w: 0.28, d: 0.56, x: 0, z: 0 });

    // ================= 六个展台：照课本图 1.4 的插图顺序从上到下排（2022 在最上、1970 在最下），越新的越高 =================
    const stands = SLOT_Z.map((z, j) => {
      const i = ITEMS.length - 1 - j, H = STAND_H[i];                       // j 是从上到下的第几个，i 是它对应的年份（2022 → 1970）
      const g = new THREE.Group(); g.position.set(AXIS_X, 0, z); group.add(g);
      put(g, solid(new THREE.CylinderGeometry(0.03, 0.033, 0.006, 32), 0xe6ddc8), 0, 0.003, 0);                    // 底座
      put(g, solid(new THREE.CylinderGeometry(0.0045, 0.006, H - 0.01, 16), 0xd8cfb8), 0, 0.006 + (H - 0.01) / 2, 0); // 立柱
      put(g, solid(new THREE.CylinderGeometry(0.031, 0.031, 0.004, 32), 0xf3ead6), 0, H - 0.002, 0);                 // 顶盘（航天器落在这上面）
      const yt = tag(String(ITEMS[i].year), 'sp-year'); yt.loc(g, 0.042, H - 0.004, 0);                               // 年份钉在展台自己的坐标里（at() 给的是世界坐标，会跟着书页的摆放跑偏）
      return g;
    });
    { const pts = SLOT_Z.map((z, j) => new THREE.Vector3(AXIS_X - 0.034, STAND_H[ITEMS.length - 1 - j] - 0.002, z)); const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.0006, 6), paint(0x8a7a5a, { keep: true })); line.raycast = () => {}; group.add(line); }     // 把六个展台连起来的那条时间线

    // ================= 六个航天器：外层 g 管位置（拖动、落到展台上），里层 body 管事件动画 =================
    const models = ITEMS.map((it, i) => {
      const body = it.build(); body.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.raycast = () => {}; } });
      const g = new THREE.Group(); g.add(body); group.add(g);
      const box = new THREE.Box3().setFromObject(body), sz = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
      const pick = new THREE.Mesh(new THREE.BoxGeometry(Math.max(sz.x, 0.03) + 0.006, Math.max(sz.y, 0.02) + 0.006, Math.max(sz.z, 0.03) + 0.006), new THREE.MeshBasicMaterial({ visible: false }));
      pick.position.set(c.x, c.y, c.z); pick.userData.pick = true; g.add(pick);
      const name = tag(it.name, 'sp-name'); name.loc(g, 0, sz.y + 0.008, 0);
      return { it, i, g, body, pick, name, sz };
    });
    const homeOf = (i) => new THREE.Vector3(HOME_X, 0, -0.225 + ORDER.indexOf(i) * 0.09);          // 一开始：左边的地面上，按课本插图的顺序（2022 在最上）
    const slotOf = (i) => new THREE.Vector3(AXIS_X, STAND_H[i], SLOT_Z[ITEMS.length - 1 - i]);    // 放对了：升到对应年份的展台顶上（展台也是 2022 在最上）

    // ================= 事件舞台：点开航天器时，在它脚下升起一小块天地（3 秒演完收起） =================
    const stage = new THREE.Group(); stage.visible = false; group.add(stage);
    const ENV = {};
    {
      const sky = (color, op) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.066, 40, 20, 0, TAU, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, side: THREE.BackSide, depthWrite: false })); m.raycast = () => {}; m.renderOrder = 11; return m; };
      const ground = (draw, r = 0.062) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, draw), transparent: true })); m.rotation.x = -Math.PI / 2; m.position.y = 0.0008; m.raycast = () => {}; m.renderOrder = 3; return m; };
      const fade = (c, W, H, c0, c1) => { const gr = c.createRadialGradient(W / 2, H / 2, W * 0.1, W / 2, H / 2, W / 2); gr.addColorStop(0, c0); gr.addColorStop(0.78, c1); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); };
      const mk = (name, build) => { const g = new THREE.Group(); build(g); g.visible = false; stage.add(g); ENV[name] = g; };
      mk('earth', (g) => {                                           // 地球：海洋和云（不画大陆）
        g.add(sky(0x0b1a3a, 0.5));
        g.add(ground((c, W, H) => { fade(c, W, H, '#3f86d6', '#2a66b4'); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${0.22 + 0.4 * rnd()})`; c.beginPath(); c.ellipse(rnd() * W, rnd() * H, 5 + 15 * rnd(), 2 + 5 * rnd(), rnd() * 3, 0, TAU); c.fill(); } }));
      });
      mk('moon', (g) => {                                            // 奔月：地球上方的月球
        g.add(sky(0x0b1a3a, 0.5));
        g.add(ground((c, W, H) => { fade(c, W, H, '#3f86d6', '#2a66b4'); for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(255,255,255,${0.2 + 0.35 * rnd()})`; c.beginPath(); c.ellipse(rnd() * W, rnd() * H, 5 + 14 * rnd(), 2 + 5 * rnd(), rnd() * 3, 0, TAU); c.fill(); } }));
        const moon = solid(new THREE.SphereGeometry(0.011, 28, 20), 0xcfc9bd); moon.position.set(0.03, 0.045, -0.02); moon.raycast = () => {}; g.add(moon);
      });
      mk('mars', (g) => {                                            // 火星：红褐色的地表和淡粉色的天空
        g.add(sky(0xd9a184, 0.42));
        g.add(ground((c, W, H) => { fade(c, W, H, '#c0673f', '#9c4d2c'); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(90,40,22,${0.2 + 0.3 * rnd()})`; c.beginPath(); c.arc(rnd() * W, rnd() * H, 2 + 9 * rnd(), 0, TAU); c.fill(); } }));
        for (let i = 0; i < 9; i++) { const a = rnd() * TAU, r = 0.03 + 0.026 * rnd(), rr = 0.0018 + 0.0022 * rnd(), rock = solid(new THREE.DodecahedronGeometry(rr, 0), 0x8a4a2c); rock.position.set(Math.cos(a) * r, rr, Math.sin(a) * r); rock.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); rock.raycast = () => {}; g.add(rock); }      // 石头底面贴地
      });
      mk('guizhou', (g) => {                                         // 贵州：群山围着的洼地，夜空
        g.add(sky(0x101c3c, 0.55));
        g.add(ground((c, W, H) => { fade(c, W, H, '#5c7f4a', '#3f6038'); }));
        for (let i = 0; i < 9; i++) { const a = i * (TAU / 9) + rnd() * 0.3, r = 0.046 + 0.008 * rnd(), hh = 0.018 + 0.012 * rnd(), hill = solid(new THREE.ConeGeometry(0.012 + 0.006 * rnd(), hh, 7), 0x4f7042); hill.position.set(Math.cos(a) * r, hh / 2, Math.sin(a) * r); hill.raycast = () => {}; g.add(hill); }      // 山脚贴地
      });
    }
    const ENV_OF = { dfh: 'earth', sz5: 'earth', ce1: 'moon', fast: 'guizhou', zr: 'mars', tg: 'earth' };

    // ================= 状态 =================
    const fresh = () => ({ demo: false, read: {}, locked: {}, at: ITEMS.map((_, i) => homeOf(i)), sel: -1, dragging: -1, play: {} });
    S = fresh();
    models.forEach((m, i) => m.g.position.copy(S.at[i]));
    const card = tag('', 'cond'); card.px = [0, -96];
    const play = (i) => {                                              // 一次只演一个：别的先收场
      for (const j of Object.keys(S.play)) { const k = +j; if (k !== i && S.play[k] != null) { S.play[k] = null; REST[models[k].it.id](models[k]); } }
      S.play[i] = 0;
    };

    const A = {
      read(i) {
        const m = models[i]; S.read[i] = true; S.sel = i; play(i); sfx.clink?.({ freq: 760 + i * 40, gain: 0.025 });
        if (!S.demo) W?.tbl.add([`<b>${m.it.year}</b> 年`, `<b>${m.it.name}</b>`, m.it.what]);
        status(`<b>${m.it.name}</b>（${m.it.year} 年）：${m.it.what}。`);
        if (Object.keys(S.read).length === 6) { done('read'); status('六个都点开过了。现在把它们按年份先后拖到右边时间轴上对应的圆座里。'); }
      },
      drop(i, moved) {
        S.dragging = -1;
        if (!moved) return;
        const m = models[i], p = m.g.position;
        let k = -1, best = Infinity;
        SLOT_Z.forEach((z, j) => { const d = Math.hypot(p.x - AXIS_X, p.z - z); if (d < best) { best = d; k = ITEMS.length - 1 - j; } });      // k：离得最近的那个展台对应的年份
        if (best < SNAP && k === i) {                                   // 放对了：落到这个年份的圆座上，再演一遍
          S.locked[i] = true; S.at[i] = slotOf(i); play(i); sfx.ding?.(990, { gain: 0.05, decay: 0.35 });
          status(`<b>${m.it.name}</b> 是 ${m.it.year} 年的——放对了。`);
          if (Object.keys(S.locked).length === 6) { done('sort'); W?.t1.open(); status('六个都排好了：1970 → 2003 → 2007 → 2016 → 2021 → 2022。在左边作答。'); }
        } else {                                                        // 没放上去，或者放错了年份：弹回原来的位置
          S.at[i] = homeOf(i);
          status(best < SNAP ? `这里不是 ${m.it.name} 的年份——点开它看看是哪一年的，再拖到对应的刻度上。` : '拖到右边时间轴上某个年份的圆座里。');
        }
      },
      reset() { W?.ui?.relock?.(); S = fresh(); W?.tbl.clear(); if (W) { W.t1.close(); W.t2.close(); W.next.hidden = true; } models.forEach((m, i) => { m.g.position.copy(S.at[i]); REST[m.it.id](m); }); stage.visible = false; bar.undo('read', 'sort', 'think'); status('全部重新摆好了，记录也清空了。'); },
    };

    const drag = draggable(group, [
      ...models.map((m, i) => ({
        obj: m.pick, anchor: m.g, keepOffset: true, plane: 'xz', offset: 0,
        hint: () => (S.locked[i] ? `${m.it.name}（${m.it.year} 年）` : `拖动 ${m.it.name}；点一下看它是哪一年的`),
        enabled: () => !S.locked[i] && S.play[i] == null,
        onStart: () => { S.dragging = i; },
        onDrag: (p) => { m.g.position.set(clamp(p.x, LIMIT.x0, LIMIT.x1), 0, clamp(p.z, -LIMIT.z, LIMIT.z)); },
        onEnd: (moved) => A.drop(i, moved),
        onTap: () => A.read(i),
      })),
      ...models.map((m, i) => ({ obj: m.pick, enabled: () => S.locked[i], hint: () => `${m.it.name}（${m.it.year} 年）`, onTap: () => A.read(i) })),
    ], { tip: tag('', 'pill') });
    const act = demoActs(drag, group);

    const bar = lessonBar({
      look, back, group,
      steps: [
        { id: 'read', title: '点开六个航天器', todo: '逐个点一下桌上的<b>六个航天器</b>，读出它们是哪一年的、做了什么（会把它当年那件事演 3 秒）。', target: () => { const m = models.find((x) => !S.read[x.i]); return m ? m.pick : null; } },
        { id: 'sort', title: '按年份排到时间轴上', todo: '把六个航天器按<b>年份先后</b>拖到右边时间轴上对应的圆座里（放错了会弹回来）。', target: () => { const m = models.find((x) => !S.locked[x.i]); return m ? m.pick : null; } },
        { id: 'think', title: '想一想', todo: '在左边回答两个问题。' },
      ],
      reels: {
        demo: {
          seal: '演示', label: '老师演示',
          ...sandbox({ get: () => S, set: (s) => { S = s; }, fresh, bar: () => bar, apply: () => { models.forEach((m, i) => { m.g.position.copy(S.at[i]); REST[m.it.id](m); }); stage.visible = false; } }),
          shots: [
            { cap: '课本图 1.4：我国太空探索的六个成就。左边是六个航天器，右边是一条时间轴。', dur: 5, cam: [[0, 0.05, 0], [1, 0.55, 0.25], 0.72] },
            { cap: '点开“东方红一号”：1970 年，我国成功发射第一颗人造地球卫星——它升空入轨。', dur: 5, cam: [[HOME_X, 0.03, homeOf(0).z], [1, 0.42, 0.3], 0.25], during: act.tap(models[0].pick, 0.15) },
            { cap: '把它拖到时间轴上 1970 年的圆座里。', dur: 5, cam: [[0.03, 0.05, -0.12], [1, 0.55, 0.25], 0.62], during: act.drag(models[0].pick, () => slotOf(0), { t0: 0.1, t1: 0.6, release: 0.75 }) },
            { cap: '再点开“天宫”空间站：2022 年全面建成——两个实验舱对接过来。拖到 2022 年的位置。', dur: 6.5, cam: [[0.03, 0.08, 0.12], [1, 0.55, 0.25], 0.62], during: act.seq(act.tap(models[5].pick, 0.1), act.drag(models[5].pick, () => slotOf(5), { t0: 0.4, t1: 0.78, release: 0.88 })) },
            { cap: '六个都排好了：从上到下是 2022、2021、2016、2007、2003、1970。演示完了，下面换你自己做。', dur: 5, cam: [[0.04, 0.06, 0], [1, 0.68, 0.2], 0.74] },
          ],
        },
      },
    });
    const pointer = wrapPointer(drag, bar);

    return {
      group: root,
      pointer,
      card: false,
      toggles: ['cards', 'steps'],
      size: { w: 0.3, d: 0.56, h: 0.14 },
      view: { elev: 24, azim: 0, lookY: 0.45, frameMargin: 1.03 },
      mount(ui) {
        ui.el.classList.add('xuean');
        const ctx = () => [...W.tbl.el.querySelectorAll('tbody tr')].map((tr) => `<div>${tr.children[0].innerHTML}：${tr.children[1].innerHTML}——${tr.children[2].innerHTML}</div>`).join('');
        const t2 = think({ title: '想一想', ctx, status: (m) => ui.status(m),
          q: '从“东方红一号”发射到“天宫”空间站全面建成，中间间隔多少年？',
          options: ['52 年', '33 年', '45 年', '49 年'],
          wrong: ['看时间轴两端：1970 年和 2022 年，相减是多少？', '从 1970 到 2003 是 33 年，那从 1970 到 2022 呢？', '2022 − 1970 = ?'],
          ok: '对：2022 − 1970 = 52 年。前 33 年只有一颗卫星，2003 年以后几乎每几年就有一个突破。',
          onOk: () => { next.hidden = false; done('think'); } });
        const t1 = think({ title: '想一想', ctx, status: (m) => ui.status(m),
          q: '我国第一颗人造地球卫星是哪一年发射的？',
          options: ['1970 年', '2003 年', '2007 年', '2016 年'],
          wrong: ['看时间轴最上面那个：东方红一号是哪一年的？', '“神舟五号”是 2003 年首次载人航天，不是第一颗卫星。', '“嫦娥一号”是 2007 年发射的月球探测器。'],
          ok: '对：1970 年我国成功发射第一颗人造地球卫星“东方红一号”。',
          onOk: () => t2.open() });
        const next = h('button', { class: 'go big-next', hidden: true, onclick: () => ui.go(2) }, '对照课本原文 →');
        const tbl = table(['年份', '航天器', '成就']);
        const more = h('details', { class: 'more' }, h('summary', {}, '更多'), buttons([{ text: '全部重来（清空记录）', ghost: true, onClick: () => A.reset() }]).el);
        const note = h('p', { class: 'fineprint', html: '说明：六个航天器按实物的主要特征搭建（东方红一号的球和四根鞭状天线、神舟五号的三舱、中国天眼的球冠和馈源塔、祝融号的六轮和蝴蝶形帆板、天宫空间站的 T 字构型），但都是示意尺寸，不按真实比例——真实大小相差上千倍（中国天眼口径 500 米，东方红一号直径约 1 米）。<br>右边的展台和左边的航天器一样，照课本插图的顺序从上到下排（2022 在最上、1970 在最下）；展台越新的越高，连起来是一条上升的时间线。把航天器拖到对应年份的展台上。<br>点开或放对位置时，它脚下会升起一小块天地，把当年那件事演 3 秒：东方红一号和神舟五号从地球上发射升空、嫦娥一号奔月、中国天眼在群山里巡天、祝融号在火星上着陆并展开帆板、天宫空间站两个实验舱对接。<br>年份和成就都是课本第 9 页图 1.4 的原文。' });
        ui.controls.append(t1.el, t2.el, next, more, note);
        ui.data.append(tbl.el);
        const dt = ui.data.previousElementSibling; if (dt?.classList.contains('bar-title')) dt.textContent = '观察记录';
        W = { ui, tbl, t1, t2, next, status: (m) => ui.status(m) };
        bar.attach(ui);
        ui.status('图 1.4：我国太空探索的六个成就。可以先看<b>老师演示</b>，也可以直接动手：先点一下桌上的航天器，看看它是哪一年的。');
      },
      update(dt) {
        const k = bar.update(dt), h = Math.min(dt, 1 / 30) * k;
        models.forEach((m, i) => {
          if (S.dragging !== i) { const f = 1 - Math.exp(-14 * h); m.g.position.x += (S.at[i].x - m.g.position.x) * f; m.g.position.y += (S.at[i].y - m.g.position.y) * f; m.g.position.z += (S.at[i].z - m.g.position.z) * f; }      // 没在拖的：滑向它该在的位置（放对了就升上展台）
          if (S.play[i] != null) {                                         // 事件动画：舞台升起 → 演 3 秒 → 收起，零件回到原样
            S.play[i] += h / PLAY_SEC;
            const k = Math.min(1, S.play[i]);
            if (S.play[i] >= 1) { S.play[i] = null; REST[m.it.id](m); }
            else {
              const up = k < 0.1 ? k / 0.1 : k > 0.9 ? (1 - k) / 0.1 : 1;                                  // 舞台展开的程度
              stage.position.set(m.g.position.x, m.g.position.y, m.g.position.z); stage.scale.setScalar(Math.max(0.001, up)); stage.visible = true;
              for (const [name, env] of Object.entries(ENV)) env.visible = name === ENV_OF[m.it.id];
              ANIM[m.it.id](m, clamp((k - 0.1) / 0.8, 0, 1));
            }
          }
        });
        if (!Object.values(S.play).some((v) => v != null)) stage.visible = false;
        const q = models[S.sel];
        if (q && !bar.playing) card.text(`<div class="cc"><div class="cc-t"><span class="cc-name">${q.it.name}</span></div><div class="cc-more"><div class="cc-obs"><b>${q.it.year}</b> 年</div><div class="cc-obs">${q.it.what}</div></div></div>`).loc(q.g, 0, q.sz.y + 0.016, 0).show(true);
        else card.show(false);
      },
      dispose() { bar.dispose(); },
      debug: { get S() { return S; }, A, bar, models, picks: models.map((m) => m.pick), slotOf, homeOf, ANIM,
        qa: qaFlow(drag, [
          ...models.map((m) => ({ name: `点开${m.it.name}`, run: () => A.read(m.i), wait: 3.5 })),
          ...models.map((m) => ({ name: `拖${m.it.name}到${m.it.year}`, drag: m.pick, to: () => slotOf(m.i), wait: 3.5 })),
          { name: '答第一题', run: () => W.t1.el.querySelector('button').click() },
          { name: '答第二题', run: () => W.t2.el.querySelector('button').click() },
        ]) },
    };
  },
};
