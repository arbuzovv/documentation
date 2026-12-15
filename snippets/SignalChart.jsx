export const SignalChart = () => {
  // Первые 20 закрытий нужны для расчёта средней в начале видимого ряда.
  const prices = [
    278, 280, 281, 279, 277, 279, 282, 281, 279, 276,
    278, 280, 279, 278, 279, 277, 274, 275, 276, 274,
    273, 275, 274, 277, 276, 279, 283, 282, 285, 284,
    287, 285, 286, 283, 282, 284, 280, 278, 280, 277,
    275, 276, 273, 274, 277, 276, 280, 282, 281, 285,
    288, 286, 287, 285, 288, 289, 292, 291, 294, 293
  ]
  const closes = prices.slice(20)
  // Как и data.history в примере, окно заканчивается перед выбранным баром.
  const means = closes.map((_, i) =>
    prices.slice(i, i + 20).reduce((sum, value) => sum + value, 0) / 20
  )
  const [day, setDay] = useState(29)
  const x = i => 6 + (i * 308) / (closes.length - 1)
  const y = value => 120 - (value - 270) * 4.6
  const line = values => values.map((price, i) => x(i) + "," + y(price)).join(" ")
  const close = closes[day]
  const mean = means[day]
  const target = close > mean ? "25%" : "0%"
  const format = value => value.toFixed(2).replace(".", ",") + " ₽"

  return (
    <div className="zl-chart">
      <div className="zl-chart-head">
        <strong>SBER@MISX</strong>
        <span>День {day + 1} · Учебные данные</span>
      </div>
      <div className="zl-plot">
        <svg viewBox="0 0 320 125" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="zl-fill" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".24" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M6 20H314 M6 53H314 M6 86H314 M6 119H314" stroke="currentColor" strokeOpacity=".16" strokeDasharray="3 4" />
          <polygon points={"6,125 " + line(closes) + " 314,125"} fill="url(#zl-fill)" />
          <polyline points={line(closes)} stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinejoin="round" />
          <polyline points={line(means)} stroke="var(--zl-gold)" strokeWidth="2" fill="none" />
          <path d={"M" + x(day) + " 5V122"} stroke="currentColor" strokeDasharray="3 3" />
          <circle cx={x(day)} cy={y(mean)} r="3.5" fill="var(--zl-gold)" stroke="var(--zl-card)" strokeWidth="1.5" />
          <circle cx={x(day)} cy={y(close)} r="5" fill="currentColor" stroke="var(--zl-card)" strokeWidth="2" />
        </svg>
        <input type="range" min="0" max={closes.length - 1} value={day}
          aria-label="День на учебном графике SBER"
          aria-valuetext={"День " + (day + 1) + ". Цена " + format(close) + ". Средняя " + format(mean) + ". Целевая доля " + target}
          onChange={event => setDay(Number(event.target.value))}
          onPointerMove={event => {
            if (event.pointerType !== "mouse") return
            const rect = event.currentTarget.getBoundingClientRect()
            const fraction = ((event.clientX - rect.left) * 320 / rect.width - 6) / 308
            setDay(Math.round(Math.max(0, Math.min(1, fraction)) * (closes.length - 1)))
          }}
        />
      </div>
      <div className="zl-values">
        <span>Закрытие<strong>{format(close)}</strong></span>
        <span>Средняя за 20 дн.<strong>{format(mean)}</strong></span>
        <span>Целевая доля<strong>{target}</strong></span>
      </div>
      <div className="zl-chart-foot">
        <span>Выберите день на графике</span>
        <a href="/language/strategy-language/overview#first-strategy">Код стратегии →</a>
      </div>
    </div>
  )
}
