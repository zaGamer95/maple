import { useMemo, useState } from 'react';
import sundayData from '../data/sundays.json';
import { todayKst } from '../lib/format';

type Benefit = { cat: string; title: string; detail?: string };
type Sunday = { date: string; noticeId: number; special: boolean; benefits: Benefit[] };

const SUNDAYS = (sundayData as Sunday[]).slice().sort((a, b) => b.date.localeCompare(a.date));
const CATS = [...new Set(SUNDAYS.flatMap((s) => s.benefits.map((b) => b.cat)))];

/** 자주 나오는 혜택: 혜택 제목에 들어가는 문구로 찾는다 */
const KEY_BENEFITS = [
  { label: '미라클 타임 (잠재 등급 상승 2배)', match: '미라클 타임' },
  { label: '샤이닝 스타포스 (비용 30%↓·파괴 30%↓)', match: '샤이닝 스타포스' },
  { label: '스타포스 파괴 30%↓ (일반 썬데이)', match: '21성 이하 스타포스 파괴' },
  { label: '주문의 흔적 50% 할인', match: '주문의 흔적' },
  { label: '어빌리티 명성치 50% 할인', match: '어빌리티 재설정' },
  { label: '트레저 헌터 경험치 3배', match: '트레저 헌터 경험치' },
  { label: '룬 경험치 +100%', match: '룬 경험치 버프' },
  { label: '몬스터파크 경험치 +250%', match: '몬스터파크' },
  { label: '솔 에르다 2배', match: '솔 에르다 2배' },
  { label: '몬스터 컬렉션 (등록 확률·의문의 모몽)', match: '신규 몬스터 등록' },
];

const noticeUrl = (id: number) => `https://maplestory.nexon.com/News/Event/${id}`;
const short = (d: string) => d.slice(5).replace('-', '.');
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

export default function SundayMaple() {
  const today = todayKst();
  const [cat, setCat] = useState('');

  const rows = useMemo(
    () => (cat ? SUNDAYS.filter((s) => s.benefits.some((b) => b.cat === cat)) : SUNDAYS),
    [cat],
  );

  const keyRows = KEY_BENEFITS.map((k) => {
    const dates = SUNDAYS.filter((s) => s.benefits.some((b) => b.title.includes(k.match))).map((s) => s.date);
    const past = dates.filter((d) => d <= today);
    return { ...k, dates, last: past[0] };
  });

  const oldest = SUNDAYS[SUNDAYS.length - 1]?.date;
  const newest = SUNDAYS[0]?.date;

  return (
    <section>
      <h1>썬데이 메이플</h1>
      <p className="muted">
        {short(oldest)} ~ {short(newest)} · {SUNDAYS.length}회 (스페셜 {SUNDAYS.filter((s) => s.special).length}회) ·
        메이플스토리 홈페이지 이벤트 공지 기준
      </p>

      <div className="card">
        <h2 className="small-head">주요 혜택이 나온 날</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>혜택</th>
                <th className="num">횟수</th>
                <th>날짜 (최근 순)</th>
                <th className="num">마지막 이후</th>
              </tr>
            </thead>
            <tbody>
              {keyRows.map((k) => (
                <tr key={k.label}>
                  <td>{k.label}</td>
                  <td className="num">{k.dates.length}</td>
                  <td className="note-cell">
                    {k.dates.map((d, i) => (
                      <span key={d}>
                        {i > 0 && ' · '}
                        {d > today ? <b>{short(d)} 예정</b> : short(d)}
                      </span>
                    ))}
                  </td>
                  <td className="num">{!k.last ? '-' : k.last === today ? '오늘' : `${daysBetween(k.last, today)}일`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="filters">
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="분류">
          <option value="">전체 분류</option>
          {CATS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="table-wrap">
        <table className="sunday-table">
          <thead>
            <tr>
              <th>날짜</th>
              <th>혜택</th>
              <th>공지</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.date} className={s.date >= today ? 'main-row' : undefined}>
                <td>
                  {s.date.replace(/-/g, '.')}
                  <div className="sunday-tags">
                    {s.special && <span className="badge">스페셜</span>}
                    {s.date > today && <span className="badge sell">예정</span>}
                    {s.date === today && <span className="badge sell">진행 중</span>}
                  </div>
                </td>
                <td className="note-cell">
                  <ul className="sunday-benefits">
                    {s.benefits.map((b) => (
                      <li key={b.title} className={cat && b.cat !== cat ? 'muted' : undefined}>
                        <span className="sunday-cat">{b.cat}</span>
                        {b.title}
                        {b.detail && <div className="muted small">{b.detail}</div>}
                      </li>
                    ))}
                  </ul>
                </td>
                <td>
                  <a href={noticeUrl(s.noticeId)} target="_blank" rel="noreferrer">
                    공지
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
