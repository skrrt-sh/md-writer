// Design studio: compare variants of a page behind a panel in the bottom-right corner.
// No dependencies. Copy into the project and load it in development builds only.
//
//   const studio = createStudio({ title, question, variants, picked, scenarios, options, theme })
//   studio.get()          -> { on, variant, scenario, values, theme, device, zoom, mount }
//   studio.subscribe(fn)  -> unsubscribe
//   studio.set(patch)     -> merge a partial state
//
// Everything chosen lives in the URL (?studio&v=…&d=…&<option>=…), so a link reproduces a view.
// Outside the studio (no ?studio) get() returns the picked variant, the first scenario, and default values.

const RESERVED = new Set(['studio', 'embed', 'v', 'd', 'device', 'zoom', 'theme'])
const DEVICES = { desktop: 0, tablet: 834, phone: 390 }
const ZOOMS = [75, 90, 100, 110, 125]

const ICON = {
  layers: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
  desktop: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/>',
  tablet: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  collapse: '<path d="M14 10h6M14 10V4M10 14H4M10 14v6"/>',
  replay: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
}
const icon = (name, size = 16) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const kbd = (k) => `<kbd>${esc(k.length === 1 ? k.toUpperCase() : k)}</kbd>`

function parse(o, raw) {
  if (raw === null || raw === undefined) return o.value
  if (o.kind === 'toggle') return raw === '1'
  if (o.kind === 'range') {
    const n = Number(raw)
    return Number.isFinite(n) ? Math.min(o.max, Math.max(o.min, n)) : o.value
  }
  return o.options.some((x) => x.value === raw) ? raw : o.value
}
const serial = (v) => (typeof v === 'boolean' ? (v ? '1' : '0') : String(v))

