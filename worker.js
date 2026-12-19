// Muse 邀请码 19 池一键投递 · Cloudflare Workers
// 8 个开放池并发自动提交，失败自动转入原站队列，顶部实时计数。

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36";
const SUPABASE_URL = "https://qprqrtgxaoyrykisalks.supabase.co/rest/v1/codes";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
  "eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFwcnFydGd4YW95cnlraXNhbGtzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA1MzM4MjksImV4cCI6MjEwNjEwOTgyOX0." +
  "CNKiUrQTzxmjoiHINaMZL_ySG9J9If4K_R-aLjnu8Rs";
const SVTRIVO_FN = "https://muse.svtrivo.com/_serverFn/f8657aec2c88f11d93b19b72e8a69e55b4c124b161ee0afe9bd591d66f37ef12";

const AUTO_META = [
  { id: "museaicode_app", name: "MUSEAICODE.APP", tier: "第一梯队 · 置顶60秒流量王", url: "https://museaicode.app/zh" },
  { id: "monk", name: "Monk Muse 共享池", tier: "第一梯队 · 优先发最少被领", url: "https://muse.monk.party/" },
  { id: "svtrivo", name: "Svtrivo 1B 英文池", tier: "第二梯队 · 海外高活英文池", url: "https://muse.svtrivo.com/" },
  { id: "muse_pair", name: "Muse Pair 1v1 互助池", tier: "第二梯队 · 自动配对互换", url: "https://muse-pair.pages.dev/" },
  { id: "museinvite_w", name: "MuseInvite 随机抽码池", tier: "第二梯队 · 随机高权曝光", url: "https://invite.museinvite.workers.dev/" },
  { id: "musecode_club", name: "MuseCode Exchange", tier: "第二梯队 · 英文互换池", url: "https://musecode-invent-share.club/" },
  { id: "3stone", name: "3StoneZhang 轮转池", tier: "第三梯队 · 满30自动下架", url: "https://3stonezhang.github.io/muse-invite-share/" },
  { id: "sxfast", name: "SXFast 分享站", tier: "第三梯队 · 前台列表直显", url: "https://sxfast.com/ai/muse/index.php" },
];

const MANUAL_POOLS = [
  { id: "museaicode_cc", name: "MuseAICode.cc", tier: "第一梯队 · 社区投票排序", url: "https://museaicode.cc/zh-CN", note: "原站提交，部分环境免验证" },
  { id: "muse_invite", name: "Muse-Invite 互助池", tier: "第一梯队 · 原站安全校验", url: "https://muse-invite.com/", note: "原站提交，遇验证点一下即可" },
  { id: "aibotone", name: "AIBotOne 接力站", tier: "第一梯队 · 登录后接力", url: "https://aibotone.com/relay", note: "需在原站登录后提交" },
  { id: "sharecodekit", name: "ShareCodeKit 英文榜", tier: "第一梯队 · 679+ 活跃码", url: "https://sharecodekit.com/muse", note: "原站提交，部分环境免验证" },
  { id: "getmuse_vip", name: "GetMuse.vip 中文池", tier: "第一梯队 · 社区反馈池", url: "https://getmuse.vip/zh", note: "原站提交，支持兑换反馈" },
  { id: "lingyi", name: "Muse Lingyi", tier: "第二梯队 · 英文原站校验", url: "https://muse.lingyi.tools/share", note: "原站提交，遇验证点一下即可" },
  { id: "balladcafe", name: "Muse BalladCafe", tier: "第二梯队 · 英文社区池", url: "https://muse.balladcafe.com/", note: "英文社区池，原站提交" },
  { id: "museinvite_site", name: "MuseInvite.site", tier: "第二梯队 · 英文原站校验", url: "https://museinvite.site/en", note: "原站提交，遇验证点一下即可" },
  { id: "inviterelays", name: "InviteRelays 接力池", tier: "第二梯队 · 中文接力站", url: "https://inviterelays.com/zh/muse-invite-code", note: "中文接力池，原站提交" },
  { id: "muse_codes", name: "Muse Codes 共享池", tier: "第三梯队 · 原站安全校验", url: "https://muse-codes.pages.dev/", note: "原站提交，遇验证点一下即可" },
  { id: "invite_codes_czh", name: "Invite-Codes 三分类池", tier: "第三梯队 · 状态分类/过期下架（新站）", url: "https://invite-codes.caozuohua99.workers.dev/", note: "新站起步，原站 Turnstile 校验后提交" },
];

