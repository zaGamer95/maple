import { useState } from 'react';
import contentData from '../data/expContent.json';
import { formatKoreanNumber } from '../lib/format';
import { nexon } from '../lib/nexon';

interface Dungeon {
  name: string;
  minLevel: number;
  stagePoints: number[];
  levels: { level: number; exp: number[] }[];
}
const data = contentData as unknown as {
  source: string;
  sourceUrl: string;
  epicDungeons: Dungeon[];
  epicNote: string;
  monsterPark: { extraEntryPoints: number; note: string; regions: { region: string; minLevel: number; exp: number }[] };
  vipSauna: { pointsPerHour: number; levels: { level: number; exp: number }[] };
};

/** 메이플포인트는 메소로 산다고 본다 (경험치 BM 표와 같은 기준) */
const WON_PER_POINT = 1450 / 2246;
const perTril = (points: number, exp: number, refundWon = 0) =>
  exp > 0 ? `${Math.round((points * WON_PER_POINT - refundWon) / (exp / 1e12)).toLocaleString()}원` : '-';

/** 에픽 던전 EXP 보너스 단계마다 세라자르 주화 4개 (개당 4,000만 메소, 메소 1억 = 1450원) */
const COIN_REFUND_WON = 4 * 0.4 * 1450;

/** 몬스터파크 요일 보너스 (클리어 경험치에 더한다) */
const MONPARK_DAYS = [
  { id: 'weekday', label: '평일', bonus: 0 },
  { id: 'sunday', label: '일요일', bonus: 0.5 },
  { id: 'sundaymaple', label: '썬데이 메이플 (+250%)', bonus: 3 },
];

/** 레벨표에서 해당 레벨 행 (표 범위를 넘으면 가장 가까운 행) */
function atLevel<T extends { level: number }>(rows: T[], level: number): T | undefined {
  return rows.find((r) => r.level === level) ?? (level > rows[rows.length - 1]?.level ? rows[rows.length - 1] : undefined);
}

export default function ExpContent() {
  const mainLevel = Object.values(nexon.characters).find((c) => c.name === '자그3')?.level ?? 291;
  const [level, setLevel] = useState(mainLevel);
  const [tonic, setTonic] = useState(false);
  const region = [...data.monsterPark.regions].reverse().find((r) => level >= r.minLevel);
  const sauna = atLevel(data.vipSauna.levels, level);

  return (
    <section>
      <h1>콘텐츠 경험치</h1>
      <p className="muted">
        에픽 던전·몬스터파크·VIP 사우나는 레벨·지역마다 정해진 경험치를 줘요.{' '}
        <label className="check">
          레벨
          <input
            className="cell-input"
            inputMode="numeric"
            value={level}
            onChange={(e) => setLevel(Number(e.target.value) || 0)}
          />
        </label>{' '}
        기준으로 보여요. 1조당 비용은 포인트를 메소로 산다고 본 값이에요.
      </p>

      <h2>에픽 던전 (주 1회)</h2>
      <p className="muted small">
        {data.epicNote}. 1조당 비용은 주화 판매분(단계당 4개 = 1.6억 메소)을 뺀 값이에요.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>던전</th>
              <th className="num">입장 레벨</th>
              <th className="num">0단계</th>
              <th className="num">1단계</th>
              <th className="num">2단계</th>
              <th className="num">0→1 1조당</th>
              <th className="num">1→2 1조당</th>
            </tr>
          </thead>
          <tbody>
            {data.epicDungeons.map((d) => {
              const row = level >= d.minLevel ? atLevel(d.levels, level) : undefined;
              const [p0, p1, p2] = d.stagePoints;
              return (
                <tr key={d.name}>
                  <td>{d.name}</td>
                  <td className="num">{d.minLevel}</td>
                  {row ? (
                    <>
                      <td className="num">{formatKoreanNumber(row.exp[0])}</td>
                      <td className="num">
                        {formatKoreanNumber(row.exp[1])}
                        <div className="muted small">{p1.toLocaleString()} 포인트</div>
                      </td>
                      <td className="num">
                        {formatKoreanNumber(row.exp[2])}
                        <div className="muted small">
                          +{p2.toLocaleString()} (합계 {(p1 + p2).toLocaleString()}) 포인트
                        </div>
                      </td>
                      <td className="num">{perTril(p1 - p0, row.exp[1] - row.exp[0], COIN_REFUND_WON)}</td>
                      <td className="num">{perTril(p2, row.exp[2] - row.exp[1], COIN_REFUND_WON)}</td>
                    </>
                  ) : (
                    <td className="muted" colSpan={5}>
                      입장 불가
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="detail-head">
        <h2>몬스터파크</h2>
        <label className={`toggle${tonic ? ' on' : ''}`}>
          <input type="checkbox" checked={tonic} onChange={(e) => setTonic(e.target.checked)} />
          보약 버프 +50%
        </label>
      </div>
      <p className="muted small">
        {data.monsterPark.note}. 추가 입장 1회 {data.monsterPark.extraEntryPoints} 포인트. 클리어 경험치 = 기본 × (1 + 요일 보너스
        + 보약 버프): 평일 0%, 일요일 +50%, 썬데이 메이플 "몬스터파크 클리어 경험치 250% 추가"가 있는 날 +300% (일요일 50% 포함).
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>지역</th>
              <th className="num">입장 레벨</th>
              {MONPARK_DAYS.map((d) => (
                <th key={d.id} className="num">
                  {d.label}
                  <div className="small">경험치 · 1조당</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.monsterPark.regions.map((r) => (
              <tr key={r.region} className={r === region ? 'main-row' : undefined}>
                <td>{r.region}</td>
                <td className="num">{r.minLevel}</td>
                {MONPARK_DAYS.map((d) => {
                  const exp = r.exp * (1 + d.bonus + (tonic ? 0.5 : 0));
                  return (
                    <td key={d.id} className={`num${tonic ? ' boosted' : ''}`}>
                      {formatKoreanNumber(exp)}
                      <div className="small">{perTril(data.monsterPark.extraEntryPoints, exp)}</div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>VIP 사우나</h2>
      <p className="muted">
        Lv.{level} 1시간 {sauna ? formatKoreanNumber(sauna.exp) : '-'} · {data.vipSauna.pointsPerHour.toLocaleString()} 포인트 ·
        1조당 {sauna ? perTril(data.vipSauna.pointsPerHour, sauna.exp) : '-'} (9월 2배속 모드 추가 이전 값)
      </p>
      <p className="muted small">
        출처: <a href={data.sourceUrl}>{data.source}</a>. 이후 패치로 바뀐 값은 실측으로 고쳐요.
      </p>
    </section>
  );
}
