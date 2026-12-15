import { useState } from 'react';
import season from '../data/challengersSeason.json';
import { todayKst } from '../lib/format';
import { useStore } from '../store';
import type { ChallengersEntry } from '../types';

const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
const dot = (d: string) => d.replace(/-/g, '.');
const newId = () => `c${Date.now().toString(36)}`;

/** 챌린저스 월드 시즌 준비·기록 */
export default function Challengers() {
  const today = todayKst();
  const { challengers } = useStore();
  const todos = challengers.filter((e) => e.kind === 'todo');
  const logs = challengers
    .filter((e) => e.kind === 'log')
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  const dDay = daysBetween(today, season.expectedStart);
  const started = dDay <= 0;
  const prev = season.pastSeasons[0];
  const prevWeeks = prev ? Math.round(daysBetween(prev.start, prev.end) / 7) : null;
  const end: string | null = season.end ?? null;
  const weeks = end ? Math.round(daysBetween(season.expectedStart, end) / 7) : null;
  const left = end ? daysBetween(today, end) : null;
  const doneCount = todos.filter((t) => t.done).length;

  return (
    <section>
      <h1>
        챌린저스 월드 시즌{season.season}{' '}
        {!season.seasonConfirmed && <span className="badge">공식 발표 전</span>}
      </h1>
      <p className="muted">{season.seasonNote}</p>

      <div className="card sunday-hero">
        <div className="sunday-hero-head">
          <div>
            <div className="stat-label">{started ? '시즌 진행 중' : season.seasonConfirmed ? '오픈까지' : '오픈까지 (예상)'}</div>
            <div className="sunday-hero-date">
              {started ? `${-dDay + 1}일째` : `D-${dDay}`}
              <span className="badge sell">
                {dot(season.expectedStart)} (목){season.seasonConfirmed ? ' 오픈' : ' 예상'}
              </span>
            </div>
            <div className="stat-sub">{season.expectedStartNote}</div>
          </div>
        </div>
        <ol className="chal-timeline">
          {season.keyDates.map((k) => (
            <li key={k.date + k.title} className={k.date < today ? 'past' : undefined}>
              <span className="chal-date">
                {dot(k.date)}
                {!k.confirmed && <span className="muted small"> 예상</span>}
              </span>
              <span>
                <b>{k.title}</b>
                <span className="muted"> · D{k.date >= today ? `-${daysBetween(today, k.date)}` : `+${daysBetween(k.date, today)}`}</span>
                <div className="muted small">{k.detail}</div>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="stats">
        <Stat label="준비 체크리스트" value={`${doneCount} / ${todos.length}`} sub="아래에서 추가·체크" />
        {prev && (
          <Stat
            label={`지난 시즌${prev.season} 기간`}
            value={`${prevWeeks}주`}
            sub={`${dot(prev.start)} ~ ${dot(prev.end)}`}
          />
        )}
        {end && (
          <Stat
            label="시즌 종료"
            value={left != null && left > 0 ? `D-${left}` : '종료'}
            sub={`${dot(end)} 점검 전 · 총 ${weeks}주`}
          />
        )}
        <Stat label="시즌 기록" value={`${logs.length}건`} sub={logs[0] ? `마지막 ${dot(logs[0].date ?? '')}` : '시즌 시작 후 기록'} />
      </div>

      {season.highlights?.length > 0 && (
        <div className="card">
          <h2 className="small-head">
            시즌{season.season} 주요 사항{' '}
            <a href={season.noticeUrl} target="_blank" rel="noreferrer" className="small">
              테스트월드 패치노트 ↗
            </a>
          </h2>
          <ul className="chal-notes">
            {season.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="columns">
        <div className="card">
          <h2 className="small-head">준비 체크리스트</h2>
          <TodoList todos={todos} />
        </div>
        <div className="card">
          <h2 className="small-head">지난 시즌 참고</h2>
          {season.pastSeasons.map((p) => (
            <div key={p.season}>
              <b>시즌{p.season}</b>{' '}
              <span className="muted">
                {dot(p.start)} ~ {dot(p.end)}
              </span>{' '}
              <a href={p.noticeUrl} target="_blank" rel="noreferrer" className="small">
                공지 ↗
              </a>
              <ul className="chal-notes">
                {p.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 className="small-head">시즌 기록</h2>
        <p className="muted small">레벨·티어·보스·드롭 같은 진행 상황을 날짜별로 남겨요.</p>
        <LogForm />
        {logs.length > 0 ? (
          <ul className="chal-log">
            {logs.map((l) => (
              <LogItem key={l.id} entry={l} />
            ))}
          </ul>
        ) : (
          <p className="muted">아직 기록이 없어요.</p>
        )}
      </div>
    </section>
  );
}

function TodoList({ todos }: { todos: ChallengersEntry[] }) {
  const { addChallengers, updateChallengers } = useStore();
  const [text, setText] = useState('');
  const add = () => {
    if (!text.trim()) return;
    addChallengers({ id: newId(), kind: 'todo', text: text.trim(), done: false });
    setText('');
  };
  return (
    <>
      <ul className="chal-todos">
        {todos.map((t) => (
          <li key={t.id} className={t.done ? 'done' : undefined}>
            <label>
              <input type="checkbox" checked={!!t.done} onChange={() => updateChallengers(t.id, { done: !t.done })} />
              <span>{t.text}</span>
            </label>
            <button className="icon-btn" onClick={() => updateChallengers(t.id, null)} aria-label="삭제">
              ✕
            </button>
          </li>
        ))}
      </ul>
      <div className="chal-add">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="할 일 추가"
        />
        <button onClick={add} disabled={!text.trim()}>
          추가
        </button>
      </div>
    </>
  );
}

function LogForm() {
  const { addChallengers } = useStore();
  const [date, setDate] = useState(todayKst());
  const [text, setText] = useState('');
  const add = () => {
    if (!text.trim() || !date) return;
    addChallengers({ id: newId(), kind: 'log', date, text: text.trim() });
    setText('');
  };
  return (
    <div className="chal-add">
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="날짜" />
      <input
        className="grow"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && add()}
        placeholder="예: 260 달성, 브론즈 티어, 하드 스우 첫 클리어"
      />
      <button onClick={add} disabled={!text.trim()}>
        기록
      </button>
    </div>
  );
}

function LogItem({ entry }: { entry: ChallengersEntry }) {
  const { updateChallengers } = useStore();
  return (
    <li>
      <span className="muted mono">{dot(entry.date ?? '')}</span>
      <span className="grow">{entry.text}</span>
      <button className="icon-btn" onClick={() => updateChallengers(entry.id, null)} aria-label="삭제">
        ✕
      </button>
    </li>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}
