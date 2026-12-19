import { useEffect, useMemo, useState } from 'react';
import data from '../data/craftRoute.json';

type Prices = Record<string, number | null>;
type Crafts = Record<string, number>;
const STORAGE_KEY = 'maple:craftRoute:prices:v1';
const recipes = data.recipes as Record<string, Record<string, number>>;

function loadPrices(): Prices {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

const fmtMeso = (n: number) =>
  n >= 1e8 ? `${(n / 1e8).toFixed(2)}억` : n >= 1e4 ? `${Math.round(n / 1e4).toLocaleString()}만` : n.toLocaleString();

/** 루트별 재료 총량 */
function totals(crafts: Crafts): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [recipe, n] of Object.entries(crafts))
    for (const [mat, q] of Object.entries(recipes[recipe] ?? {})) out[mat] = (out[mat] ?? 0) + q * n;
  return out;
}

/** 장비제작 명장 루트 + 재료 시세 계산 */
export default function CraftRoute() {
  const [prices, setPrices] = useState<Prices>(loadPrices);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prices));
    } catch {
      /* 저장 실패는 무시 */
    }
  }, [prices]);

  const routes = useMemo(
    () =>
      data.routes.map((r) => {
        const t = totals(r.crafts as Crafts);
        let cost = data.fee;
        let missing = 0;
        for (const [mat, q] of Object.entries(t)) {
          const p = prices[mat];
          if (p == null) missing++;
          else cost += p * q;
        }
        return { ...r, t, cost, missing };
      }),
    [prices],
  );
  const filled = data.materials.filter((m) => prices[m.id] != null).length;

  return (
    <section>
      <h1>장비 명장 루트</h1>
      <p className="muted">
        {data.summary} · 조사 {data.updated.replace(/-/g, '.')}
      </p>

      <div className="stats">
        {routes.map((r) => (
          <div className="stat" key={r.id}>
            <div className="stat-label">{r.title}</div>
            <div className="stat-value">{r.missing ? `${fmtMeso(r.cost)}+` : fmtMeso(r.cost)}</div>
            <div className="stat-sub">
              {r.missing ? `시세 ${r.missing}개 빠짐 · ` : ''}피로도 {r.fatigue} · {r.days}
            </div>
          </div>
        ))}
      </div>
      <p className="muted small">{data.estimate}</p>

      <div className="card">
        <h2 className="small-head">
          재료 시세 (개당 메소) <span className="muted small">{filled} / {data.materials.length} 입력 · 이 브라우저에 저장</span>
        </h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>재료</th>
                <th>개당 시세</th>
                {routes.map((r) => (
                  <th key={r.id}>{r.id} 수량</th>
                ))}
                <th>수급처</th>
              </tr>
            </thead>
            <tbody>
              {data.materials.map((m) => (
                <tr key={m.id}>
                  <td>{m.name}</td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      style={{ width: 110 }}
                      value={prices[m.id] ?? ''}
                      placeholder="메소"
                      onChange={(e) =>
                        setPrices((p) => ({ ...p, [m.id]: e.target.value === '' ? null : Number(e.target.value) }))
                      }
                    />
                  </td>
                  {routes.map((r) => (
                    <td key={r.id}>{r.t[m.id] ?? '–'}</td>
                  ))}
                  <td className="muted small" style={{ whiteSpace: 'normal', minWidth: 160 }}>
                    {m.src}
                  </td>
                </tr>
              ))}
              <tr>
                <td>수강료</td>
                <td colSpan={1 + routes.length}>{fmtMeso(data.fee)} (모든 루트 공통)</td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="columns">
        {routes.map((r) => (
          <div className="card" key={r.id}>
            <h2 className="small-head">{r.title}</h2>
            <ul className="chal-notes">
              {Object.entries(r.crafts).map(([k, n]) => (
                <li key={k}>
                  {CRAFT_NAME[k] ?? k} × {n}
                </li>
              ))}
              <li className="muted">{r.note}</li>
            </ul>
          </div>
        ))}
      </div>

      <div className="columns">
        <div className="card">
          <h2 className="small-head">레벨별 숙련도·제작 횟수</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>구간</th>
                  <th>숙련도</th>
                  <th>수강료</th>
                  <th>제작물</th>
                  <th>횟수</th>
                </tr>
              </thead>
              <tbody>
                {data.levels.map((l) => (
                  <tr key={l.lv}>
                    <td style={{ whiteSpace: 'nowrap' }}>{l.lv}</td>
                    <td>{l.exp.toLocaleString()}</td>
                    <td>{l.fee}</td>
                    <td style={{ whiteSpace: 'normal' }}>{l.item}</td>
                    <td>{l.n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted small">{data.learn}</p>
        </div>
        <div className="card">
          <h2 className="small-head">추천·주의</h2>
          <ul className="chal-notes">
            {data.advice.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <h2 className="small-head">확인 못 한 것</h2>
          <ul className="chal-notes">
            {data.unverified.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
          <h2 className="small-head">출처</h2>
          <ul className="chal-notes">
            {data.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const CRAFT_NAME: Record<string, string> = {
  arrow1: '좋은 화살 (은괴·오팔)',
  arrow2: '강한 화살 (아다만티움·청동)',
  arrow3: '날카로운 화살 (다이아몬드·아쿠아마린)',
  shoe: '120제 타임리스 신발',
  whetstone: '마법의 숫돌',
};
