
import React, { useEffect, useMemo, useState } from "react";

export default function SmartPlannerApp() {
  const DAYS = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const DAY_NUM = { 周一: 1, 周二: 2, 周三: 3, 周四: 4, 周五: 5, 周六: 6, 周日: 0 };

  const themes = {
    sky: {
      name: "晴空奶蓝",
      page: "bg-sky-50",
      card: "bg-white/88",
      accent: "bg-sky-500",
      line: "border-sky-200",
      hero: "from-sky-100 via-cyan-50 to-indigo-100",
      event: "bg-sky-100",
      todo: "bg-pink-100",
      done: "bg-green-100",
    },
    spring: {
      name: "春日草地",
      page: "bg-[#eef5d6]",
      card: "bg-white/88",
      accent: "bg-pink-400",
      line: "border-[#d7ddb7]",
      hero: "from-[#f9f3c8] to-[#fbe2e9]",
      event: "bg-pink-100",
      todo: "bg-yellow-100",
      done: "bg-green-100",
    },
    sunset: {
      name: "奶油晚霞",
      page: "bg-orange-50",
      card: "bg-white/90",
      accent: "bg-orange-400",
      line: "border-orange-200",
      hero: "from-amber-100 to-pink-100",
      event: "bg-amber-100",
      todo: "bg-pink-100",
      done: "bg-green-100",
    },
  };

  const initialJobs = [
    { id: "job1", name: "Bell", location: "Richmond Branch", rate: 17.4, color: "bg-pink-100" },
    { id: "job2", name: "Internship", location: "Vancouver Branch", rate: 17.4, color: "bg-sky-100" },
  ];

  const [themeId, setThemeId] = useState("sky");
  const [customWallpaper, setCustomWallpaper] = useState(null);
  const theme = themes[themeId];

  const [topTab, setTopTab] = useState("schedule");
  const [bottomTab, setBottomTab] = useState("plan");
  const [calendarMode, setCalendarMode] = useState("month");
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusLeft, setFocusLeft] = useState(25 * 60);

  const [selectedDate, setSelectedDate] = useState("2026-04-09");
  const [currentMonth, setCurrentMonth] = useState("2026-04");
  const [yearView, setYearView] = useState("2026");
  const [weekStartDate, setWeekStartDate] = useState("2026-04-06");

  const [monthlyTaxRate, setMonthlyTaxRate] = useState(0.12);
  const [overtimeThreshold, setOvertimeThreshold] = useState(8);
  const [overtimeMultiplier, setOvertimeMultiplier] = useState(1.5);
  const [defaultBreakHours, setDefaultBreakHours] = useState(0);
  const [prTargetHours, setPrTargetHours] = useState(1560);
  const [prAccumulatedHours, setPrAccumulatedHours] = useState(0);
  const [targetWeeklyHours, setTargetWeeklyHours] = useState(30);

  const [jobs, setJobs] = useState(() => JSON.parse(localStorage.getItem("smartplanner_jobs") || "null") || initialJobs);
  const [newJob, setNewJob] = useState({ name: "", location: "", rate: 17.4 });

  const [scheduleText, setScheduleText] = useState("Hi Sherry,下周的实习Schedule 是，周五周六休息，周一周二周三周四都在，Vancouver Branch,周一，2-7:00pm,周二，12-5:00pm,周三，1:30-6:30pm,周四，12-6:30pm,周日，Richmond Branch,2-7:00pm,谢谢你，Sherry!");
  const [events, setEvents] = useState(() => JSON.parse(localStorage.getItem("smartplanner_events") || "[]"));
  const [newEvent, setNewEvent] = useState({
    date: "2026-04-09", day: "周四", title: "新班次", jobId: "job2", location: "Vancouver Branch",
    start: "12:00", end: "18:30", unpaidBreak: 0, note: "", isOff: false,
  });

  const [todos, setTodos] = useState(() => JSON.parse(localStorage.getItem("smartplanner_todos") || "null") || [
    { id: 1, date: "2026-04-09", text: "完成线上课程", done: false, category: "学习" },
    { id: 2, date: "2026-04-10", text: "记得交表格", done: false, category: "工作" },
  ]);
  const [newTodo, setNewTodo] = useState({ date: "2026-04-09", text: "", category: "待办" });

  useEffect(() => localStorage.setItem("smartplanner_jobs", JSON.stringify(jobs)), [jobs]);
  useEffect(() => localStorage.setItem("smartplanner_events", JSON.stringify(events)), [events]);
  useEffect(() => localStorage.setItem("smartplanner_todos", JSON.stringify(todos)), [todos]);

  useEffect(() => {
    if (!focusRunning) return;
    const timer = setInterval(() => {
      setFocusLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setFocusRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [focusRunning]);

  const pageStyle = customWallpaper ? {
    backgroundImage: `linear-gradient(rgba(255,255,255,0.72), rgba(255,255,255,0.72)), url(${customWallpaper})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  } : undefined;

  const getJobById = (id) => jobs.find((j) => j.id === id);

  const parseMonthDate = (monthStr) => {
    const [y, m] = monthStr.split("-").map(Number);
    return { y, m };
  };
  const toDate = (dateStr) => new Date(dateStr + "T00:00:00");
  const formatMonthKey = (dateStr) => {
    const d = toDate(dateStr);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  };
  const getWeekDates = (startDate) => {
    const base = toDate(startDate);
    return DAYS.map((day, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      return { day, date: d.toISOString().slice(0, 10) };
    });
  };
  const getDayByDate = (dateStr) => {
    const d = toDate(dateStr).getDay();
    return DAYS.find((day) => DAY_NUM[day] === d) || "周一";
  };
  const timeToNum = (t) => {
    if (!t) return 0;
    const [h, m] = t.split(":").map(Number);
    return h + m / 60;
  };
  const normalizeTime = (raw, fallbackPeriod = null) => {
    if (!raw) return null;
    let t = raw.toLowerCase().replace(/\s/g, "");
    let period = fallbackPeriod;
    if (t.includes("am")) { period = "am"; t = t.replace("am", ""); }
    if (t.includes("pm")) { period = "pm"; t = t.replace("pm", ""); }
    let [h, m] = t.split(":");
    h = Number(h);
    m = Number(m || 0);
    if (Number.isNaN(h) || Number.isNaN(m)) return null;
    if (period === "pm" && h < 12) h += 12;
    if (period === "am" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };
  const calcHours = (item) => {
    if (item.isOff || !item.start || !item.end) return 0;
    return Math.max(0, timeToNum(item.end) - timeToNum(item.start) - Number(item.unpaidBreak || 0));
  };
  const calcPay = (item) => {
    if (item.isOff) return 0;
    const rate = Number(getJobById(item.jobId)?.rate || 0);
    const hours = calcHours(item);
    const regular = Math.min(hours, overtimeThreshold);
    const overtime = Math.max(0, hours - overtimeThreshold);
    return regular * rate + overtime * rate * overtimeMultiplier;
  };
  const money = (n) => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(n || 0);

  const handleWallpaperUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCustomWallpaper(reader.result);
    reader.readAsDataURL(file);
  };

  const parseScheduleText = () => {
    const next = [];
    const weekMap = Object.fromEntries(getWeekDates(weekStartDate).map((x) => [x.day, x.date]));
    const cleaned = scheduleText
      .replace(/Hi\s+Sherry,?/gi, " ")
      .replace(/谢谢你，?Sherry!?/gi, " ")
      .replace(/Schedule\s*是/gi, " ")
      .replace(/[；;]/g, "\n")
      .replace(/[。]/g, "\n")
      .replace(/，/g, ",")
      .replace(/\s+/g, " ")
      .trim();
    const segments = cleaned.split(/\n+/).flatMap((s) => s.split(/(?=周[一二三四五六日])/g)).map((s) => s.trim()).filter(Boolean);
    let defaultLocation = jobs[0]?.location || "未设置地点";
    const locationByDay = {};
    let pendingDays = [];
    const findDays = (text) => [...text.matchAll(/周[一二三四五六日]/g)].map((m) => m[0]);
    const rangeRegex = /(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)[\-~—至](\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/gi;

    const createShift = (day, location, start, end, breakHours, note = "") => {
      const guessedJob = jobs.find((j) => location.includes(j.location) || location.includes(j.name)) || jobs[0];
      next.push({
        id: Date.now() + Math.random(), date: weekMap[day], day,
        title: guessedJob?.name || "班次", jobId: guessedJob?.id || jobs[0]?.id || "job1",
        location, start, end, unpaidBreak: breakHours, note, isOff: false,
      });
    };

    for (const seg of segments) {
      const daysInLine = findDays(seg);
      const matches = [...seg.matchAll(rangeRegex)];
      const breakMatch = seg.match(/(休息|break)\s*(\d+(?:\.\d+)?)\s*(小时|h|hr)?/i);
      const breakHours = breakMatch ? Number(breakMatch[2]) : Number(defaultBreakHours || 0);
      const locationMatch = seg.match(/(Vancouver Branch|Richmond Branch|[A-Za-z]+ Branch)/i);
      const inlineLocation = locationMatch ? locationMatch[1] : null;

      if (/休息/.test(seg) && daysInLine.length && matches.length === 0) {
        daysInLine.forEach((day) => {
          next.push({ id: Date.now() + Math.random(), date: weekMap[day], day, title: "休息", jobId: jobs[0]?.id || "job1", location: "休息", start: "", end: "", unpaidBreak: 0, note: "", isOff: true });
        });
        pendingDays = [];
        continue;
      }

      const sameLoc = seg.match(/((?:周[一二三四五六日])+)(?:都?在|都?是在)\s*[,，]?\s*(.+)/);
      if (sameLoc && !matches.length) {
        findDays(sameLoc[1]).forEach((d) => { locationByDay[d] = sameLoc[2].replace(/,$/, "").trim(); });
        pendingDays = [];
        continue;
      }

      if (/其余时间/.test(seg)) {
        defaultLocation = seg.replace(/其余时间(都)?在?/, "").replace(/,$/, "").trim() || defaultLocation;
        continue;
      }

      if (daysInLine.length && !matches.length) {
        pendingDays = daysInLine;
        if (inlineLocation) daysInLine.forEach((day) => { locationByDay[day] = inlineLocation; });
        continue;
      }

      const targetDays = daysInLine.length ? daysInLine : pendingDays;
      if (targetDays.length && matches.length) {
        if (targetDays.length === 1) {
          const day = targetDays[0];
          const loc = inlineLocation || locationByDay[day] || defaultLocation;
          matches.forEach((m) => {
            const endPeriod = /pm/i.test(m[2]) ? "pm" : /am/i.test(m[2]) ? "am" : null;
            const start = normalizeTime(m[1], endPeriod);
            const end = normalizeTime(m[2], endPeriod);
            if (start && end) createShift(day, loc, start, end, breakHours);
          });
        } else if (targetDays.length === matches.length) {
          targetDays.forEach((day, idx) => {
            const loc = inlineLocation || locationByDay[day] || defaultLocation;
            const m = matches[idx];
            const endPeriod = /pm/i.test(m[2]) ? "pm" : /am/i.test(m[2]) ? "am" : null;
            const start = normalizeTime(m[1], endPeriod);
            const end = normalizeTime(m[2], endPeriod);
            if (start && end) createShift(day, loc, start, end, breakHours);
          });
        } else {
          targetDays.forEach((day) => {
            const loc = inlineLocation || locationByDay[day] || defaultLocation;
            matches.forEach((m) => {
              const endPeriod = /pm/i.test(m[2]) ? "pm" : /am/i.test(m[2]) ? "am" : null;
              const start = normalizeTime(m[1], endPeriod);
              const end = normalizeTime(m[2], endPeriod);
              if (start && end) createShift(day, loc, start, end, breakHours);
            });
          });
        }
        pendingDays = [];
      }
    }

    setEvents(next);
    setBottomTab("view");
    setCalendarMode("week");
  };

  const addEvent = () => setEvents((prev) => [...prev, { ...newEvent, id: Date.now(), unpaidBreak: Number(newEvent.unpaidBreak || 0) }]);
  const updateEvent = (id, patch) => setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const deleteEvent = (id) => setEvents((prev) => prev.filter((e) => e.id !== id));

  const addTodo = () => {
    if (!newTodo.text.trim()) return;
    setTodos((prev) => [...prev, { ...newTodo, id: Date.now(), done: false }]);
    setNewTodo({ ...newTodo, text: "" });
  };
  const toggleTodo = (id) => setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const deleteTodo = (id) => setTodos((prev) => prev.filter((t) => t.id !== id));
  const updateTodo = (id, patch) => setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const addJob = () => {
    if (!newJob.name.trim()) return;
    const colors = ["bg-pink-100", "bg-sky-100", "bg-amber-100", "bg-lime-100"];
    setJobs((prev) => [...prev, { id: `job-${Date.now()}`, name: newJob.name.trim(), location: newJob.location.trim(), rate: Number(newJob.rate || 0), color: colors[prev.length % colors.length] }]);
    setNewJob({ name: "", location: "", rate: 17.4 });
  };
  const deleteJob = (id) => setJobs((prev) => prev.filter((j) => j.id !== id));

  const totals = useMemo(() => {
    const hours = events.reduce((a, e) => a + calcHours(e), 0);
    const grossPay = events.reduce((a, e) => a + calcPay(e), 0);
    const netPay = grossPay * (1 - monthlyTaxRate);
    const totalShifts = events.filter((e) => !e.isOff).length;
    return { hours, grossPay, netPay, totalShifts };
  }, [events, monthlyTaxRate, overtimeThreshold, overtimeMultiplier, jobs]);

  const prProgress = useMemo(() => {
    const current = prAccumulatedHours + totals.hours;
    const pct = Math.min(100, (current / prTargetHours) * 100 || 0);
    return { current, pct, remaining: Math.max(0, prTargetHours - current) };
  }, [prAccumulatedHours, prTargetHours, totals.hours]);

  const weeklyProgress = useMemo(() => {
    const pct = Math.min(100, (totals.hours / targetWeeklyHours) * 100 || 0);
    return { pct, remaining: Math.max(0, targetWeeklyHours - totals.hours) };
  }, [totals.hours, targetWeeklyHours]);

  const weeklyEvents = useMemo(() => {
    const map = Object.fromEntries(getWeekDates(weekStartDate).map((x) => [x.day, []]));
    events.forEach((e) => { if (map[e.day]) map[e.day].push(e); });
    return getWeekDates(weekStartDate).map((x) => ({ ...x, items: map[x.day] || [], hours: (map[x.day] || []).reduce((a, e) => a + calcHours(e), 0) }));
  }, [events, weekStartDate]);

  const monthCalendar = useMemo(() => {
    const { y, m } = parseMonthDate(currentMonth);
    const first = new Date(y, m - 1, 1);
    const last = new Date(y, m, 0);
    const startOffset = (first.getDay() + 6) % 7;
    const totalCells = Math.ceil((startOffset + last.getDate()) / 7) * 7;
    return Array.from({ length: totalCells }).map((_, idx) => {
      const dayNum = idx - startOffset + 1;
      if (dayNum < 1 || dayNum > last.getDate()) return null;
      const date = new Date(y, m - 1, dayNum).toISOString().slice(0, 10);
      const dayEvents = events.filter((e) => e.date === date);
      const dayTodos = todos.filter((t) => t.date === date);
      return { date, dayNum, events: dayEvents, todos: dayTodos, hours: dayEvents.reduce((a, e) => a + calcHours(e), 0) };
    });
  }, [currentMonth, events, todos]);

  const monthStats = useMemo(() => {
    const items = events.filter((e) => formatMonthKey(e.date) === currentMonth);
    const hours = items.reduce((a, e) => a + calcHours(e), 0);
    const grossPay = items.reduce((a, e) => a + calcPay(e), 0);
    return {
      hours,
      grossPay,
      netPay: grossPay * (1 - monthlyTaxRate),
      shifts: items.filter((x) => !x.isOff).length,
      todoCount: todos.filter((t) => formatMonthKey(t.date) === currentMonth).length,
      doneCount: todos.filter((t) => formatMonthKey(t.date) === currentMonth && t.done).length,
    };
  }, [events, todos, currentMonth, monthlyTaxRate]);

  const yearStats = useMemo(() => {
    return Array.from({ length: 12 }).map((_, idx) => {
      const key = `${yearView}-${String(idx + 1).padStart(2, "0")}`;
      const items = events.filter((e) => formatMonthKey(e.date) === key);
      const hours = items.reduce((a, e) => a + calcHours(e), 0);
      const grossPay = items.reduce((a, e) => a + calcPay(e), 0);
      return { key, label: `${idx + 1}月`, hours, grossPay, netPay: grossPay * (1 - monthlyTaxRate), shifts: items.filter((x) => !x.isOff).length };
    });
  }, [events, monthlyTaxRate, yearView]);

  const selectedDayEvents = useMemo(() => events.filter((e) => e.date === selectedDate), [events, selectedDate]);
  const selectedDayTodos = useMemo(() => todos.filter((t) => t.date === selectedDate), [todos, selectedDate]);
  const focusDisplay = `${String(Math.floor(focusLeft / 60)).padStart(2, "0")}:${String(focusLeft % 60).padStart(2, "0")}`;

  const NavButton = ({ active, children, onClick }) => (
    <button onClick={onClick} className={`rounded-2xl px-4 py-3 text-sm font-medium border transition ${active ? "bg-slate-900 text-white border-slate-900" : "bg-white/80 text-slate-700 border-slate-200"}`}>
      {children}
    </button>
  );

  const StatCard = ({ title, value, sub, tone = "bg-sky-100" }) => (
    <div className={`rounded-[24px] border border-slate-200 ${tone} p-4 shadow-sm`}>
      <div className="text-sm text-slate-500">{title}</div>
      <div className="text-3xl font-bold mt-2">{value}</div>
      <div className="text-sm text-slate-500 mt-2">{sub}</div>
    </div>
  );

  const Panel = ({ title, children, className = "" }) => (
    <div className={`rounded-[28px] ${theme.card} ${theme.line} border shadow-sm p-5 ${className}`}>
      <h2 className="text-2xl font-semibold mb-4">{title}</h2>
      {children}
    </div>
  );

  const renderPlanTab = () => (
    <div className="space-y-5">
      <Panel title="📝 一键导入排班">
        <p className="text-sm text-slate-500 mb-3">支持整段文本识别：周几休息、地点、每一天不同时段。识别后直接生成班次。</p>
        <textarea value={scheduleText} onChange={(e) => setScheduleText(e.target.value)} rows={8} className="w-full rounded-2xl border border-slate-200 p-3 bg-white" />
        <div className="grid md:grid-cols-3 gap-3 mt-3">
          <label><div className="text-sm text-slate-500 mb-1">周开始日期</div><input type="date" value={weekStartDate} onChange={(e) => setWeekStartDate(e.target.value)} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white" /></label>
          <label><div className="text-sm text-slate-500 mb-1">默认休息时长(h)</div><input type="number" step="0.5" value={defaultBreakHours} onChange={(e) => setDefaultBreakHours(Number(e.target.value))} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white" /></label>
          <div className="flex items-end"><button onClick={parseScheduleText} className="w-full rounded-2xl bg-slate-900 text-white py-3 font-medium">自动识别并生成</button></div>
        </div>
      </Panel>

      <Panel title="➕ 手动添加班次">
        <div className="grid md:grid-cols-2 gap-3">
          <label><div className="text-sm text-slate-500 mb-1">日期</div><input type="date" value={newEvent.date} onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value, day: getDayByDate(e.target.value) })} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white" /></label>
          <label><div className="text-sm text-slate-500 mb-1">星期</div><select value={newEvent.day} onChange={(e) => setNewEvent({ ...newEvent, day: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white">{DAYS.map((d) => <option key={d}>{d}</option>)}</select></label>
          <label><div className="text-sm text-slate-500 mb-1">标题</div><input value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white" /></label>
          <label><div className="text-sm text-slate-500 mb-1">工作</div><select value={newEvent.jobId} onChange={(e) => setNewEvent({ ...newEvent, jobId: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white">{jobs.map((j) => <option key={j.id} value={j.id}>{j.name}</option>)}</select></label>
          <label><div className="text-sm text-slate-500 mb-1">地点</div><input value={newEvent.location} onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white" /></label>
          <label><div className="text-sm text-slate-500 mb-1">休息(h)</div><input type="number" step="0.5" value={newEvent.unpaidBreak} onChange={(e) => setNewEvent({ ...newEvent, unpaidBreak: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white" /></label>
          <label><div className="text-sm text-slate-500 mb-1">开始时间</div><input type="time" value={newEvent.start} onChange={(e) => setNewEvent({ ...newEvent, start: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white" /></label>
          <label><div className="text-sm text-slate-500 mb-1">结束时间</div><input type="time" value={newEvent.end} onChange={(e) => setNewEvent({ ...newEvent, end: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white" /></label>
          <label className="md:col-span-2"><div className="text-sm text-slate-500 mb-1">备注</div><input value={newEvent.note} onChange={(e) => setNewEvent({ ...newEvent, note: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white" /></label>
        </div>
        <button onClick={addEvent} className="mt-4 w-full rounded-2xl bg-slate-900 text-white py-3 font-medium">添加班次</button>
      </Panel>
    </div>
  );

  const renderViewTab = () => (
    <div className="space-y-5">
      <Panel title="🗓 视图切换">
        <div className="flex flex-wrap gap-2 mb-4">
          <NavButton active={calendarMode === "month"} onClick={() => setCalendarMode("month")}>月视图</NavButton>
          <NavButton active={calendarMode === "week"} onClick={() => setCalendarMode("week")}>周视图</NavButton>
          <NavButton active={calendarMode === "day"} onClick={() => setCalendarMode("day")}>日视图</NavButton>
        </div>

        {calendarMode === "month" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="text-3xl font-bold">{currentMonth.replace("-", ".")}</div>
              <div className="flex gap-2">
                <button onClick={() => { const { y, m } = parseMonthDate(currentMonth); const prev = new Date(y, m - 2, 1); setCurrentMonth(`${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`); }} className="rounded-2xl border border-slate-200 px-3 py-2 bg-white">上月</button>
                <button onClick={() => { const { y, m } = parseMonthDate(currentMonth); const next = new Date(y, m, 1); setCurrentMonth(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`); }} className="rounded-2xl border border-slate-200 px-3 py-2 bg-white">下月</button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-2 text-center font-semibold text-slate-700 mb-2">{["周一","周二","周三","周四","周五","周六","周日"].map((d) => <div key={d}>{d}</div>)}</div>
            <div className="grid grid-cols-7 gap-2">
              {monthCalendar.map((cell, idx) => cell ? (
                <button key={idx} onClick={() => { setSelectedDate(cell.date); setCalendarMode("day"); }} className={`min-h-[132px] rounded-2xl border border-slate-200 bg-white/90 p-2 text-left hover:shadow-sm ${selectedDate === cell.date ? "ring-2 ring-sky-300" : ""}`}>
                  <div className="flex items-start justify-between">
                    <div className="font-bold text-lg">{cell.dayNum}</div>
                    {(cell.events.length > 0 || cell.todos.length > 0) && <div className="text-[10px] px-2 py-1 rounded-full bg-sky-100 text-sky-700">{cell.events.length + cell.todos.length}</div>}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">{cell.hours.toFixed(1)}h</div>
                  <div className="mt-2 space-y-1">
                    {cell.events.slice(0, 2).map((e) => <div key={e.id} className={`rounded-xl ${theme.event} px-2 py-1 text-[11px] truncate`}>{e.title || getJobById(e.jobId)?.name}</div>)}
                    {cell.todos.slice(0, 2).map((t) => <div key={t.id} className={`rounded-xl px-2 py-1 text-[11px] truncate ${t.done ? `${theme.done} text-green-700 line-through` : `${theme.todo} text-pink-700`}`}>✓ {t.text}</div>)}
                  </div>
                </button>
              ) : <div key={idx} />)}
            </div>
          </div>
        )}

        {calendarMode === "week" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <input type="date" value={weekStartDate} onChange={(e) => setWeekStartDate(e.target.value)} className="rounded-2xl border border-slate-200 px-3 py-2 bg-white" />
              <div className="text-sm text-slate-500">按周看班次和工时</div>
            </div>
            <div className="grid md:grid-cols-7 gap-3">
              {weeklyEvents.map((day) => (
                <div key={day.date} className="rounded-2xl border border-slate-200 bg-white p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-lg">{day.day}</div>
                      <div className="text-xs text-slate-500">{day.date}</div>
                    </div>
                    <div className={`text-xs px-2 py-1 rounded-full text-white ${theme.accent}`}>{day.hours.toFixed(1)}h</div>
                  </div>
                  <div className="mt-3 space-y-2">
                    {day.items.length === 0 ? <div className="text-xs text-slate-400">无班次</div> : day.items.map((e) => (
                      <div key={e.id} className={`${getJobById(e.jobId)?.color || theme.event} rounded-2xl p-3`}>
                        <input value={e.title} onChange={(ev) => updateEvent(e.id, { title: ev.target.value })} className="w-full bg-transparent text-sm font-medium outline-none" />
                        <div className="text-xs text-slate-600 mt-1">{e.location}</div>
                        {!e.isOff && <div className="text-xs text-slate-600 mt-1">{e.start} - {e.end}</div>}
                        <button onClick={() => deleteEvent(e.id)} className="text-xs text-slate-500 mt-2">删除</button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {calendarMode === "day" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="rounded-2xl border border-slate-200 px-3 py-2 bg-white" />
              <div className="text-sm text-slate-500">日程与待办都能改、删、勾选</div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-lg font-semibold mb-3">日程 / 班次</div>
                <div className="space-y-3">
                  {selectedDayEvents.length === 0 ? <div className="text-sm text-slate-400">这一天没有班次</div> : selectedDayEvents.map((e) => (
                    <div key={e.id} className={`${getJobById(e.jobId)?.color || theme.event} rounded-2xl p-3`}>
                      <input value={e.title} onChange={(ev) => updateEvent(e.id, { title: ev.target.value })} className="w-full bg-transparent font-medium outline-none" />
                      <input value={e.location} onChange={(ev) => updateEvent(e.id, { location: ev.target.value })} className="w-full bg-transparent text-sm text-slate-600 mt-1 outline-none" />
                      {!e.isOff && <div className="grid grid-cols-2 gap-2 mt-2"><input type="time" value={e.start} onChange={(ev) => updateEvent(e.id, { start: ev.target.value })} className="rounded-xl border border-white/60 bg-white/70 px-2 py-1 text-sm" /><input type="time" value={e.end} onChange={(ev) => updateEvent(e.id, { end: ev.target.value })} className="rounded-xl border border-white/60 bg-white/70 px-2 py-1 text-sm" /></div>}
                      <div className="text-sm text-slate-600 mt-2">{money(calcPay(e))}</div>
                      <button onClick={() => deleteEvent(e.id)} className="text-xs text-slate-500 mt-2">删除</button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-lg font-semibold mb-3">待办</div>
                <div className="space-y-3">
                  {selectedDayTodos.length === 0 ? <div className="text-sm text-slate-400">这一天没有待办</div> : selectedDayTodos.map((t) => (
                    <div key={t.id} className="rounded-2xl border border-slate-200 p-3 flex items-start gap-3">
                      <button onClick={() => toggleTodo(t.id)} className={`mt-1 h-5 w-5 rounded-full border ${t.done ? "bg-green-500 border-green-500" : "border-slate-300 bg-white"}`} />
                      <div className="flex-1">
                        <input value={t.text} onChange={(ev) => updateTodo(t.id, { text: ev.target.value })} className={`${t.done ? "line-through text-slate-400" : "text-slate-800"} w-full bg-transparent font-medium outline-none`} />
                        <input value={t.category} onChange={(ev) => updateTodo(t.id, { category: ev.target.value })} className="w-full bg-transparent text-xs text-slate-500 mt-1 outline-none" />
                      </div>
                      <button onClick={() => deleteTodo(t.id)} className="text-xs text-slate-500">删除</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );

  const renderFocusTab = () => (
    <div className="space-y-5">
      <Panel title="⏳ 专注计时">
        <div className={`rounded-[28px] bg-gradient-to-r ${theme.hero} p-6 border ${theme.line} mb-4`}>
          <div className="text-6xl font-bold text-center mb-6">{focusDisplay}</div>
          <div className="grid md:grid-cols-3 gap-3 mb-4">
            {[25, 45, 60].map((m) => (
              <button key={m} onClick={() => { setFocusMinutes(m); setFocusLeft(m * 60); setFocusRunning(false); }} className={`rounded-2xl border px-4 py-3 ${focusMinutes === m ? "bg-slate-900 text-white border-slate-900" : "bg-white border-slate-200"}`}>{m} 分钟</button>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <button onClick={() => setFocusRunning((v) => !v)} className="rounded-2xl bg-slate-900 text-white py-3 font-medium">{focusRunning ? "暂停" : "开始专注"}</button>
            <button onClick={() => { setFocusRunning(false); setFocusLeft(focusMinutes * 60); }} className="rounded-2xl border border-slate-200 bg-white py-3 font-medium">重置</button>
          </div>
        </div>
      </Panel>

      <Panel title="✅ 待办管理">
        <div className="grid md:grid-cols-3 gap-3 mb-4">
          <input type="date" value={newTodo.date} onChange={(e) => setNewTodo({ ...newTodo, date: e.target.value })} className="rounded-2xl border border-slate-200 px-3 py-2 bg-white" />
          <input value={newTodo.category} onChange={(e) => setNewTodo({ ...newTodo, category: e.target.value })} placeholder="分类" className="rounded-2xl border border-slate-200 px-3 py-2 bg-white" />
          <input value={newTodo.text} onChange={(e) => setNewTodo({ ...newTodo, text: e.target.value })} placeholder="待办内容" className="rounded-2xl border border-slate-200 px-3 py-2 bg-white" />
        </div>
        <button onClick={addTodo} className="w-full rounded-2xl bg-slate-900 text-white py-3 font-medium">添加待办</button>
        <div className="mt-4 space-y-3">
          {todos.map((t) => (
            <div key={t.id} className="rounded-2xl border border-slate-200 p-3 flex items-start gap-3 bg-white">
              <button onClick={() => toggleTodo(t.id)} className={`mt-1 h-5 w-5 rounded-full border ${t.done ? "bg-green-500 border-green-500" : "border-slate-300 bg-white"}`} />
              <div className="flex-1">
                <input value={t.text} onChange={(e) => updateTodo(t.id, { text: e.target.value })} className={`${t.done ? "line-through text-slate-400" : "text-slate-800"} w-full bg-transparent font-medium outline-none`} />
                <div className="text-xs text-slate-500 mt-1">{t.date} · {t.category}</div>
              </div>
              <button onClick={() => deleteTodo(t.id)} className="text-xs text-slate-500">删除</button>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );

  const renderStatsTab = () => (
    <div className="space-y-5">
      <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard title="本周工时" value={`${totals.hours.toFixed(1)}h`} sub={`${totals.totalShifts} 个班次`} tone="bg-sky-100" />
        <StatCard title="税前工资" value={money(totals.grossPay)} sub="本周估算" tone="bg-blue-100" />
        <StatCard title="税后工资" value={money(totals.netPay)} sub={`税率 ${(monthlyTaxRate * 100).toFixed(0)}%`} tone="bg-amber-100" />
        <StatCard title="PR累计" value={`${prProgress.current.toFixed(1)}h`} sub={`还差 ${prProgress.remaining.toFixed(1)}h`} tone="bg-lime-100" />
        <StatCard title="周目标" value={`${weeklyProgress.pct.toFixed(0)}%`} sub={`还差 ${weeklyProgress.remaining.toFixed(1)}h`} tone="bg-sky-100" />
      </div>

      <Panel title="📅 月度统计（独立视图）">
        <div className="flex items-center justify-between mb-4">
          <div className="text-3xl font-bold">{currentMonth.replace("-", ".")}</div>
          <div className="flex gap-2">
            <button onClick={() => { const { y, m } = parseMonthDate(currentMonth); const prev = new Date(y, m - 2, 1); setCurrentMonth(`${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`); }} className="rounded-2xl border border-slate-200 px-3 py-2 bg-white">上月</button>
            <button onClick={() => { const { y, m } = parseMonthDate(currentMonth); const next = new Date(y, m, 1); setCurrentMonth(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`); }} className="rounded-2xl border border-slate-200 px-3 py-2 bg-white">下月</button>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <StatCard title="月工时" value={`${monthStats.hours.toFixed(1)}h`} sub="本月累计" tone="bg-sky-100" />
          <StatCard title="月税前" value={money(monthStats.grossPay)} sub={`${monthStats.shifts} 个班次`} tone="bg-blue-100" />
          <StatCard title="月税后" value={money(monthStats.netPay)} sub={`待办 ${monthStats.doneCount}/${monthStats.todoCount}`} tone="bg-lime-100" />
        </div>
      </Panel>

      <Panel title="🗓 年度统计（按月清晰展开）">
        <div className="flex items-center gap-3 mb-4">
          <input type="number" value={yearView} onChange={(e) => setYearView(e.target.value)} className="rounded-2xl border border-slate-200 px-3 py-2 bg-white w-36" />
          <div className="text-sm text-slate-500">每个月单独一张卡，不再显示成周视图</div>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {yearStats.map((m) => (
            <div key={m.key} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-xl font-bold">{m.label}</div>
              <div className="text-sm text-slate-500 mt-2">工时：{m.hours.toFixed(1)}h</div>
              <div className="text-sm text-slate-500">税前：{money(m.grossPay)}</div>
              <div className="text-sm text-slate-500">税后：{money(m.netPay)}</div>
              <div className="text-sm text-slate-500">班次：{m.shifts}</div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );

  const renderMyTab = () => (
    <div className="space-y-5">
      <Panel title="⚙️ 我的设置">
        <div className="grid md:grid-cols-2 gap-3 mb-4">
          <label><div className="text-sm text-slate-500 mb-1">周目标工时</div><input type="number" value={targetWeeklyHours} onChange={(e) => setTargetWeeklyHours(Number(e.target.value))} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white" /></label>
          <label><div className="text-sm text-slate-500 mb-1">税率</div><input type="number" step="0.01" value={monthlyTaxRate} onChange={(e) => setMonthlyTaxRate(Number(e.target.value))} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white" /></label>
          <label><div className="text-sm text-slate-500 mb-1">PR 已累计工时</div><input type="number" value={prAccumulatedHours} onChange={(e) => setPrAccumulatedHours(Number(e.target.value))} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white" /></label>
          <label><div className="text-sm text-slate-500 mb-1">PR 目标工时</div><input type="number" value={prTargetHours} onChange={(e) => setPrTargetHours(Number(e.target.value))} className="w-full rounded-2xl border border-slate-200 px-3 py-2 bg-white" /></label>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          {Object.entries(themes).map(([id, t]) => (
            <NavButton key={id} active={themeId === id} onClick={() => setThemeId(id)}>{t.name}</NavButton>
          ))}
          <label className="rounded-2xl px-4 py-3 text-sm font-medium border bg-white/80 text-slate-700 border-slate-200 cursor-pointer">
            上传壁纸
            <input type="file" accept="image/*" onChange={handleWallpaperUpload} className="hidden" />
          </label>
          {customWallpaper && <button onClick={() => setCustomWallpaper(null)} className="rounded-2xl px-4 py-3 text-sm font-medium border bg-white/80 text-slate-700 border-slate-200">清除壁纸</button>}
        </div>
      </Panel>

      <Panel title="💼 工作管理">
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mb-4">
          {jobs.map((job) => (
            <div key={job.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="font-semibold text-lg">{job.name}</div>
              <div className="text-sm text-slate-500 mt-2">{job.location}</div>
              <div className="text-sm text-slate-500">{money(job.rate)}/h</div>
              <button onClick={() => deleteJob(job.id)} className="text-xs text-slate-500 mt-3">删除</button>
            </div>
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          <input value={newJob.name} onChange={(e) => setNewJob({ ...newJob, name: e.target.value })} placeholder="工作名称" className="rounded-2xl border border-slate-200 px-3 py-2 bg-white" />
          <input value={newJob.location} onChange={(e) => setNewJob({ ...newJob, location: e.target.value })} placeholder="默认地点" className="rounded-2xl border border-slate-200 px-3 py-2 bg-white" />
          <input type="number" step="0.1" value={newJob.rate} onChange={(e) => setNewJob({ ...newJob, rate: e.target.value })} placeholder="时薪" className="rounded-2xl border border-slate-200 px-3 py-2 bg-white" />
        </div>
        <button onClick={addJob} className="mt-4 w-full rounded-2xl bg-slate-900 text-white py-3 font-medium">添加工作</button>
      </Panel>
    </div>
  );

  return (
    <div className={`min-h-screen ${theme.page} p-4 md:p-6 text-slate-800`} style={pageStyle}>
      <div className="max-w-7xl mx-auto space-y-5 pb-24">
        <div className={`rounded-[30px] ${theme.card} ${theme.line} border shadow-sm p-5`}>
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
            <div>
              <div className="text-sm text-slate-500">日程 / 待办 / 班次 / 统计 / 我的</div>
              <h1 className="text-4xl font-bold mt-1">☁️🫧 智能工时与工资追踪</h1>
              <p className="text-slate-500 mt-2">天蓝最终版，保留之前确认的所有功能：整段排班识别、壁纸、月年统计、日程待办、所有图标可点可改可删。</p>
            </div>
            <div className={`rounded-[24px] bg-gradient-to-r ${theme.hero} border ${theme.line} p-4 min-w-[280px]`}>
              <div className="text-sm text-slate-500">本周快速总览</div>
              <div className="text-3xl font-bold mt-2">{totals.hours.toFixed(1)}h · {money(totals.netPay)}</div>
              <div className="text-sm text-slate-500 mt-2">PR 当前累计 {prProgress.current.toFixed(1)}h</div>
            </div>
          </div>
        </div>

        <div className={`rounded-[28px] ${theme.card} ${theme.line} border shadow-sm p-4`}>
          <div className="flex flex-wrap gap-2 items-center">
            <NavButton active={topTab === "schedule"} onClick={() => setTopTab("schedule")}>日程</NavButton>
            <NavButton active={topTab === "todo"} onClick={() => setTopTab("todo")}>待办</NavButton>
          </div>
        </div>

        {topTab === "schedule" ? (
          bottomTab === "plan" ? renderPlanTab() :
          bottomTab === "view" ? renderViewTab() :
          bottomTab === "focus" ? renderFocusTab() :
          bottomTab === "stats" ? renderStatsTab() :
          renderMyTab()
        ) : (
          <div className="space-y-5">{renderFocusTab()}</div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t border-slate-200 px-3 py-2">
        <div className="max-w-5xl mx-auto grid grid-cols-5 gap-2">
          {[
            ["plan", "🌷", "计划"],
            ["view", "🍄", "视图"],
            ["focus", "🪴", "专注"],
            ["stats", "🌞", "统计"],
            ["my", "🐰", "我的"],
          ].map(([id, icon, label]) => (
            <button key={id} onClick={() => setBottomTab(id)} className={`rounded-2xl py-3 text-center ${bottomTab === id ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>
              <div className="text-lg">{icon}</div>
              <div className="text-xs mt-1">{label}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