function safeJson(text) {
  try { return JSON.parse(text); } catch { return null; }
}

function mkRes(meta, status, message, ms) {
  return { ...meta, status, verified: status === "ok" || status === "exists", message, ms };
}

async function submitMuseAICodeApp(code) {
  const meta = AUTO_META[0], t0 = Date.now();
  try {
    const res = await fetch("https://museaicode.app/api/codes", {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": UA, Origin: "https://museaicode.app", Referer: "https://museaicode.app/zh" },
      body: JSON.stringify({ code }),
      signal: AbortSignal.timeout(8500),
    });
    const d = safeJson(await res.text());
    const ms = Date.now() - t0;
    if (res.ok && d && d.success === true) {
      if (d.isNew === true) return mkRes(meta, "ok", "已入池 · 置顶60秒", ms);
      return mkRes(meta, "exists", `已在池中 · 剩${d.remainingUses ?? 30}次`, ms);
    }
    return mkRes(meta, "fallback", `提交未成功，HTTP ${res.status}`, ms);
  } catch (e) {
    return mkRes(meta, "fallback", `连接超时，已转原站`, Date.now() - t0);
  }
}

async function submitMonk(code) {
  const meta = AUTO_META[1], t0 = Date.now();
  try {
    const res = await fetch("https://muse.monk.party/api/codes", {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": UA, Origin: "https://muse.monk.party", Referer: "https://muse.monk.party/" },
      body: JSON.stringify({ code }),
      signal: AbortSignal.timeout(8500),
    });
    const raw = await res.text();
    const d = safeJson(raw);
    const low = raw.toLowerCase();
    const ms = Date.now() - t0;
    if (d && (res.status === 200 || res.status === 201)) {
      if (low.includes("already") || low.includes("exist") || low.includes("dup")) return mkRes(meta, "exists", "已在池中", ms);
      if (d.code || d.id || d.ok || d.success || d.data) return mkRes(meta, "ok", "已入池", ms);
    }
    if (res.status === 409 || (d && (low.includes("already") || low.includes("exist")))) return mkRes(meta, "exists", "已在池中", ms);
    return mkRes(meta, "fallback", `返回异常，HTTP ${res.status}`, ms);
  } catch {
    return mkRes(meta, "fallback", "连接超时，已转原站", Date.now() - t0);
  }
}

async function submitSvtrivo(code) {
  const meta = AUTO_META[2], t0 = Date.now();
  try {
    const payload = {
      t: { t: 10, i: 0, p: { k: ["data"], v: [{ t: 10, i: 1, p: { k: ["code", "left"], v: [{ t: 1, s: code }, { t: 0, s: 30 }] } }] } },
      f: 63,
      m: [],
    };
    const res = await fetch(SVTRIVO_FN, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "x-tsr-serverfn": "true", "User-Agent": UA, Origin: "https://muse.svtrivo.com", Referer: "https://muse.svtrivo.com/" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8500),
    });
    const raw = await res.text();
    const ms = Date.now() - t0;
    if (res.ok && raw.includes('"result"')) {
      if (raw.includes('"duplicate"')) return mkRes(meta, "exists", "已在池中", ms);
      if (raw.includes(`"${code}"`) && !raw.includes('"invalid"')) return mkRes(meta, "ok", "已入池", ms);
    }
    return mkRes(meta, "fallback", `提交未成功，HTTP ${res.status}`, ms);
  } catch {
    return mkRes(meta, "fallback", "连接超时，已转原站", Date.now() - t0);
  }
}

