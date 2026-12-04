import { useEffect, useState } from 'react'
import './App.css'

const STORAGE_KEYS = {
  theme: 'mtn_dashboard_theme',
  motto: 'mtn_dashboard_motto',
  boostCount: 'mtn_dashboard_boost',
  mood: 'mtn_dashboard_mood',
  todos: 'mtn_dashboard_todos',
  notes: 'mtn_dashboard_notes',
  sessions: 'mtn_dashboard_sessions',
}

const MOTIVATION_QUOTES = [
  'Mỗi dòng code hôm nay là một viên gạch cho tương lai của bạn.',
  'Không cần đi quá nhanh, chỉ cần hôm nay tiến hơn hôm qua một chút.',
  'Tập trung 25 phút còn hơn ngồi lướt màn hình 2 tiếng!',
  'Lỗi (bug) không đáng sợ, bỏ cuộc giữa chừng mới đáng tiếc.',
  'Hít sâu, uống ngụm nước và xử lý từng việc nhỏ một nhé Thống Nhất!',
  'Kỷ luật tạo nên tự do — hoàn thành mục tiêu rồi nghỉ ngơi thật đã.',
]

const MOOD_OPTIONS = [
  { id: 'energetic', label: '🔥 Sung sức' },
  { id: 'focused', label: '🎯 Tập trung' },
  { id: 'chill', label: '☕ Thư giãn' },
  { id: 'creative', label: '🚀 Sáng tạo' },
]

const TIMER_MODES = {
  focus: { label: 'Tập trung', minutes: 25 },
  short: { label: 'Nghỉ ngắn', minutes: 5 },
  long: { label: 'Nghỉ dài', minutes: 15 },
}

const QUICK_LINKS = [
  {
    name: 'React Docs',
    desc: 'Tài liệu React chính thức',
    url: 'https://react.dev/',
    emoji: '⚛️',
  },
  {
    name: 'Vite Docs',
    desc: 'Cấu hình & tối ưu Vite',
    url: 'https://vite.dev/',
    emoji: '⚡',
  },
  {
    name: 'MDN Web Docs',
    desc: 'Tra cứu HTML, CSS, JS',
    url: 'https://developer.mozilla.org/',
    emoji: '📘',
  },
  {
    name: 'GitHub',
    desc: 'Quản lý mã nguồn & repo',
    url: 'https://github.com/',
    emoji: '🐙',
  },
  {
    name: 'Gemini AI',
    desc: 'Trợ lý giải đáp & học tập',
    url: 'https://gemini.google.com/',
    emoji: '✨',
  },
]

const DEFAULT_TODOS = [
  { id: 1, text: 'Ôn lại kiến thức React & State', done: false },
  { id: 2, text: 'Hoàn thành 1 phiên tập trung 25 phút', done: false },
  { id: 3, text: 'Ghi chú ý tưởng mới cho dự án', done: false },
]

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw !== null ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function getGreetingByHour(hour) {
  if (hour >= 5 && hour < 11) {
    return { badge: 'Buổi sáng tràn đầy năng lượng', text: 'Chào buổi sáng, Mai Thống Nhất! ☀️' }
  }
  if (hour >= 11 && hour < 14) {
    return { badge: 'Giờ nghỉ trưa nhẹ nhàng', text: 'Chào buổi trưa, Mai Thống Nhất! 🌤️' }
  }
  if (hour >= 14 && hour < 18) {
    return { badge: 'Buổi chiều tăng tốc', text: 'Chào buổi chiều, Mai Thống Nhất! ⚡' }
  }
  if (hour >= 18 && hour < 22) {
    return { badge: 'Buổi tối tập trung sâu', text: 'Chào buổi tối, Mai Thống Nhất! 🌙' }
  }
  return { badge: 'Cú đêm chăm chỉ', text: 'Khuya rồi, giữ sức nhé Thống Nhất! ✨' }
}

function getRankTitle(count) {
  if (count >= 50) return '🏆 Chiến thần học tập'
  if (count >= 25) return '🚀 Siêu tập trung'
  if (count >= 10) return '🔥 Đang vào guồng'
  return '🌱 Khởi động nhẹ'
}

