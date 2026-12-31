import { useEffect, useRef, useState, type ReactNode } from 'react'

const address = 'http://192.168.43.1:8080'
const qr = `
1111111011101010101111111
1000001011101000101000001
1011101011100100101011101
1011101000110110001011101
1011101010111000001011101
1000001000000000101000001
1111111010101010101111111
0000000001110100100000000
1001111110100001010010111
0111000011000101110011110
0101011001100111011111001
0110110100000001010011111
0101101101010010111000001
1100010000001001000110010
1101101011000101110001111
1001010011001010100010101
1000101011011110111110110
0000000010010011100010010
1111111010001110101011001
1000001010110110100010001
1011101010111001111111000
1011101011001100001101011
1011101000111010000010111
1000001001111001011110111
1111111010010011101001001`.trim().split('\n').flatMap((row, y) =>
  [...row].map((value, x) => value === '1' ? `M${x + 4} ${y + 4}h1v1h-1z` : ''),
).join('')

const paths = {
  phone: 'M9 2h6a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm2 17h2',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0',
  wifi: 'M2 8.5a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 3.5a6 6 0 0 1 8 0m-4 3.5h.01',
  down: 'M12 4v15m-5-5 5 5 5-5',
  up: 'M12 20V5m-5 5 5-5 5 5',
  receive: 'M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4',
  send: 'M12 15V3m-4 4 4-4 4 4M5 16v4h14v-4',
  swap: 'M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-10-5v5l3 2',
  chevron: 'm6 9 6 6 6-6',
  stop: 'M7 7h10v10H7z',
  play: 'm8 5 12 7-12 7z',
  scan: 'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4M8 12h8',
  copy: 'M9 9h11v11H9zM15 5V4H4v11h1',
  check: 'm5 12 4 4L19 6',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z',
  activity: 'M3 12h4l3-7 4 14 3-7h4',
  file: 'M6 3h8l4 4v14H6zm8 0v5h4M9 13h6m-6 4h6',
  plus: 'M12 5v14M5 12h14',
  x: 'm6 6 12 12M6 18 18 6',
  refresh: 'M20 6v5h-5m5 0a8 8 0 1 0-1 6',
  link: 'M10 13a3 3 0 0 0 5 1l4-4a3 3 0 0 0-4-4l-2 2m1 3a3 3 0 0 0-5-1l-4 4a3 3 0 0 0 4 4l2-2',
  lock: 'M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z',
  note: 'M4 5h16v12H7l-3 3V5zm4 5h8m-8 4h5',
} as const
type IconName = keyof typeof paths
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className="shrink-0" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

function BrandLogo({ size = 54 }: { size?: number }) {
  return (
    <svg aria-hidden="true" className="shrink-0 text-forest" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10.2" fill="#d9f99a" strokeWidth="2.3" />
      <path d="M6.8 8.8h9.6" strokeWidth="2.1" />
      <path d="M13.8 6.4 16.6 8.8 13.8 11.2" strokeWidth="2.1" />
      <path d="M17.2 15.2H7.6" strokeWidth="2.1" />
      <path d="M10.2 12.8 7.4 15.2 10.2 17.6" strokeWidth="2.1" />
    </svg>
  )
}