async function submitMusePair(code, nickname) {
  const meta = AUTO_META[3], t0 = Date.now();
  try {
    const res = await fetch("https://muse-pair.pages.dev/api/codes", {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": UA, Origin: "https://muse-pair.pages.dev", Referer: "https://muse-pair.pages.dev/" },
      body: JSON.stringify({ device_id: crypto.randomUUID(), code, nickname: nickname || "MuseUser" }),
      signal: AbortSignal.timeout(8500),
    });
    const raw = await res.text();
    const d = safeJson(raw);
    const ms = Date.now() - t0;
    if (res.ok && d && (d.paired === true || d.my_code === code || d.code === code || d.id)) {
      const tip = d.partner && d.partner.code ? `已配对 · 对方 ${d.partner.code}` : "已入池排队";
      return mkRes(meta, "ok", tip, ms);
    }
    if (res.status === 409 || raw.includes("已存在") || raw.toLowerCase().includes("already") || raw.toLowerCase().includes("duplicate")) {
      return mkRes(meta, "exists", "已在池中", ms);
    }
    return mkRes(meta, "fallback", `提交未成功，HTTP ${res.status}`, ms);
  } catch {
    return mkRes(meta, "fallback", "连接超时，已转原站", Date.now() - t0);
  }
}

async function submitMuseInviteW(code) {
  const meta = AUTO_META[4], t0 = Date.now();
  try {
    const res = await fetch("https://invite.museinvite.workers.dev/api/codes", {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": UA, Origin: "https://invite.museinvite.workers.dev", Referer: "https://invite.museinvite.workers.dev/" },
      body: JSON.stringify({ code }),
      signal: AbortSignal.timeout(8500),
    });
    const raw = await res.text();
    const d = safeJson(raw);
    const low = raw.toLowerCase();
    const ms = Date.now() - t0;
    if ((res.status === 200 || res.status === 201) && d && d.ok === true) return mkRes(meta, "ok", "已入池", ms);
    if (res.status === 409 || low.includes("already") || low.includes("exist") || raw.includes("已存在")) return mkRes(meta, "exists", "已在池中", ms);
    return mkRes(meta, "fallback", `提交未成功，HTTP ${res.status}`, ms);
  } catch {
    return mkRes(meta, "fallback", "连接超时，已转原站", Date.now() - t0);
  }
}

async function submitMuseCodeClub(code) {
  const meta = AUTO_META[5], t0 = Date.now();
  try {
    const res = await fetch("https://musecode-invent-share.club/api/codes", {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": UA, Origin: "https://musecode-invent-share.club", Referer: "https://musecode-invent-share.club/" },
      body: JSON.stringify({ text: code }),
      signal: AbortSignal.timeout(8500),
    });
    const raw = await res.text();
    const d = safeJson(raw);
    const low = raw.toLowerCase();
    const ms = Date.now() - t0;
    if ((res.status === 200 || res.status === 201) && d && typeof d.id === "string" && d.id.length > 0) {
      return mkRes(meta, "ok", `已入池 #${d.id.slice(0, 6)}`, ms);
    }
    if (res.status === 409 || low.includes("already") || low.includes("exist") || low.includes("dup")) return mkRes(meta, "exists", "已在池中", ms);
    return mkRes(meta, "fallback", `提交未成功，HTTP ${res.status}`, ms);
  } catch {
    return mkRes(meta, "fallback", "连接超时，已转原站", Date.now() - t0);
  }
}

async function submit3Stone(code) {
  const meta = AUTO_META[6], t0 = Date.now();
  try {
    const res = await fetch(SUPABASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": UA, apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, Prefer: "return=representation" },
      body: JSON.stringify({ code, copies: 0 }),
      signal: AbortSignal.timeout(8500),
    });
    const raw = await res.text();
    const d = safeJson(raw);
    const low = raw.toLowerCase();
    const ms = Date.now() - t0;
    if ((res.status === 200 || res.status === 201) && Array.isArray(d) && d.some((x) => x && x.code === code)) {
      return mkRes(meta, "ok", "已入池轮转", ms);
    }
    if (res.status === 409 || low.includes("23505") || low.includes("duplicate") || low.includes("already")) return mkRes(meta, "exists", "已在池中", ms);
    return mkRes(meta, "fallback", `提交未成功，HTTP ${res.status}`, ms);
  } catch {
    return mkRes(meta, "fallback", "连接超时，已转原站", Date.now() - t0);
  }
}