function formatTimer(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function App() {
  const [theme, setTheme] = useState(() => readStorage(STORAGE_KEYS.theme, 'light'))
  const [now, setNow] = useState(() => new Date())

  const [motto, setMotto] = useState(() =>
    readStorage(STORAGE_KEYS.motto, 'Mỗi ngày tiến bộ hơn hôm qua 1% là đủ tuyệt vời.'),
  )
  const [isEditingMotto, setIsEditingMotto] = useState(false)
  const [mottoDraft, setMottoDraft] = useState(motto)

  const [boostCount, setBoostCount] = useState(() => readStorage(STORAGE_KEYS.boostCount, 0))
  const [quoteIndex, setQuoteIndex] = useState(0)
  const [popId, setPopId] = useState(0)
  const [mood, setMood] = useState(() => readStorage(STORAGE_KEYS.mood, 'focused'))

  const [timerMode, setTimerMode] = useState('focus')
  const [secondsLeft, setSecondsLeft] = useState(TIMER_MODES.focus.minutes * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [completedSessions, setCompletedSessions] = useState(() =>
    readStorage(STORAGE_KEYS.sessions, 0),
  )

  const [todos, setTodos] = useState(() => readStorage(STORAGE_KEYS.todos, DEFAULT_TODOS))
  const [todoInput, setTodoInput] = useState('')
  const [notes, setNotes] = useState(() =>
    readStorage(
      STORAGE_KEYS.notes,
      '• Hôm nay muốn tập trung vào phần giao diện và luyện code React.\n• Nhớ uống đủ nước nhé!',
    ),
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme))
  }, [theme])

  useEffect(() => {
    const clockId = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(clockId)
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.motto, JSON.stringify(motto))
  }, [motto])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.boostCount, JSON.stringify(boostCount))
  }, [boostCount])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.mood, JSON.stringify(mood))
  }, [mood])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.todos, JSON.stringify(todos))
  }, [todos])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes))
  }, [notes])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.sessions, JSON.stringify(completedSessions))
  }, [completedSessions])

  useEffect(() => {
    if (!isRunning) return undefined

    const intervalId = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false)
          if (timerMode === 'focus') {
            setCompletedSessions((s) => s + 1)
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(intervalId)
  }, [isRunning, timerMode])

  const greeting = getGreetingByHour(now.getHours())
  const formattedTime = now.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const formattedDate = now.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })

  const totalModeSeconds = TIMER_MODES[timerMode].minutes * 60
  const timerProgress = Math.round(((totalModeSeconds - secondsLeft) / totalModeSeconds) * 100)

  const doneTodosCount = todos.filter((t) => t.done).length
  const todoProgress = todos.length ? Math.round((doneTodosCount / todos.length) * 100) : 0

  function handleBoostClick() {
    setBoostCount((c) => c + 1)
    setPopId((id) => id + 1)
    setQuoteIndex((prev) => (prev + 1) % MOTIVATION_QUOTES.length)
  }

  function handleModeSwitch(mode) {
    setIsRunning(false)
    setTimerMode(mode)
    setSecondsLeft(TIMER_MODES[mode].minutes * 60)
  }

  function handleTimerReset() {
    setIsRunning(false)
    setSecondsLeft(TIMER_MODES[timerMode].minutes * 60)
  }

  function handleMottoSubmit(e) {
    e.preventDefault()
    const trimmed = mottoDraft.trim()
    if (trimmed) {
      setMotto(trimmed)
    }
    setIsEditingMotto(false)
  }

  function handleAddTodo(e) {
    e.preventDefault()
    const trimmed = todoInput.trim()
    if (!trimmed) return
    setTodos((prev) => [{ id: Date.now(), text: trimmed, done: false }, ...prev])
    setTodoInput('')
  }

  function toggleTodo(id) {
    setTodos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    )
  }

  function deleteTodo(id) {
    setTodos((prev) => prev.filter((item) => item.id !== id))
  }

  function clearDoneTodos() {
    setTodos((prev) => prev.filter((item) => !item.done))
  }

  return (
    <div className="dashboard-shell">
      <div className="ambient-bg" aria-hidden="true">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
      </div>

      <main className="dashboard-container">
        <header className="topbar">
          <div className="identity-pill">
            <div className="avatar-badge">22</div>
            <div className="identity-text">
              <span className="identity-name">22 - MAI THỐNG NHẤT</span>
              <span className="identity-sub">Dashboard học tập & công cụ cá nhân</span>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            >
              <span>{theme === 'light' ? '🌙' : '☀️'}</span>
              <span>{theme === 'light' ? 'Chế độ tối' : 'Chế độ sáng'}</span>
            </button>
          </div>
        </header>

        <section className="hero-card">
          <div>
            <div className="hero-greeting-tag">
              <span>✨</span>
              <span>{greeting.badge}</span>
            </div>
            <h1 className="hero-title">{greeting.text}</h1>

            {isEditingMotto ? (
              <form className="motto-form" onSubmit={handleMottoSubmit}>
                <input
                  type="text"
                  className="motto-input"
                  value={mottoDraft}
                  onChange={(e) => setMottoDraft(e.target.value)}
                  placeholder="Nhập câu châm ngôn của riêng bạn..."
                  maxLength={120}
                  autoFocus
                />
                <button type="submit" className="motto-edit-btn">
                  Lưu
                </button>
                <button
                  type="button"
                  className="motto-edit-btn"
                  onClick={() => {
                    setMottoDraft(motto)
                    setIsEditingMotto(false)
                  }}
                >
                  Hủy
                </button>
              </form>
            ) : (
              <div className="hero-motto-row">
                <p className="hero-motto">“{motto}”</p>
                <button
                  type="button"
                  className="motto-edit-btn"
                  onClick={() => {
                    setMottoDraft(motto)
                    setIsEditingMotto(true)
                  }}
                >
                  ✏️ Sửa châm ngôn
                </button>
              </div>
            )}
          </div>

          <div className="clock-panel">
            <div className="clock-time">{formattedTime}</div>
            <div className="clock-date">{formattedDate}</div>
          </div>
        </section>

        <section className="dashboard-grid">
          {/* Fun interactive energy booster */}
          <article className="card span-6">
            <div className="card-header">
              <div className="card-title-group">
                <div className="card-icon">⚡</div>
                <div>
                  <h2 className="card-title">Trạm Nạp Động Lực</h2>
                  <p className="card-subtitle">Chọn tâm trạng & bấm để nhận năng lượng</p>
                </div>
              </div>
              <span className="pill-badge">{getRankTitle(boostCount)}</span>
            </div>

            <div className="mood-row" role="group" aria-label="Tâm trạng hiện tại">
              {MOOD_OPTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`mood-chip ${mood === item.id ? 'active' : ''}`}
                  onClick={() => setMood(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="boost-stage">
              <div className="boost-button-wrap">
                <button type="button" className="boost-btn" onClick={handleBoostClick}>
                  <span>🚀</span>
                  <span>Nạp động lực: {boostCount}</span>
                </button>
                {popId > 0 && (
                  <span key={popId} className="boost-pop">
                    +1 năng lượng!
                  </span>
                )}
              </div>

              <div className="quote-box">“{MOTIVATION_QUOTES[quoteIndex]}”</div>

              <div className="boost-actions">
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => setQuoteIndex((prev) => (prev + 1) % MOTIVATION_QUOTES.length)}
                >
                  🎲 Đổi câu nói khác
                </button>
                {boostCount > 0 && (
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() => setBoostCount(0)}
                  >
                    ↺ Đặt lại điểm
                  </button>
                )}
              </div>
            </div>
          </article>

          {/* Pomodoro Focus Timer */}
          <article className="card span-6">
            <div className="card-header">
              <div className="card-title-group">
                <div className="card-icon">⏱️</div>
                <div>
                  <h2 className="card-title">Đồng Hồ Tập Trung</h2>
                  <p className="card-subtitle">Học theo phương pháp Pomodoro</p>
                </div>
              </div>
              <span className="pill-badge">Đã xong: {completedSessions} phiên</span>
            </div>

            <div className="pomodoro-modes">
              {Object.entries(TIMER_MODES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  className={`mode-btn ${timerMode === key ? 'active' : ''}`}
                  onClick={() => handleModeSwitch(key)}
                >
                  {item.label} ({item.minutes}p)
                </button>
              ))}
            </div>

            <div className="timer-display">
              <div className="timer-digits">{formatTimer(secondsLeft)}</div>
              <div className="timer-progress-track">
                <div
                  className="timer-progress-fill"
                  style={{ width: `${timerProgress}%` }}
                />
              </div>
            </div>

            <div className="timer-controls">
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  if (secondsLeft === 0) {
                    setSecondsLeft(totalModeSeconds)
                  }
                  setIsRunning((prev) => !prev)
                }}
              >
                {isRunning ? '⏸ Tạm dừng' : secondsLeft === 0 ? '▶ Chạy lại' : '▶ Bắt đầu'}
              </button>
              <button type="button" className="ghost-btn" onClick={handleTimerReset}>
                ↺ Đặt lại
              </button>
            </div>
          </article>

          {/* Study To-Do List */}
          <article className="card span-7">
            <div className="card-header">
              <div className="card-title-group">
                <div className="card-icon">✅</div>
                <div>
                  <h2 className="card-title">Mục Tiêu Hôm Nay</h2>
                  <p className="card-subtitle">Tự động lưu trên trình duyệt của bạn</p>
                </div>
              </div>
              <span className="pill-badge">
                {doneTodosCount}/{todos.length} hoàn thành
              </span>
            </div>

            <div>
              <div className="todo-progress-meta">
                <span>Tiến độ trong ngày</span>
                <span>{todoProgress}%</span>
              </div>
              <div className="timer-progress-track" style={{ marginTop: 0 }}>
                <div
                  className="timer-progress-fill"
                  style={{ width: `${todoProgress}%` }}
                />
              </div>
            </div>

            <form className="todo-form" onSubmit={handleAddTodo}>
              <input
                type="text"
                className="text-input"
                value={todoInput}
                onChange={(e) => setTodoInput(e.target.value)}
                placeholder="Thêm việc cần làm hoặc bài tập mới..."
              />
              <button type="submit" className="primary-btn">
                + Thêm
              </button>
            </form>

            {todos.length === 0 ? (
              <div className="empty-state">
                Chưa có việc nào — thêm một mục tiêu nhỏ để bắt đầu nhé!
              </div>
            ) : (
              <ul className="todo-list">
                {todos.map((item) => (
                  <li key={item.id} className={`todo-item ${item.done ? 'done' : ''}`}>
                    <label className="todo-label">
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => toggleTodo(item.id)}
                      />
                      <span>{item.text}</span>
                    </label>
                    <button
                      type="button"
                      className="icon-delete"
                      onClick={() => deleteTodo(item.id)}
                      aria-label={`Xóa ${item.text}`}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {doneTodosCount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="ghost-btn" onClick={clearDoneTodos}>
                  🧹 Dọn việc đã xong
                </button>
              </div>
            )}
          </article>

          {/* Quick Notes */}
          <article className="card span-5">
            <div className="card-header">
              <div className="card-title-group">
                <div className="card-icon">📝</div>
                <div>
                  <h2 className="card-title">Ghi Chú Nhanh</h2>
                  <p className="card-subtitle">Lưu tự động mọi ý tưởng tức thì</p>
                </div>
              </div>
            </div>

            <textarea
              className="notes-textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ghi lại công thức, ý tưởng code hoặc nhắc nhở..."
            />

            <div className="notes-footer">
              <span>{notes.length} ký tự • Đã lưu cục bộ</span>
              {notes.length > 0 && (
                <button type="button" className="ghost-btn" onClick={() => setNotes('')}>
                  Xóa hết
                </button>
              )}
            </div>
          </article>

          {/* Quick Learning Links */}
          <article className="card span-12">
            <div className="card-header">
              <div className="card-title-group">
                <div className="card-icon">🧭</div>
                <div>
                  <h2 className="card-title">Lối Tắt Học Tập</h2>
                  <p className="card-subtitle">Các công cụ và tài liệu hay dùng</p>
                </div>
              </div>
            </div>

            <div className="links-grid">
              {QUICK_LINKS.map((link) => (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="quick-link-card"
                >
                  <div className="quick-link-emoji">{link.emoji}</div>
                  <div className="quick-link-info">
                    <span className="quick-link-name">{link.name}</span>
                    <span className="quick-link-desc">{link.desc}</span>
                  </div>
                </a>
              ))}
            </div>
          </article>
        </section>
      </main>

      <div className="corner-name">22 - MAI THỐNG NHẤT</div>
    </div>
  )
}

export default App
