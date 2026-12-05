import { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  FiArrowLeft, FiPhone, FiVideo, FiMoreVertical, FiSmile, FiPaperclip,
  FiMic, FiSend, FiImage, FiCamera, FiMapPin, FiFileText, FiLock,
  FiX, FiCornerUpLeft, FiCopy, FiStar, FiTrash2, FiEdit2, FiPhoneOff,
  FiBellOff, FiHeart,
} from 'react-icons/fi'
import { IoCheckmark, IoCheckmarkDone } from 'react-icons/io5'

const getName = (value) => {
  if (/^[+\d]+$/.test(value)) return value
  const base = value.includes('@') ? value.split('@')[0] : value
  return base.charAt(0).toUpperCase() + base.slice(1)
}

const nowTime = () =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

const formatSize = (b) =>
  b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`

const emojis = [
  '😀', '😂', '😍', '🥰', '😘', '😊', '😉', '🥺',
  '😢', '😭', '😡', '😎', '🤗', '🤔', '😴', '🤩',
  '❤️', '💕', '💖', '💑', '🌹', '🎉', '🔥', '👍',
]

const reactionEmojis = ['👍', '❤️', '😂', '😮', '😢', '🙏']

const wallpapers = [
  {
    name: 'Dots',
    style: {
      backgroundColor: '#F4F0FB',
      backgroundImage: 'radial-gradient(#E3D8F7 1.2px, transparent 1.2px)',
      backgroundSize: '18px 18px',
    },
  },
  { name: 'Lavender', style: { background: 'linear-gradient(180deg,#F4F0FB,#E3D5FA)' } },
  { name: 'Night', style: { background: '#2B2340' } },
  { name: 'Plain', style: { background: '#FFFFFF' } },
]

const replies = [
  'Haha, I was just thinking about you 💕',
  'Miss you already!',
  'What are you doing right now?',
  "Let's plan something this weekend 😍",
  'You always make me smile 😊',
]

const headerClass =
  'relative overflow-hidden bg-gradient-to-r from-[#241257] via-[#4521A8] to-[#7B3FF2] px-4 pt-8 pb-3 flex items-center gap-3 shadow-lg'

const glassBtn =
  'w-9 h-9 shrink-0 rounded-full bg-white/15 border border-white/20 text-white flex items-center justify-center backdrop-blur-sm'

function Tick({ status }) {
  if (status === 'sent') return <IoCheckmark size={15} className="text-purple-200" />
  if (status === 'delivered') return <IoCheckmarkDone size={15} className="text-purple-200" />
  return <IoCheckmarkDone size={15} className="text-sky-300" />
}

function MenuItem({ icon: Icon, label, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-purple-50 ${
        danger ? 'text-red-500' : 'text-gray-700'
      }`}
    >
      <Icon size={17} />
      {label}
    </button>
  )
}

function HeaderGlow() {
  return (
    <>
      <div className="pointer-events-none absolute -top-10 -left-10 w-32 h-32 rounded-full bg-[#A66CFF]/40 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 right-0 w-32 h-32 rounded-full bg-[#F06BA8]/25 blur-2xl" />
    </>
  )
}