async function submitSXFast(code) {
  const meta = AUTO_META[7], t0 = Date.now();
  try {
    const getRes = await fetch("https://sxfast.com/ai/muse/index.php", { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8000) });
    const html = await getRes.text();
    const m = html.match(/name="csrf"\s+value="([^"]+)"/);
    if (!m) return mkRes(meta, "fallback", "需要原站手动提交", Date.now() - t0);
    const cookies = (getRes.headers.getSetCookie ? getRes.headers.getSetCookie() : [getRes.headers.get("set-cookie") || ""])
      .filter(Boolean).map((c) => c.split(";")[0]).join("; ");
    const postRes = await fetch("https://sxfast.com/ai/muse/index.php?page=1", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA, Referer: "https://sxfast.com/ai/muse/index.php", ...(cookies ? { Cookie: cookies } : {}) },
      body: new URLSearchParams({ action: "submit", csrf: m[1], code }).toString(),
      signal: AbortSignal.timeout(8000),
    });
    const resp = await postRes.text();
    const ms = Date.now() - t0;
    if (resp.includes("已存在")) return mkRes(meta, "exists", "已在池中", ms);
    if (resp.includes("成功") || resp.includes(code)) return mkRes(meta, "ok", "已入池", ms);
    return mkRes(meta, "fallback", "提交未生效，已转原站", ms);
  } catch {
    return mkRes(meta, "fallback", "连接超时，已转原站", Date.now() - t0);
  }
}

const HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Muse 邀请码 · 19 池一键投递 | @AI羊毛雷达 原创</title>
<style>
  :root {
    --bg: #0b0d12; --card: #141821; --border: #242b3b; --text: #eef2ff;
    --muted: #8b95b0; --accent: #3b82f6; --ok: #10b981; --warn: #f59e0b; --err: #ef4444;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", sans-serif;
    background: radial-gradient(circle at 20% 0%, #172554 0%, var(--bg) 52%);
    color: var(--text); min-height: 100vh; padding: 28px 16px 48px;
  }
  .wrap { max-width: 960px; margin: 0 auto; }
  .hero { margin-bottom: 20px; }
  .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px;
    background: rgba(59,130,246,.16); color: #93c5fd; border: 1px solid rgba(59,130,246,.35); margin-bottom: 8px; }
  h1 { margin: 0; font-size: 26px; letter-spacing: -0.4px; }
  .sub { color: var(--muted); font-size: 14px; margin-top: 6px; line-height: 1.5; }
  .bar {
    display: flex; flex-wrap: wrap; gap: 10px; background: var(--card); border: 1px solid var(--border);
    padding: 14px; border-radius: 16px; box-shadow: 0 20px 50px rgba(0,0,0,.4);
  }
  input {
    background: #0d1018; border: 1px solid var(--border); color: var(--text);
    border-radius: 10px; padding: 12px 14px; font-size: 18px; outline: none;
  }
  #code { width: 190px; font-family: "SF Mono", Menlo, monospace; font-weight: 700; letter-spacing: 3px; text-transform: uppercase; }
  #nick { flex: 1; min-width: 160px; font-size: 15px; }
  input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(59,130,246,.2); }
  button {
    border: 0; border-radius: 10px; padding: 12px 20px; font-size: 15px; font-weight: 600;
    cursor: pointer; transition: transform .12s, opacity .15s; white-space: nowrap;
  }
  button:active { transform: scale(.97); }
  .btn-primary { background: linear-gradient(135deg, #2563eb, #06b6d4); color: #fff; }
  .btn-sec { background: #1e293b; color: #e2e8f0; border: 1px solid #334155; font-size: 13px; padding: 8px 13px; }
  .btn-sm { background: rgba(59,130,246,.16); color: #93c5fd; border: 1px solid rgba(59,130,246,.32); font-size: 12px; padding: 5px 10px; border-radius: 8px; }
  .btn-sm.done { background: rgba(16,185,129,.16); color: #34d399; border-color: rgba(16,185,129,.35); }
  .btn-primary:disabled { opacity: .55; cursor: wait; }
  .meter {
    margin-top: 14px; padding: 14px 16px; border-radius: 14px;
    background: rgba(20,24,33,.92); border: 1px solid var(--border);
  }
  .meter-top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; font-size: 13px; }
  .counters { display: flex; flex-wrap: wrap; gap: 12px; font-weight: 600; }
  .c-ok { color: #34d399; } .c-wait { color: #fbbf24; } .c-man { color: #60a5fa; }
  .track { height: 7px; border-radius: 999px; background: #1e293b; overflow: hidden; margin-top: 10px; }
  .fill { height: 100%; width: 0%; background: linear-gradient(90deg, #10b981, #06b6d4); transition: width .35s ease; }
  .msg { margin-top: 8px; font-size: 13px; color: #a7f3d0; display: none; }
  .sec-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin: 24px 0 12px; }
  .sec-head h2 { margin: 0; font-size: 15px; color: #cbd5e1; }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(275px, 1fr)); gap: 12px; }
  .card {
    background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 14px 16px;
    display: flex; flex-direction: column; gap: 8px;
  }
  .card.fallback-card { border-color: rgba(245,158,11,.45); }
  .top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .name { font-weight: 600; font-size: 15px; }
  .tier { font-size: 12px; color: var(--muted); }
  .pill { font-size: 12px; padding: 3px 9px; border-radius: 999px; font-weight: 600; white-space: nowrap; }
  .pill.wait { background: #1e293b; color: #94a3b8; }
  .pill.ok { background: rgba(16,185,129,.18); color: #34d399; }
  .pill.exists { background: rgba(6,182,212,.18); color: #67e8f9; }
  .pill.fallback { background: rgba(245,158,11,.18); color: #fbbf24; }
  .foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); }
  a { color: #60a5fa; text-decoration: none; }
  a:hover { text-decoration: underline; }
  .footer-tip { margin-top: 28px; text-align: center; font-size: 12px; color: var(--muted); }
</style>
</head>
<body>
<div class="wrap">
  <div class="hero">
    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px;">
      <span class="badge" style="margin-bottom:0;">Meta Muse · 310 亿永久额度</span>
      <span class="badge" style="margin-bottom:0;background:rgba(249,115,22,.16);color:#fdba74;border-color:rgba(249,115,22,.42);font-weight:700;">📡 原创作者：@AI羊毛雷达（全网同名）</span>
    </div>
    <h1>Muse 邀请码 · 19 池一键投递</h1>
    <div class="sub">输入 6 位邀请码，先自动提交 8 个开放池；其余 11 个按顺序点开粘贴就行。</div>
  </div>

  <div class="bar">
    <input id="code" maxlength="6" placeholder="如 F8453F" autocomplete="off" />
    <input id="nick" maxlength="24" placeholder="昵称，选填" />
    <button id="blastBtn" class="btn-primary">🚀 一键投递</button>
  </div>

  <div class="meter">
    <div class="meter-top">
      <div class="counters">
        <span class="c-ok" id="cntAuto">✅ 已自动入池：0 / 8</span>
        <span class="c-man" id="cntMan">👆 已手动打开：0</span>
        <span class="c-wait" id="cntLeft">⏳ 待手动：10</span>
      </div>
      <span id="cntTotal" style="color:#94a3b8;font-weight:600">总进度 0 / 19</span>
    </div>
    <div class="track"><div id="progFill" class="fill"></div></div>
    <div id="msg" class="msg"></div>
  </div>

  <div class="sec-head">
    <h2 id="autoTitle">⚡ 自动提交 · 8 站</h2>
  </div>
  <div id="autoGrid" class="grid"></div>

  <div class="sec-head">
    <h2 id="manualTitle">🌐 原站提交 · 10 站</h2>
    <div class="actions">
      <button id="nextBtn" class="btn-sec">▶ 打开下一个</button>
      <button id="openAllBtn" class="btn-sec">批量打开剩余</button>
    </div>
  </div>
  <div id="manualGrid" class="grid"></div>

  <div class="footer-tip">原创制作：@AI羊毛雷达（抖音 / B站 / 小红书全网同名） · 纯前端开源小工具 · 不存账号密码 · 提交状态以各站实际返回为准</div>
</div>

<script>
const AUTO_INIT = ${JSON.stringify(AUTO_META)};
const BASE_MANUAL = ${JSON.stringify(MANUAL_POOLS)};
let autoState = AUTO_INIT.map(x => ({ ...x, status: "wait", verified: false, message: "点击上方按钮开始提交" }));
let manualQueue = BASE_MANUAL.map(x => ({ ...x, done: false, fromFallback: false }));

async function copyCode(code) {
  if (!code) return false;
  try { await navigator.clipboard.writeText(code); return true; } catch { return false; }
}

function showMsg(text) {
  const el = document.getElementById("msg");
  el.style.display = "block";
  el.textContent = text;
}

function updateMeter() {
  const total = AUTO_INIT.length + BASE_MANUAL.length;
  const autoOk = autoState.filter(x => x.verified).length;
  const manDone = manualQueue.filter(x => x.done).length;
  const manLeft = manualQueue.length - manDone;
  const doneAll = autoOk + manDone;
  document.getElementById("cntAuto").textContent = \`✅ 已自动入池：\${autoOk} / \${AUTO_INIT.length}\`;
  document.getElementById("cntMan").textContent = \`👆 已手动打开：\${manDone}\`;
  document.getElementById("cntLeft").textContent = \`⏳ 待手动：\${manLeft}\`;
  document.getElementById("cntTotal").textContent = \`总进度 \${doneAll} / \${total}\`;
  document.getElementById("progFill").style.width = \`\${Math.round((doneAll / total) * 100)}%\`;
  document.getElementById("manualTitle").textContent = \`🌐 原站提交 · \${manualQueue.length} 站\`;
}

function renderAuto() {
  const visible = autoState.filter(x => x.status !== "fallback");
  document.getElementById("autoTitle").textContent = \`⚡ 自动提交 · 已入池 \${visible.filter(x => x.verified).length} / \${AUTO_INIT.length}\`;
  document.getElementById("autoGrid").innerHTML = visible.map(x => {
    const st = x.status || "wait";
    const label = st === "ok" ? "✅ 已入池" : st === "exists" ? "💠 已在池中" : "待提交";
    return \`<div class="card">
      <div class="top"><span class="name">\${x.name}</span><span class="pill \${st}">\${label}</span></div>
      <div class="tier">\${x.tier}</div>
      <div class="foot"><span>\${x.message}\${x.ms ? \` · \${x.ms}ms\` : ""}</span><a href="\${x.url}" target="_blank" rel="noopener">核对 ↗</a></div>
    </div>\`;
  }).join("");
}

function openPool(idx) {
  const item = manualQueue[idx];
  if (!item) return;
  const code = document.getElementById("code").value.trim().toUpperCase();
  if (code) copyCode(code);
  window.open(item.url, "_blank", "noopener");
  item.done = true;
  renderManual();
  updateMeter();
  showMsg(\`📋 \${code ? "已复制 " + code + " 并" : ""}打开 \${item.name}，粘贴提交即可。\`);
}

function renderManual() {
  document.getElementById("manualGrid").innerHTML = manualQueue.map((x, idx) => \`
    <div class="card \${x.fromFallback ? "fallback-card" : ""}">
      <div class="top">
        <span class="name">\${x.name}</span>
        <span class="pill \${x.done ? "ok" : x.fromFallback ? "fallback" : "wait"}">\${x.done ? "✅ 已打开" : x.fromFallback ? "转原站" : "原站提交"}</span>
      </div>
      <div class="tier">\${x.tier}</div>
      <div class="foot">
        <span>\${x.note}</span>
        <button class="btn-sm \${x.done ? "done" : ""}" onclick="openPool(\${idx})">\${x.done ? "再次打开 ↗" : "复制码并打开 ↗"}</button>
      </div>
    </div>\`).join("");
}

renderAuto();
renderManual();
updateMeter();

document.getElementById("blastBtn").onclick = async () => {
  const code = document.getElementById("code").value.replace(/\\s+/g, "").toUpperCase();
  const nickname = document.getElementById("nick").value.trim();
  if (!/^[A-Z0-9]{6}$/.test(code)) { alert("请输入 6 位字母或数字邀请码，如 F8453F"); return; }
  document.getElementById("code").value = code;
  const copied = await copyCode(code);
  const btn = document.getElementById("blastBtn");
  btn.disabled = true; btn.textContent = "⏳ 正在提交...";
  autoState = AUTO_INIT.map(x => ({ ...x, status: "wait", verified: false, message: "提交中..." }));
  manualQueue = BASE_MANUAL.map(x => ({ ...x, done: false, fromFallback: false }));
  renderAuto(); renderManual(); updateMeter();
  try {
    const r = await fetch("/api/blast", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, nickname }),
    });
    const d = await r.json();
    if (!d.ok) { alert(d.error || "请求失败"); return; }
    autoState = d.auto_results;
    const fallbacks = autoState.filter(x => x.status === "fallback").map(x => ({
      id: x.id, name: x.name, tier: x.tier, url: x.url,
      note: \`自动提交失败，\${x.message}\`, done: false, fromFallback: true,
    }));
    manualQueue = [...fallbacks, ...BASE_MANUAL.map(x => ({ ...x, done: false, fromFallback: false }))];
    renderAuto(); renderManual(); updateMeter();
    const okCnt = autoState.filter(x => x.verified).length;
    showMsg(\`🎉 \${d.code} \${copied ? "已复制，" : ""}自动入池 \${okCnt}/\${AUTO_INIT.length}，耗时 \${d.elapsed_ms}ms\${fallbacks.length ? \`，另有 \${fallbacks.length} 个已转下方原站队列\` : ""}。\`);
  } catch (e) {
    alert("网络异常，请重试：" + e.message);
  } finally {
    btn.disabled = false; btn.textContent = "🚀 一键投递";
  }
};

document.getElementById("nextBtn").onclick = () => {
  const idx = manualQueue.findIndex(x => !x.done);
  if (idx === -1) { showMsg("🎉 全部原站队列都已打开完毕！"); return; }
  openPool(idx);
};

document.getElementById("openAllBtn").onclick = async () => {
  const code = document.getElementById("code").value.replace(/\\s+/g, "").toUpperCase();
  if (code) await copyCode(code);
  let opened = 0;
  manualQueue.forEach((p) => {
    if (!p.done && window.open(p.url, "_blank", "noopener")) { p.done = true; opened++; }
  });
  renderManual(); updateMeter();
  showMsg(\`🌐 已打开 \${opened} 个站点\${code ? "并复制 " + code : ""}；如果浏览器拦截了弹窗，点「▶ 打开下一个」逐个打开就行。\`);
};
</script>
</body>
</html>`;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      return new Response(HTML, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60" } });
    }

    if (request.method === "GET" && url.pathname === "/api/pools") {
      return new Response(JSON.stringify({ auto_pools: AUTO_META, manual_pools: MANUAL_POOLS }), {
        headers: { "Content-Type": "application/json; charset=utf-8", ...cors },
      });
    }

    if (request.method === "POST" && url.pathname === "/api/blast") {
      let body = {};
      try { body = await request.json(); } catch {}
      const code = String(body.code || "").replace(/\s+/g, "").toUpperCase();
      const nickname = String(body.nickname || "").trim().slice(0, 24);
      if (!/^[A-Z0-9]{6}$/.test(code)) {
        return new Response(JSON.stringify({ ok: false, error: "邀请码必须是 6 位字母或数字，如 F8453F" }), {
          status: 400, headers: { "Content-Type": "application/json; charset=utf-8", ...cors },
        });
      }
      const t0 = Date.now();
      const auto_results = await Promise.all([
        submitMuseAICodeApp(code),
        submitMonk(code),
        submitSvtrivo(code),
        submitMusePair(code, nickname),
        submitMuseInviteW(code),
        submitMuseCodeClub(code),
        submit3Stone(code),
        submitSXFast(code),
      ]);
      const verified_count = auto_results.filter((x) => x.verified).length;
      const fallback_count = auto_results.filter((x) => x.status === "fallback").length;
      return new Response(
        JSON.stringify({ ok: true, code, elapsed_ms: Date.now() - t0, verified_count, fallback_count, auto_results, manual_pools: MANUAL_POOLS }),
        { headers: { "Content-Type": "application/json; charset=utf-8", ...cors } }
      );
    }

    return new Response(JSON.stringify({ ok: false, error: "not found" }), {
      status: 404, headers: { "Content-Type": "application/json; charset=utf-8", ...cors },
    });
  },
};
