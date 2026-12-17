// Берём адреса из самого справочника, в том числе из неактивных вкладок.
export const DocsSearch = () => {
  const [entries, setEntries] = useState([])
  const [query, setQuery] = useState("")
  const [cursor, setCursor] = useState(0)
  const [open, setOpen] = useState(false)

  const collect = () => {
    const links = new Map()
    const add = (href, name) => {
      if (!links.has(href)) links.set(href, new Set())
      links.get(href).add(name)
    }
    const selector = ".zl-shortcuts a, .zl-plan a, .zl-catalog a, .zl-chart-foot a, #content > :is(p, span) a"
    for (const link of document.querySelectorAll(selector)) {
      const href = link.getAttribute("href")
      if (href?.startsWith("/")) add(href, link.textContent.replace(" →", "").trim())
    }
    // Имена context из указателя методов и точные разделы для data и портфеля.
    const methods = [
      ["context-api#symbol", "context.symbol"],
      ["context-api#symbols", "context.symbols"],
      ["context-api#sid", "context.sid"],
      ["context-api#lookup", "context.set_symbol_lookup_date"],
      ["context-api#universe", "context.universe_symbols context.symbols_universe"],
      ["context-api#time", "context.get_datetime context.is_week_start context.is_month_start"],
      ["algorithm-file#lifecycle", "initialize handle_data analyze"],
      ["scheduling-and-controls#schedule", "context.schedule_function context.add_event"],
      ["scheduling-and-controls#order-controls", "context.set_long_only context.set_max_order_count context.set_max_order_size context.set_max_position_size context.set_asset_restrictions context.register_trading_control"],
      ["scheduling-and-controls#account-controls", "context.set_max_leverage context.set_min_leverage context.register_account_control"],
      ["scheduling-and-controls#cancellation", "context.set_cancel_policy"],
      ["point-in-time-datasets#user-dataset", "context.user_dataset"],
      ["point-in-time-datasets#hugging-face", "context.huggingface_dataset"],
      ["market-data#current", "data.current", "Текущая цена"],
      ["market-data#history", "data.history", "История цен"],
      ["market-data#returns", "data.returns"],
      ["market-data#sources", "data.resolve_data_source"],
      ["market-data#can-trade", "data.can_trade"],
      ["market-data#sessions", "data.current_dt data.current_session data.last_bar_session data.has_stopped_trading context.data_delistings"],
      ["orders#amount", "context.order context.order_target"],
      ["orders#value", "context.order_value context.order_target_value"],
      ["orders#target-weight", "context.order_percent context.order_target_percent"],
      ["orders#styles", "MarketOrder LimitOrder StopOrder StopLimitOrder", "Стили исполнения заявок"],
      ["orders#rebalance", "context.rebalance"],
      ["orders#cancel", "context.cancel_order context.cancel_all_orders_for_asset context.get_order context.get_open_orders context.hold_order context.reject_order", "Поиск и отмена заявок"],
      ["portfolio-and-recording#record", "context.record"],
      ["portfolio-and-recording#account", "context.account context.realism_warnings"],
      ["portfolio-and-recording#portfolio", "context.portfolio"],
      ["portfolio-and-recording#positions", "context.portfolio.positions"],
      ["portfolio-and-recording#accounts", "context.portfolio.get_asset_positions context.portfolio.get_asset_positions_amount context.portfolio.get_asset_positions_value context.portfolio.get_exchange_asset_positions context.portfolio.get_exchange_asset_positions_amount context.portfolio.get_exchange_asset_positions_value"],
      ["currencies#valuation", "context.value_orders"],
      ["currencies#pnl", "context.value_positions context.investment_pnl context.investment_history"],
      ["currencies#cash", "context.fund_account context.exchange_currency"],
      ["futures#listing", "context.futures_symbol context.future_symbol", "Тикер фьючерса"],
      ["futures#chain", "context.futures_chain", "Цепочка контрактов"],
      ["futures#front", "context.front_contract", "Ближайший контракт"],
      ["continuous-futures#rule", "context.continuous_future", "Непрерывный фьючерс"],
      ["continuous-futures#active", "data.current_contract data.current_chain", "Активный контракт"],
      ["futures-margin#notional", "context.contracts_for_notional context.notional_exposure"],
      ["futures-margin#margin", "context.models_futures_margin context.futures_margin_requirement context.futures_margin_by_currency", "Гарантийное обеспечение"],
      ["futures-options-bonds#options", "context.option_symbol context.option_chain context.option_greeks context.time_to_expiry"],
      ["futures-options-bonds#bonds", "context.bond_symbol context.bond_schedule context.bond_face_value context.accrued_interest context.bond_dirty_price context.bond_current_yield context.bond_yield_to_maturity"],
      ["vectorized-signals#indicators", "context.indicators"],
      ["vectorized-signals#compute-signals", "compute_signals"],
      ["pipelines#registration", "context.attach_pipeline context.pipeline_output context.run_pipeline"],
      ["/language/writing-strategies/costs-and-commissions#models", "context.set_commission context.set_slippage"]
    ]
    for (const [path, names, description] of methods) {
      const href = path.startsWith("/") ? path : "/language/strategy-language/" + path
      for (const name of names.split(" ")) add(href, name)
      if (description) add(href, description)
    }
    setEntries([...links].map(([href, names]) => ({ href, names: [...names] })))
    setOpen(true)
    setCursor(0)
  }

  const term = query.trim().toLowerCase().replace(/^await +/, "").replace(/\(.*$/, "")
  const rank = name => {
    const full = name.toLowerCase()
    const short = full.split(".").pop()
    if (!term || full === term || short === term) return 0
    if (full.startsWith(term) || short.startsWith(term)) return 1
    return full.includes(term) ? 2 : 3
  }
  const results = entries.flatMap(({ href, names }) => {
    const name = names.reduce((best, next) => rank(next) < rank(best) ? next : best)
    if (rank(name) === 3) return []
    const label = names.find(n => n !== name && /[а-яё]/i.test(n))
    return [{ name, label, href, rank: rank(name) }]
  }).sort((a, b) => a.rank - b.rank).slice(0, 5)

  if (!results.length) results.push({
    name: "Совпадений нет. Открыть указатель методов →",
    href: "/language/strategy-language/context-api#methods"
  })

  const onKey = event => {
    if (event.key === "Escape") {
      setOpen(false)
      return
    }
    if (event.key === "Enter" && open && results[cursor]) {
      event.preventDefault()
      document.getElementById("zl-match-" + cursor).click()
      return
    }
    if (!["ArrowDown", "ArrowUp"].includes(event.key) || !results.length) return
    event.preventDefault()
    const step = event.key === "ArrowDown" ? 1 : -1
    setCursor(open ? (cursor + step + results.length) % results.length : 0)
    setOpen(true)
  }

  return (
    <div className="zl-search" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}>
      <Icon icon="magnifying-glass" size={16} />
      <input type="text" role="combobox" aria-label="Найти метод или раздел"
        aria-expanded={open} aria-autocomplete="list" aria-controls="zl-matches"
        aria-activedescendant={open && results.length ? "zl-match-" + cursor : undefined}
        placeholder="Найти метод или раздел" autoComplete="off" value={query}
        onFocus={collect} onClick={() => setOpen(true)} onKeyDown={onKey}
        onChange={event => {
          setQuery(event.target.value)
          setCursor(0)
          setOpen(true)
        }}
      />
      <div className="zl-matches" id="zl-matches" role="listbox" aria-label="Быстрый поиск" hidden={!open}>
        {results.map(({ name, label, href }, i) => (
          <a key={href} href={href} role="option" tabIndex={-1} id={"zl-match-" + i}
            aria-selected={cursor === i} onMouseEnter={() => setCursor(i)}
            onMouseDown={event => event.preventDefault()} onClick={() => setOpen(false)}>
            <span>{name}</span>{label && <small>{label}</small>}
          </a>
        ))}
      </div>
    </div>
  )
}