export function createStudio(config) {
  const variants = config.variants ?? []
  const scenarios = config.scenarios ?? []
  const options = {}
  for (const [k, o] of Object.entries(config.options ?? {})) {
    if (RESERVED.has(k)) throw new Error(`studio: option name "${k}" is reserved`)
    const choices = o.kind === 'choice' ? o.options.map((x) => (typeof x === 'string' ? { value: x, label: x } : x)) : undefined
    options[k] = { step: 1, ...o, ...(choices ? { options: choices } : {}) }
  }
  const themes = config.theme?.values ?? null
  const applyTheme = config.theme?.apply ?? ((t) => document.documentElement.setAttribute('data-theme', t))
  const root = () => (config.root ? config.root() : document.getElementById('root') ?? document.getElementById('app'))
  const fallbackVariant = config.picked ?? variants[0]?.id

  const params = new URLSearchParams(location.search)
  const embed = params.get('embed') === '1'
  const on = embed || params.has('studio')
  const pick = (raw, list, fallback) => (list.includes(raw) ? raw : fallback)

  let state = {
    on,
    variant: on ? pick(params.get('v'), variants.map((v) => v.id), fallbackVariant) : fallbackVariant,
    scenario: on ? pick(params.get('d'), scenarios.map((s) => s.id), scenarios[0]?.id) : scenarios[0]?.id,
    values: Object.fromEntries(Object.entries(options).map(([k, o]) => [k, on ? parse(o, params.get(k)) : o.value])),
    theme: themes ? pick(params.get('theme'), themes, config.theme.initial?.() ?? themes[0]) : null,
    device: pick(params.get('device'), Object.keys(DEVICES), 'desktop'),
    zoom: Number(pick(params.get('zoom'), ZOOMS.map(String), '100')),
    mount: 0,
  }
  let open = localStorage.getItem('studio-open') !== '0'
  const listeners = new Set()
  let frame = null
  let frameDevice = null

  function writeURL() {
    if (!state.on) return
    const q = new URLSearchParams(location.search)
    q.set('studio', '')
    if (variants.length) q.set('v', state.variant)
    if (scenarios.length) q.set('d', state.scenario)
    for (const [k, v] of Object.entries(state.values)) q.set(k, serial(v))
    if (themes) q.set('theme', state.theme)
    if (!embed) { q.set('device', state.device); q.set('zoom', String(state.zoom)) }
    history.replaceState(history.state, '', `${location.pathname}?${q.toString().replace(/studio=(&|$)/, 'studio$1')}${location.hash}`)
  }

  function applyView() {
    if (!state.on) return
    if (themes) applyTheme(state.theme)
    const el = root()
    if (el && (embed || state.device === 'desktop')) el.style.zoom = state.zoom === 100 ? '' : String(state.zoom / 100)
  }

  function emit() {
    state = { ...state, values: { ...state.values } }
    writeURL()
    applyView()
    for (const fn of listeners) fn()
    frame?.contentWindow?.postMessage({ source: 'studio', state }, location.origin)
  }

  function set(patch) {
    state = { ...state, ...patch, values: { ...state.values, ...(patch.values ?? {}) } }
    emit()
    if (!embed) render()
  }

  const api = { get: () => state, subscribe: (fn) => (listeners.add(fn), () => listeners.delete(fn)), set }

  // A shortcut counts only outside text fields and without a modifier.
  const shortcut = (e) => {
    const t = e.composedPath()[0]
    return !(e.metaKey || e.ctrlKey || e.altKey || (t instanceof HTMLElement && t.closest('input, textarea, select, [contenteditable]')))
  }

  applyView()
  if (embed) {
    window.addEventListener('message', (e) => {
      if (e.data?.source !== 'studio' || e.source !== window.parent) return
      const { variant, scenario, values, theme, zoom, mount } = e.data.state
      set({ variant, scenario, values, theme, zoom, mount })
    })
    // Keys pressed inside the device preview never reach the outer window, so hand them up.
    window.addEventListener('keydown', (e) => {
      if (!shortcut(e)) return
      window.parent.postMessage({ source: 'studio-key', key: e.key, shiftKey: e.shiftKey }, location.origin)
    })
    return api
  }

  // ----- chrome -----
  const host = document.createElement('div')
  host.setAttribute('data-studio', '')
  document.body.appendChild(host)
  const shadow = host.attachShadow({ mode: 'open' })
  shadow.innerHTML = `<style>${STYLES}</style><div class="stage-slot"></div><div class="shell-slot"></div>`
  const stageSlot = shadow.querySelector('.stage-slot')
  const shellSlot = shadow.querySelector('.shell-slot')

  const whenOn = (o) => (o.when ? !!o.when(state.values, state) : true)
  const scheme = () => (themes && state.theme ? (state.theme.includes('dark') ? 'dark' : 'light') : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

  function segmented(name, items, value, { icons = false, label, disabled = false } = {}) {
    const i = Math.max(0, items.findIndex((x) => x.value === value))
    return `<div class="seg${icons ? ' seg-icons' : ''}" role="radiogroup" aria-label="${esc(label ?? name)}" style="--n:${items.length};--i:${i}">
      ${items.map((x) => `<button type="button" role="radio" aria-checked="${x.value === value}" data-act="${name}" data-val="${esc(x.value)}" data-k="${name}:${esc(x.value)}" title="${esc(x.title ?? x.label)}" ${disabled ? 'disabled' : ''}>${icons ? icon(x.icon) : esc(x.label)}</button>`).join('')}
    </div>`
  }

  function list(name, items, value) {
    return `<div class="list">${items.map((x) => `<button type="button" class="li" aria-current="${x.value === value}" data-act="${name}" data-val="${esc(x.value)}" data-k="${name}:${esc(x.value)}">${esc(x.label)}</button>`).join('')}</div>`
  }

  function optionRow(k, o) {
    const off = !whenOn(o)
    const v = state.values[k]
    let control
    if (o.kind === 'toggle') {
      control = `<button type="button" role="switch" class="switch" aria-checked="${!!v}" aria-label="${esc(o.label)}" data-act="toggle" data-opt="${k}" data-k="opt:${k}" ${off ? 'disabled' : ''}><span></span></button>`
    } else if (o.kind === 'choice' && o.options.length <= 3 && o.options.every((x) => x.label.length <= 9)) {
      control = segmented(`choice:${k}`, o.options, v, { label: o.label, disabled: off })
    } else if (o.kind === 'choice') {
      control = `<select data-act="select" data-opt="${k}" data-k="opt:${k}" aria-label="${esc(o.label)}" ${off ? 'disabled' : ''}>${o.options.map((x) => `<option value="${esc(x.value)}" ${x.value === v ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}</select>`
    } else {
      control = `<span class="range"><input type="range" min="${o.min}" max="${o.max}" step="${o.step}" value="${v}" data-act="range" data-opt="${k}" data-k="opt:${k}" aria-label="${esc(o.label)}" ${off ? 'disabled' : ''}><output class="num" data-out="${k}">${esc(v)}${esc(o.unit ?? '')}</output></span>`
    }
    const wide = o.kind === 'choice' && control.startsWith('<div class="seg')
    return `<div class="opt${off ? ' off' : ''}${wide ? ' wide' : ''}">
      <div class="opt-line"><span class="opt-label">${esc(o.label)}${o.key ? kbd(o.key) : ''}</span>${control}</div>
      ${o.note ? `<p class="hint">${esc(o.note)}</p>` : ''}
    </div>`
  }

  function renderStage() {
    const want = state.on && state.device !== 'desktop' ? state.device : null
    if (want === frameDevice) return
    frameDevice = want
    if (!want) { stageSlot.innerHTML = ''; frame = null; return }
    const q = new URLSearchParams(location.search)
    q.set('embed', '1')
    stageSlot.innerHTML = `<div class="stage"><iframe title="${esc(config.title)} on ${want}" style="width:${DEVICES[want]}px" src="${location.pathname}?${q}${location.hash}"></iframe></div>`
    frame = stageSlot.querySelector('iframe')
    frame.addEventListener('load', () => frame?.contentWindow?.postMessage({ source: 'studio', state }, location.origin))
  }

  function render() {
    host.setAttribute('data-scheme', scheme())
    renderStage()
    const focused = shadow.activeElement?.getAttribute('data-k')
    if (!state.on) {
      shellSlot.innerHTML = `<button type="button" class="entry glass" data-act="enter">
        <span class="mark quiet">${icon('layers')}</span>
        <span class="pill-text"><b>Variants</b><span>${variants.length > 1 ? `${variants.length} to compare` : esc(config.title)}</span></span>
      </button>`
      return
    }
    const current = variants.find((v) => v.id === state.variant)
    const scen = scenarios.find((s) => s.id === state.scenario)
    const opts = Object.entries(options)
    const blocks = []
    if (variants.length > 1) {
      blocks.push(`<section><header><h3>Variant</h3><span class="keys">${kbd('1')}–${kbd(String(variants.length))}</span></header>
        ${variants.length <= 4 ? segmented('variant', variants.map((v) => ({ value: v.id, label: v.label })), state.variant) : list('variant', variants.map((v) => ({ value: v.id, label: v.label })), state.variant)}
        ${current?.note || current?.id === config.picked ? `<p class="note">${current.id === config.picked ? '<span class="tag">Picked</span>' : ''}${esc(current.note ?? '')}</p>` : ''}
      </section>`)
    }
    if (scenarios.length > 1) {
      blocks.push(`<section><header><h3>State</h3><span class="keys">${kbd('d')}</span></header>
        ${scenarios.length <= 4 ? segmented('scenario', scenarios.map((s) => ({ value: s.id, label: s.label })), state.scenario) : list('scenario', scenarios.map((s) => ({ value: s.id, label: s.label })), state.scenario)}
        ${scen?.note ? `<p class="note">${esc(scen.note)}</p>` : ''}
      </section>`)
    }
    if (opts.length) {
      blocks.push(`<section><header><h3>${esc(config.optionsTitle ?? 'Options')}</h3></header>${opts.map(([k, o]) => optionRow(k, o)).join('')}</section>`)
    }
    const pages = config.pages ?? []
    shellSlot.innerHTML = `<aside class="shell glass" ${open ? 'data-open' : ''} aria-label="Studio">
      <div class="panel" ${open ? '' : 'inert'}>
        <div class="top">
          <div class="bar">
            ${pages.length > 1
              ? `<select class="title-select" data-act="page" aria-label="Page">${pages.map((p) => `<option value="${esc(p.href)}" ${p.href === location.pathname ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}</select>`
              : `<span class="title">${esc(config.title)}</span>`}
            ${themes ? segmented('theme', themes.map((t) => ({ value: t, label: t, icon: t.includes('dark') ? 'moon' : 'sun', title: `${t} (T)` })), state.theme, { icons: true, label: 'Theme' }) : ''}
            <button type="button" class="icon-btn" data-act="collapse" data-k="collapse" title="Collapse (I)" aria-label="Collapse">${icon('collapse')}</button>
          </div>
          ${config.question ? `<p class="question">${esc(config.question)}</p>` : ''}
          <div class="tools">
            ${segmented('device', Object.keys(DEVICES).map((d) => ({ value: d, label: d, icon: d, title: `${d} (M)` })), state.device, { icons: true, label: 'Device' })}
            <select class="zoom num" data-act="zoom" data-k="zoom" aria-label="Zoom">${ZOOMS.map((z) => `<option value="${z}" ${z === state.zoom ? 'selected' : ''}>${z}%</option>`).join('')}</select>
            <span class="spacer"></span>
            <button type="button" class="icon-btn" data-act="replay" data-k="replay" title="Replay (R)" aria-label="Replay">${icon('replay')}</button>
            <button type="button" class="icon-btn" data-act="copy" data-k="copy" title="Copy link" aria-label="Copy link">${icon('link')}</button>
          </div>
        </div>
        ${blocks.length ? `<div class="body">${blocks.join('<hr>')}</div>` : ''}
      </div>
      <button type="button" class="pill" data-act="expand" ${open ? 'inert' : ''} aria-label="Open the studio">
        <span class="mark">${icon('layers')}</span>
        <span class="pill-text"><b>Studio</b><span>${esc(current?.label ?? '')}</span></span>
        ${kbd('i')}
      </button>
    </aside>`
    if (!blocks.length) shellSlot.querySelector('.shell').style.setProperty('--h', `${shellSlot.querySelector('.top').offsetHeight}px`)
    if (focused) shadow.querySelector(`[data-k="${CSS.escape(focused)}"]`)?.focus()
  }

  function toggleOpen(v) {
    open = v
    localStorage.setItem('studio-open', open ? '1' : '0')
    render()
  }
  const step = (arr, i, by) => arr[(i + by + arr.length) % arr.length]

  shadow.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]')
    if (!b || b.disabled) return
    const act = b.dataset.act
    const val = b.dataset.val
    if (act === 'enter') { set({ on: true }); return }
    if (act === 'collapse') return toggleOpen(false)
    if (act === 'expand') return toggleOpen(true)
    if (act === 'replay') return set({ mount: state.mount + 1 })
    if (act === 'copy') { writeURL(); navigator.clipboard?.writeText(location.href); b.setAttribute('data-done', ''); setTimeout(() => b.removeAttribute('data-done'), 1200); return }
    if (act === 'variant') return set({ variant: val, mount: state.mount + 1 })
    if (act === 'scenario') return set({ scenario: val })
    if (act === 'theme') return set({ theme: val })
    if (act === 'device') return set({ device: val })
    if (act === 'toggle' && whenOn(options[b.dataset.opt])) return set({ values: { [b.dataset.opt]: !state.values[b.dataset.opt] } })
    if (act.startsWith('choice:') && whenOn(options[act.slice(7)])) return set({ values: { [act.slice(7)]: val } })
  })
  shadow.addEventListener('change', (e) => {
    const t = e.target
    if (t.dataset.act === 'select') set({ values: { [t.dataset.opt]: t.value } })
    else if (t.dataset.act === 'zoom') set({ zoom: Number(t.value) })
    else if (t.dataset.act === 'range') render() // the drag ended: refresh options whose `when` reads it
    else if (t.dataset.act === 'page') location.href = `${t.value}?studio`
  })
  // Sliders update the page live without re-rendering the panel under the pointer.
  shadow.addEventListener('input', (e) => {
    const t = e.target
    if (t.dataset.act !== 'range') return
    const o = options[t.dataset.opt]
    state = { ...state, values: { ...state.values, [t.dataset.opt]: Number(t.value) } }
    shadow.querySelector(`[data-out="${t.dataset.opt}"]`).textContent = `${t.value}${o.unit ?? ''}`
    emit()
  })

  window.addEventListener('keydown', (e) => {
    if (shortcut(e) && press(e)) e.preventDefault()
  })
  window.addEventListener('message', (e) => {
    if (e.data?.source === 'studio-key' && frame && e.source === frame.contentWindow) press(e.data)
  })

  /** Runs the shortcut for a key; returns whether it was one. */
  function press(e) {
    if (!state.on) return false
    const key = e.key.toLowerCase()
    const n = Number(e.key)
    const vi = variants.findIndex((v) => v.id === state.variant)
    if (Number.isInteger(n) && n >= 1 && n <= variants.length) set({ variant: variants[n - 1].id, mount: state.mount + 1 })
    else if ((e.key === '[' || e.key === ']') && variants.length) set({ variant: step(variants, vi, e.key === ']' ? 1 : -1).id, mount: state.mount + 1 })
    else if (key === 'd' && scenarios.length) set({ scenario: step(scenarios, scenarios.findIndex((s) => s.id === state.scenario), e.shiftKey ? -1 : 1).id })
    else if (key === 'm') { const ds = Object.keys(DEVICES); set({ device: step(ds, ds.indexOf(state.device), e.shiftKey ? -1 : 1) }) }
    else if (key === 't' && themes) set({ theme: step(themes, themes.indexOf(state.theme), 1) })
    else if (e.key === '-' || e.key === '=') set({ zoom: ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, ZOOMS.indexOf(state.zoom) + (e.key === '=' ? 1 : -1)))] })
    else if (key === 'i') toggleOpen(!open)
    else if (key === 'r') set({ mount: state.mount + 1 })
    else {
      const hit = Object.entries(options).find(([, o]) => o.key === key)
      if (!hit || !whenOn(hit[1])) return false
      const [k, o] = hit
      const v = state.values[k]
      if (o.kind === 'toggle') set({ values: { [k]: !v } })
      else if (o.kind === 'choice') set({ values: { [k]: step(o.options, o.options.findIndex((x) => x.value === v), e.shiftKey ? -1 : 1).value } })
      else set({ values: { [k]: Math.min(o.max, Math.max(o.min, v + (e.shiftKey ? -o.step : o.step))) } })
    }
    return true
  }
  if (!themes) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render)

  render()
  return api
}