function Chat() {
  const navigate = useNavigate()
  const location = useLocation()
  const partnerName = getName(location.state?.partner || 'Partner')
  const avatar = /[a-z]/i.test(partnerName[0]) ? partnerName[0].toUpperCase() : '♥'

  const [messages, setMessages] = useState([
    { id: 1, type: 'text', text: 'Hey! Finally connected 💕', from: 'partner', time: nowTime(), starred: false, reaction: null, replyTo: null, edited: false, deleted: false },
  ])
  const [text, setText] = useState('')
  const [partnerTyping, setPartnerTyping] = useState(false)
  const [showEmoji, setShowEmoji] = useState(false)
  const [showAttach, setShowAttach] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [showWallpaper, setShowWallpaper] = useState(false)
  const [wallpaper, setWallpaper] = useState(0)
  const [muted, setMuted] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [showStarred, setShowStarred] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const [replyingTo, setReplyingTo] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [call, setCall] = useState(null) // null | voice | video
  const [recording, setRecording] = useState(false)
  const [recSeconds, setRecSeconds] = useState(0)

  const bottomRef = useRef(null)
  const inputRef = useRef(null)
  const timers = useRef([])
  const idRef = useRef(2)
  const photoRef = useRef(null)
  const cameraRef = useRef(null)
  const docRef = useRef(null)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const cancelRef = useRef(false)
  const recSecRef = useRef(0)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, partnerTyping])

  useEffect(() => {
    const list = timers.current
    return () => {
      list.forEach(clearTimeout)
      if (recorderRef.current && recorderRef.current.state === 'recording') {
        cancelRef.current = true
        recorderRef.current.stop()
      }
    }
  }, [])

  useEffect(() => {
    if (!recording) return
    const t = setInterval(() => {
      recSecRef.current += 1
      setRecSeconds(recSecRef.current)
    }, 1000)
    return () => clearInterval(t)
  }, [recording])

  const schedule = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  const updateMsg = (id, patch) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)))

  const base = { starred: false, reaction: null, edited: false, deleted: false }

  // Send a message (demo: partner reacts automatically)
  const send = (partial) => {
    const id = idRef.current++
    setMessages((prev) => [
      ...prev,
      {
        ...base,
        id,
        from: 'me',
        time: nowTime(),
        status: 'sent',
        replyTo: replyingTo
          ? { text: replyingTo.preview, from: replyingTo.from }
          : null,
        ...partial,
      },
    ])
    setReplyingTo(null)

    schedule(() => updateMsg(id, { status: 'delivered' }), 700)
    schedule(() => {
      updateMsg(id, { status: 'seen' })
      setPartnerTyping(true)
    }, 1500)
    schedule(() => {
      setPartnerTyping(false)
      setMessages((prev) => [
        ...prev,
        {
          ...base,
          id: idRef.current++,
          type: 'text',
          text: replies[Math.floor(Math.random() * replies.length)],
          from: 'partner',
          time: nowTime(),
          replyTo: null,
        },
      ])
    }, 3200)
  }

  const previewOf = (m) => {
    if (m.deleted) return 'This message was deleted'
    if (m.type === 'text') return m.text
    if (m.type === 'image') return '📷 Photo'
    if (m.type === 'audio') return '🎤 Voice message'
    if (m.type === 'file') return `📄 ${m.name}`
    return '📍 Location'
  }

  const sendText = () => {
    const value = text.trim()
    if (!value) return
    if (editingId) {
      updateMsg(editingId, { text: value, edited: true })
      setEditingId(null)
    } else {
      send({ type: 'text', text: value })
    }
    setText('')
    setShowEmoji(false)
    setShowAttach(false)
  }

  // Attachments
  const handlePhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    send({ type: 'image', url: URL.createObjectURL(file) })
    e.target.value = ''
    setShowAttach(false)
  }

  const handleDoc = (e) => {
    const file = e.target.files[0]
    if (!file) return
    send({ type: 'file', name: file.name, size: formatSize(file.size) })
    e.target.value = ''
    setShowAttach(false)
  }

  const shareLocation = () => {
    setShowAttach(false)
    if (!navigator.geolocation) {
      alert('Location is not supported on this device')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => send({ type: 'location', lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => alert('Location permission was denied')
    )
  }

  // Voice notes
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      chunksRef.current = []
      cancelRef.current = false
      recSecRef.current = 0
      setRecSeconds(0)
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data)
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        if (cancelRef.current) return
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType })
        send({ type: 'audio', url: URL.createObjectURL(blob), duration: fmtTime(recSecRef.current) })
      }
      recorder.start()
      recorderRef.current = recorder
      setRecording(true)
    } catch {
      alert('Microphone permission is needed to send voice messages')
    }
  }

  const stopRecording = (cancel) => {
    cancelRef.current = cancel
    recorderRef.current?.stop()
    setRecording(false)
  }

  // Message actions
  const selected = messages.find((m) => m.id === selectedId)

  const startReply = () => {
    setReplyingTo({ preview: previewOf(selected), from: selected.from })
    setSelectedId(null)
    inputRef.current?.focus()
  }

  const startEdit = () => {
    setEditingId(selected.id)
    setText(selected.text)
    setReplyingTo(null)
    setSelectedId(null)
    inputRef.current?.focus()
  }

  const copyMsg = () => {
    navigator.clipboard?.writeText(selected.text)
    setSelectedId(null)
  }

  const toggleStar = () => {
    updateMsg(selected.id, { starred: !selected.starred })
    setSelectedId(null)
  }

  const deleteForEveryone = () => {
    updateMsg(selected.id, { deleted: true, type: 'text', text: '', reaction: null, starred: false })
    setSelectedId(null)
  }

  const deleteForMe = () => {
    setMessages((prev) => prev.filter((m) => m.id !== selected.id))
    setSelectedId(null)
  }

  const react = (emoji) => {
    updateMsg(selected.id, { reaction: selected.reaction === emoji ? null : emoji })
    setSelectedId(null)
  }

  const clearChat = () => {
    setMessages([])
    setShowMenu(false)
  }

  const disconnect = () => {
    setShowMenu(false)
    if (window.confirm('Disconnect from your partner? This ends the private chat.')) {
      navigate('/connect')
    }
  }

  const visible = messages.filter(
    (m) =>
      (!showStarred || m.starred) &&
      (!query.trim() ||
        (m.type === 'text' && !m.deleted && m.text.toLowerCase().includes(query.trim().toLowerCase())))
  )

  const night = wallpaper === 2

  return (
    <div className="min-h-[100dvh] sm:flex sm:items-center sm:justify-center sm:bg-purple-100 sm:p-4">
      <div className="relative w-full h-[100dvh] sm:h-[min(720px,calc(100vh-2rem))] sm:max-w-sm bg-[#F4F0FB] sm:rounded-[2.5rem] overflow-hidden sm:shadow-2xl flex flex-col">

        {/* Header */}
        {searchOpen ? (
          <div className={headerClass}>
            <HeaderGlow />
            <button onClick={() => { setSearchOpen(false); setQuery('') }} className={`relative ${glassBtn}`}>
              <FiArrowLeft size={20} />
            </button>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search messages"
              className="relative flex-1 rounded-full bg-white/15 border border-white/20 px-4 py-2 text-sm text-white placeholder:text-purple-100 outline-none"
            />
            {query && (
              <button onClick={() => setQuery('')} className={`relative ${glassBtn}`}>
                <FiX size={18} />
              </button>
            )}
          </div>
        ) : (
          <div className={headerClass}>
            <HeaderGlow />
            <button onClick={() => navigate('/connect')} className={`relative ${glassBtn}`}>
              <FiArrowLeft size={20} />
            </button>

            <div className="relative">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#F06BA8] to-[#A66CFF] ring-2 ring-white/80 flex items-center justify-center text-white font-bold shadow-lg">
                {avatar}
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-400 border-2 border-[#4521A8]" />
            </div>

            <div className="relative flex-1 min-w-0">
              <p className="text-white font-bold text-sm truncate flex items-center gap-1">
                {partnerName}
                <FiHeart size={11} className="text-pink-300 shrink-0" />
                {muted && <FiBellOff size={12} />}
              </p>
              <p className="text-purple-100 text-[11px]">
                {partnerTyping ? 'typing...' : 'online'}
              </p>
            </div>

            <button onClick={() => setCall('video')} className={`relative ${glassBtn}`}><FiVideo size={17} /></button>
            <button onClick={() => setCall('voice')} className={`relative ${glassBtn}`}><FiPhone size={16} /></button>
            <button onClick={() => setShowMenu(!showMenu)} className={`relative ${glassBtn}`}>
              <FiMoreVertical size={18} />
            </button>
          </div>
        )}

        {/* 3-dot menu */}
        {showMenu && (
          <>
            <div className="absolute inset-0 z-10" onClick={() => setShowMenu(false)} />
            <div className="absolute right-4 top-24 z-20 w-52 rounded-2xl bg-white shadow-2xl ring-1 ring-purple-100 py-1 text-sm overflow-hidden">
              <button onClick={() => { setSearchOpen(true); setShowMenu(false) }} className="w-full text-left px-4 py-3 text-gray-700 hover:bg-purple-50">
                Search
              </button>
              <button onClick={() => { setShowStarred(!showStarred); setShowMenu(false) }} className="w-full text-left px-4 py-3 text-gray-700 hover:bg-purple-50">
                {showStarred ? 'Show all messages' : 'Starred messages'}
              </button>
              <button onClick={() => { setMuted(!muted); setShowMenu(false) }} className="w-full text-left px-4 py-3 text-gray-700 hover:bg-purple-50">
                {muted ? 'Unmute notifications' : 'Mute notifications'}
              </button>
              <button onClick={() => { setShowWallpaper(true); setShowMenu(false) }} className="w-full text-left px-4 py-3 text-gray-700 hover:bg-purple-50">
                Wallpaper
              </button>
              <button onClick={clearChat} className="w-full text-left px-4 py-3 text-gray-700 hover:bg-purple-50">
                Clear chat
              </button>
              <button onClick={disconnect} className="w-full text-left px-4 py-3 text-red-500 hover:bg-purple-50">
                Disconnect
              </button>
            </div>
          </>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2" style={wallpapers[wallpaper].style}>
          {showStarred && (
            <button
              onClick={() => setShowStarred(false)}
              className="mx-auto block rounded-full bg-yellow-100 px-3 py-1 text-[11px] font-medium text-yellow-800"
            >
              Showing starred messages · Show all
            </button>
          )}

          <p className="mx-auto w-fit rounded-full bg-white/80 px-3 py-1 text-[11px] font-medium text-gray-500 shadow-sm">
            Today
          </p>

          <p className="mx-auto w-fit max-w-[85%] rounded-xl bg-white/90 ring-1 ring-purple-100 px-3 py-1.5 text-center text-[10px] text-purple-700 flex items-center gap-1">
            <FiLock size={10} className="shrink-0" />
            This is a private chat. Only you and your partner can see these messages.
          </p>

          {visible.map((m) => {
            const mine = m.from === 'me'
            return (
              <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div className="max-w-[78%]">
                  <div
                    onClick={() => setSelectedId(m.id)}
                    className={`cursor-pointer px-3 py-2 text-sm ${
                      mine
                        ? 'rounded-2xl rounded-br-sm bg-gradient-to-br from-[#5B2BC9] to-[#8B50F5] text-white shadow-md shadow-purple-300/40'
                        : 'rounded-2xl rounded-bl-sm bg-white text-gray-800 shadow-sm ring-1 ring-purple-100'
                    }`}
                  >
                    {/* Quoted reply */}
                    {m.replyTo && !m.deleted && (
                      <div className={`mb-1 rounded-lg border-l-4 px-2 py-1 text-xs ${
                        mine ? 'border-white/70 bg-white/15' : 'border-purple-400 bg-purple-50 text-gray-600'
                      }`}>
                        <p className="font-semibold">{m.replyTo.from === 'me' ? 'You' : partnerName}</p>
                        <p className="truncate">{m.replyTo.text}</p>
                      </div>
                    )}

                    {m.deleted ? (
                      <span className="italic opacity-70">🚫 This message was deleted</span>
                    ) : (
                      <>
                        {m.type === 'text' && <span className="break-words">{m.text}</span>}

                        {m.type === 'image' && (
                          <img src={m.url} alt="shared" className="rounded-lg max-h-48 w-full object-cover" />
                        )}

                        {m.type === 'audio' && (
                          <div>
                            <audio controls src={m.url} className="h-9 w-48" />
                            <span className="text-[10px] opacity-80">🎤 {m.duration}</span>
                          </div>
                        )}

                        {m.type === 'file' && (
                          <div className="flex items-center gap-2">
                            <FiFileText size={26} />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold">{m.name}</p>
                              <p className="text-[10px] opacity-80">{m.size}</p>
                            </div>
                          </div>
                        )}

                        {m.type === 'location' && (
                          <a
                            href={`https://www.google.com/maps?q=${m.lat},${m.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-2 underline"
                          >
                            <FiMapPin size={20} />
                            <span className="text-xs">Shared location · Open in Maps</span>
                          </a>
                        )}
                      </>
                    )}

                    <span className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                      mine ? 'text-purple-100' : 'text-gray-400'
                    }`}>
                      {m.starred && <FiStar size={10} className="fill-current" />}
                      {m.edited && !m.deleted && <span>edited</span>}
                      {m.time}
                      {mine && <Tick status={m.status} />}
                    </span>
                  </div>

                  {m.reaction && (
                    <span className={`-mt-2 block w-fit rounded-full bg-white px-1.5 text-sm shadow ${mine ? 'ml-auto mr-2' : 'ml-2'}`}>
                      {m.reaction}
                    </span>
                  )}
                </div>
              </div>
            )
          })}

          {partnerTyping && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm ring-1 ring-purple-100 flex gap-1">
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </div>
            </div>
          )}

          {night && visible.length === 0 && (
            <p className="text-center text-xs text-purple-200">No messages</p>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Reply / edit banners */}
        {replyingTo && (
          <div className="bg-white px-4 pt-2 flex items-center gap-2">
            <div className="flex-1 min-w-0 rounded-lg border-l-4 border-purple-500 bg-purple-50 px-3 py-1.5 text-xs">
              <p className="font-semibold text-purple-700">
                Replying to {replyingTo.from === 'me' ? 'yourself' : partnerName}
              </p>
              <p className="truncate text-gray-600">{replyingTo.preview}</p>
            </div>
            <button onClick={() => setReplyingTo(null)} className="text-gray-500"><FiX size={18} /></button>
          </div>
        )}

        {editingId && (
          <div className="bg-white px-4 pt-2 flex items-center gap-2">
            <p className="flex-1 rounded-lg border-l-4 border-purple-500 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700">
              Editing message
            </p>
            <button onClick={() => { setEditingId(null); setText('') }} className="text-gray-500"><FiX size={18} /></button>
          </div>
        )}

        {/* Emoji panel */}
        {showEmoji && (
          <div className="bg-white border-t border-purple-100 px-3 py-2 grid grid-cols-8 gap-1">
            {emojis.map((e) => (
              <button key={e} onClick={() => setText((t) => t + e)} className="text-xl h-9 rounded-lg hover:bg-purple-50">
                {e}
              </button>
            ))}
          </div>
        )}

        {/* Attachment panel */}
        {showAttach && (
          <div className="bg-white border-t border-purple-100 px-4 py-4 grid grid-cols-4 gap-3">
            {[
              { label: 'Photo', icon: FiImage, color: 'from-[#7B3FF2] to-[#A66CFF]', action: () => photoRef.current.click() },
              { label: 'Camera', icon: FiCamera, color: 'from-pink-500 to-rose-400', action: () => cameraRef.current.click() },
              { label: 'Location', icon: FiMapPin, color: 'from-emerald-500 to-green-400', action: shareLocation },
              { label: 'Document', icon: FiFileText, color: 'from-sky-500 to-cyan-400', action: () => docRef.current.click() },
            ].map(({ label, icon: Icon, color, action }) => (
              <button key={label} onClick={action} className="flex flex-col items-center gap-1">
                <span className={`w-12 h-12 rounded-full bg-gradient-to-br ${color} text-white flex items-center justify-center shadow`}>
                  <Icon size={20} />
                </span>
                <span className="text-[11px] text-gray-600">{label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Hidden file inputs */}
        <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhoto} />
        <input ref={docRef} type="file" className="hidden" onChange={handleDoc} />

        {/* Input bar */}
        {recording ? (
          <div className="bg-white px-3 py-3 flex items-center gap-2 shadow-[0_-4px_16px_rgba(123,63,242,0.08)]">
            <button onClick={() => stopRecording(true)} className="w-11 h-11 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
              <FiTrash2 size={19} />
            </button>
            <div className="flex-1 flex items-center gap-2 rounded-full bg-[#F4F0FB] px-4 py-3 text-sm text-gray-700">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              Recording… {fmtTime(recSeconds)}
            </div>
            <button onClick={() => stopRecording(false)} className="w-11 h-11 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] text-white flex items-center justify-center shadow-lg shadow-purple-300/50">
              <FiSend size={18} />
            </button>
          </div>
        ) : (
          <div className="bg-white px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center gap-2 shadow-[0_-4px_16px_rgba(123,63,242,0.08)]">
            <div className="flex-1 flex items-center rounded-full bg-[#F4F0FB] px-3 focus-within:ring-2 focus-within:ring-[#A66CFF]/50">
              <button onClick={() => { setShowEmoji(!showEmoji); setShowAttach(false) }} className="text-gray-500 p-1">
                <FiSmile size={20} />
              </button>
              <input
                ref={inputRef}
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendText()}
                placeholder="Type a message"
                className="flex-1 bg-transparent px-2 py-3 text-sm outline-none"
              />
              <button onClick={() => { setShowAttach(!showAttach); setShowEmoji(false) }} className="text-gray-500 p-1">
                <FiPaperclip size={19} />
              </button>
            </div>

            <button
              onClick={text.trim() ? sendText : startRecording}
              className="w-11 h-11 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] text-white flex items-center justify-center shadow-lg shadow-purple-300/50 active:scale-95 transition"
            >
              {text.trim() ? <FiSend size={18} /> : <FiMic size={19} />}
            </button>
          </div>
        )}

        {/* Message actions */}
        {selected && (
          <div className="absolute inset-0 z-30 bg-black/40 flex items-center justify-center p-6" onClick={() => setSelectedId(null)}>
            <div className="w-full" onClick={(e) => e.stopPropagation()}>
              {!selected.deleted && (
                <div className="mx-auto mb-3 w-fit flex gap-1 rounded-full bg-white px-3 py-2 shadow-xl">
                  {reactionEmojis.map((e) => (
                    <button key={e} onClick={() => react(e)} className="text-2xl px-1">
                      {e}
                    </button>
                  ))}
                </div>
              )}
              <div className="rounded-2xl bg-white shadow-xl overflow-hidden text-sm">
                {!selected.deleted && <MenuItem icon={FiCornerUpLeft} label="Reply" onClick={startReply} />}
                {!selected.deleted && selected.type === 'text' && (
                  <MenuItem icon={FiCopy} label="Copy" onClick={copyMsg} />
                )}
                {!selected.deleted && (
                  <MenuItem icon={FiStar} label={selected.starred ? 'Unstar' : 'Star'} onClick={toggleStar} />
                )}
                {selected.from === 'me' && selected.type === 'text' && !selected.deleted && (
                  <MenuItem icon={FiEdit2} label="Edit" onClick={startEdit} />
                )}
                <MenuItem icon={FiTrash2} label="Delete for me" onClick={deleteForMe} danger />
                {selected.from === 'me' && !selected.deleted && (
                  <MenuItem icon={FiTrash2} label="Delete for everyone" onClick={deleteForEveryone} danger />
                )}
              </div>
            </div>
          </div>
        )}

        {/* Wallpaper picker */}
        {showWallpaper && (
          <div className="absolute inset-0 z-30 bg-black/40 flex items-center justify-center p-6" onClick={() => setShowWallpaper(false)}>
            <div className="w-full rounded-3xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
              <p className="mb-3 text-center font-semibold text-gray-800">Chat wallpaper</p>
              <div className="grid grid-cols-4 gap-3">
                {wallpapers.map((w, i) => (
                  <button key={w.name} onClick={() => { setWallpaper(i); setShowWallpaper(false) }} className="flex flex-col items-center gap-1">
                    <span
                      className={`h-16 w-full rounded-xl border-2 ${wallpaper === i ? 'border-[#7B3FF2]' : 'border-gray-200'}`}
                      style={w.style}
                    />
                    <span className="text-[11px] text-gray-600">{w.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Call screen (demo) */}
        {call && (
          <div className="absolute inset-0 z-40 bg-gradient-to-b from-[#241257] via-[#4521A8] to-[#2B1760] flex flex-col items-center justify-between py-16 text-white overflow-hidden">
            <div className="pointer-events-none absolute -top-16 -left-16 w-64 h-64 rounded-full bg-[#A66CFF]/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-[#F06BA8]/25 blur-3xl" />
            <div className="relative text-center">
              <div className="relative mx-auto w-28 h-28">
                <span className="absolute inset-0 rounded-full bg-white/20 animate-ping" />
                <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-[#F06BA8] to-[#A66CFF] ring-4 ring-white/80 flex items-center justify-center text-4xl font-bold shadow-2xl">
                  {avatar}
                </div>
              </div>
              <p className="mt-6 text-xl font-bold">{partnerName}</p>
              <p className="mt-1 text-sm text-purple-200">
                {call === 'video' ? 'Video calling…' : 'Calling…'}
              </p>
            </div>
            <button onClick={() => setCall(null)} className="relative w-16 h-16 rounded-full bg-red-500 flex items-center justify-center shadow-lg shadow-red-900/40 active:scale-95 transition">
              <FiPhoneOff size={26} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Chat