export const TaskPaths = ({ children }) => {
  const tasks = [
    {
      id: "build", icon: "code", title: "Написать стратегию", count: "4 шага",
      description: "Сравнить цену SBER со средней за 20 дней и задать долю в портфеле."
    },
    {
      id: "futures", icon: "calendar-days", title: "Выбрать фьючерс", count: "4 шага",
      description: "Найти контракт Si, рассчитать обеспечение и проверить перенос позиции."
    },
    {
      id: "run", icon: "chart-line", title: "Проверить бэктест", count: "3 шага",
      description: "Проследить путь от сигнала до сделки и объяснить изменение портфеля."
    }
  ]
  const taskFromUrl = () => tasks.findIndex(task => "#" + task.id === window.location.hash)
  const [active, setActive] = useState(() => Math.max(0, taskFromUrl()))

  useEffect(() => {
    const sync = () => setActive(Math.max(0, taskFromUrl()))
    window.addEventListener("hashchange", sync)
    window.addEventListener("popstate", sync)
    return () => {
      window.removeEventListener("hashchange", sync)
      window.removeEventListener("popstate", sync)
    }
  }, [])

  const select = i => {
    if (taskFromUrl() !== i) window.history.pushState(null, "", "#" + tasks[i].id)
    setActive(i)
  }
  const onKey = (event, i) => {
    const count = tasks.length
    const keys = {
      Home: 0,
      End: count - 1,
      ArrowLeft: (i + count - 1) % count,
      ArrowRight: (i + 1) % count,
      " ": i
    }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    select(next)
    document.getElementById(tasks[next].id).focus()
  }

  return (
    <div className="zl-home zl-paths not-prose">
      <div className="zl-choices" role="tablist" aria-label="Задачи в ZipLime">
        {tasks.map((task, i) => (
          <a key={task.id} id={task.id} href={"#" + task.id}
            role="tab" aria-selected={i === active} aria-controls={"steps-" + task.id}
            tabIndex={i === active ? 0 : -1}
            onKeyDown={event => onKey(event, i)}
            onClick={event => {
              if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
              event.preventDefault()
              select(i)
            }}>
            <span><Icon icon={task.icon} size={18} />{task.count}</span>
            <span className="zl-name">{task.title}</span>
            <span className="zl-desc">{task.description}</span>
          </a>
        ))}
      </div>
      {tasks.map((task, i) => (
        <div key={task.id} id={"steps-" + task.id} role="tabpanel" aria-labelledby={task.id} hidden={i !== active}>
          {children[i]}
        </div>
      ))}
    </div>
  )
}
