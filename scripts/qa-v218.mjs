// 不虚 · 质肤（豆包版）v2.18 离线 Chromium QA
// 运行：node scripts/qa-v218.mjs
// 依赖：本机 Chromium（默认用 Playwright 缓存的 chromium-1223，可用 CHROME 环境变量覆盖）
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const HARNESS = pathToFileURL(path.join(REPO, 'tests', 'harness-v218.html')).href
const CHROME = process.env.CHROME || 'C:/Users/Administrator/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe'
const PORT = 9339
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'buxu-v218-qa-'))
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--disable-features=Translate,MediaRouter', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`, 'about:blank'
], { stdio: 'ignore' })

const sleep = ms => new Promise(r => setTimeout(r, ms))
let ws, seq = 0
const pending = new Map()
const pass = []
function assert(cond, msg) {
  if (!cond) throw new Error('ASSERT FAIL: ' + msg)
  pass.push(msg)
  console.log('  ✓ ' + msg)
}
async function waitFor(fn, label, timeout = 8000) {
  const t0 = Date.now()
  while (Date.now() - t0 < timeout) {
    if (await fn()) return true
    await sleep(80)
  }
  throw new Error('TIMEOUT: ' + label)
}
async function connect() {
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()
      const page = list.find(x => x.type === 'page')
      if (page && page.webSocketDebuggerUrl) {
        ws = new WebSocket(page.webSocketDebuggerUrl)
        await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
        ws.onmessage = ev => {
          const m = JSON.parse(ev.data)
          if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
        }
        return
      }
    } catch (e) { }
    await sleep(120)
  }
  throw new Error('Chromium CDP not ready')
}
function send(method, params = {}) {
  return new Promise((res, rej) => {
    const id = ++seq
    pending.set(id, m => m.error ? rej(new Error(method + ': ' + JSON.stringify(m.error))) : res(m.result))
    ws.send(JSON.stringify({ id, method, params }))
  })
}
async function ev(expression) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (r.exceptionDetails) throw new Error('EVAL ERR: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text))
  return r.result.value
}
let navMark = ''
async function markDoc() { navMark = 'qa' + Math.random().toString(36).slice(2); await ev('window.__qaMark = ' + JSON.stringify(navMark)) }
async function nav() {
  await markDoc()
  await send('Page.navigate', { url: HARNESS })
  await waitFor(() => ev(`window.__qaMark !== ${JSON.stringify(navMark)} && window.__bxSkinVer === 10 && !!document.getElementById("bx-panel")`), 'skin boot')
  await sleep(200)
}
async function reload() {
  await markDoc()
  await send('Page.reload', { ignoreCache: true })
  await waitFor(() => ev(`window.__qaMark !== ${JSON.stringify(navMark)} && window.__bxSkinVer === 10 && !!document.getElementById("bx-panel")`), 'skin reboot')
  await sleep(200)
}
async function setFiles(selector, files) {
  const doc = await send('DOM.getDocument', { depth: -1 })
  const { nodeId } = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector })
  if (!nodeId) throw new Error('file input not found: ' + selector)
  await send('DOM.setFileInputFiles', { nodeId, files })
}
const click = sel => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); if(!e) throw new Error('no el '+${JSON.stringify(sel)}); e.click(); return true})()`)
const cfg = () => ev(`JSON.parse(localStorage.getItem('bx_doubao_skin_v1')||'{}')`)
const cssVar = name => ev(`getComputedStyle(document.documentElement).getPropertyValue(${JSON.stringify(name)}).trim()`)
const setRange = (id, v) => ev(`(()=>{const e=document.getElementById(${JSON.stringify(id)}); e.value=${JSON.stringify(String(v))}; e.dispatchEvent(new Event('input',{bubbles:true})); return e.value})()`)
const setInput = (id, v) => ev(`(()=>{const e=document.getElementById(${JSON.stringify(id)}); e.value=${JSON.stringify(String(v))}; e.dispatchEvent(new Event('input',{bubbles:true})); return e.value})()`)
const contrastFn = `((a,b)=>{const L=h=>{const n=parseInt(h.slice(1),16);const c=[(n>>16)&255,(n>>8)&255,n&255].map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]};const x=L(a),y=L(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)})`

async function customFill(name, sidebar, bg, accent) {
  await setInput('bx-cus-name', name)
  await setInput('bx-cus-sidebar', sidebar)
  await setInput('bx-cus-bg', bg)
  await setInput('bx-cus-accent', accent)
  await click('#bx-cus-save')
  await sleep(60)
}
async function uploadAvatar(kind, file, opts = {}) {
  await click(`[data-av-pick="${kind}"]`)
  await setFiles('input[type=file]', [path.join(REPO, 'assets', file)])
  await waitFor(() => ev(`(()=>{const m=document.getElementById('bx-crop-mask'); return !!m && m.classList.contains('bx-show')})()`), 'crop modal open')
  const title = await ev(`document.getElementById('bx-crop-title').textContent`)
  assert(title === (kind === 'asst' ? '调整助手头像' : '调整我的头像'), `${kind} 裁剪弹窗标题正确`)
  if (opts.wheel) {
    const before = await ev(`document.getElementById('bx-crop-canvas').toDataURL()`)
    const rect = await ev(`(()=>{const r=document.getElementById('bx-crop-view').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`)
    await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: Math.round(rect.x), y: Math.round(rect.y), deltaX: 0, deltaY: -480 })
    await sleep(100)
    const ztxt = await ev(`document.getElementById('bx-crop-zval').textContent`)
    assert(parseFloat(ztxt) > 1.05, `${kind} 滚轮放大生效（${ztxt}）`)
    if (opts.drag) {
      const mid = await ev(`document.getElementById('bx-crop-canvas').toDataURL()`)
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: Math.round(rect.x), y: Math.round(rect.y), button: 'left', buttons: 1, clickCount: 1 })
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(rect.x + 30), y: Math.round(rect.y + 18), button: 'left', buttons: 1 })
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: Math.round(rect.x + 30), y: Math.round(rect.y + 18), button: 'left', buttons: 0, clickCount: 1 })
      await sleep(100)
      const after = await ev(`document.getElementById('bx-crop-canvas').toDataURL()`)
      assert(before !== mid && mid !== after, `${kind} 放大后拖动定位改变了画面`)
    }
  }
  if (opts.slider) {
    await setRange('bx-crop-range', 1.6)
    await sleep(80)
    assert((await ev(`document.getElementById('bx-crop-zval').textContent`)) === '1.60×', `${kind} 滑杆缩放显示 1.60×`)
  }
  await click('#bx-crop-ok')
  await waitFor(() => ev(`(()=>{const m=document.getElementById('bx-crop-mask'); return !m || !m.classList.contains('bx-show')})()`), 'crop modal close')
  await sleep(100)
}

async function run() {
  await connect()
  await send('Page.enable'); await send('Runtime.enable'); await send('DOM.enable')
  await nav()

  console.log('\n[1] 启动与默认配置')
  assert(await ev(`window.__bxSkinVer === 10`), '皮肤版本 __bxSkinVer=10')
  assert((await ev(`document.querySelectorAll('#bx-grid .bx-card').length`)) === 18, '配色网格渲染 18 套内置配色')
  await click('#bx-fab')
  assert(await ev(`document.getElementById('bx-panel').classList.contains('bx-show')`), '金色「质」按钮可打开面板')
  assert(await ev(`document.querySelector('#bx-grid .bx-card.bx-active').getAttribute('data-pid') === 'tanjin'`), '默认选中炭金配色')
  assert(await ev(`document.querySelector('#bx-tone-row .bx-opt.bx-on').getAttribute('data-tone') === 'neutral'`), '默认灰阶倾向为中性')
  await click('#bx-tone-row [data-tone="neutral"]') // 触发一次 saveCfg，让默认配置落盘
  let c = await cfg()
  assert(c.palette === 'tanjin' && c.tone === 'neutral', '默认炭金 + 中性灰阶')
  assert(c.lay.cardRad === 6 && c.lay.stagePad === 6 && c.lay.bubbleRad === 12 && c.lay.inputRad === 24 && c.lay.panelRad === 14, '几何默认值 6/6/12/24/14')
  assert(c.av.user === '' && c.av.asst === '', '默认双头像均为内置素材')
  assert(c.av.size === 48, '默认头像尺寸为 48px（我的头像与助手头像共用）')
  assert((await ev(`document.getElementById('bx-r-avsize').max`)) === '72', '头像尺寸滑杆上限为 72px')
  assert(c.eff.grad === 'codex', '默认思考强度渐变为 Codex 蓝紫')
  assert((await cssVar('--bx-avatar-asst')).startsWith('url("data:image/gif;base64,'), '默认助手头像为动态 GIF 豆包头像')
  assert(c.yj.on === false, '公开版余额默认关闭')
  assert((await ev(`window.__bxPendingCmd || ''`)) === '', '余额关闭时启动不向宿主索要积分')
  const title0 = await ev(`window.__bxTitleCmd || ''`)
  assert(title0.endsWith('|0'), '标题栏配色指令携带余额关闭标记')
  assert((await ev(`document.getElementById('bx-opt-yj').textContent`)) === '显示余额', '面板余额开关文案为「显示余额」')
  assert((await ev(`Array.from(document.querySelectorAll('#bx-panel .bx-sec-h')).map(e=>e.textContent).join('|')`)).includes('余额 · 右上角积分'), '面板余额分区标题为「余额 · 右上角积分」')
  assert((await ev(`document.getElementById('bx-p-sub').textContent`)).includes('豆包主题皮肤'), '面板副标题明确标注「豆包主题皮肤」')

  console.log('\n[2] 灰阶倾向')
  const baseHex = await cssVar('--bx-bg-base')
  await click('#bx-tone-row [data-tone="cool"]')
  const coolHex = await cssVar('--bx-bg-base')
  assert(coolHex !== baseHex, '偏冷改变背景 token（' + baseHex + ' → ' + coolHex + '）')
  assert(parseInt(coolHex.slice(5, 7), 16) > parseInt(baseHex.slice(5, 7), 16), '偏冷提升蓝通道')
  await click('#bx-tone-row [data-tone="warm"]')
  const warmHex = await cssVar('--bx-bg-base')
  assert(parseInt(warmHex.slice(1, 3), 16) > parseInt(baseHex.slice(1, 3), 16), '偏暖提升红通道（' + baseHex + ' → ' + warmHex + '）')
  await click('#bx-tone-row [data-tone="neutral"]')
  assert((await cssVar('--bx-bg-base')) === baseHex, '切回中性恢复原色')
  await click('#bx-opt-paper')

  console.log('\n[3] 自定义配色 / 隐藏删除 / 对比度')
  await setRange('bx-r-cardrad', 16); await setRange('bx-r-stagepad', 2); await setRange('bx-r-bubblerad', 22); await setRange('bx-r-inputrad', 16); await setRange('bx-r-panelrad', 10); await setRange('bx-r-sidew', 300)
  await sleep(60)
  const geo = await ev(`(()=>{const cs=e=>getComputedStyle(document.querySelector(e)); return {main:cs('#chat-route-main > main').borderRadius, margin:cs('#chat-route-main > main').marginTop, bubble:cs('.content-aaK9kH').borderRadius, composer:cs('.bx-composer').borderRadius, panel:cs('#bx-panel').borderRadius, sidebarW:cs('nav[data-testid="chat_route_layout_leftside_nav"]').width}})()`)
  assert(geo.main === '16px' && geo.margin === '2px', '卡片圆角 16px / 舞台边距 2px 生效')
  assert(geo.bubble === '22px' && geo.composer === '16px' && geo.panel === '10px', '气泡 22px / 输入框 16px / 面板 10px 生效')
  assert(geo.sidebarW === '300px', '侧栏宽度 300px 仍正常')

  await customFill('宣纸暖白', '#F2EFE8', '#F7F3EA', '#8D5E35')
  c = await cfg()
  assert(c.custom.length === 1 && c.palette.startsWith('custom:'), '新增自定义配色并自动选中')
  assert(c.custom[0].name === '宣纸暖白' && c.custom[0].sidebar === '#F2EFE8', '自定义配色字段规范化（大写 hex）')
  const lightVars = await ev(`(()=>{const cs=getComputedStyle(document.documentElement);return {bg:cs.getPropertyValue('--bx-bg-base').trim(),text:cs.getPropertyValue('--bx-text').trim(),text2:cs.getPropertyValue('--bx-text2').trim(),text3:cs.getPropertyValue('--bx-text3').trim(),accent:cs.getPropertyValue('--bx-accent').trim(),indep:document.documentElement.classList.contains('bx-sidebar-indep')}})()`)
  assert(lightVars.bg === '#F7F3EA', '浅色自定义配色写入 --bx-bg-base')
  assert(await ev(`${contrastFn}(${JSON.stringify(lightVars.text)},${JSON.stringify(lightVars.bg)}) >= 12`), '派生正文对比度 ≥ 12')
  assert(await ev(`${contrastFn}(${JSON.stringify(lightVars.text2)},${JSON.stringify(lightVars.bg)}) >= 7`), '派生次要文字对比度 ≥ 7')
  assert(await ev(`${contrastFn}(${JSON.stringify(lightVars.text3)},${JSON.stringify(lightVars.bg)}) >= 4.5`), '派生弱文字对比度 ≥ 4.5')
  assert(lightVars.indep === false, '浅色同系配色不触发独立侧栏')
  assert((await ev(`Array.from(document.querySelectorAll('#bx-cus-list .bx-cus-nm')).map(e=>e.textContent)`))[0] === '宣纸暖白', '自定义列表显示新配色')

  await customFill('夜蓝白栏', '#E8EEF7', '#0F1B2D', '#6FA8FF')
  assert(await ev(`document.documentElement.classList.contains('bx-sidebar-indep')`), '深底 + 浅侧栏自动触发独立侧栏主题')
  const sb = await ev(`(()=>{const cs=getComputedStyle(document.documentElement);return {sb:cs.getPropertyValue('--bx-sidebar').trim(),txt:cs.getPropertyValue('--bx-sidebar-text').trim(),txt2:cs.getPropertyValue('--bx-sidebar-text2').trim(),title:window.__bxTitleCmd}})()`)
  assert(sb.sb === '#E8EEF7', '侧栏底色为 #E8EEF7')
  assert(await ev(`${contrastFn}(${JSON.stringify(sb.txt)},${JSON.stringify(sb.sb)}) >= 7`), '独立侧栏正文对比度 ≥ 7')
  assert(await ev(`${contrastFn}(${JSON.stringify(sb.txt2)},${JSON.stringify(sb.sb)}) >= 4.5`), '独立侧栏次要文字对比度 ≥ 4.5')
  assert(sb.title.split('|')[1] === '#E8EEF7' && sb.title.split('|')[2] === sb.txt, '宿主标题栏同步独立侧栏底色与文字色')

  // 编辑当前自定义配色
  await click('#bx-cus-list .bx-cus-item:last-child .bx-cus-op')
  await setInput('bx-cus-name', '夜蓝白栏·改')
  assert((await ev(`document.getElementById('bx-cus-save').textContent`)) === '保存修改', '编辑态按钮文案切换')
  await click('#bx-cus-save')
  await sleep(60)
  c = await cfg()
  assert(c.custom[1].name === '夜蓝白栏·改' && c.custom.length === 2, '编辑自定义配色原地保存')

  // 删除当前自定义 → 回退内置
  const delOps = await ev(`(()=>{const row=document.querySelector('#bx-cus-list .bx-cus-item:last-child');return Array.from(row.querySelectorAll('.bx-cus-op')).map(e=>e.textContent)})()`)
  assert(delOps.join('/') === '编辑/删除', '自定义配色行有编辑/删除操作')
  await ev(`document.querySelector('#bx-cus-list .bx-cus-item:last-child .bx-cus-op:last-child').click()`)
  assert(await ev(`document.querySelector('#bx-cus-list .bx-cus-item:last-child .bx-cus-op:last-child').textContent === '再点确认'`), '删除自定义配色二次确认')
  await ev(`document.querySelector('#bx-cus-list .bx-cus-item:last-child .bx-cus-op:last-child').click()`)
  await sleep(60)
  c = await cfg()
  assert(c.custom.length === 1 && c.custom[0].name === '宣纸暖白', '删除当前自定义配色生效')
  assert(c.palette === 'tanjin', '删除当前自定义配色后回退默认配色')

  // 隐藏内置 → 恢复
  await click('#bx-grid .bx-card[data-pid="rose"] .bx-card-x')
  c = await cfg()
  assert(c.hidden.includes('rose') && !(await ev(`!!document.querySelector('#bx-grid .bx-card[data-pid="rose"]')`)), '内置配色「豆沙」可隐藏')
  assert(await ev(`document.getElementById('bx-hidden-wrap').style.display !== 'none'`), '已隐藏区出现')
  await ev(`(()=>{const chip=Array.from(document.querySelectorAll('#bx-hidden-list .bx-chip')).find(c=>c.textContent.includes('豆沙')); chip.querySelector('.bx-link').click()})()`)
  await sleep(60)
  c = await cfg()
  assert(c.hidden.length === 0 && await ev(`!!document.querySelector('#bx-grid .bx-card[data-pid="rose"]')`), '隐藏配色可恢复')

  // 隐藏 → 彻底删除
  await click('#bx-grid .bx-card[data-pid="apricot"] .bx-card-x')
  await ev(`(()=>{const chip=Array.from(document.querySelectorAll('#bx-hidden-list .bx-chip')).find(c=>c.textContent.includes('杏粉')); chromeBtn=chip.querySelectorAll('.bx-link')[1]; chromeBtn.click(); chromeBtn.click();})()`)
  await sleep(80)
  c = await cfg()
  assert(c.deleted.includes('apricot') && !c.hidden.includes('apricot'), '隐藏后的内置配色可彻底删除')
  assert(!(await ev(`!!document.querySelector('#bx-grid .bx-card[data-pid="apricot"]')`)), '彻底删除后不出现在网格')
  assert(await ev(`document.getElementById('bx-deleted-note').textContent.includes('杏粉')`), '已彻底删除提示包含名称')

  // 6 套上限
  for (let i = 0; i < 5; i++) await customFill('自定' + (i + 2), ['#1B2A2A', '#2A1F2F', '#1F2630', '#2A2620', '#22303A'][i], ['#142020', '#1E1624', '#181E26', '#201D18', '#1A2530'][i], ['#78C2B2', '#C98AD6', '#7FB2FF', '#D8B26A', '#8AD8E6'][i])
  c = await cfg()
  assert(c.custom.length === 6, '自定义配色可保存到 6 套')
  await customFill('第七套', '#333333', '#222222', '#FFAA00')
  c = await cfg()
  assert(c.custom.length === 6, '第 7 套被上限拦截')
  assert((await ev(`document.getElementById('bx-cus-msg').textContent`)).includes('最多保存 6 套'), '超限提示清晰显示')

  await click('#bx-reset')
  await sleep(100)
  c = await cfg()
  assert(c.custom.length === 0 && c.hidden.length === 0 && c.deleted.length === 0 && c.palette === 'tanjin' && c.tone === 'neutral', '恢复默认清空自定义 / 隐藏 / 删除并回到炭金')
  assert(c.lay.cardRad === 6 && c.lay.stagePad === 6 && c.lay.bubbleRad === 12 && c.lay.inputRad === 24 && c.lay.panelRad === 14, '恢复默认恢复几何初值')
  assert(c.av.user === '' && c.av.asst === '' && c.av.userHist.length === 0 && c.av.asstHist.length === 0, '恢复默认清空双头像与历史')

  console.log('\n[4] 双头像自定义 / 裁剪 / 历史')
  await uploadAvatar('user', 'avatar-user.png', { wheel: true, drag: true, slider: true })
  c = await cfg()
  assert(c.av.user.startsWith('data:image/png;base64,') && c.av.userHist.length === 1, '用户头像裁剪后写入并记入历史')
  assert((await cssVar('--bx-avatar-user')).includes(c.av.user.slice(0, 80)), '用户头像 CSS 变量即时更新')
  assert((await ev(`document.querySelectorAll('#bx-av-hist-user .bx-av-thumb').length`)) === 1, '用户头像历史显示 1 张缩略图')
  await uploadAvatar('asst', 'avatar-assistant-256.png', { wheel: true, drag: true })
  c = await cfg()
  assert(c.av.asst.startsWith('data:image/png;base64,') && c.av.asstHist.length === 1, '助手头像裁剪后写入并记入历史')
  assert((await cssVar('--bx-avatar-asst')).includes(c.av.asst.slice(0, 80)), '助手头像 CSS 变量即时更新（不再固定默认）')
  assert((await ev(`document.querySelectorAll('#bx-av-hist-asst .bx-av-thumb').length`)) === 1, '助手头像历史显示 1 张缩略图')

  await uploadAvatar('user', 'app-icon-256.png')
  await uploadAvatar('user', 'avatar-assistant.png')
  c = await cfg()
  assert(c.av.userHist.length === 3 && new Set(c.av.userHist).size === 3, '用户头像历史最多保留最近 3 张且不重复')
  assert(c.av.user === c.av.userHist[0], '最新上传排在最前')
  const second = c.av.userHist[1]
  await ev(`document.querySelectorAll('#bx-av-hist-user .bx-av-thumb')[1].click()`)
  await sleep(80)
  c = await cfg()
  assert(c.av.user === second, '点击历史缩略图可切回头像')
  assert((await cssVar('--bx-avatar-user')).includes(second.slice(0, 80)), '历史头像切换后 CSS 即时更新')
  await click('[data-av-reset="user"]')
  await sleep(80)
  c = await cfg()
  assert(c.av.user === '' && c.av.userHist.length === 3, '恢复默认用户头像但保留历史')
  assert(!(await cssVar('--bx-avatar-user')).includes(second.slice(0, 80)), '恢复默认后用户头像 CSS 回到内置')

  // 不支持的格式
  await click('[data-av-pick="user"]')
  const badFile = path.join(os.tmpdir(), 'buxu-qa-not-image.txt')
  fs.writeFileSync(badFile, 'not an image')
  await setFiles('input[type=file]', [badFile])
  await sleep(150)
  assert((await ev(`document.getElementById('bx-av-msg').textContent`)).includes('仅支持 PNG、JPEG、WebP'), '非法格式给出中文提示')
  assert(!(await ev(`(()=>{const m=document.getElementById('bx-crop-mask'); return !!m && m.classList.contains('bx-show')})()`)), '非法格式不打开裁剪弹窗')

  console.log('\n[5] 持久化：自定义配色 + 灰阶 + 几何 + 双头像')
  await click('#bx-fab')
  await customFill('雾青', '#10201E', '#182B28', '#78C2B2')
  await click('#bx-tone-row [data-tone="warm"]')
  await setRange('bx-r-cardrad', 14); await setRange('bx-r-stagepad', 2); await setRange('bx-r-bubblerad', 20); await setRange('bx-r-inputrad', 16); await setRange('bx-r-panelrad', 10)
  await sleep(80)
  c = await cfg()
  const savedPal = c.palette, savedAsst = c.av.asst
  assert(savedPal.startsWith('custom:') && c.tone === 'warm' && c.av.asst === savedAsst, '持久化前状态已写入本地配置')
  await nav()
  c = await cfg()
  assert(c.palette === savedPal && c.custom.length === 1 && c.custom[0].name === '雾青' && c.tone === 'warm', '刷新后自定义配色与灰阶恢复')
  assert(c.lay.cardRad === 14 && c.lay.stagePad === 2 && c.lay.bubbleRad === 20 && c.lay.inputRad === 16 && c.lay.panelRad === 10, '刷新后几何值恢复')
  assert(c.av.asst === savedAsst && c.av.asstHist.length === 1, '刷新后助手头像与历史恢复')
  const geo2 = await ev(`(()=>{const cs=e=>getComputedStyle(document.querySelector(e)); return {main:cs('#chat-route-main > main').borderRadius, margin:cs('#chat-route-main > main').marginTop, bubble:cs('.content-aaK9kH').borderRadius, composer:cs('.bx-composer').borderRadius, panel:cs('#bx-panel').borderRadius}})()`)
  assert(geo2.main === '14px' && geo2.margin === '2px' && geo2.bubble === '20px' && geo2.composer === '16px' && geo2.panel === '10px', '刷新后几何 CSS 实际生效')
  assert((await cssVar('--bx-avatar-asst')).includes(savedAsst.slice(0, 80)), '刷新后助手头像 CSS 仍是自定义图')
  assert(await ev(`document.documentElement.classList.contains('bx-sidebar-indep') === false`), '雾青同色系不启用独立侧栏')
  assert((await ev(`document.querySelectorAll('#bx-cus-list .bx-cus-item').length`)) === 1, '刷新后自定义列表仍显示 1 套')

  console.log('\n[5b] GIF 动图头像支持')
  await click('#bx-fab')
  async function uploadGif(kind, file) {
    await click(`[data-av-pick="${kind}"]`)
    await setFiles('input[type=file]', [path.join(REPO, 'assets', file)])
    await waitFor(() => ev(`document.getElementById('bx-av-msg').textContent.includes('GIF 动图头像')`), 'gif avatar applied')
    await sleep(80)
  }
  await uploadGif('asst', 'avatar-assistant.gif')
  c = await cfg()
  assert(c.av.asst.startsWith('data:image/gif;base64,') && c.av.asst.length > 700000, '助手头像可上传 GIF 并保留完整动画数据')
  assert(!(await ev(`(()=>{const m=document.getElementById('bx-crop-mask'); return !!m && m.classList.contains('bx-show')})()`)), 'GIF 上传不进入静态裁剪弹窗')
  assert((await cssVar('--bx-avatar-asst')).includes(c.av.asst.slice(0, 80)), '助手头像 CSS 变量切换为动态 GIF')
  await uploadGif('user', 'avatar-assistant.gif')
  c = await cfg()
  assert(c.av.user.startsWith('data:image/gif;base64,') && c.av.user.length > 700000, '我的头像也可上传 GIF 动图')
  assert((await cssVar('--bx-avatar-user')).includes(c.av.user.slice(0, 80)), '我的头像 CSS 变量切换为动态 GIF')
  const savedGifAsst = c.av.asst, savedGifUser = c.av.user
  await nav()
  await click('#bx-fab')
  c = await cfg()
  assert(c.av.asst === savedGifAsst && c.av.user === savedGifUser, '刷新后双头像 GIF 持久化保留')
  assert((await cssVar('--bx-avatar-asst')).includes(savedGifAsst.slice(0, 80)), '刷新后助手 GIF 头像 CSS 恢复')
  await click('[data-av-reset="asst"]')
  await click('[data-av-reset="user"]')
  await sleep(80)
  c = await cfg()
  assert(c.av.asst === '' && c.av.user === '' && c.av.asstHist.length >= 1 && c.av.userHist.length >= 1, '重置双头像后回到内置素材并保留 GIF 历史')
  const asstDef = await cssVar('--bx-avatar-asst'), userDef = await cssVar('--bx-avatar-user')
  assert(asstDef.startsWith('url("data:image/gif;base64,') && asstDef.length > 700000, '重置后默认助手头像仍为动态 GIF')
  assert(userDef.startsWith('url("data:image/png;base64,'), '重置后默认我的头像仍为内置静态 PNG')

  console.log('\n[6] 旧版配置兼容与隐私')
  await ev(`localStorage.setItem('bx_doubao_skin_v1', JSON.stringify({palette:'tanjin',paper:true,glass:'soft',lay:{sideW:300,rowH:30,colMax:900},av:{on:true,size:30,rad:20,user:'data:image/png;base64,AAAA'},eff:{on:true,dust:true,mat:false,grad:'auto'},typo:true}))`)
  await reload()
  await click('#bx-fab')
  await click('#bx-tone-row [data-tone="neutral"]') // 触发 saveCfg，检查旧配置被规范化落盘
  await sleep(60)
  c = await cfg()
  assert(c.palette === 'tanjin' && c.lay.sideW === 300 && c.lay.rowH === 30 && c.lay.colMax === 900, '旧配置原有布局保留')
  assert(c.lay.cardRad === 6 && c.lay.stagePad === 6 && c.lay.bubbleRad === 12 && c.lay.inputRad === 24 && c.lay.panelRad === 14, '旧配置补齐几何默认值')
  assert(c.av.user === 'data:image/png;base64,AAAA' && c.av.userHist[0] === 'data:image/png;base64,AAAA', '旧版用户头像迁移进历史')
  assert(c.yj.on === false, '旧配置缺省余额时默认关闭（公开版隐私）')
  assert(c.tone === 'neutral' && c.custom.length === 0 && c.hidden.length === 0, '旧配置补齐新字段默认值')
  assert((await ev(`window.__bxPendingCmd || ''`)) === '', '旧配置且余额关闭时不请求积分')
  assert((await ev(`window.__bxTitleCmd || ''`)).endsWith('|0'), '旧配置标题栏同步余额关闭')

  console.log('\n[7] 重复注入保护')
  const skinSrc = fs.readFileSync(path.join(REPO, 'skin.js'), 'utf8')
  await ev(skinSrc)
  assert((await ev(`document.querySelectorAll('#bx-panel').length`)) === 1 && (await ev(`window.__bxSkinVer`)) === 10, '重复注入不产生第二个面板')
  assert((await ev(`Array.isArray(window.__bxCmdQueue) && window.__bxCmdQueue.includes(window.__bxTitleCmd)`)), '重复注入时标题栏命令仍在队列')

  console.log(`\nALL PASS: ${pass.length} assertions`)
  const report = { version: '2.18.0', when: new Date().toISOString(), passed: pass.length, assertions: pass }
  fs.writeFileSync(path.join(REPO, 'docs', 'qa-report-v2.18.0.json'), JSON.stringify(report, null, 2))
}

try {
  await run()
} catch (e) {
  console.error('\nFAILED:', e.message)
  process.exitCode = 1
} finally {
  try { ws && ws.close() } catch (e) { }
  try { chrome.kill() } catch (e) { }
  await sleep(300)
  try { fs.rmSync(profile, { recursive: true, force: true }) } catch (e) { }
}
