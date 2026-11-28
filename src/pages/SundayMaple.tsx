import { useMemo, useState } from 'react';
import sundayData from '../data/sundays.json';
import { todayKst } from '../lib/format';

type Benefit = { cat: string; title: string; detail?: string };
type Sunday = { date: string; noticeId: number; special: boolean; benefits: Benefit[] };

/** 최근 순 */
const SUNDAYS = (sundayData as Sunday[]).slice().sort((a, b) => b.date.localeCompare(a.date));
const CATS = [...new Set(SUNDAYS.flatMap((s) => s.benefits.map((b) => b.cat)))];

/** 자주 나오는 혜택: 혜택 제목에 들어가는 문구로 찾는다 */
const KEY_BENEFITS = [
  { label: '미라클 타임', sub: '잠재 등급 상승 2배', match: '미라클 타임' },
  { label: '샤이닝 스타포스', sub: '비용 30%↓·파괴 30%↓', match: '샤이닝 스타포스' },
  { label: '스타포스 파괴 30%↓', sub: '일반 썬데이', match: '21성 이하 스타포스 파괴' },
  { label: '주문의 흔적 50%', sub: '강화 비용 할인', match: '주문의 흔적' },
  { label: '어빌리티 50%', sub: '명성치 할인', match: '어빌리티 재설정' },
  { label: '트레저 헌터 3배', sub: '경험치', match: '트레저 헌터 경험치' },
  { label: '룬 경험치 +100%', sub: '일반 룬 3배', match: '룬 경험치 버프' },
  { label: '몬스터파크 +250%', sub: '클리어 경험치', match: '몬스터파크' },
  { label: '솔 에르다 2배', sub: '사냥 획득', match: '솔 에르다 2배' },
  { label: '몬스터 컬렉션', sub: '등록 확률·모몽', match: '신규 몬스터 등록' },
  { label: 'HEXA 스탯', sub: '강화 확률 20%↑', match: 'HEXA' },
  { label: '위대한 소울', sub: '1% → 5%', match: '위대한 소울' },
];

const noticeUrl = (id: number) => `https://maplestory.nexon.com/News/Event/${id}`;
const short = (d: string) => `${Number(d.slice(5, 7))}.${Number(d.slice(8, 10))}`;
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
const has = (s: Sunday, match: string) => s.benefits.some((b) => b.title.includes(match));

/** 다음 썬데이 공지: 이번 주(또는 다음) 금요일 오전 10시 KST */
function nextNoticeText(today: string) {
  const dow = new Date(`${today}T00:00:00Z`).getUTCDay(); // 0=일
  const toFri = (5 - dow + 7) % 7;
  const fri = new Date(Date.parse(`${today}T00:00:00Z`) + toFri * 86_400_000).toISOString().slice(0, 10);
  return `${short(fri)} (금) 오전 10시 공지 예정`;
}

