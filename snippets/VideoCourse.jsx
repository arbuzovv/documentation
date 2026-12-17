export const VideoCourse = ({ children }) => {
  const lessons = children.map(({ props }) => ({
    id: props.id,
    title: props["data-title"],
    duration: props["data-duration"],
    src: props["data-src"],
    details: props.children
  }))
  const fromUrl = () => Math.max(0, lessons.findIndex(item => "#" + item.id === window.location.hash))
  const [index, setIndex] = useState(fromUrl)
  const [failed, setFailed] = useState(false)
  const list = useRef(null)
  const course = useRef(null)
  const lesson = lessons[index]

  useEffect(() => {
    const sync = () => setIndex(fromUrl())
    window.addEventListener("hashchange", sync)
    window.addEventListener("popstate", sync)
    return () => {
      window.removeEventListener("hashchange", sync)
      window.removeEventListener("popstate", sync)
    }
  }, [])

  useEffect(() => {
    setFailed(false)
    // Прокручиваем только список, сохраняя плеер на месте.
    const menu = list.current
    const selected = menu.children[index]
    const top = selected.offsetTop
    const bottom = top + selected.offsetHeight
    if (top < menu.scrollTop) menu.scrollTop = top
    if (bottom > menu.scrollTop + menu.clientHeight) menu.scrollTop = bottom - menu.clientHeight
  }, [index])

  const choose = (event, i) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const hash = "#" + lessons[i].id
    if (window.location.hash !== hash) window.history.pushState(null, "", hash)
    setIndex(i)
    const header = document.getElementById("navbar")
    if (course.current.getBoundingClientRect().top < (header?.getBoundingClientRect().bottom || 0)) {
      course.current.scrollIntoView({ block: "start" })
    }
  }

  return (
    <div className="zl-course not-prose" ref={course} id={lesson.id}>
      <div className="zl-viewer">
        <video key={lesson.id} src={lesson.src} aria-label={lesson.title}
          controls playsInline preload="metadata" onError={() => setFailed(true)} />
        {failed && <p role="alert">Видео не загрузилось. Попробуйте открыть MP4 по ссылке ниже.</p>}
        <div className="zl-current" aria-live="polite" aria-atomic="true">
          <div className="zl-lesson-info">
            <span>Урок {index + 1} из {lessons.length} · {lesson.duration}</span>
            <a href={lesson.src} target="_blank" rel="noopener noreferrer">Открыть MP4 ↗</a>
          </div>
          <h2>{lesson.title}</h2>
          {lesson.details}
        </div>
        <div className="zl-lesson-nav">
          {index > 0 && <a href={"#" + lessons[index - 1].id} onClick={event => choose(event, index - 1)}>
            ← Назад
          </a>}
          {index + 1 < lessons.length && <a className="zl-next" href={"#" + lessons[index + 1].id}
            onClick={event => choose(event, index + 1)}>Следующий урок →</a>}
        </div>
      </div>
      <nav className="zl-playlist" aria-label="Программа курса">
        <div className="zl-playlist-title">
          <strong>Все уроки</strong><span>1 ч 7 мин</span>
        </div>
        <ol ref={list}>
          {lessons.map((item, i) => (
            <li key={item.id}>
              <a href={"#" + item.id} aria-current={index === i ? "step" : undefined}
                onClick={event => choose(event, i)}>
                <span className="zl-lesson-number">{i + 1}</span>
                <span>{item.title}</span>
                <span className="zl-duration">{item.duration}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  )
}
