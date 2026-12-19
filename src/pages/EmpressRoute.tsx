import data from '../data/empressRoute.json';

/** 챌섭 여제의 축복(여축) 30 만들기 — 버닝 시그너스 최단 루트 */
export default function EmpressRoute() {
  return (
    <section>
      <h1>여축 루트</h1>
      <p className="muted">
        {data.goal} · 조사 {data.updated.replace(/-/g, '.')}
      </p>

      <div className="stats">
        <Stat label="목표 레벨" value="150" sub="+ 고귀한 정신 6연퀘 → 여축 30" />
        <Stat label="120 이면" value="여축 24" sub="레벨 5당 1, 120 에서 상한" />
        {data.routes.map((r) => (
          <Stat key={r.id} label={`${r.title} · 150`} value={r.time150} sub={`200 까지 ${r.time200}`} />
        ))}
      </div>

      <div className="columns">
        {data.routes.map((r) => (
          <div className="card" key={r.id}>
            <h2 className="small-head">
              {r.title} <span className="muted small">150 {r.time150} · 200 {r.time200}</span>
            </h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>레벨</th>
                    <th>사냥터·컨텐츠</th>
                    <th>메모</th>
                  </tr>
                </thead>
                <tbody>
                  {r.steps.map((s) => (
                    <tr key={s.lv + s.map}>
                      <td style={{ whiteSpace: 'nowrap' }}>{s.lv}</td>
                      <td style={{ whiteSpace: 'normal' }}>{s.map}</td>
                      <td className="muted small" style={{ whiteSpace: 'normal', minWidth: 140 }}>{s.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="muted small">시간 근거: {r.basis}</p>
          </div>
        ))}
      </div>

      <div className="columns">
        <div className="card">
          <h2 className="small-head">공유 가이드 요약 (12-19)</h2>
          <ul className="chal-notes">
            {data.guide.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
          <h2 className="small-head">여제의 축복 계산</h2>
          <ul className="chal-notes">
            {data.formula.map((f) => (
              <li key={f.label}>
                <b>{f.label}</b> {f.value}
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h2 className="small-head">딸농 도착 레벨</h2>
          <p className="muted small">{data.berry.note}</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>버닝</th>
                  <th>1개</th>
                  <th>2개</th>
                  <th>3개</th>
                  <th>4개</th>
                </tr>
              </thead>
              <tbody>
                {data.berry.rows.map((r) => (
                  <tr key={r.burning}>
                    <td>{r.burning}</td>
                    {[0, 1, 2, 3].map((i) => (
                      <td key={i}>{r.levels[i] ?? '–'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="columns">
        <div className="card">
          <h2 className="small-head">버닝·딸농 조건 (12-17 업데이트)</h2>
          <ul className="chal-notes">
            {data.burning.map((b) => (
              <li key={b.name}>
                <b>{b.name}</b> {b.detail}
              </li>
            ))}
            <li>{data.hyperMax}</li>
          </ul>
        </div>
        <div className="card">
          <h2 className="small-head">아직 확인 못 한 것</h2>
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

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-sub">{sub}</div>
    </div>
  );
}