export default function SundayMaple() {
  const today = todayKst();
  const [cat, setCat] = useState('');

  const current = SUNDAYS.find((s) => s.date >= today && daysBetween(today, s.date) <= 6);
  const past = useMemo(() => SUNDAYS.filter((s) => s.date < today), [today]);
  const listed = useMemo(
    () => (cat ? past.filter((s) => s.benefits.some((b) => b.cat === cat)) : past),
    [cat, past],
  );

  const lastOf = (match: string) => SUNDAYS.find((s) => s.date <= today && has(s, match))?.date;
  const countOf = (match: string) => SUNDAYS.filter((s) => has(s, match)).length;
  const miracle = lastOf('미라클 타임');
  const shining = lastOf('샤이닝 스타포스');
  const specials = SUNDAYS.filter((s) => s.special && s.date <= today).map((s) => s.date);
  const gaps = specials.slice(0, -1).map((d, i) => daysBetween(specials[i + 1], d) / 7);
  const avgGap = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : null;
  const weeksSinceSpecial = specials[0] ? Math.floor(daysBetween(specials[0], today) / 7) : null;

  const chrono = SUNDAYS.slice().reverse();
  const heatRows = KEY_BENEFITS.filter((k) => SUNDAYS.some((s) => has(s, k.match)));

  return (
    <section>
      <h1>썬데이 메이플</h1>
      <p className="muted">
        {short(chrono[0].date)} ~ {short(SUNDAYS[0].date)} · {SUNDAYS.length}회 기록 · 매주 금요일 오전 10시 공지 후 자동
        갱신 · 메이플스토리 홈페이지 공지 기준
      </p>

      {current ? (
        <div className={`card sunday-hero${current.special ? ' special' : ''}`}>
          <div className="sunday-hero-head">
            <div>
              <div className="stat-label">{current.date === today ? '오늘의 썬데이' : '이번 주 썬데이'}</div>
              <div className="sunday-hero-date">
                {current.date.replace(/-/g, '.')} (일)
                {current.special && <span className="badge">스페셜</span>}
                <span className="badge sell">
                  {current.date === today ? '진행 중 · 오후 11시 59분까지' : `D-${daysBetween(today, current.date)}`}
                </span>
              </div>
            </div>
            <a href={noticeUrl(current.noticeId)} target="_blank" rel="noreferrer">
              공식 공지 ↗
            </a>
          </div>
          <div className="sunday-tiles">
            {current.benefits.map((b) => (
              <div key={b.title} className="sunday-tile">
                <div className="sunday-cat">{b.cat}</div>
                <div className="sunday-tile-title">{b.title}</div>
                {b.detail && <div className="stat-sub">{b.detail}</div>}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card sunday-hero">
          <div className="stat-label">이번 주 썬데이</div>
          <div className="sunday-hero-date">아직 공지 전</div>
          <div className="stat-sub">{nextNoticeText(today)}</div>
        </div>
      )}

      <div className="stats">
        <Stat
          label="마지막 미라클 타임"
          value={miracle ? `${daysBetween(miracle, today)}일 전` : '-'}
          sub={miracle && `${short(miracle)} · 기록 ${countOf('미라클 타임')}회`}
        />
        <Stat
          label="마지막 샤이닝 스타포스"
          value={shining ? `${daysBetween(shining, today)}일 전` : '-'}
          sub={shining && `${short(shining)} · 기록 ${countOf('샤이닝 스타포스')}회`}
        />
        <Stat
          label="스페셜 썬데이 간격"
          value={avgGap ? `평균 ${avgGap.toFixed(1)}주` : '-'}
          sub={gaps.length > 0 && `최근부터 ${gaps.map((g) => `${g}주`).join(' · ')}`}
        />
        <Stat
          label="마지막 스페셜 이후"
          value={weeksSinceSpecial === null ? '-' : `${weeksSinceSpecial}주`}
          sub={specials[0] && `${short(specials[0])} 스페셜`}
        />
      </div>

      <div className="card">
        <h2 className="small-head">혜택 달력</h2>
        <p className="muted small">칸에 마우스를 올리면 그날 혜택이 보여요 · ★ 스페셜 썬데이</p>
        <div className="table-wrap">
          <table className="sunday-heat">
            <thead>
              <tr>
                <th />
                {chrono.map((s) => (
                  <th key={s.date} className={`center${s.date === today ? ' today' : ''}`}>
                    <div className="heat-star">{s.special ? '★' : ' '}</div>
                    {short(s.date)}
                  </th>
                ))}
                <th className="num">횟수</th>
              </tr>
            </thead>
            <tbody>
              {heatRows.map((k) => (
                <tr key={k.label}>
                  <td className="heat-label">
                    {k.label}
                    <div className="muted small">{k.sub}</div>
                  </td>
                  {chrono.map((s) => {
                    const hit = s.benefits.find((b) => b.title.includes(k.match));
                    return (
                      <td key={s.date} className={`center heat-cell${s.date === today ? ' today' : ''}`}>
                        <span
                          className={`heat-dot${hit ? ' on' : ''}`}
                          title={`${s.date.replace(/-/g, '.')} · ${hit ? hit.title : '없음'}`}
                        />
                      </td>
                    );
                  })}
                  <td className="num">{countOf(k.match)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="sunday-list-head">
        <h2 className="small-head">지난 썬데이</h2>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="분류">
          <option value="">전체 분류</option>
          {CATS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="sunday-cards">
        {listed.map((s) => (
          <div key={s.date} className={`card sunday-card${s.special ? ' special' : ''}`}>
            <div className="sunday-card-head">
              <b>{s.date.replace(/-/g, '.')}</b>
              {s.special && <span className="badge">스페셜</span>}
              <span className="grow" />
              <a href={noticeUrl(s.noticeId)} target="_blank" rel="noreferrer" className="small">
                공지 ↗
              </a>
            </div>
            <ul className="sunday-benefits">
              {s.benefits.map((b) => (
                <li key={b.title} className={cat && b.cat !== cat ? 'dim' : undefined}>
                  <span className="sunday-cat">{b.cat}</span>
                  <span>
                    {b.title}
                    {b.detail && <div className="muted small">{b.detail}</div>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string | false }) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}