// The chrome keeps one look in every project, so it always reads as a tool, never as part of the design under review.
const STYLES = `
:host { all: initial; }
:host([data-scheme="light"]) {
  --bg: oklch(0.985 0.004 262 / 0.82); --fg: oklch(0.22 0.02 262); --fg2: oklch(0.47 0.018 262); --fg3: oklch(0.62 0.014 262);
  --fill: oklch(0.21 0.02 262 / 0.06); --fill2: oklch(0.21 0.02 262 / 0.1); --thumb: oklch(1 0 0); --line: oklch(0.21 0.02 262 / 0.08);
  --ring: 0 0 0 1px oklch(0.25 0.03 262 / 0.08), 0 2px 6px -2px oklch(0.25 0.04 262 / 0.12), 0 18px 48px -16px oklch(0.25 0.05 262 / 0.28);
  --thumb-shadow: 0 0 0 0.5px oklch(0.25 0.03 262 / 0.1), 0 1px 3px oklch(0.25 0.03 262 / 0.14);
  --stage: oklch(0.93 0.008 262);
}
:host([data-scheme="dark"]) {
  --bg: oklch(0.2 0.012 262 / 0.82); --fg: oklch(0.96 0.004 262); --fg2: oklch(0.74 0.012 262); --fg3: oklch(0.58 0.012 262);
  --fill: oklch(1 0 0 / 0.06); --fill2: oklch(1 0 0 / 0.1); --thumb: oklch(0.36 0.014 262); --line: oklch(1 0 0 / 0.08);
  --ring: 0 0 0 1px oklch(1 0 0 / 0.09), 0 18px 48px -12px oklch(0 0 0 / 0.6);
  --thumb-shadow: 0 0 0 0.5px oklch(1 0 0 / 0.08), 0 1px 3px oklch(0 0 0 / 0.4);
  --stage: oklch(0.13 0.01 262);
}
:host {
  --accent: oklch(0.62 0.19 262); --ease: cubic-bezier(0.23, 1, 0.32, 1);
  --r-shell: 22px; --pad-shell: 8px; --r-seg: 11px; --pad-seg: 3px;
  font: 450 13px/1.35 -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif;
  color: var(--fg); -webkit-font-smoothing: antialiased;
}
* { box-sizing: border-box; }
button, select, input { font: inherit; color: inherit; }
button { border: 0; background: none; padding: 0; cursor: pointer; user-select: none; -webkit-user-select: none; touch-action: manipulation; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
@supports (corner-shape: squircle) { .shell, .entry, .seg, .seg button, .seg::before, .li, .icon-btn, select { corner-shape: squircle; } }
.num { font-variant-numeric: tabular-nums; }
.glass { background: var(--bg); backdrop-filter: blur(24px) saturate(1.6); -webkit-backdrop-filter: blur(24px) saturate(1.6); box-shadow: var(--ring); border: 1px solid transparent; }

.entry { position: fixed; z-index: 2147483646; right: 16px; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); height: 48px; display: flex; align-items: center; gap: 10px; padding: 0 18px 0 6px; border-radius: 999px; transition: transform 160ms var(--ease); }
.entry:active, .pill:active { transform: scale(0.97); }
.mark { flex: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 999px; background: var(--accent); color: white; }
.mark.quiet { background: var(--fill2); color: var(--fg); }
.pill-text { display: flex; flex-direction: column; align-items: flex-start; line-height: 16px; white-space: nowrap; }
.pill-text b { font-weight: 600; }
.pill-text span { font-size: 12px; color: var(--fg2); font-weight: 500; }

.shell { --w: 340px; --h: calc(100dvh - 32px); --pill-h: 48px; position: fixed; z-index: 2147483646; right: 16px; bottom: 16px; overflow: hidden; width: var(--w); height: var(--h); border-radius: var(--r-shell); transition: width 280ms var(--ease), height 280ms var(--ease), border-radius 280ms var(--ease); }
.shell:not([data-open]) { width: 168px; height: var(--pill-h); border-radius: 999px; transition-duration: 220ms; }
.panel { position: absolute; right: 0; bottom: 0; width: var(--w); height: var(--h); display: flex; flex-direction: column; transition: opacity 180ms ease 100ms; }
.shell:not([data-open]) .panel { opacity: 0; transition: opacity 80ms ease; }
.pill { position: absolute; right: 0; bottom: 0; width: 168px; height: var(--pill-h); display: flex; align-items: center; gap: 10px; padding: 0 10px 0 6px; border-radius: 999px; opacity: 0; pointer-events: none; transition: opacity 120ms ease, transform 160ms var(--ease); }
.pill kbd { margin-left: auto; }
.shell:not([data-open]) .pill { opacity: 1; pointer-events: auto; transition: opacity 160ms ease 80ms, transform 160ms var(--ease); }

.top { flex: none; display: flex; flex-direction: column; gap: 6px; padding: var(--pad-shell) var(--pad-shell) 12px; }
.bar { display: flex; align-items: center; gap: 6px; min-height: 36px; }
.title { flex: 1; min-width: 0; padding: 0 8px; font-weight: 600; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.title-select { flex: 1; min-width: 0; font-weight: 600; font-size: 14px; }
.question { margin: 0; padding: 0 8px; color: var(--fg2); text-wrap: pretty; }
.tools { display: flex; align-items: center; gap: 6px; margin-top: 4px; }
.spacer { flex: 1; }
/* Concentric with the shell: shell radius minus its padding. */
.icon-btn { width: 32px; height: 32px; display: grid; place-items: center; border-radius: calc(var(--r-shell) - var(--pad-shell) - 4px); color: var(--fg2); transition: background-color 120ms ease, color 120ms ease, transform 160ms var(--ease); }
.icon-btn:active { transform: scale(0.95); }
.icon-btn[data-done] { color: var(--accent); }
@media (hover: hover) and (pointer: fine) { .icon-btn:hover, .li:hover, .pill:hover { background: var(--fill); color: var(--fg); } }

select { height: 32px; padding: 0 26px 0 10px; border: 0; border-radius: var(--r-seg); background: var(--fill) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' fill='none' stroke='%23888' stroke-width='1.6' stroke-linecap='round'%3E%3Cpath d='m1 1 4 4 4-4'/%3E%3C/svg%3E") no-repeat right 9px center; appearance: none; -webkit-appearance: none; cursor: pointer; }
select:disabled { cursor: default; }

/* Segmented control: the thumb is the track's radius minus the track's padding. */
.seg { position: relative; display: grid; grid-template-columns: repeat(var(--n), 1fr); padding: var(--pad-seg); border-radius: var(--r-seg); background: var(--fill); }
.seg::before { content: ""; position: absolute; top: var(--pad-seg); bottom: var(--pad-seg); left: var(--pad-seg); width: calc((100% - 2 * var(--pad-seg)) / var(--n)); border-radius: calc(var(--r-seg) - var(--pad-seg)); background: var(--thumb); box-shadow: var(--thumb-shadow); transform: translateX(calc(var(--i) * 100%)); transition: transform 240ms var(--ease); }
.seg button { position: relative; height: 26px; padding: 0 10px; border-radius: calc(var(--r-seg) - var(--pad-seg)); color: var(--fg2); font-weight: 500; white-space: nowrap; text-transform: none; transition: color 120ms ease; }
.seg button[aria-checked="true"] { color: var(--fg); }
.seg-icons button { display: grid; place-items: center; padding: 0 8px; }
.bar .seg { flex: none; }

.body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 4px var(--pad-shell) 16px; scrollbar-width: thin; }
hr { border: 0; height: 1px; margin: 12px 8px; background: var(--line); }
section { display: flex; flex-direction: column; gap: 8px; }
section header { display: flex; align-items: center; justify-content: space-between; padding: 0 8px; }
h3 { margin: 0; font-size: 12px; font-weight: 600; color: var(--fg2); }
.keys { display: inline-flex; align-items: center; gap: 3px; color: var(--fg3); }
kbd { display: inline-grid; place-items: center; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 5px; background: var(--fill); color: var(--fg2); font: 500 11px/1 ui-monospace, SFMono-Regular, Menlo, monospace; }
.note { display: flex; align-items: baseline; gap: 6px; margin: 0; padding: 0 8px; color: var(--fg2); text-wrap: pretty; }
.tag { flex: none; padding: 1px 6px; border-radius: 999px; background: var(--accent); color: white; font-size: 11px; font-weight: 600; }
.list { display: flex; flex-direction: column; gap: 2px; }
.li { height: 34px; padding: 0 10px; border-radius: var(--r-seg); text-align: left; color: var(--fg2); font-weight: 500; }
.li[aria-current="true"] { background: var(--fill2); color: var(--fg); }

.opt { display: flex; flex-direction: column; gap: 4px; padding: 4px 0; }
.opt.off { opacity: 0.45; }
.opt-line { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 32px; padding-left: 8px; }
.opt.wide .opt-line { flex-direction: column; align-items: stretch; gap: 6px; }
.opt-label { display: inline-flex; align-items: center; gap: 6px; font-weight: 500; }
.hint { margin: 0; padding: 0 0 0 8px; color: var(--fg3); font-size: 12px; text-wrap: pretty; }
.switch { position: relative; flex: none; width: 38px; height: 22px; border-radius: 999px; background: var(--fill2); transition: background-color 200ms var(--ease); }
.switch span { position: absolute; top: 2px; left: 2px; width: 18px; height: 18px; border-radius: 999px; background: white; box-shadow: 0 1px 3px oklch(0 0 0 / 0.25); transition: transform 220ms var(--ease); }
.switch[aria-checked="true"] { background: var(--accent); }
.switch[aria-checked="true"] span { transform: translateX(16px); }
.range { display: flex; align-items: center; gap: 8px; }
.range input { width: 120px; accent-color: var(--accent); }
.range output { min-width: 44px; text-align: right; color: var(--fg2); }

.stage { position: fixed; z-index: 2147483645; inset: 0; display: grid; place-items: center; padding: 24px calc(340px + 48px) 24px 24px; background: var(--stage); }
.stage iframe { height: min(844px, 100%); max-width: 100%; border: 0; border-radius: 44px; background: white; box-shadow: var(--ring); }
@supports (corner-shape: squircle) { .stage iframe { corner-shape: squircle; border-radius: 60px; } }

@media (max-width: 560px) {
  .shell { --w: calc(100vw - 24px); --h: min(70dvh, 560px); right: 12px; bottom: calc(12px + env(safe-area-inset-bottom, 0px)); }
  .entry { right: 12px; }
  /* The panel is a bottom sheet here, so the preview no longer leaves room beside it. */
  .stage { padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .shell, .panel, .pill, .seg::before, .switch, .switch span { transition-duration: 0ms !important; transition-delay: 0ms !important; }
}
`
