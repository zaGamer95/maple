export type Check = 'yes' | 'partial' | 'no' | null;

export interface Character {
  id: string;
  name: string;
  jobGroup: string | null;
  job: string | null;
  unionEffect: string | null;
  linkEffect: string | null;
  /** 육성 계획 (제로백, 버닝, 유챔 후보 …) */
  plan: string | null;
  level: number | null;
  note: string | null;
  guild: string | null;
  boss: { karut: Check; stoneDesire: Check; lucidWillSlime: Check };
  unionPower: number | null;
  isMain: boolean;
  excludeFromUnion: boolean;
  /** 엘리시움이 아닌 월드 (챌린저스 등). 유니온 계산에서 뺀다 */
  world?: string | null;
  /** 딜 분석용 상세(HEXA·스킬)도 받는다 */
  detail?: boolean;
  /** 부위 → 자유 텍스트 (예: "10성 9/0") */
  equip: Record<string, string>;
}

export interface TargetSlot {
  group: string | null;
  slot: string;
  starforce: string | null;
  mainPot: string | null;
  addPot: string | null;
  flame: string | null;
  scroll: string | null;
  budget: string | null;
  note: string | null;
}

export interface TargetSetup {
  characterId: string;
  title: string;
  slots: TargetSlot[];
  note: string;
}

export interface Purchase {
  id: string;
  /** YYYY-MM-DD, 일자를 모르면 YYYY-MM */
  date: string | null;
  dateText: string;
  itemName: string;
  detail: string | null;
  /** 메소 */
  price: number | null;
  priceText: string | null;
  comment: string | null;
  characterId: string | null;
  /** 없으면 구매 */
  type?: 'buy' | 'sell';
  /** 판매 수수료율 (기본 5%) */
  feeRate?: number;
}

/** 날짜별 메모 (경험치 히스토리) */
export interface ExpNote {
  date: string;
  note: string;
}

/** 전투분석 결과 한 번 (사냥 기록) */
export interface HuntLog {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  characterId: string | null;
  map: string;
  /** 전투 시간 (초) */
  seconds: number;
  kills: number | null;
  meso: number | null;
  totalDamage: number | null;
  exp: number | null;
  /** 트레저 헌터·룬·부스터 등 */
  note: string | null;
  skills: { name: string; damage: number; share: number }[];
}

export interface PriceQuote {
  item: string;
  bundleSize: number;
  /** YYYY-MM-DD */
  date: string;
  price: number;
  /** meso: 세트 전체 메소 가격, won_per_eok: 1억 메소당 원화 */
  unit: 'meso' | 'won_per_eok';
  /** 경매장 월드 (없으면 엘리시움으로 본다) */
  world?: string;
}

export interface Todo {
  id: string;
  text: string;
  note: string | null;
  done: boolean;
}

/** scripts/fetch_nexon.mjs 가 만드는 넥슨 Open API 데이터 */
export interface NexonEquipment {
  slot: string;
  part: string;
  name: string;
  icon: string;
  /** 외형 이름·아이콘 (원래 아이템과 다를 때만) */
  shapeName?: string | null;
  shapeIcon?: string | null;
  /** 최종 옵션 합계 (API 키 → 값, 0 은 생략) */
  total?: Record<string, number>;
  /** 추가 옵션 (환생의 불꽃) */
  flame?: Record<string, number>;
  starforce: number;
  scrollUpgrade: number;
  potentialGrade: string | null;
  potential: string[];
  additionalGrade: string | null;
  additional: string[];
}

/** 지금 장착 장비의 세트 효과 (발동 중인 단계의 옵션만) */
export interface SetEffect {
  name: string;
  count: number;
  effects: string[];
}

export interface NexonCharacter {
  ocid: string;
  name: string;
  world: string;
  job: string;
  level: number;
  expRate: number | null;
  exp?: number | null;
  guild: string | null;
  /** 캐릭터 생성일 YYYY-MM-DD */
  createdAt?: string | null;
  image: string | null;
  combatPower: number | null;
  /** 종합 능력치 (스탯 이름 → 값) */
  stat?: Record<string, string>;
  equipment: NexonEquipment[];
  sets?: SetEffect[];
  /** 이 캐릭터의 링크 스킬 (넥슨 API) */
  link?: { name: string; level: number; effect: string | null; icon: string | null } | null;
}

export interface NexonData {
  fetchedAt: string | null;
  union: {
    level: number;
    grade: string;
    /** 유니온 챔피언 (슬롯 순) */
    champions?: { name: string; grade: string | null; slot: number | null; job: string | null }[];
  } | null;
  characters: Record<string, NexonCharacter>;
  errors: Record<string, string>;
}

/** scripts/fetch_history.mjs 가 만드는 장비별 강화 기록 요약 */
export interface HistoryItem {
  character: string;
  item: string;
  level?: number | null;
  starforce: {
    attempts: number;
    success: number;
    fail: number;
    destroy: number;
    maxStar: number;
    last: string | null;
    /** 계산한 소비 메소 */
    meso?: number;
    /** 장비 레벨을 몰라 비용을 계산하지 못한 시도 수 */
    mesoUnknown?: number;
  };
  cube: { uses: number; gradeUps: number; byKind: Record<string, number>; last: string | null };
  potential: { uses: number; gradeUps: number; last: string | null; meso?: number; mesoUnknown?: number };
}

export interface HistorySummary {
  updatedAt: string | null;
  characters: string[];
  state: Record<string, { firstDate?: string | null; lastDate: string | null; error: string | null }>;
  items: HistoryItem[];
}

/** 챌린저스 월드: 준비 체크리스트(todo)와 시즌 기록(log) */
export interface ChallengersEntry {
  id: string;
  kind: 'todo' | 'log';
  text: string;
  /** todo */
  done?: boolean;
  /** log: YYYY-MM-DD */
  date?: string;
}
