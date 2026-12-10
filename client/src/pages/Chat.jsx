import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FiArrowLeft, FiPhone, FiVideo, FiMoreVertical, FiSmile, FiPaperclip,
  FiMic, FiSend, FiImage, FiCamera, FiMapPin, FiFileText, FiLock,
  FiX, FiCornerUpLeft, FiCopy, FiStar, FiTrash2, FiEdit2, FiPhoneOff,
  FiBellOff, FiHeart,
} from 'react-icons/fi'
import { IoCheckmark, IoCheckmarkDone } from 'react-icons/io5'
import { api } from '../services/api'
import { connectSocket } from '../services/socket'

const getMe = () => {
  try {
    return JSON.parse(localStorage.getItem('cc_user')) || {}
  } catch {
    return {}
  }
}

const fmt = (d) =>
  new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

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

const headerClass =
  'relative overflow-hidden bg-gradient-to-r from-[#241257] via-[#4521A8] to-[#7B3FF2] px-4 pt-8 pb-3 flex items-center gap-3 shadow-lg'

const glassBtn =
  'w-9 h-9 shrink-0 rounded-full bg-white/15 border border-white/20 text-white flex items-center justify-center backdrop-blur-sm'

function Tick({ status }) {
  if (status === 'seen') return <IoCheckmarkDone size={15} className="text-sky-300" />
  return <IoCheckmark size={15} className="text-purple-200" />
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
  const myId = String(getMe().id || '')

  const [partner, setPartner] = useState(null)
  const [messages, setMessages] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [onlineIds, setOnlineIds] = useState([])
  const [partnerTyping, setPartnerTyping] = useState(false)
  const [offline, setOffline] = useState(false)

  const [text, setText] = useState('')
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
  const [notice, setNotice] = useState('')

  // unga phone-la mattum: star, delete for me, clear chat
  const [starred, setStarred] = useState([])
  const [hidden, setHidden] = useState([])

  const socketRef = useRef(null)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)
  const typingTimer = useRef(null)
  const noticeTimer = useRef(null)

  const partnerName = partner?.username || 'Partner'
  const avatar = partnerName[0]?.toUpperCase() || '♥'
  const partnerOnline = partner ? onlineIds.includes(partner.id) : false

  const goBack = () => navigate('/app/profile', { replace: true })

  const notify = (msg) => {
    setNotice(msg)
    clearTimeout(noticeTimer.current)
    noticeTimer.current = setTimeout(() => setNotice(''), 2500)
  }

  // Page-ae scroll aagi input bar keela pogaama thadukkum
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  // Chat open aagumbodhu: history load + socket connect
  useEffect(() => {
    let active = true
    let socket

    api('/chat/me')
      .then((data) => {
        if (!active) return
        setPartner(data.partner)
        setMessages(data.messages)
        setLoaded(true)

        socket = connectSocket()
        socketRef.current = socket

        socket.on('connect', () => setOffline(false))
        socket.on('connect_error', () => setOffline(true))
        socket.on('chat:error', () => navigate('/app/profile', { replace: true }))
        socket.on('presence', (ids) => setOnlineIds(ids))

        socket.on('typing', ({ userId, isTyping }) => {
          if (userId !== myId) setPartnerTyping(isTyping)
        })

        socket.on('message:new', (m) => {
          setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]))
          if (m.from !== myId) {
            setPartnerTyping(false)
            socket.emit('message:seen', { id: m.id })
          }
        })

        socket.on('message:update', (m) => {
          setMessages((prev) => prev.map((x) => (x.id === m.id ? m : x)))
        })

        data.messages
          .filter((m) => m.from !== myId && m.status !== 'seen')
          .forEach((m) => socket.emit('message:seen', { id: m.id }))
      })
      .catch(() => navigate('/app/profile', { replace: true }))

    return () => {
      active = false
      socket?.disconnect()
      clearTimeout(typingTimer.current)
      clearTimeout(noticeTimer.current)
    }
  }, [navigate, myId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, partnerTyping])

  const previewOf = (m) => {
    if (m.deleted) return 'This message was deleted'
    if (m.type === 'text') return m.text
    return '📍 Location'
  }

  const handleTextChange = (e) => {
    setText(e.target.value)
    socketRef.current?.emit('typing', true)
    clearTimeout(typingTimer.current)
    typingTimer.current = setTimeout(() => socketRef.current?.emit('typing', false), 1500)
  }

  const sendText = () => {
    const value = text.trim()
    if (!value) return

    if (editingId) {
      socketRef.current?.emit('message:edit', { id: editingId, text: value })
      setEditingId(null)
    } else {
      socketRef.current?.emit('message:send', {
        type: 'text',
        text: value,
        replyTo: replyingTo ? { text: replyingTo.preview, from: replyingTo.from } : null,
      })
      setReplyingTo(null)
    }

    socketRef.current?.emit('typing', false)
    setText('')
    setShowEmoji(false)
    setShowAttach(false)
  }

  const shareLocation = () => {
    setShowAttach(false)
    if (!navigator.geolocation) {
      notify('Location is not supported on this device')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        socketRef.current?.emit('message:send', {
          type: 'location',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      () => notify('Location permission was denied')
    )
  }

  const comingSoon = () => {
    setShowAttach(false)
    notify('Photos, files and voice messages are coming soon')
  }

  // Message actions
  const selected = messages.find((m) => m.id === selectedId)
  const selectedMine = selected?.from === myId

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
    setStarred((prev) =>
      prev.includes(selected.id) ? prev.filter((i) => i !== selected.id) : [...prev, selected.id]
    )
    setSelectedId(null)
  }

  const deleteForEveryone = () => {
    socketRef.current?.emit('message:delete', { id: selected.id })
    setSelectedId(null)
  }

  const deleteForMe = () => {
    setHidden((prev) => [...prev, selected.id])
    setSelectedId(null)
  }

  const react = (emoji) => {
    socketRef.current?.emit('message:react', { id: selected.id, emoji })
    setSelectedId(null)
  }

  const clearChat = () => {
    setHidden(messages.map((m) => m.id))
    setShowMenu(false)
  }

  const visible = messages.filter(
    (m) =>
      !hidden.includes(m.id) &&
      (!showStarred || starred.includes(m.id)) &&
      (!query.trim() ||
        (m.type === 'text' && !m.deleted && m.text.toLowerCase().includes(query.trim().toLowerCase())))
  )

  const night = wallpaper === 2

  if (!loaded) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#F4F0FB] text-sm text-purple-700">
        Loading chat...
      </div>
    )
  }

  return (
    <div className="fixed inset-0 sm:flex sm:items-center sm:justify-center sm:bg-purple-100 sm:p-4">
      <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#F4F0FB] sm:max-h-[720px] sm:max-w-sm sm:rounded-[2.5rem] sm:shadow-2xl">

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

            <button onClick={goBack} className={`relative ${glassBtn}`}>
              <FiArrowLeft size={20} />
            </button>

            <div className="relative">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#F06BA8] to-[#A66CFF] ring-2 ring-white/80 flex items-center justify-center text-white font-bold shadow-lg">
                {avatar}
              </div>
              {partnerOnline && (
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-400 border-2 border-[#4521A8]" />
              )}
            </div>

            <div className="relative flex-1 min-w-0">
              <p className="text-white font-bold text-sm truncate flex items-center gap-1">
                {partnerName}
                <FiHeart size={11} className="text-pink-300 shrink-0" />
                {muted && <FiBellOff size={12} />}
              </p>
              <p className="text-purple-100 text-[11px]">
                {offline ? 'connecting...' : partnerTyping ? 'typing...' : partnerOnline ? 'online' : 'offline'}
              </p>
            </div>

            <button onClick={() => setCall('video')} className={`relative ${glassBtn}`}><FiVideo size={17} /></button>
            <button onClick={() => setCall('voice')} className={`relative ${glassBtn}`}><FiPhone size={16} /></button>
            <button onClick={() => setShowMenu(!showMenu)} className={`relative ${glassBtn}`}>
              <FiMoreVertical size={18} />
            </button>
          </div>
        )}

        {/* Small notice */}
        {notice && (
          <div className="absolute top-24 left-1/2 z-30 -translate-x-1/2 rounded-full bg-gray-900/90 px-4 py-2 text-xs text-white shadow-lg">
            {notice}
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
                Clear chat (this phone)
              </button>
            </div>
          </>
        )}

        {/* Messages */}
        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 space-y-2"
          style={wallpapers[wallpaper].style}
        >
          {showStarred && (
            <button
              onClick={() => setShowStarred(false)}
              className="mx-auto block rounded-full bg-yellow-100 px-3 py-1 text-[11px] font-medium text-yellow-800"
            >
              Showing starred messages · Show all
            </button>
          )}

          <p className="mx-auto w-fit max-w-[85%] rounded-xl bg-white/90 ring-1 ring-purple-100 px-3 py-1.5 text-center text-[10px] text-purple-700 flex items-center gap-1">
            <FiLock size={10} className="shrink-0" />
            This is a private chat. Only you and your partner can see these messages.
          </p>

          {visible.length === 0 && !night && (
            <p className="pt-6 text-center text-xs text-purple-400">
              Say hi to {partnerName} 👋
            </p>
          )}

          {visible.map((m) => {
            const mine = m.from === myId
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
                    {m.replyTo && !m.deleted && (
                      <div className={`mb-1 rounded-lg border-l-4 px-2 py-1 text-xs ${
                        mine ? 'border-white/70 bg-white/15' : 'border-purple-400 bg-purple-50 text-gray-600'
                      }`}>
                        <p className="font-semibold">{m.replyTo.from === myId ? 'You' : partnerName}</p>
                        <p className="truncate">{m.replyTo.text}</p>
                      </div>
                    )}

                    {m.deleted ? (
                      <span className="italic opacity-70">🚫 This message was deleted</span>
                    ) : m.type === 'location' ? (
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
                    ) : (
                      <span className="break-words">{m.text}</span>
                    )}

                    <span className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                      mine ? 'text-purple-100' : 'text-gray-400'
                    }`}>
                      {starred.includes(m.id) && <FiStar size={10} className="fill-current" />}
                      {m.edited && !m.deleted && <span>edited</span>}
                      {fmt(m.createdAt)}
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

          <div ref={bottomRef} />
        </div>

        {/* Reply / edit banners */}
        {replyingTo && (
          <div className="shrink-0 bg-white px-4 pt-2 flex items-center gap-2">
            <div className="flex-1 min-w-0 rounded-lg border-l-4 border-purple-500 bg-purple-50 px-3 py-1.5 text-xs">
              <p className="font-semibold text-purple-700">
                Replying to {replyingTo.from === myId ? 'yourself' : partnerName}
              </p>
              <p className="truncate text-gray-600">{replyingTo.preview}</p>
            </div>
            <button onClick={() => setReplyingTo(null)} className="text-gray-500"><FiX size={18} /></button>
          </div>
        )}

        {editingId && (
          <div className="shrink-0 bg-white px-4 pt-2 flex items-center gap-2">
            <p className="flex-1 rounded-lg border-l-4 border-purple-500 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700">
              Editing message
            </p>
            <button onClick={() => { setEditingId(null); setText('') }} className="text-gray-500"><FiX size={18} /></button>
          </div>
        )}

        {/* Emoji panel */}
        {showEmoji && (
          <div className="shrink-0 bg-white border-t border-purple-100 px-3 py-2 grid grid-cols-8 gap-1">
            {emojis.map((e) => (
              <button key={e} onClick={() => setText((t) => t + e)} className="text-xl h-9 rounded-lg hover:bg-purple-50">
                {e}
              </button>
            ))}
          </div>
        )}

        {/* Attachment panel */}
        {showAttach && (
          <div className="shrink-0 bg-white border-t border-purple-100 px-4 py-4 grid grid-cols-4 gap-3">
            {[
              { label: 'Photo', icon: FiImage, color: 'from-[#7B3FF2] to-[#A66CFF]', action: comingSoon },
              { label: 'Camera', icon: FiCamera, color: 'from-pink-500 to-rose-400', action: comingSoon },
              { label: 'Location', icon: FiMapPin, color: 'from-emerald-500 to-green-400', action: shareLocation },
              { label: 'Document', icon: FiFileText, color: 'from-sky-500 to-cyan-400', action: comingSoon },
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

        {/* Input bar (eppavum keela fixed) */}
        <div className="shrink-0 bg-white px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center gap-2 shadow-[0_-4px_16px_rgba(123,63,242,0.08)]">
          <div className="flex-1 flex items-center rounded-full bg-[#F4F0FB] px-3 focus-within:ring-2 focus-within:ring-[#A66CFF]/50">
            <button onClick={() => { setShowEmoji(!showEmoji); setShowAttach(false) }} className="text-gray-500 p-1">
              <FiSmile size={20} />
            </button>
            <input
              ref={inputRef}
              type="text"
              value={text}
              onChange={handleTextChange}
              onKeyDown={(e) => e.key === 'Enter' && sendText()}
              placeholder="Type a message"
              className="flex-1 bg-transparent px-2 py-3 text-sm outline-none"
            />
            <button onClick={() => { setShowAttach(!showAttach); setShowEmoji(false) }} className="text-gray-500 p-1">
              <FiPaperclip size={19} />
            </button>
          </div>

          <button
            onClick={text.trim() ? sendText : comingSoon}
            className="w-11 h-11 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] text-white flex items-center justify-center shadow-lg shadow-purple-300/50 active:scale-95 transition"
          >
            {text.trim() ? <FiSend size={18} /> : <FiMic size={19} />}
          </button>
        </div>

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
                  <MenuItem
                    icon={FiStar}
                    label={starred.includes(selected.id) ? 'Unstar' : 'Star'}
                    onClick={toggleStar}
                  />
                )}
                {selectedMine && selected.type === 'text' && !selected.deleted && (
                  <MenuItem icon={FiEdit2} label="Edit" onClick={startEdit} />
                )}
                <MenuItem icon={FiTrash2} label="Delete for me" onClick={deleteForMe} danger />
                {selectedMine && !selected.deleted && (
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