const views = [
  { label: 'Android Host', mobile: 'Host', icon: 'phone' },
  { label: 'Guest Web', mobile: 'Guest Web', icon: 'globe' },
  { label: 'Notification', mobile: 'Notification', icon: 'bell' },
] as const
type Transfer = { id: number; name: string; size: string; direction: 'up' | 'down'; start: number; end: number; from?: number; client?: string }
type SharedFile = { id: number; file: File; added: number }
type NoteItem = { id: number; text: string; sender: string; time: number }
const fitted = (time: number) => new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(time)
const fileSize = (size: number) => size >= 1e6 ? `${(size / 1e6).toFixed(1)} MB` : size >= 1e3 ? `${(size / 1e3).toFixed(1)} KB` : `${size} B`
const percent = (t: Transfer, now: number) => Math.min(100, Math.floor((t.from ?? 0) + (100 - (t.from ?? 0)) * Math.max(0, now - t.start) / Math.max(1, t.end - t.start)))
const card = 'rounded-[22px] border border-line bg-white shadow-[0_2px_3px_#20352506]'
const secondary = 'inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 text-sm font-bold text-forest transition-colors hover:bg-soft'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-bold text-white transition-colors hover:bg-[#193f2c]'

function Tile({ icon, color = 'bg-soft text-forest' }: { icon: IconName; color?: string }) {
  return <span className={`grid size-10 shrink-0 place-items-center rounded-[12px] ${color}`}><Icon name={icon} size={19} /></span>
}

function CardHeading({ icon, title, children }: { icon: IconName; title: string; children?: ReactNode }) {
  return <div className="flex min-w-0 items-center gap-3"><Tile icon={icon} /><div className="min-w-0"><h2 className="font-display text-base font-extrabold leading-tight">{title}</h2>{children}</div></div>
}

function Progress({ value, name }: { value: number; name: string }) {
  return <div role="progressbar" aria-label={name} aria-valuenow={value} className="h-1.5 grow overflow-hidden rounded-full bg-[#e8eee6]"><div className="h-full rounded-full bg-[#4f8a5c] transition-[width] duration-700" style={{ width: `${value}%` }} /></div>
}

export default function App() {
  const params = new URLSearchParams(window.location.search)
  const embed = params.get('embed') === '1'
  const initialView = params.get('view') === 'guest' ? 1 : params.get('view') === 'notif' ? 2 : 0
  const [view, setView] = useState(initialView)
  const [activityOpen, setActivityOpen] = useState(false)
  const [sharedOpen, setSharedOpen] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  const [active, setActive] = useState(true)
  const [pinEnabled, setPinEnabled] = useState(false)
  const [pin, setPin] = useState('4829')
  const [guestUnlocked, setGuestUnlocked] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState('')
  const [notes, setNotes] = useState<NoteItem[]>(() => [
    { id: 101, text: 'https://github.com/singgihcperdana/oper-android', sender: 'Host', time: Date.now() - 120_000 },
    { id: 102, text: 'Tolong kirim foto yang tadi ya', sender: 'iPhone · 192.168.43.105', time: Date.now() - 45_000 },
  ])
  const [hostNoteDraft, setHostNoteDraft] = useState('')
  const [noteDraft, setNoteDraft] = useState('')
  const [copiedNoteId, setCopiedNoteId] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now)
  const [copied, setCopied] = useState(false)
  const [notice, setNotice] = useState('')
  const [shareNotice, setShareNotice] = useState('')
  const [dragging, setDragging] = useState(false)
  const [transfers, setTransfers] = useState<Transfer[]>(() => [
    { id: 1, name: 'IMG_2026.jpg', size: '3.2 MB', direction: 'down', start: now - 100_000, end: now - 90_000, client: 'iPhone · 192.168.43.105' },
    { id: 2, name: 'movie.mp4', size: '420 MB', direction: 'up', start: now, end: now + 110_000, from: 68, client: 'Windows · 192.168.43.24' },
  ])
  const [uploads, setUploads] = useState<number[]>([])
  const [files, setFiles] = useState<SharedFile[]>(() => [
    { id: 3, file: new File(['Oper - Local File Sharing\nJoin the same Wi-Fi or hotspot as the Android host, then scan its QR code.\n'], 'Getting started.txt', { type: 'text/plain' }), added: now - 8 * 60_000 },
    { id: 4, file: new File(['<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#d9f99a"/><circle cx="320" cy="180" r="90" fill="#23533b"/><path d="m274 174 46 48 46-48m-46 48v-84" fill="none" stroke="white" stroke-width="10"/></svg>'], 'LAN illustration.svg', { type: 'image/svg+xml' }), added: now - 3 * 60_000 },
  ])
  const nextId = useRef(5)
  const picker = useRef<HTMLInputElement>(null)
  const uploader = useRef<HTMLInputElement>(null)
  const copyField = useRef<HTMLInputElement>(null)
  const activeCount = transfers.filter(t => percent(t, now) < 100).length
  const qrAddress = pinEnabled ? `${address}/?pin=${pin}` : address

  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [active])

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2300)
    return () => window.clearTimeout(timer)
  }, [copied])

  useEffect(() => {
    if (copiedNoteId === null) return
    const timer = window.setTimeout(() => setCopiedNoteId(null), 2000)
    return () => window.clearTimeout(timer)
  }, [copiedNoteId])

  function addNote(text: string, sender: string) {
    const clean = text.trim()
    if (!clean) return
    setNotes(prev => [{ id: nextId.current++, text: clean, sender, time: Date.now() }, ...prev])
  }

  async function copyNoteItem(item: NoteItem) {
    try {
      await navigator.clipboard.writeText(item.text)
      setCopiedNoteId(item.id)
    } catch {}
  }

  function randomPin() {
    return String(Math.floor(1000 + Math.random() * 9000))
  }

  function togglePin() {
    setPinEnabled(prev => {
      const next = !prev
      if (next) {
        setPin(randomPin())
        setGuestUnlocked(false)
        setPinInput('')
        setPinError('')
      }
      return next
    })
  }

  function switchView(index: number) {
    setView(index)
    setNotice('')
    setDragging(false)
  }

  function start() {
    const tick = Date.now()
    setNow(tick)
    setNotice('')
    if (pinEnabled) {
      setPin(randomPin())
      setGuestUnlocked(false)
    }
    setActive(true)
  }

  useEffect(() => {
    if (!active) return
    const isGuestReady = view === 1 && (!pinEnabled || guestUnlocked)
    const isHostShareReady = view === 0 && sharedOpen
    if (!isGuestReady && !isHostShareReady) return
    function onPaste(event: ClipboardEvent) {
      const items = event.clipboardData?.items
      if (!items?.length) return
      const pastedFiles: File[] = []
      for (const item of items) {
        if (item.kind === 'file') {
          const raw = item.getAsFile()
          if (raw) {
            const name = raw.name && raw.name !== 'image.png'
              ? raw.name
              : `clipboard-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.png`
            pastedFiles.push(new File([raw], name, { type: raw.type || 'image/png' }))
          }
        }
      }
      if (pastedFiles.length > 0) {
        event.preventDefault()
        if (isGuestReady) {
          queueUploads(pastedFiles)
        } else if (isHostShareReady) {
          setFiles(prev => [...pastedFiles.map(file => ({ id: nextId.current++, file, added: Date.now() })), ...prev])
        }
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [view, active, pinEnabled, guestUnlocked, sharedOpen])

  useEffect(() => {
    if (!shareNotice) return
    const timer = window.setTimeout(() => setShareNotice(''), 3000)
    return () => window.clearTimeout(timer)
  }, [shareNotice])

  async function pasteHostImage() {
    try {
      const items = await navigator.clipboard.read()
      const added: SharedFile[] = []
      for (const item of items) {
        const imgType = item.types.find(t => t.startsWith('image/'))
        if (imgType) {
          const blob = await item.getType(imgType)
          const ext = imgType.split('/')[1] || 'png'
          const name = `clipboard-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.${ext}`
          added.push({ id: nextId.current++, file: new File([blob], name, { type: imgType }), added: Date.now() })
        }
      }
      if (added.length > 0) {
        setFiles(prev => [...added, ...prev])
        setShareNotice('')
      } else {
        setShareNotice('No image found in clipboard.')
      }
    } catch {
      setShareNotice('Press Ctrl+V while Shared files is open to paste an image.')
    }
  }

  function stop() {
    setTransfers(items => items.filter(item => item.end <= Date.now()))
    setNotice('')
    setActive(false)
  }

  function detectClient() {
    const ua = navigator.userAgent
    const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'Device'
    return `${os} · 192.168.43.10`
  }

  function queueUploads(selected: FileList | File[] | null) {
    if (!active || !selected?.length) return
    const tick = Date.now()
    const client = detectClient()
    const batch = [...selected].map(file => ({
      id: nextId.current++, name: file.name, size: fileSize(file.size), direction: 'down' as const,
      start: tick, end: tick + Math.min(35_000, Math.max(3200, file.size / 2600)), client,
    }))
    setNow(tick)
    setUploads(items => [...batch.map(t => t.id), ...items])
    setTransfers(items => [...batch, ...items])
  }

  function download(item: SharedFile) {
    if (!active) return
    const href = URL.createObjectURL(item.file)
    const anchor = document.createElement('a')
    anchor.href = href
    anchor.download = item.file.name
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(href), 2000)
    const tick = Date.now()
    setNow(tick)
    setTransfers(items => [{ id: nextId.current++, name: item.file.name, size: fileSize(item.file.size), direction: 'up', start: tick - 1, end: tick, client: detectClient() }, ...items])
  }

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      setNotice('')
    } catch {
      copyField.current?.focus()
      copyField.current?.select()
      setNotice('Address selected. Use your device’s Copy command.')
    }
  }

  function renderActivity(t: Transfer, showSpeed = false) {
    const value = percent(t, now)
    const current = value < 100
    const canOpen = !current && t.direction === 'down'
    return <li key={t.id} className="flex items-start gap-3 py-2.5">
      <Tile icon={t.direction} color={t.direction === 'down' ? 'bg-soft text-forest' : 'bg-[#eef0fa] text-[#404e83]'} />
      <div className="min-w-0 flex-1">
        <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-2">
          <p className="min-w-0 break-all text-sm font-bold">{t.name}</p>
          {canOpen ? (
            <button type="button" onClick={() => setNotice(`Opening Download/Oper/${t.name}`)} className="rounded-full bg-soft px-2.5 py-0.5 text-xs font-bold text-forest hover:bg-lime">Open</button>
          ) : (
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${current ? 'bg-[#e9f4dc] text-forest' : 'bg-soft text-forest'}`}>{current ? `${value}%` : 'Done'}</span>
          )}
        </div>
        <p className="text-sm text-muted">{t.direction === 'down' ? 'Received' : 'Sent'} <span aria-hidden="true">·</span> {t.size}{current && showSpeed ? ` · ${(Number.parseFloat(t.size) * (t.size.endsWith('MB') ? 1 : t.size.endsWith('KB') ? .001 : .000001) / ((t.end - t.start) / 1000)).toFixed(2)} MB/s` : ''}</p>
        {t.client && <p className="text-xs text-muted">{t.direction === 'down' ? 'From' : 'To'} {t.client}</p>}
        {canOpen && <p className="text-xs font-medium text-forest">Saved to Download/Oper/{t.name}</p>}
        {current && <div className="mt-2 flex"><Progress value={value} name={`Transfer progress for ${t.name}`} /></div>}
      </div>
    </li>
  }

  const shareCard = <section aria-label="Shared files" className={`${card} overflow-hidden`}>
    <button
      type="button"
      aria-expanded={sharedOpen}
      onClick={() => setSharedOpen(open => !open)}
      className="flex min-h-14 w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-soft/60 sm:px-4"
    >
      <div className="flex min-w-0 items-center gap-3">
        <Tile icon="file" />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-base font-extrabold leading-tight text-ink">Shared files</h2>
            <span className="rounded-full bg-soft px-2 py-0.5 text-xs font-bold text-forest">{files.length}</span>
          </div>
          <p className="mt-0.5 text-xs text-muted">{sharedOpen ? 'Tap to collapse' : 'Tap to manage shared files'}</p>
        </div>
      </div>
      <span className={`shrink-0 text-forest transition-transform duration-200 ${sharedOpen ? 'rotate-180' : ''}`}><Icon name="chevron" size={18} /></span>
    </button>
    {sharedOpen && (
      <div className="border-t border-line px-3.5 pt-3 pb-3 sm:px-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => picker.current?.click()}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#98b19b] bg-[#f5f8f3] px-3 text-sm font-bold text-forest transition-colors hover:bg-[#edf8d8]"
          >
            <Icon name="plus" size={17} />Pick files
          </button>
          <button
            type="button"
            onClick={pasteHostImage}
            className={`${secondary} w-full`}
          >
            <Icon name="copy" size={16} />Paste image
          </button>
        </div>
        {shareNotice && <p role="status" className="mt-2.5 rounded-xl border border-[#fde68a] bg-[#fef3c7] px-3 py-2 text-xs font-semibold text-[#92400e]">{shareNotice}</p>}
        {files.length > 0 ? (
          <ul className="mt-2 divide-y divide-line">
            {files.map(item => (
              <li key={item.id} className="flex items-center justify-between gap-2 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink">{item.file.name}</p>
                  <p className="text-xs text-muted">{fileSize(item.file.size)}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${item.file.name}`}
                  onClick={() => setFiles(list => list.filter(f => f.id !== item.id))}
                  className="grid size-9 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-soft hover:text-ink"
                >
                  <Icon name="x" size={16} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pt-3 text-center text-sm text-muted">No files selected yet.</p>
        )}
      </div>
    )}
  </section>

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#e7eee1_0%,transparent_65%)] px-4 pb-6 pt-4 sm:pt-6">
      <main className="mx-auto max-w-[508px]">
        {!embed && <nav aria-label="Prototype views" className="mx-auto mb-5 flex w-fit max-w-full items-center gap-0.5 rounded-full border border-line bg-white/80 p-1 shadow-[0_2px_4px_#20352508] sm:mb-6">
          {views.map((item, index) => <button key={item.label} type="button" aria-pressed={view === index} aria-label={item.label} onClick={() => switchView(index)} className={`flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 text-sm font-bold transition-colors min-[360px]:px-2.5 sm:px-4 ${view === index ? 'bg-[#223b2c] text-white' : 'text-muted hover:bg-soft'}`}>
            <Icon name={item.icon} size={16} /><span className="sm:hidden">{item.mobile}</span><span className="hidden sm:inline">{item.label}</span>
          </button>)}
        </nav>}

        {view === 0 && <div className="space-y-3">
          <header className="flex items-center justify-between gap-2 pb-1">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
              <BrandLogo size={54} />
              <div><h1 className="font-display text-[clamp(1.35rem,5vw,1.75rem)] leading-none font-extrabold tracking-[-.04em]">Oper</h1><p className="mt-1 text-sm font-medium text-muted">Local File Sharing</p></div>
            </div>
          </header>

          <section className={`${card} p-3.5 sm:px-4`} aria-label="Connection">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardHeading icon="scan" title="Connect a device"><p className="mt-0.5 text-sm text-muted">{active ? 'Scan the QR code to join' : 'Sharing paused. Resume or reopen app to share'}</p></CardHeading>
              {active ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={pinEnabled}
                    onClick={togglePin}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors ${pinEnabled ? 'bg-lime text-forest' : 'border border-line bg-soft text-muted hover:text-ink'}`}
                  >
                    <Icon name="lock" size={14} />
                    {pinEnabled ? `PIN: ${pin}` : 'PIN: Off'}
                  </button>
                  {pinEnabled && (
                    <button
                      type="button"
                      aria-label="Regenerate PIN"
                      onClick={() => { setPin(randomPin()); setGuestUnlocked(false) }}
                      className="grid size-9 place-items-center rounded-full border border-line bg-white text-forest hover:bg-soft"
                    >
                      <Icon name="refresh" size={14} />
                    </button>
                  )}
                </div>
              ) : (
                <button type="button" onClick={start} className={primary}><Icon name="play" size={16} />Resume</button>
              )}
            </div>
            {active && <>
              <div className="mt-3 grid justify-items-center rounded-[15px] border border-[#e4ece1] bg-[#f5f8f3] px-2 pt-3 pb-2.5">
                <div className="relative grid size-[150px] place-items-center">
                  <svg aria-hidden="true" viewBox="0 0 150 150" className="pointer-events-none absolute inset-0 size-full text-[#79a081]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 2H8a6 6 0 0 0-6 6v10m130-16h10a6 6 0 0 1 6 6v10M2 132v10a6 6 0 0 0 6 6h10m130-16v10a6 6 0 0 1-6 6h-10" /></svg>
                  <svg role="img" aria-label={`QR code for ${qrAddress}`} viewBox="0 0 33 33" className="size-[136px] rounded-lg bg-white text-[#16241b]" shapeRendering="crispEdges"><path d={qr} fill="currentColor" /></svg>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-center text-sm leading-snug text-muted"><Icon name="wifi" size={15} /><p>{pinEnabled ? 'Scan QR to join, or enter the PIN when opening URL manually.' : 'Join the same Wi-Fi or Hotspot, then scan with any camera.'}</p></div>
              </div>
              <div className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-line bg-[#f8faf7] py-0.5 pr-0.5 pl-2.5 text-forest sm:gap-2.5">
                <Icon name="link" size={16} />
                <input ref={copyField} readOnly aria-label="Local URL" value={address} onFocus={event => event.currentTarget.select()} className="min-w-0 grow bg-transparent py-2 font-mono text-sm tracking-[-.025em]" />
                <button type="button" onClick={copyUrl} className={secondary}><Icon name={copied ? 'check' : 'copy'} size={16} />{copied ? 'Copied' : 'Copy URL'}</button>
              </div>
              <span role="status" className="sr-only">{copied ? 'URL copied' : ''}</span>
              {notice && <p role="status" className="mt-2 text-sm text-muted">{notice}</p>}
            </>}
          </section>

          {shareCard}

          <section className={`${card} overflow-hidden`} aria-labelledby="note-title">
            <button
              type="button"
              aria-expanded={noteOpen}
              onClick={() => setNoteOpen(open => !open)}
              className="flex min-h-14 w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-soft/60 sm:px-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Tile icon="note" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 id="note-title" className="font-display text-base font-extrabold leading-tight text-ink">Quick note</h2>
                    {notes.length > 0 && <span className="rounded-full bg-soft px-2 py-0.5 text-xs font-bold text-forest">{notes.length}</span>}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted">{noteOpen ? 'Tap to collapse' : (notes[0]?.text || 'Tap to share a link or short text')}</p>
                </div>
              </div>
              <span className={`shrink-0 text-forest transition-transform duration-200 ${noteOpen ? 'rotate-180' : ''}`}><Icon name="chevron" size={18} /></span>
            </button>
            {noteOpen && (
              <div className="border-t border-line px-3.5 pt-3 pb-3 sm:px-4">
                <form
                  className="flex gap-2"
                  onSubmit={e => {
                    e.preventDefault()
                    addNote(hostNoteDraft, 'Host')
                    setHostNoteDraft('')
                  }}
                >
                  <input
                    type="text"
                    value={hostNoteDraft}
                    onChange={e => setHostNoteDraft(e.target.value)}
                    placeholder="Type a link or short note..."
                    className="min-h-11 min-w-0 grow rounded-xl border border-line bg-[#f8faf7] px-3 text-sm text-ink"
                  />
                  <button type="submit" className={primary}>Send</button>
                </form>
                {notes.length > 0 ? (
                  <>
                    <div className="mt-3 flex justify-end">
                      <button type="button" onClick={() => setNotes([])} className="text-xs font-bold text-muted hover:text-forest">Clear all</button>
                    </div>
                    <ul className="mt-1 divide-y divide-line">
                      {notes.map(item => (
                        <li key={item.id} className="flex items-start justify-between gap-2 py-2.5">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-forest">{item.sender} <span className="font-normal text-muted">· {fitted(item.time)}</span></p>
                            <p className="mt-0.5 break-all text-sm text-ink">{item.text}</p>
                          </div>
                          <button type="button" onClick={() => copyNoteItem(item)} className={`${secondary} min-h-9 px-2.5 text-xs`}>
                            <Icon name={copiedNoteId === item.id ? 'check' : 'copy'} size={14} />{copiedNoteId === item.id ? 'Copied' : 'Copy'}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="pt-3 text-center text-sm text-muted">No notes yet.</p>
                )}
              </div>
            )}
          </section>

          <section className={`${card} overflow-hidden`} aria-labelledby="activity-title">
            <button
              type="button"
              aria-expanded={activityOpen}
              onClick={() => setActivityOpen(open => !open)}
              className="flex min-h-14 w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-soft/60 sm:px-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Tile icon="activity" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 id="activity-title" className="font-display text-base font-extrabold leading-tight text-ink">Recent activity</h2>
                    {transfers.length > 0 && (
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${activeCount > 0 ? 'bg-lime text-forest' : 'bg-soft text-forest'}`}>
                        {activeCount > 0 && <span className="size-1.5 rounded-full bg-current" />}
                        {activeCount > 0 ? `${activeCount} active` : transfers.length}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted">{activityOpen ? 'Tap to collapse' : 'Tap to view transfer progress & history'}</p>
                </div>
              </div>
              <span className={`shrink-0 text-forest transition-transform duration-200 ${activityOpen ? 'rotate-180' : ''}`}><Icon name="chevron" size={18} /></span>
            </button>

            {activityOpen && (
              <div className="border-t border-line px-3.5 pt-2 pb-2 sm:px-4">
                <div className="flex items-center justify-between gap-2">
                  <button type="button" onClick={() => setNotice('Opening Downloads folder (Download/Oper)...')} className="text-xs font-bold text-forest hover:underline">Open Downloads</button>
                  {transfers.some(t => percent(t, now) >= 100) && (
                    <button type="button" onClick={() => setTransfers(items => items.filter(t => percent(t, now) < 100))} className="text-xs font-bold text-muted hover:text-forest">Clear done</button>
                  )}
                </div>
                {transfers.length > 0 ? (
                  <ul className="mt-1 divide-y divide-line">{transfers.map(t => renderActivity(t, true))}</ul>
                ) : (
                  <p className="py-5 text-center text-sm text-muted">No transfers yet.</p>
                )}
              </div>
            )}
          </section>
        </div>}

        {view === 1 && <div className="space-y-3">
          <header className={`${card} flex items-center justify-between gap-2 p-3.5 sm:p-4`}>
            <div className="flex min-w-0 items-center gap-3">
              <BrandLogo size={50} />
              <div><h1 className="font-display text-xl leading-none font-extrabold tracking-tight sm:text-2xl">Oper</h1><p className="mt-1 text-sm font-medium text-muted">Local File Sharing</p></div>
            </div>
          </header>
          {!active && <section className={`${card} p-5`}><CardHeading icon="wifi" title="Host is offline" /><p className="mt-3 text-sm text-muted">Ask the host to start the server, then reconnect from this preview.</p><button type="button" onClick={() => switchView(0)} className={`${secondary} mt-4`}>Go to Android Host</button></section>}
          {active && pinEnabled && !guestUnlocked && <section className={`${card} p-5`} aria-label="PIN verification">
            <CardHeading icon="lock" title="Enter 4-digit PIN"><p className="mt-0.5 text-sm text-muted">Check the PIN shown on the Android host screen.</p></CardHeading>
            <form
              className="mt-4 flex flex-wrap gap-2"
              onSubmit={e => {
                e.preventDefault()
                if (pinInput.trim() === pin) {
                  setGuestUnlocked(true)
                  setPinError('')
                } else {
                  setPinError('Incorrect PIN. Try again.')
                }
              }}
            >
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={pinInput}
                onChange={e => setPinInput(e.target.value)}
                placeholder="••••"
                className="min-h-11 w-32 rounded-xl border border-line bg-[#f8faf7] px-3 text-center font-mono text-lg font-bold tracking-[0.35em]"
              />
              <button type="submit" className={primary}>Unlock</button>
              <button type="button" onClick={() => { setGuestUnlocked(true); setPinError('') }} className={secondary}>Simulate QR scan</button>
            </form>
            {pinError && <p className="mt-2 text-sm font-semibold text-[#8c1d18]">{pinError}</p>}
          </section>}
          {active && (!pinEnabled || guestUnlocked) && <>
            <section className={`${card} p-3.5 sm:p-4`} aria-label="Upload files">
              <CardHeading icon="send" title="Upload files"><p className="mt-0.5 text-sm text-muted">Send files to Download/Oper on the host.</p></CardHeading>
              <div onDragOver={event => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={event => { event.preventDefault(); setDragging(false); queueUploads(event.dataTransfer.files) }} className={`mt-4 grid justify-items-center rounded-[16px] border border-dashed px-3 py-6 text-center transition-colors ${dragging ? 'border-forest bg-[#edf8d8]' : 'border-[#98b19b] bg-[#f5f8f3]'}`}>
                <Tile icon="send" />
                <p className="mt-2 font-display text-base font-extrabold">Drop files here</p>
                <p className="mt-1 text-sm text-muted">Choose files, or paste an image (Ctrl+V).</p>
                <button type="button" className={`${primary} mt-3`} onClick={() => uploader.current?.click()}>Choose files</button>
              </div>
              <ul className="divide-y divide-line">{transfers.filter(t => uploads.includes(t.id)).map(t => renderActivity(t, true))}</ul>
            </section>
            <section className={`${card} p-3.5 sm:p-4`} aria-label="Available files">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardHeading icon="folder" title="Available files"><p className="mt-0.5 text-sm text-muted">{files.length} {files.length === 1 ? 'file' : 'files'} from the host</p></CardHeading>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e4f4d8] px-2.5 py-1 text-xs font-bold text-[#285638]"><span className="size-1.5 rounded-full bg-[#3a8052]" />Auto-sync</span>
              </div>
              <ul className="mt-3 divide-y divide-line">{files.map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="flex min-w-0 flex-1 items-center gap-2.5"><Tile icon="file" /><div className="min-w-0"><p className="break-all text-sm font-bold">{item.file.name}</p><div className="flex flex-wrap items-center gap-1.5 text-sm text-muted"><time dateTime={new Date(item.added).toISOString()}>{fitted(item.added)}</time><span className="rounded-full bg-soft px-1.5 py-0.5 text-xs font-bold text-forest">{fileSize(item.file.size)}</span></div></div></div>
                <button type="button" aria-label={`Download ${item.file.name}`} className={secondary} onClick={() => download(item)}><Icon name="receive" size={16} />Download</button>
              </li>)}</ul>
              {!files.length && <p className="py-3 text-sm text-muted">The host hasn’t shared any files yet.</p>}
              {notice && <p role="status" className="pt-2 text-sm text-muted">{notice}</p>}
            </section>
            <section className={`${card} p-3.5 sm:p-4`} aria-label="Quick note">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardHeading icon="note" title="Quick note"><p className="mt-0.5 text-sm text-muted">Share links or short text between devices.</p></CardHeading>
                <span className="rounded-full bg-soft px-2.5 py-1 text-xs font-bold text-forest">{notes.length}</span>
              </div>
              <form
                className="mt-3 flex gap-2"
                onSubmit={e => {
                  e.preventDefault()
                  addNote(noteDraft, detectClient())
                  setNoteDraft('')
                }}
              >
                <input
                  type="text"
                  value={noteDraft}
                  onChange={e => setNoteDraft(e.target.value)}
                  placeholder="Send a link or note to host..."
                  className="min-h-11 min-w-0 grow rounded-xl border border-line bg-[#f8faf7] px-3 text-sm"
                />
                <button type="submit" className={primary} style={{ marginTop: 0 }}>Send</button>
              </form>
              {notes.length > 0 ? (
                <ul className="mt-3 divide-y divide-line">
                  {notes.map(item => (
                    <li key={item.id} className="flex items-start justify-between gap-2 py-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-forest">{item.sender} <span className="font-normal text-muted">· {fitted(item.time)}</span></p>
                        <p className="mt-0.5 break-all text-sm text-ink">{item.text}</p>
                      </div>
                      <button type="button" onClick={() => copyNoteItem(item)} className={`${secondary} min-h-9 px-2.5 text-xs`}>
                        <Icon name={copiedNoteId === item.id ? 'check' : 'copy'} size={14} />{copiedNoteId === item.id ? 'Copied' : 'Copy'}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="pt-3 text-center text-sm text-muted">No notes yet.</p>
              )}
            </section>
          </>}
        </div>}

        {view === 2 && <section aria-labelledby="notification-title" className="rounded-[24px] border border-line bg-[#e6eee2] p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-3"><Tile icon="bell" color="bg-lime text-forest" /><div><h1 id="notification-title" className="font-display text-xl font-extrabold">Android notification</h1><p className="text-sm text-muted">Foreground service preview</p></div></div>
          {active ? <div className={`${card} p-4`}>
            <div className="flex items-center gap-3"><BrandLogo size={40} /><div className="min-w-0"><p className="text-sm font-bold">Oper • Local File Sharing Active</p><p className="mt-0.5 break-all font-mono text-sm text-muted">{address}</p></div></div>
            <div className="mt-3 flex gap-2"><button type="button" className={primary} onClick={() => switchView(0)}>Open</button><button type="button" className={secondary} onClick={stop}><Icon name="stop" size={16} />Stop</button></div>
          </div> : <div className={`${card} p-4`}><p className="text-sm text-muted">The persistent notification is dismissed when the server stops.</p><button type="button" className={`${secondary} mt-3`} onClick={() => switchView(0)}>Open host preview</button></div>}
        </section>}

        <footer className="mt-5 flex flex-wrap items-center justify-center gap-1.5 text-center text-sm font-medium text-muted"><Icon name="wifi" size={15} /><span>Oper 0.1.1 · Local network prototype</span></footer>
      </main>
      <input ref={picker} type="file" multiple hidden onChange={event => {
        const chosen = [...(event.currentTarget.files ?? [])]
        if (chosen.length) setFiles(chosen.map(file => ({ id: nextId.current++, file, added: Date.now() })))
        event.currentTarget.value = ''
      }} />
      <input ref={uploader} type="file" multiple hidden onChange={event => { queueUploads(event.currentTarget.files); event.currentTarget.value = '' }} />
    </div>
  )
}
