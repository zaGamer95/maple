import { Link } from 'react-router-dom';
import data from '../data/hoyoung.json';
import nexon from '../data/nexon.json';

type Hexa = { name: string; level: number; kind: string }[];
const hexa = ((data as { hexa?: Hexa }).hexa ?? []) as Hexa;

/** 챌섭 호영 (도술과고기) 딜 분석 */
export default function Hoyoung() {
  const ch = (nexon.characters as Record<string, { level?: number; combatPower?: number; world?: string }>)[data.character];
  const m = data.measurements[data.measurements.length - 1];
  const prev = data.measurements.length > 1 ? data.measurements[data.measurements.length - 2] : null;
  const prevOf = (name: string) => prev?.skills.find((x) => x.name === name);
  const ref = data.reference!;
  const max = Math.max(...m.skills.map((s) => s.share));

  return (
    <section>
      <h1>호영 · {data.character}</h1>
      <p className="muted">
        챌린저스 월드 시즌5 캐릭터 · <Link to={`/characters/${encodeURIComponent(data.character)}`}>장비·스탯 보기</Link>
      </p>

      <div className="stats">
        <Stat label="레벨" value={ch?.level ? `Lv.${ch.level}` : '-'} sub={ch?.world ?? ''} />
        <Stat label="전투력" value={ch?.combatPower ? `${(ch.combatPower / 1e4).toLocaleString()}만` : '-'} sub="NEXON API 최신" />
        <Stat label={`전분 ${m.label}`} value={m.total} sub={`초당 ${m.dps} · ${m.date.replace(/-/g, '.')}`} />
        <Stat label="이지 칼로스 HP" value="약 238조" sub="1페 63.1조 + 2페 175.2조 (나무위키)" />
      </div>

      <div className="card">
        <h2 className="small-head">딜사이클·동선 진단 (가능성 높은 순)</h2>
        <ol className="chal-notes">
          {data.diagnosis.map((d) => (
            <li key={d.title}>
              <b>{d.title}</b>
              <div className="muted small">{d.body}</div>
            </li>
          ))}
        </ol>
      </div>

      {data.burst && (
        <div className="card">
          <h2 className="small-head">
            {data.burst.label} <span className="muted small">{data.burst.total}</span>
          </h2>
          <p className="muted small">순서: {data.burst.order}</p>
          <ul className="chal-notes">
            {data.burst.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      )}

      {data.practiceBuffs && (
        <div className="card">
          <h2 className="small-head">{data.practiceBuffs.title}</h2>
          <p className="muted small">{data.practiceBuffs.assumptions}</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>버프</th>
                  <th>효과</th>
                  <th>계산 (실전 대비)</th>
                </tr>
              </thead>
              <tbody>
                {data.practiceBuffs.rows.map((r) => (
                  <tr key={r.buff}>
                    <td>{r.buff}</td>
                    <td style={{ whiteSpace: 'normal' }}>{r.effect}</td>
                    <td style={{ whiteSpace: 'normal' }}>{r.calc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small">{data.practiceBuffs.check}</p>
          <ul className="chal-notes">
            {data.practiceBuffs.prediction.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      )}

      {prev && (
        <div className="card">
          <h2 className="small-head">
            {prev.label} → {m.label}
          </h2>
          <ul className="chal-notes">
            {data.runNote.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="card">
        <h2 className="small-head">시퀀스 점검</h2>
        <p className="muted small">{data.sequence.note}</p>
        {data.sequence.rows.map((r) => (
          <p key={r.name}>
            <b>{r.name}</b> {r.skills.join(' → ')}
          </p>
        ))}
        <ul className="chal-notes">
          {data.sequence.verdict.map((v) => (
            <li key={v}>{v}</li>
          ))}
        </ul>
      </div>

      {hexa.length > 0 && (
        <div className="card">
          <h2 className="small-head">HEXA 코어 (NEXON API)</h2>
          <p className="muted small">{data.specNote}</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>코어</th>
                  <th>종류</th>
                  <th>레벨</th>
                </tr>
              </thead>
              <tbody>
                {hexa.map((h) => (
                  <tr key={h.name}>
                    <td>{h.name}</td>
                    <td className="muted">{h.kind}</td>
                    <td>{h.level}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="small-head">
          내 전분 ({m.label}, {m.date.replace(/-/g, '.')}) <span className="muted small">{m.note}</span>
        </h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>스킬</th>
                <th>누적</th>
                <th style={{ minWidth: 160 }}>점유율</th>
                <th>참고: 극딜 40초</th>
                <th>사용</th>
                <th>타수</th>
                {prev && <th>직전 대비 타수</th>}
              </tr>
            </thead>
            <tbody>
              {m.skills.map((s) => (
                <tr key={s.name}>
                  <td>{s.name}</td>
                  <td>{s.damage}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div
                        style={{
                          height: 8,
                          width: `${(s.share / max) * 100}px`,
                          background: 'var(--accent, #f08c2e)',
                          borderRadius: 4,
                        }}
                      />
                      {s.share.toFixed(2)}%
                    </div>
                  </td>
                  <td className="muted">{(ref.shares as Record<string, string>)[s.name] ?? ''}</td>
                  <td>{s.uses.toLocaleString()}</td>
                  <td>{s.hits.toLocaleString()}</td>
                  {prev && (
                    <td className="muted">
                      {(() => {
                        const p = prevOf(s.name);
                        if (!p) return '';
                        const dh = s.hits - p.hits;
                        return `${dh > 0 ? '+' : ''}${dh.toLocaleString()}`;
                      })()}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted small">
          참고 열: {ref.label}. {ref.note}
        </p>
      </div>

      <div className="columns">
        <div className="card">
          <h2 className="small-head">타당 데미지 비율 (금고봉 1타 = 1)</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>스킬</th>
                  <th>패치 후 표본</th>
                  <th>나</th>
                </tr>
              </thead>
              <tbody>
                {ref.perHit.map((p) => (
                  <tr key={p.skill}>
                    <td>{p.skill}</td>
                    <td>{p.ref}</td>
                    <td style={p.bad ? { color: 'var(--danger, #d33)', fontWeight: 600 } : undefined}>{p.mine}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted small">스펙 차이를 지우려고 금고봉 1타 데미지로 나눈 값. 분신부가 표본의 약 1/3.5</p>
        </div>
        <div className="card">
          <h2 className="small-head">20분 기대 사용 횟수 vs 나</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>스킬</th>
                  <th>기대</th>
                  <th>나</th>
                </tr>
              </thead>
              <tbody>
                {data.expected.map((e) => (
                  <tr key={e.skill}>
                    <td style={{ whiteSpace: 'normal' }}>{e.skill}</td>
                    <td style={{ whiteSpace: 'normal' }}>{e.expect}</td>
                    <td style={{ whiteSpace: 'normal' }}>
                      {e.ok === true ? '✓ ' : e.ok === false ? '✗ ' : ''}
                      {e.mine}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="columns">
        <div className="card">
          <h2 className="small-head">권장 딜사이클 (선난신, 2026-09-17 패치 후)</h2>
          <ul className="chal-notes">
            {data.cycle.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <h2 className="small-head">이지 칼로스</h2>
          <ul className="chal-notes">
            {data.kalos.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
        </div>
        <div className="card">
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
