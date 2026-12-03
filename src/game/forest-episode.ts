import {ARCHIVE_RIG,archiveRigFrame,archiveRigAccounting,appendArchiveRig,advanceArchiveRig,canOperateArchiveRig,type ArchiveRigState,type RigKind} from '../world/forest-archive-rig';
import {parseRigWord,rigWordReady,RIG_NOTE,hasArchiveRigFlag,validateArchiveRigLedger} from './forest-archive-rig';
import {NODE_WATER,WATER_STAGES,NodeWaterWorld,validateNodeWater,nodeWaterCost,previewNodeWaterWorld,type NodeWaterState,type NodeWaterStage} from '../world/forest-node-water';
import {NODE_WATER_FLAGS,nodeWaterWordsReady,parseNodeWaterPrediction,nodeWaterEvidence,type NodeWaterFlag} from './forest-node-water';
import {NODE_ENERGY,advanceNodeEnergy,validateNodeEnergy,nodeEnergyVerified,nodeEnergyAccounting,parseNodeEnergyPrediction,type NodeEnergyState} from '../world/forest-node-energy';
import {NODE_ENERGY_FLAGS,nodeEnergyWordReady,nodeEnergyEvidence,type NodeEnergyFlag} from './forest-node-energy';
import {NODE_MOTION,advanceNodeMotion,validateNodeMotion,nodeMotionVerified,parseNodeMotionPrediction,type NodeMotionState} from '../world/forest-node-motion';
import {NODE_MOTION_FLAGS,nodeMotionWordReady,nodeMotionEvidence,type NodeMotionFlag} from './forest-node-motion';
import {NODE_EXPERIMENTS,beginNodeExperiment,advanceNodeExperiment,validateNodeExperiments,nodeExperimentSummary,type NodeExperiment,type NodeExperimentState} from '../world/forest-node-experiments';
import { sha256Canonical, type JsonValue } from '../canonical-json';
import {FOREST_EPILOGUE_FLAG,FOREST_RETURN_TRANSACTION,forestEpilogueReady,hasEpilogueFlag,hasForestReturn} from './forest-epilogue-contract';
import {validateForestEpilogue} from './forest-epilogue';
import {SITE_LEAD_EVENT,SITE_LEAD_TEXT,SITE_LEAD_HERMIT,SITE_ARCHIVE_HISTORY,hasSiteLead,validateSiteLead,type SiteLeadFlag} from './forest-site-lead';
import {AllocationWorld,allocationQuotas,isAllocationMode,validateAllocationState,type AllocationState,type AllocationMode} from '../world/forest-water-allocation';
import {ALLOCATION_NAMES,allocationDescription,allocationEffects} from './forest-water-allocation';
import { SHARD_SYNC_EVENT,SHARD_SYNC_TICKS,shardMissingWords,shardPrerequisites,advanceShardAlignment,validateShardState,type ShardSyncState } from './forest-shard-sync';
import { LENGTH_WORDS,LENGTH_PHASES,LENGTH_STUDY,LengthStudyWorld,parseLengthPrediction,validateLengthStudy,previewLengthStudy,executeLengthStudy,lengthCost,
  type LengthWord,type LengthPhase,type LengthStudyState } from '../world/forest-length-study';
import { lengthStudyEvidence } from './forest-length-study';
import { PrologueWaterwheelSession } from './prologue-waterwheel';
import { MOTION_STUDY,MOTION_FLAGS,emptyMotionStudy,advanceMotionStudy,validateMotionStudy,motionVerified,parseMotionPrediction,
  type MotionStudyState,type MotionFlag } from '../world/forest-motion-study';
import { WATER_STUDY,WATER_STUDY_FLAGS,waterStudyOrigin,waterStudyEvidence,parseWaterPrediction,waterStudyReady,waterStudyArrived,
  validateWaterStudy,type WaterStudyState,type WaterStudyFlag } from './forest-water-study';
import { readRuntimeForestChapterManifest } from '../content/runtime-forest-chapter-manifest';
import { emptyForceStudy, advanceForceStudy, forceStudyView, forceContrastVerified, forceTrialVerified,
  validateForceStudy, parseForcePrediction, type ForceStudyState } from '../world/forest-force-study';
import { createWildlifeLifeRecord } from './life-corpse-ledger';
import { createStableWildlifeLifeId } from './wildlife-state-machine';
import { MIGRATION, WETLAND_BOUNDS, ORDER_NODE_BOUNDS, wetlandGround, emptyWetlandMigration,
  advanceWetlandMigration, validateWetlandMigration, migrationBodies, migrationSettled,
  type WetlandMigrationState } from '../world/forest-wetland-migration';
import { PrologueReturnFlowSession, PROLOGUE_RETURN_FLOW_REGION_ID, RETURN_FLOW_WAWA_SOURCE_OBJECT_CLASS } from './prologue-return-flow';
import { returnFlowWorldReady } from './return-flow-predicates';
import { RETURN_CHANNEL_BOUNDS, RETURN_CHANNEL_FLOOR, emptyReturnChannel, advanceReturnChannel, returnChannelFacts,
  returnChannelRates, validateReturnChannel, type ReturnChannelState, type ReturnChannelControls } from '../world/forest-return-channel';

import { GameSession, type GameSessionSave, type GameSessionState } from '../session/game-session';
import generatedRuntimeArtifact from '../generated/content-runtime.v0.1.json';
const forestChapter = readRuntimeForestChapterManifest(generatedRuntimeArtifact);
import { readRuntimeCisternTaskManifest } from '../content/runtime-task-manifest';
import { readVerifiedCapabilityMilestoneContract } from '../session/capability-contract';
import { proposeCapabilityMilestone } from '../session/adapters';
import { CISTERN_WINDOW, CisternWindow, WINDOW_EXPRESSIONS, windowPreview, executeWindowCast, type CisternWindowState, type WindowExpression } from '../world/forest-cistern-window';
import type { TeloCastPlan, LivingSafetyZone } from '../spells/cast-plan';
import { CastExecutionLedger } from '../spells/cast-plan';
import { CisternLearningSession } from '../learning/cistern-session';
import { CISTERN_ROOM_BOUNDS, cisternRoomSolid, cisternRoomCollides, stepCisternClimb, validateCisternClimb, type CisternClimb } from '../world/forest-cistern-room';
import { CISTERN_CALIBRATION, CisternCalibration, previewCalibration, type CalibrationState } from '../world/forest-cistern-calibration';
import { CISTERN_SIPHON, CisternSiphon, previewSiphon, type SiphonState } from '../world/forest-cistern-siphon';
import { emptyCisternLift, beginCisternLift, stepCisternLift, validateCisternLift, liftCarriesPlayer, liftDeck, type CisternLiftState } from '../world/forest-cistern-lift';
import { intersects } from '../runtime/geometry';
const phraseContract = readVerifiedCapabilityMilestoneContract(generatedRuntimeArtifact.capabilityProgression, readRuntimeCisternTaskManifest(generatedRuntimeArtifact).capacityMilestoneRef);
import { commitSessionProposal, type SessionEventDraft } from '../session/adapters';
import { PrologueForestOpeningSession } from './prologue-forest-opening';
import { stepPlayerMotion, EMPTY_JUMP_GRACE, type PlayerMotionState, type PlayerMotionInput, type PlayerJumpGrace } from '../runtime/player-motion';
import type { PlayerState } from '../runtime/runtime';
import type { Aabb } from '../runtime/geometry';
import { woodlandMeadowY } from '../world/forest-surface-profile';
import { hasMillValley, millValleyGroundY, type EpisodeTerrainProfile } from '../world/forest-mill-terrain';
import { hermitClearingGroundY } from '../world/forest-hermit-terrain';
import { cisternEntryFloor, cisternEntryCeiling, CISTERN_ENTRY_GATE } from '../world/forest-cistern-entry';
import { advanceMillTailrace, emptyMillTailrace, receiveMillOutflow, validateMillTailrace, type MillTailraceState } from '../world/forest-mill-tailrace';
import { advanceEpisodeWater, emptyEpisodeWater, supplyEpisodeWater, collectedEpisodeWater,
  validateEpisodeWater, type EpisodeWaterState, type EpisodeWaterControls } from '../world/forest-episode-water';

export const EPISODE_SAVE_KEY = 'tokipona.forest-waterwheel-episode.v0.1';
export const OPENING_SAVE_KEY = 'tokipona.forest-opening.vertical-slice.v0.1';
export const EPISODE_BOUNDS = { x: 0, y: 0, width: 1024, height: 480 } as const;
export type EpisodePlace = 'settlement' | 'mill' | 'hermit' | 'cistern-entry' | 'cistern' | 'return-channel' | 'wetland' | 'order-node';
export const EPISODE_PLACES = { settlement: '林间聚落', mill: '旧水轮工坊', hermit: '隐士林地', 'cistern-entry': '蓄水廊检修入口', cistern:'高位蓄水室', 'return-channel':'回流湿地检修渠', wetland:'湿地迁徙浅滩', 'order-node':'地下档案前厅' } as const;
export const episodeBounds=(place:EpisodePlace)=>place==='wetland'?WETLAND_BOUNDS:place==='order-node'?ORDER_NODE_BOUNDS:place==='cistern'?CISTERN_ROOM_BOUNDS:place==='return-channel'?RETURN_CHANNEL_BOUNDS:EPISODE_BOUNDS;
const EPISODE_SCENES: Record<EpisodePlace, string> = {
  settlement: 'scene.valley.settlement', mill: 'scene.valley.waterwheel',
  hermit: 'scene.valley.stream_section', 'cistern-entry': 'scene.valley.high_cistern', cistern:'scene.valley.high_cistern',
  'return-channel':'scene.valley.return_channel',
  wetland:'scene.valley.return_channel', 'order-node':'scene.valley.underground_order_node',
};
export type EpisodeTarget = 'worker' | 'mill-road' | 'hermit-road' | 'return' | 'timber' | 'brace' | 'gate' | 'silt' | 'medium' | 'hermit' | 'pool' | 'plug' | 'rest' |
  'cistern-road' | 'entry-survey' | 'entry-winch' | 'entry-seal' | 'window' | 'window-bypass' |
  'room-road' | 'room-echo' | 'east-up' | 'east-down' | 'west-up' | 'west-down' | 'calibration' | 'calibration-tool' | 'upper-survey' |
  'siphon' | 'siphon-left' | 'siphon-right' | 'siphon-tool' | 'lift-up' | 'lift-down' | 'return-winch' | 'top-exit' | 'cistern-shortcut' |
  'return-channel-road' | 'flow-inspect' | 'flow-gate' | 'flow-seal' | 'flow-clear' | 'flow-gauge' | 'flow-spout' | 'flow-depth' |
  'wetland-lookout' | 'wetland-nest' | 'wetland-young' | 'wetland-clear' | 'node-road' | 'node-survey' | 'node-archive' | 'node-cradle' | 'node-allocation' | 'node-exit' | 'archive-road' | 'node-gravity' | 'node-time' | 'node-material' | 'node-conservation';
export const EPISODE_TARGETS: Readonly<Record<EpisodePlace, readonly { id: EpisodeTarget; x: number; y?:number; label: string }[]>> = {
  settlement: [{ id: 'hermit-road', x: 60, label: '西侧林间小径' }, { id: 'worker', x: 350, label: '工务人' }, { id: 'mill-road', x: 920, label: '沿水渠去工坊' }, {id:'archive-road',x:820,label:'旧门通往地下档案'}],
  mill: [{ id: 'return', x: 60, label: '返回聚落' }, { id: 'timber', x: 270, label: '备用木撑' }, { id: 'gate', x: 490, label: '水渠闸柄' },
    { id: 'silt', x: 585, label: '渠道淤堵' }, { id: 'brace', x: 690, label: '水轮支架' }, { id: 'medium', x: 890, label: '检修石龛' },
    { id: 'cistern-road', x: 978, label: '蓄水廊检修入口' },{id:'cistern-shortcut',x:812,label:'回流道永久梯'}],
  hermit: [{ id: 'return', x: 60, label: '返回聚落' }, { id: 'rest', x: 270, label: '林下坐垫' }, { id: 'hermit', x: 410, label: '隐士' },
    { id: 'pool', x: 620, label: '练习石槽' }, { id: 'plug', x: 720, label: '漏口与木楔' }],
  'cistern-entry': [{ id: 'return', x: 60, label: '返回工坊' }, { id: 'entry-survey', x: 260, label: '隔栅检修标记' },
    { id: 'entry-winch', x: 490, label: '手动绞盘' }, { id: 'entry-seal', x: 890, label: '深处门框' },
    { id: 'window', x: 718, label: '精密引水窗' }, { id: 'window-bypass', x: 820, label: '引水窗旁通阀' },
    {id:'room-road',x:970,label:'通往高位蓄水室'}],
  cistern:[{id:'return',x:58,y:736,label:'返回检修入口'},{id:'room-echo',x:170,y:736,label:'入口回声'},
    {id:'east-up',x:416,y:736,label:'攀上东侧检修梯'},{id:'east-down',x:372,y:544,label:'下到入口层'},
    {id:'calibration',x:324,y:544,label:'双层校准阀'},{id:'calibration-tool',x:180,y:544,label:'校准阀导槽'},
    {id:'west-up',x:56,y:544,label:'攀上西侧检修梯'},{id:'west-down',x:114,y:352,label:'返回校准层'},
    {id:'upper-survey',x:350,y:352,label:'高位虹吸与停靠台'},
    {id:'siphon-left',x:162,y:352,label:'修复西侧支撑肋'},{id:'siphon',x:228,y:352,label:'虹吸引水锚点'},
    {id:'siphon-right',x:286,y:352,label:'修复东侧支撑肋'},{id:'siphon-tool',x:414,y:352,label:'虹吸手动导水柄'},
    {id:'lift-up',x:458,y:352,label:'水力升降机下站'},{id:'lift-down',x:376,y:128,label:'水力升降机上站'},
    {id:'return-winch',x:100,y:128,label:'回流道捷径绞盘'},{id:'top-exit',x:272,y:128,label:'沿回流道返回工坊'},
    {id:'return-channel-road',x:196,y:128,label:'沿支渠前往回流湿地'}],
  'return-channel':[{id:'return',x:32,label:'返回蓄水室顶层'},{id:'flow-inspect',x:84,label:'回流渠检修牌'},
    {id:'flow-gate',x:144,label:'扶正溢流闸'},{id:'flow-seal',x:208,label:'修补分流口密封'},
    {id:'flow-clear',x:272,label:'清理双路导管'},{id:'flow-gauge',x:344,label:'双路水量标尺'},
    {id:'flow-spout',x:408,label:'聚落供水口与湿地出水口'},{id:'flow-depth',x:462,label:'通向地下的旧渠口'}],
  wetland:[{id:'return',x:40,label:'返回回流检修渠'},{id:'wetland-lookout',x:96,label:'浅滩观察处'},
    {id:'wetland-nest',x:148,label:'被水浸湿的旧巢'},{id:'wetland-young',x:220,label:'幼体足迹'},
    {id:'wetland-clear',x:252,label:'疏通迁徙出口的牵引绳'},{id:'node-road',x:540,label:'地下档案入口'}],
  'order-node':[{id:'return',x:32,label:'返回湿地浅滩'},{id:'node-gravity',x:NODE_EXPERIMENTS.gravity.x,label:NODE_EXPERIMENTS.gravity.name},
    {id:'node-time',x:NODE_EXPERIMENTS.time.x,label:NODE_EXPERIMENTS.time.name},
    {id:'node-material',x:NODE_EXPERIMENTS.material.x,label:NODE_EXPERIMENTS.material.name},
    {id:'node-conservation',x:NODE_EXPERIMENTS.conservation.x,label:NODE_EXPERIMENTS.conservation.name},
    {id:'node-survey',x:384,label:'前厅检修图'},
    {id:'node-archive',x:256,label:'旱季配水档案'},{id:'node-cradle',x:304,label:'受损的碎片座'},
    {id:'node-allocation',x:352,label:'未校准的三路配水台'},{id:'node-exit',x:416,label:'封闭的聚落旧门'}],
};
const FLAG = 'forest.episode.';
const CHECKS = ['job', 'timber', 'brace', 'cleared', 'repaired', 'medium', 'route', 'intro', 'observed', 'predicted', 'plugged', 'practiced', 'debrief', 'finished', 'entry_observed', 'entry_open', 'entry_surveyed', 'meditated', 'phrase', 'window_inspected', 'window_cast', 'window_bypass', 'window_filled'] as const;
export type EpisodeFlag = typeof CHECKS[number];
const ROOM_FLAGS=['entered','echo','valve_seen','valve_tool','valve_filled','upper_seen','siphon_left','siphon_right','siphon_tool','siphon_primed','lift_open','lift_arrived','return_open','exited','reported'] as const;
type RoomFlag=typeof ROOM_FLAGS[number];
const FLOW_FLAGS=['entered','inspected','gate','sealed','cleared','loosened','dug','graded','intake','restored','observed'] as const;
type FlowFlag=typeof FLOW_FLAGS[number];
const MIGRATION_FLAGS=['entered','seen','nest','young','cleared','resolved','node_entered','archive'] as const;
type MigrationFlag=typeof MIGRATION_FLAGS[number];
const FORCE_FLAGS=['entered','observed','attuned','predicted','completed'] as const;
type ForceFlag=typeof FORCE_FLAGS[number];
const MIGRATION_REGION = PROLOGUE_RETURN_FLOW_REGION_ID;
const MUD_WORK_LABELS:Partial<Record<EpisodeTarget,string>>={
  'flow-gate':'旁渠淤泥','flow-seal':'旁渠坡板','flow-clear':'旁渠进水口',
};
export function episodeGround(place: EpisodePlace, x: number, profile?: EpisodeTerrainProfile): number {
  if (place==='wetland') return wetlandGround(x);
  if (place==='order-node') return 336;
  if (place==='return-channel') return RETURN_CHANNEL_FLOOR;
  if (place==='cistern') return 736;
  if (place === 'cistern-entry') return cisternEntryFloor(x);
  if (place === 'settlement' && profile !== undefined) return woodlandMeadowY(x);
  if (place === 'mill' && hasMillValley(profile)) return millValleyGroundY(x);
  if (place === 'hermit' && profile === 'forest-clearing-v1') return hermitClearingGroundY(x);
  // A shallow walkable ground profile, shared by drawing and collision. No decorative collision floors.
  if (place === 'mill') return 336;
  return 336 + Math.round(Math.sin(x / 100 + (place === 'hermit' ? 1 : 0)) * 4);
}
export function episodeCollides(place: EpisodePlace, b: Aabb, profile?: EpisodeTerrainProfile, entryOpen = false, upperOpen=false,liftOpen=false): boolean {
  if (place==='order-node') return b.x<6||b.x+b.width>442||b.y<64||b.y+b.height>336;
  if (place==='cistern') return cisternRoomCollides(b,upperOpen,liftOpen);
  if (b.x < 0 || b.x + b.width > episodeBounds(place).width || b.y < 0) return true;
  if (place === 'cistern-entry') {
    if (b.x < 8 || b.x + b.width > 1008) return true;
    if (!entryOpen && b.x < CISTERN_ENTRY_GATE.right && b.x + b.width > CISTERN_ENTRY_GATE.left) return true;
    for (let x = Math.floor(b.x); x < Math.ceil(b.x + b.width); x++)
      if (b.y < cisternEntryCeiling(x) + 1) return true;
  }
  for (let x = Math.floor(b.x); x < Math.ceil(b.x + b.width); x++) if (b.y + b.height > episodeGround(place, x, profile)) return true;
  return false;
}
interface EpisodePhysical {
  terrainProfile?: EpisodeTerrainProfile;
  place: EpisodePlace; player: PlayerMotionState; tick: number;
  gate: boolean; mill: EpisodeWaterState; practice: EpisodeWaterState;
  tailrace?: MillTailraceState;
  window?: CisternWindowState;
  calibration?:CalibrationState;
  siphon?:SiphonState;
  echoAge?:number;
  climb?:CisternClimb;
  lift?:CisternLiftState;
  returnFlow?:ReturnChannelState;
  migration?:WetlandMigrationState;
  forceStudy?:ForceStudyState;
  waterStudy?:WaterStudyState;
  motionStudy?:MotionStudyState;
  lengthStudy?:LengthStudyState;
  shardSync?:ShardSyncState;
  allocation?:AllocationState;
  nodeExperiments?:NodeExperimentState;
  nodeMotion?:NodeMotionState;
  nodeEnergy?:NodeEnergyState;
  nodeWater?:NodeWaterState;
  archiveRig?:ArchiveRigState;
  wheelSpeed: number; stableTicks: number; wheelAngle: number; casts: number; baselineCollected: number;
}
export interface ForestEpisodeSave {
  schema: 'tokipona.forest-waterwheel-episode.v0.1';
  openingChecksum: string; session: GameSessionSave; physical: EpisodePhysical; checksum: string;
}
export interface EpisodeResult { accepted: boolean; text: string; systemNote?: string; speaker?: string; choice?: 'work' | 'predict' | 'recall' | 'calibrate' | 'window' | 'calibration' | 'siphon' | 'force-recall' | 'water-recall' | 'motion-recall' | 'length-recall' | 'length-cast' | 'node-motion-recall' | 'node-motion-cast' | 'node-energy-recall' | 'node-energy-cast' | 'node-water-recall' | 'node-water-cast' | 'archive-rig';
  actions?: readonly { id: string; label: string }[];
  resumeWorld?: boolean;
}

/** Owns ALL episode progression. UI supplies only input/target/choice, never position or completion claims. */
export class ForestEpisode {
  readonly terrainProfile?: EpisodeTerrainProfile;
  private session: GameSession;
  private truth: GameSessionState;
  private physical: EpisodePhysical;
  private previousJump = false;
  private windowPhysics?: CisternWindow;
  private windowCellsCache?: number[];
  private lengthWorlds:Partial<Record<LengthWord,LengthStudyWorld>>={};
  private calibrationPhysics?:CisternCalibration;
  private calibrationCellsCache?:number[];
  private siphonPhysics?:CisternSiphon;
  private siphonCellsCache?:number[];
  private echoPhysics?:CisternCalibration;
  private echoCellsCache?:number[];
  private grace: PlayerJumpGrace = EMPTY_JUMP_GRACE;
  private readonly migrationLifeIds = new Map<boolean,string>();
  private allocationPhysics?:AllocationWorld;
  private nodeWaterPhysics?:NodeWaterWorld;
  private constructor(session: GameSession, private readonly openingChecksum: string, physical?: EpisodePhysical) {
    this.session = session; this.truth = session.snapshot();
    this.terrainProfile = physical ? physical.terrainProfile : 'forest-clearing-v1';
    if (this.terrainProfile !== undefined && this.terrainProfile !== 'woodland-v2' && !hasMillValley(this.terrainProfile)) throw new Error('章节地形版本不兼容');
    this.physical = physical ?? { terrainProfile: 'forest-clearing-v1', place: 'settlement', player: this.spawn('settlement', 120), tick: 0,
      gate: false, mill: emptyEpisodeWater(), practice: emptyEpisodeWater(), wheelSpeed: 0, stableTicks: 0, wheelAngle: 0, casts: 0, baselineCollected: 0 };
  }
  static begin(opening: PrologueForestOpeningSession): ForestEpisode {
    if (opening.snapshot().mode !== 'settlement_perimeter') throw new Error('请先穿过溪路，抵达聚落');
    if (opening.snapshot().session.mp.maxMp < 2) throw new Error('该存档的最大 MP 不足以进行初次练习；保留原档，需先处理能力配置');
    const save = opening.toSave();
    const result = new ForestEpisode(GameSession.fromSave(save.session), save.checksum);
    result.commit('enter', [{ type: 'scene_entered', eventId: 'episode.enter', payload: { sceneId: 'scene.valley.settlement' } }]);
    return result;
  }
  static restore(candidate: unknown): ForestEpisode {
    const s = candidate as ForestEpisodeSave;
    if (!s || s.schema !== EPISODE_SAVE_KEY || typeof s.openingChecksum !== 'string' || !/^sha256:[a-f0-9]{64}$/.test(s.openingChecksum)) throw new Error('章节存档版本不兼容');
    const { checksum, ...body } = s;
    if (sha256Canonical(body as unknown as JsonValue) !== checksum) throw new Error('章节存档校验失败');
    const game = new ForestEpisode(GameSession.fromSave(s.session), s.openingChecksum, structuredClone(s.physical));
    game.validate();
    return game;
  }
  toSave(): ForestEpisodeSave {
    const body = { schema: EPISODE_SAVE_KEY as typeof EPISODE_SAVE_KEY, openingChecksum: this.openingChecksum, session: this.session.toSave(), physical: structuredClone(this.physical) };
    return { ...body, checksum: sha256Canonical(body as unknown as JsonValue) };
  }
  has(flag: EpisodeFlag): boolean { return this.truth.world.flags['global:' + FLAG + flag]?.value === true; }
  get state(): Readonly<EpisodePhysical> { return this.physical; }
  get targets(){return EPISODE_TARGETS[this.physical.place].filter(t=>
    (t.id!=='archive-road'||this.epilogueSealed)&&
    ((t.id!=='cistern-shortcut'&&t.id!=='return-channel-road')||this.hasRoom('return_open'))).map(t=>
      this.physical.place==='return-channel'&&this.hasFlow('loosened')&&MUD_WORK_LABELS[t.id]?{...t,label:MUD_WORK_LABELS[t.id]!}:
      t.id==='node-exit'&&this.epilogueSealed?{...t,label:'通往聚落的旧门'}:
      t.id==='node-allocation'&&this.allocationMode?{...t,label:'已锁定的三路配水台'}:t);}
  get ridingLift():boolean{return liftCarriesPlayer(this.physical.lift);}
  roomSolidAt(x:number,y:number):boolean{return cisternRoomSolid(x,y,this.hasRoom('valve_filled'),this.hasRoom('lift_open'))||
    !!this.physical.lift&&intersects({x,y,width:1,height:1},liftDeck(this.physical.lift));}
  private collides(b:Aabb):boolean{return episodeCollides(this.physical.place,b,this.terrainProfile,this.has('entry_open'),this.hasRoom('valve_filled'),this.hasRoom('lift_open'))||
    this.physical.place==='wetland'&&!!this.physical.migration&&
    migrationBodies(this.physical.migration,this.migrationControls).some(a=>intersects(a,b));}
  groundAt(x: number, place: EpisodePlace = this.physical.place): number { return episodeGround(place, x, this.terrainProfile); }
  get sessionState(): GameSessionState { return this.truth; }
  get player(): PlayerState { const p = this.physical.player; return { position: { x: p.x, y: p.y }, velocity: { x: p.velocityX, y: p.velocityY }, grounded: p.grounded, body: { width: 12, height: 14 } }; }
  controls(kind: 'mill' | 'practice'): EpisodeWaterControls {
    return { kind, gate: this.physical.gate, cleared: this.has('cleared'), plugged: this.has('plugged') };
  }
  targetFloor(t:{x:number;y?:number}):number{return t.y??this.groundAt(t.x);}
  private get calibrationWorld():CisternCalibration{return this.calibrationPhysics??=new CisternCalibration(this.physical.calibration);}
  get calibrationCells():readonly number[]{return this.calibrationCellsCache??=this.calibrationWorld.cells();}
  get calibrationCollected():number{return this.calibrationWorld.collected;}
  get calibrationVersion():1|2{return this.physical.calibration?.version??2;}
  get echoCells():readonly number[]{
    this.echoPhysics??=new CisternCalibration(this.physical.echoAge===undefined?undefined:{version:1,age:this.physical.echoAge,events:[{at:0,kind:'cast',expression:'telo'}]},100,100,1);
    return this.echoCellsCache??=this.echoPhysics.cells();
  }
  private get siphonWorld():CisternSiphon{return this.siphonPhysics??=new CisternSiphon(this.physical.siphon);}
  get siphonCells():readonly number[]{return this.siphonCellsCache??=this.siphonWorld.cells();}
  get siphonCollected():number{return this.siphonWorld.collected;}
  get siphonSupported():boolean{return this.hasRoom('siphon_left')||this.hasRoom('siphon_right');}
  get siphonReleased():boolean{return this.siphonWorld.tankReleased;}
  private siphonReady():boolean{const s=this.physical.siphon;return !s||s.age>=s.events.at(-1)!.at+CISTERN_SIPHON.settleTicks;}
  private siphonZones(){const p=this.physical.player;return [{entityId:'player',boundsPx:{x:p.x-CISTERN_SIPHON.x,y:p.y-CISTERN_SIPHON.y,width:12,height:14}}];}
  previewSiphon(expression:WindowExpression):ReturnType<ForestEpisode['previewWindow']>{
    if(!WINDOW_EXPRESSIONS.includes(expression)||this.nearest()?.id!=='siphon'||!this.hasRoom('upper_seen')||
      this.siphonReleased||!this.siphonReady()||(this.physical.siphon?.events.filter(e=>e.kind==='cast').length??0)>=2)return null;
    const mp=this.truth.mp,{plan}=previewSiphon(this.physical.siphon,expression,mp.currentMp,mp.maxMp,this.siphonZones());
    const capacity=expression==='telo'||this.truth.capabilities.expressionCapacityWords>=2;
    const supported=expression!=='telo suli'||this.siphonSupported;
    return {plan,canConfirm:capacity&&supported&&plan.canConfirm,reason:!capacity?'当前组合容量不足，可用右侧手动导水柄。':
      !supported?'长水段需要稳定支撑：目前 0.65，修复任一支撑肋后为 0.75；两侧不叠加。不扣 MP。':
      plan.rejectionCode==='requested_class_requires_more_mp'?'MP 不足，不降档、不扣费；可以用右侧手动导水柄。':
      !plan.canConfirm?'当前空间或生物安全范围受阻，不扣 MP。':
      '水舌距锚点 58 px。短／默认水段合法，但落入近端回收沟；够到远端水舌才释放水箱原有水。支撑只稳定长水段，不增加压力、初速度或伤害。'};
  }
  confirmSiphon(expression:WindowExpression,planId:string):EpisodeResult{
    const preview=this.previewSiphon(expression);
    if(!preview||!preview.canConfirm||preview.plan.planId!==planId)return {accepted:false,text:preview?.reason??'请靠近虹吸锚点重新预览。'};
    const mp=this.truth.mp,zones=this.siphonZones(),{world,plan}=previewSiphon(this.physical.siphon,expression,mp.currentMp,mp.maxMp,zones);
    const result=world.confirm(plan,this.siphonSupported,zones);
    if(!result.committed)return {accepted:false,text:'没有生成水，也没有扣 MP。请重新检查支撑和空间。'};
    const s=this.physical.siphon??{version:1 as const,age:0,events:[]};
    const i=s.events.length,braced=this.siphonSupported;
    this.commit('siphon.cast.'+i,[{eventId:'episode.siphon.mp.'+i,type:'mp_replaced',
      payload:{mp:{...mp,currentMp:mp.currentMp-result.mpCharge,worldVersion:mp.worldVersion+1}}},
      {eventId:'episode.siphon.expression.'+i,type:'world_flag_set',
      payload:{flagId:'forest.episode.siphon.cast.'+i,value:expression+':'+s.age+':'+braced,scope:'global'}}],'cast');
    s.events.push({at:s.age,kind:'cast',expression,braced});this.physical.siphon=s;
    this.siphonPhysics=world;this.siphonCellsCache=undefined;
    return {accepted:true,text:`释放 ${expression}，消耗 ${result.mpCharge} MP。关闭面板看水下落；水箱和接水槽有刻度。若距离不够，可等水落稳后调整，或用右侧手动导水柄。`};
  }
  private calibrationReady():boolean{
    const s=this.physical.calibration;
    return !s || s.age>=s.events.at(-1)!.at+180;
  }
  previewCalibration(expression:WindowExpression):ReturnType<ForestEpisode['previewWindow']>{
    if(!WINDOW_EXPRESSIONS.includes(expression)||this.nearest()?.id!=='calibration'||!this.hasRoom('valve_seen')||
      this.hasRoom('valve_filled')||!this.calibrationReady()||this.hasRoom('valve_tool')||
      (this.physical.calibration?.events.filter(e=>e.kind==='cast').length??0)>=2)return null;
    const p=this.physical.player,mp=this.truth.mp;
    const zones=[{entityId:'player',boundsPx:{x:p.x-CISTERN_CALIBRATION.x,y:p.y-CISTERN_CALIBRATION.y,width:12,height:14}}];
    const {plan}=previewCalibration(this.physical.calibration,expression,mp.currentMp,mp.maxMp,zones);
    const capacity=expression==='telo'||this.truth.capabilities.expressionCapacityWords>=2;
    return {plan,canConfirm:capacity&&plan.canConfirm,reason:!capacity?'当前组合容量不足；可用导槽和现场水继续。':
      plan.rejectionCode==='requested_class_cannot_be_realized_here'?'当前空间无法形成所选形态，不扣 MP。':
      plan.rejectionCode==='requested_class_requires_more_mp'?'MP 不足；可用导槽，不降档、不扣费。':
      !plan.canConfirm?'安全范围受阻，不扣 MP。':this.calibrationVersion===1?'可以释放。旧式盘需要至少 1.6 MU；短水段合法但单次水量不足。':'可以释放。短水段落入近端回收槽；默认水段接触远端水舌，打开入水口。水仍须落进深盘达到 1.6 MU 才开阀。'};
  }
  confirmCalibration(expression:WindowExpression,planId:string):EpisodeResult{
    const preview=this.previewCalibration(expression);
    if(!preview||!preview.canConfirm||preview.plan.planId!==planId)return {accepted:false,text:preview?.reason??'请靠近校准阀重新预览。'};
    const p=this.physical.player,mp=this.truth.mp,zones=[{entityId:'player',boundsPx:{x:p.x-CISTERN_CALIBRATION.x,y:p.y-CISTERN_CALIBRATION.y,width:12,height:14}}];
    const {world,plan}=previewCalibration(this.physical.calibration,expression,mp.currentMp,mp.maxMp,zones);
    const result=world.confirm(plan,zones);
    if(!result.committed)return {accepted:false,text:'形态没有生成，也没有扣 MP。'};
    const state=this.physical.calibration??{version:2 as const,age:0,events:[]};
    this.commit('valve.cast.'+state.events.length,[{eventId:'episode.valve.mp.'+state.events.length,type:'mp_replaced',
      payload:{mp:{...mp,currentMp:mp.currentMp-result.mpCharge,worldVersion:mp.worldVersion+1}}},
      {eventId:'episode.valve.expression.'+state.events.length,type:'world_flag_set',
       payload:{flagId:'forest.episode.room.cast.'+state.events.length,value:expression+':'+state.age,scope:'global'}}],'cast');
    state.events.push({at:state.age,kind:'cast',expression:expression as 'telo'|'telo lili'});
    this.physical.calibration=state;this.calibrationPhysics=world;this.calibrationCellsCache=undefined;
    return {accepted:true,text:`释放 ${expression}，消耗 ${result.mpCharge} MP。关闭面板后观察接水盘；不足时可调整左侧导槽，或等水落稳后重新比较。`};
  }
  hasRoom(flag:RoomFlag):boolean{return this.truth.world.flags['global:forest.episode.room.'+flag]?.value===true;}
  hasFlow(flag:FlowFlag):boolean{return this.truth.world.flags['global:forest.episode.flow.'+flag]?.value===true;}
  hasMigration(flag:MigrationFlag):boolean{return this.truth.world.flags['global:forest.episode.migration.'+flag]?.value===true;}
  hasLength(word:LengthWord,phase:LengthPhase|'braced'):boolean{return this.truth.world.flags['global:forest.episode.length.'+word+'.'+phase]?.value===true;}
  lengthStudyStage(word:LengthWord):LengthPhase|'unvisited'{return [...LENGTH_PHASES].reverse().find(f=>this.hasLength(word,f))??'unvisited';}
  private markLength(word:LengthWord,phase:LengthPhase|'braced',drafts:SessionEventDraft[]=[]):void{
    this.commit('length.'+word+'.'+phase,[...drafts,{eventId:'episode.length.flag.'+word+'.'+phase,type:'world_flag_set',
      payload:{flagId:'forest.episode.length.'+word+'.'+phase,value:true,scope:'global'}}],phase==='cast'?'cast':'learning');
  }
  private lengthWorld(word:LengthWord):LengthStudyWorld{return this.lengthWorlds[word]??=new LengthStudyWorld(word,this.physical.lengthStudy?.[word]);}
  get lengthStudyFrame(){
    const w=this.physical.lengthStudy?.view;if(!w||w==='baseline')return null;
    const world=this.lengthWorld(w);
    return {word:w,columns:world.columns,rows:world.rows,cells:world.cells(),braced:this.hasLength('suli','braced')};
  }
  private lengthZones(){const p=this.physical.player;return [{entityId:'player',boundsPx:{x:p.x-LENGTH_STUDY.x,y:p.y-LENGTH_STUDY.y,width:12,height:14}}];}
  previewLengthStudy():ReturnType<ForestEpisode['previewWindow']>{
    const w=this.physical.lengthStudy?.view;
    if(!w||w==='baseline'||this.nearest()?.id!=='room-echo'||!this.hasLength(w,'predicted')||this.hasLength(w,'cast'))return null;
    const mp=this.truth.mp,plan=previewLengthStudy(w,mp.currentMp,mp.maxMp,this.lengthZones());
    const capacity=this.truth.capabilities.expressionCapacityWords>=2,support=w==='lili'||this.hasLength(w,'braced');
    return {plan,canConfirm:plan.canConfirm&&capacity&&support,reason:!capacity?'目前只能用单词；可回隐士处做原来的两词回忆校准，原工具路线不受影响。':
      !support?'先固定复习槽的支撑，再重新预览。长水段稳定度需要 0.75；不增加威力。':
      !plan.canConfirm?plan.rejectionCode==='requested_class_requires_more_mp'?'MP 不足；不降档、不扣费。可原路回隐士坐垫恢复，再来继续。':'空间或安全范围受阻；站稳后重新预览，不扣 MP。':
      '可确认。费用只在明确释放时收取；实际水到达接水处后才记录理解。'};
  }
  confirmLengthStudy(planId:string):EpisodeResult{
    const w=this.physical.lengthStudy?.view,preview=this.previewLengthStudy();
    if(!w||w==='baseline'||!preview||preview.plan.planId!==planId||!preview.canConfirm)
      return {accepted:false,choice:'length-cast',text:preview?.reason??'复习槽预览已失效；重新查看，不扣 MP。'};
    const mp=this.truth.mp,r=executeLengthStudy(w,mp.currentMp,mp.maxMp,this.lengthZones(),this.hasLength(w,'braced'));
    if(!r.committed||r.paid!==lengthCost(w))return {accepted:false,choice:'length-cast',text:'当前构形不能安全提交；不扣 MP。'};
    this.markLength(w,'cast',[{eventId:'episode.length.mp.'+w,type:'mp_replaced',
      payload:{mp:{...mp,currentMp:mp.currentMp-r.paid,worldVersion:mp.worldVersion+1}}}]);
    this.physical.lengthStudy![w]={age:0};delete this.lengthWorlds[w];
    return {accepted:true,text:'留在复习槽旁，看水实际落下。',resumeWorld:true};
  }
  private advanceLengthStudy():void{
    const s=this.physical.lengthStudy,w=s?.view,p=this.physical.player;
    if(!s||!w||w==='baseline'||!s[w]||Math.abs(p.x+6-LENGTH_STUDY.targetX)>96||Math.abs(p.y+14-LENGTH_STUDY.targetY)>80)return;
    const t=s[w]!,world=this.lengthWorld(w);if(t.age>=LENGTH_STUDY.settleTicks)return;
    world.advance();t.age++;
    if(world.satisfied&&!this.hasLength(w,'completed'))this.markLength(w,'completed',lengthStudyEvidence(this.truth,this.session.sessionId,w,'ground'));
  }
  private lengthInteraction(choice:string):EpisodeResult{
    const say=(text:string):EpisodeResult=>({accepted:true,text});
    const menu=()=>({...say('旁侧是隔离的复习槽：复用短接水杯和远端水舌的几何，不连通已经修好的门阀。可选择一种练习，旧机关和水位不会重置；每种只允许本轮一次确认施放。'),
      actions:[{id:'length:select:lili',label:'观察短接水槽'},{id:'length:select:suli',label:'观察远端接水槽'},{id:'length:baseline',label:'回看默认回声'}]});
    if(!this.hasRoom('entered')||!this.has('debrief'))return say('先完成隐士的首次安全实践和复盘，原工具路线仍可继续。');
    if((this.physical.echoAge??0)<180)return say('先关闭面板，看入口回声的默认水段落稳，再来比较长短。演示不消耗 MP，不计学习成功。');
    if(choice==='length:baseline'){if(this.physical.lengthStudy)this.physical.lengthStudy.view='baseline';return {accepted:true,text:'回看原默认水段。复习槽进度保留。',resumeWorld:true};}
    if(choice==='length:open')return menu();
    const selected=LENGTH_WORDS.find(w=>choice==='length:select:'+w);
    if(selected){
      if(!this.hasLength(selected,'observed'))this.markLength(selected,'observed',
        this.truth.learning.words[selected]?.discoveryState==='discovered'?[]:lengthStudyEvidence(this.truth,this.session.sessionId,selected,'observe'));
      this.physical.lengthStudy??={version:1,view:selected};this.physical.lengthStudy.view=selected;
    }
    const w=this.physical.lengthStudy?.view;if(!w||w==='baseline')return menu();
    const back=[{id:'length:open',label:'查看其他复习槽'}];
    if(this.hasLength(w,'completed'))return {...say('这次表达与实际接水结果一致，已记一次有情境提示的理解。长度改变，截面、初速度和非攻击性质不变；没有增加 MP 上限、容量、报酬，也没有替你完成原机关或碎片同步。'),actions:back};
    if(this.hasLength(w,'cast'))return {...say('水已释放，不再扣费。关闭面板并留在槽旁，看水真正进入接水处；切换视图、走远、离场都会暂停这份复习水。'),actions:back};
    const explanation=w==='lili'?'lili 的宽泛含义是小／少。这里 telo lili 解释为 16 px 长、12 px 宽的水段，挡板距锚点 20 px，短段可落入挡板前的接水杯。不是更弱的攻击。':
      'suli 的宽泛含义是大／多。这里 telo suli 解释为 64 px 长、12 px 宽的水段，水舌距锚点 58 px；长段接触水舌后释放有限水箱，水还需落入远端接水槽。不是更强的攻击。';
    if(!this.hasLength(w,'attuned')){
      if(choice==='length:attune'){
        this.markLength(w,'attuned',this.truth.learning.words[w]?.attunementState==='attuned'?[]:lengthStudyEvidence(this.truth,this.session.sessionId,w,'attune'));
      }else return {...say(explanation+' 可用槽边不可带走的普通嵌片调谐。'),actions:[{id:'length:attune',label:'用槽边嵌片调谐'},...back]};
    }
    if(choice==='length:brace'&&w==='suli'&&!this.hasLength(w,'braced'))this.markLength(w,'braced');
    const support=w==='suli'&&!this.hasLength(w,'braced')?[{id:'length:brace',label:'固定复习槽支撑'}]:[];
    if(this.hasLength(w,'predicted'))return {...say('已保留你的表达与预测。先预览形态和费用，再明确确认；容量或 MP 不够可以回隐士恢复，原工具路线照常可走。'),choice:'length-cast',actions:[...support,...back]};
    if(choice==='length:hint')return {...say(explanation),actions:[{id:'length:recall',label:'收起注音，重新表达'},...back]};
    if(choice.startsWith('length:predict:')&&parseLengthPrediction(w,choice)){
      this.markLength(w,'predicted');return this.lengthInteraction('length:preview');
    }
    return {...say(choice.startsWith('length:predict:')?'表达或预测还没对应上，不扣 MP，不写成功证据。可以复看注音后重新想一想。':
      w==='lili'?'写出使水段缩短的两词表达，并预测它会落在哪里。默认段长 32 px，挡板前只有 20 px；宽度不变。':
      '写出使水段加长的两词表达，并预测接水结果。默认段长 32 px，远端水舌在 58 px 处；宽度不变。'),
      choice:'length-recall',actions:[{id:'length:hint',label:'复看尺度注音'},...support,...back]};
  }
  hasMotion(flag:MotionFlag):boolean{return this.truth.world.flags['global:forest.episode.motion.'+flag]?.value===true;}
  get motionStudyStage():MotionFlag|'unvisited'{return [...MOTION_FLAGS].reverse().find(f=>this.hasMotion(f))??'unvisited';}
  private markMotion(flag:MotionFlag):void{
    this.commit('motion.'+flag,[{eventId:'episode.motion.flag.'+flag,type:'world_flag_set',
      payload:{flagId:'forest.episode.motion.'+flag,value:true,scope:'global'}}],'learning');
  }
  private motionCoordinator(action:'discover'|'attune'|'ground'):void{
    const c=new PrologueWaterwheelSession(this.session);
    const r=action==='discover'?c.discoverTawa('episode.motion.discovery'):action==='attune'?c.attuneTawa('episode.motion.attunement'):
      c.groundTawa('episode.motion.grounding',{solutionId:'waterwheel.repair_axle',promptLevel:1,
        predictedMotionCorrect:this.hasMotion('predicted'),worldOutcomeContribution:!!this.physical.motionStudy&&motionVerified(this.physical.motionStudy),
        toolBypass:false,answerVisible:false});
    if(!r.accepted)throw Error('水轮运动学习未提交：'+r.reason);
    this.session=c.session;this.truth=this.session.snapshot();
  }
  private advanceMotion(flow:number,beforeAngle:number):void{
    const p=this.physical,s=p.motionStudy!;
    advanceMotionStudy(s,{gate:p.gate,repaired:this.has('repaired'),flow,beforeAngle,afterAngle:p.wheelAngle,
      near:Math.abs(p.player.x+6-MOTION_STUDY.x)<=96&&Math.abs(p.player.y+7-MOTION_STUDY.y)<=80});
    if(s.phase==='observe'&&motionVerified(s)&&!this.hasMotion('observed')){
      if(this.truth.learning.words.tawa?.discoveryState!=='discovered')this.motionCoordinator('discover');
      this.markMotion('observed');
    }
    if(s.phase==='trial'&&motionVerified(s)&&!this.hasMotion('completed')){this.motionCoordinator('ground');this.markMotion('completed');}
  }
  private motionInteraction(choice?:string):EpisodeResult{
    const say=(text:string):EpisodeResult=>({accepted:true,text});
    if(!this.has('repaired'))return say('先用原来的工具修好轮轴和水渠，之后可以自选观察，不会因维修直接学会词语。');
    if(!this.hasMotion('entered')){
      if(choice==='motion:observe'){
        this.markMotion('entered');this.physical.motionStudy=emptyMotionStudy();
        return {accepted:true,text:'留在轮旁观察活动标记与固定支架。',resumeWorld:true};
      }
      return {...say('旧刻槽把水轮上的活动标记，与不动的支架放在一起。可以观察这组对比；不需要施法，不会改变闸门、供水或奖励。'),
        actions:[{id:'motion:observe',label:'观察水轮与固定支架'}]};
    }
    if(!this.hasMotion('observed'))return say('留在轮旁，关闭面板，看活动标记怎样绕固定轮轴移动。需要实际来水和转动；若闸门关闭，可以按原路去打开。离开观察处就暂停记录。');
    if(this.hasMotion('completed'))return say('回忆出的 tawa 和观测吻合：活动标记沿轮缘运动，固定支架没有跟着走。这里因现场水流而顺时针转动；tawa 本身不是“顺时针”，也不是水或力度。只记一次有情境提示的理解证据，没有增加 MP、容量、报酬或攻击资格。');
    if(!this.hasMotion('attuned')){
      if(!this.has('debrief'))return say('你看到活动标记在移动，支架保持不动。先带石龛中的媒介去找隐士，完成第一次安全实践与复盘，再回来看旧刻槽；观测记录会保留。');
      if(choice==='motion:attune'){
        if(this.truth.learning.words.tawa?.attunementState!=='attuned')this.motionCoordinator('attune');
        this.markMotion('attuned');
      }else return {...say('旧刻槽的注音是 tawa：去、移动。活动标记位置不断改变，固定支架不动。顺时针是这座水轮的现场方向，不是这个词的固定含义。可用支架旁不可带走的普通嵌片校准媒介。'),
        actions:[{id:'motion:attune',label:'用支架嵌片校准媒介'}]};
    }
    if(this.hasMotion('predicted'))return say('预测已提交。关闭面板继续观察真实来水与转动，至少看满一段稳定运动；按钮本身不算完成。不开闸、远离水轮或离开场景时不会偷偷结算。');
    if(choice==='motion:hint')return {...say('复看注音：tawa，去、移动。标记相对固定支架改变位置；现场来水使它顺时针绕轴转动。词语表示移动，具体方向来自现场。'),
      actions:[{id:'motion:recall',label:'收起注音，重新预测'}]};
    if(choice?.startsWith('motion:predict:')){
      if(parseMotionPrediction(choice)){
        this.markMotion('predicted');this.physical.motionStudy=emptyMotionStudy('trial');
        return {accepted:true,text:'请观察活动标记的真实运动。',resumeWorld:true};
      }
      return {...say('词语或运动预测还没有对应上。不扣 MP，也没有写入成功证据；可以复看后再想一想。'),choice:'motion-recall',
        actions:[{id:'motion:hint',label:'复看运动注音'}]};
    }
    return {...say('回忆表示去／移动的词。按刚才看到的来水方向，活动标记接下来相对固定支架会怎样？这是有情境提示的观察练习，不是施法。'),choice:'motion-recall',
      actions:[{id:'motion:hint',label:'复看运动注音'}]};
  }
  hasWaterStudy(flag:WaterStudyFlag):boolean{return this.truth.world.flags['global:forest.episode.water-study.'+flag]?.value===true;}
  get waterStudyStage():WaterStudyFlag|'unvisited'{return [...WATER_STUDY_FLAGS].reverse().find(f=>this.hasWaterStudy(f))??'unvisited';}
  private markWaterStudy(flag:WaterStudyFlag,extra:SessionEventDraft[]=[]):void{
    const drafts:SessionEventDraft[]=[{eventId:'episode.water-study.flag.'+flag,type:'world_flag_set',
      payload:{flagId:'forest.episode.water-study.'+flag,value:true,scope:'global'}},...extra];
    const word=this.truth.learning.words.telo;
    if(flag==='seen'&&word?.discoveryState!=='discovered'||flag==='attuned'&&word?.attunementState!=='attuned'||flag==='completed'){
      const evidence=waterStudyEvidence(flag as 'seen'|'attuned'|'completed',this.session.sessionId);
      drafts.push({eventId:'episode.water-study.learning.'+flag,type:'learning_evidence_committed',payload:{evidence}});
    }
    this.commit('water-study.'+flag,drafts,'learning');
  }
  private waterStudyInteraction(choice?:string):EpisodeResult{
    const say=(text:string):EpisodeResult=>({accepted:true,text,speaker:'隐士'});
    if(!this.has('debrief')||!this.has('practiced'))return say('先完成原来的安全练习，和我复盘，再来试可选的回忆练习。');
    if(!this.hasWaterStudy('seen')){
      if(choice==='water:observe'){
        if(!waterStudyReady(this.physical.practice))return say('先让上次的水沿槽流完，再观察接水盆；不会清空原来的水。');
        this.markWaterStudy('seen');
      }else return {...say('想确认自己记住了什么，可以再观察石槽里的水与壶上的注音。旧练习仍然保留，这次不会自动发放奖励。'),
        actions:[{id:'water:observe',label:'重新观察水与注音'}]};
    }
    if(this.hasWaterStudy('completed'))return say('你回忆了 telo（水／液体），预测并显化的一份水已真正到达接水盆。记下一次有情境提示的理解证据，不等于熟练掌握；没有再提高 MP、容量或报酬。');
    if(!this.hasWaterStudy('attuned')){
      if(choice==='water:attune')this.markWaterStudy('attuned');
      else return {...say('telo 指水，也可以泛指液体；不是“让水听话”的命令。已有木楔只是修好了漏口。用这里不可带走的普通共鸣嵌片校准后，再收起注音试着回忆。'),
        actions:[{id:'water:attune',label:'用水槽嵌片校准媒介'}]};
    }
    if(this.hasWaterStudy('casting'))return say('这一份水还在沿槽流动。关上面板看它到达右侧接水盆；不会再次扣 MP 或补放水。');
    if(this.hasWaterStudy('predicted')){
      if(choice==='water:confirm'){
        if(!waterStudyReady(this.physical.practice))return say('先等槽内正在流动的水走完，再确认；尚未扣 MP。');
        const mp=this.truth.mp;
        if(mp.currentMp<WATER_STUDY.cost)return {...say('当前 MP 不足 2。可以去左侧坐垫恢复；预测保留，尚未扣费，原来的旅途不受影响。'),
          actions:[{id:'water:confirm',label:'再次检查并确认释放（2 MP）'}]};
        const next=structuredClone(this.physical.practice);
        if(supplyEpisodeWater(next,WATER_STUDY.amount,this.controls('practice'))!==WATER_STUDY.amount)return say('出水位置受阻，尚未扣 MP；先观察现场。');
        const n=this.physical.casts+1,study:WaterStudyState={version:1,baselineCollected:collectedEpisodeWater(this.physical.practice),
          castIndex:n,startTick:this.physical.practice.tick};
        this.commit('cast.'+n,[{eventId:'episode.cast.'+n,type:'mp_replaced',
          payload:{mp:{...mp,currentMp:mp.currentMp-WATER_STUDY.cost,worldVersion:mp.worldVersion+1}}}],'cast');
        this.markWaterStudy('casting',[{eventId:'episode.water-study.origin',type:'world_flag_set',
          payload:{flagId:'forest.episode.water-study.origin',value:waterStudyOrigin(study),scope:'global'}}]);
        // Preserve the original practice completion baseline and all previously collected water.
        this.physical.practice=next;this.physical.casts=n;this.physical.waterStudy=study;
        return {accepted:true,text:'释放已确认，请观察这份水实际到达接水盆。',resumeWorld:true};
      }
      return {...say('预测已记下。固定小量显化：2 MP、32 格水、零初速度，受重力；木楔和旧水保留。确认才扣费，也可以先离开。'),
        actions:[{id:'water:confirm',label:'确认释放（2 MP）'}]};
    }
    if(choice==='water:hint')return {...say('复看注音：telo，水／液体。显化水仍受重力，会沿有木楔支撑的石槽往低处流；看提示本身不算理解成功。'),
      actions:[{id:'water:recall',label:'收起注音，重新回忆'}]};
    if(choice?.startsWith('water:predict:')){
      if(parseWaterPrediction(choice)){this.markWaterStudy('predicted');return this.waterStudyInteraction();}
      return {...say('词语或流向预测还没有对应上；没有扣 MP，也没有写入成功证据。'),choice:'water-recall',
        actions:[{id:'water:hint',label:'复看水槽注音'}]};
    }
    return {...say('回忆表示水／液体的那个词，再预测：在槽左端显化一份水后，它会怎样运动？这是有情境提示的练习。'),choice:'water-recall',
      actions:[{id:'water:hint',label:'复看水槽注音'}]};
  }
  hasForce(flag:ForceFlag):boolean{return this.truth.world.flags['global:forest.episode.force.'+flag]?.value===true;}
  hasNodeMotion(flag:NodeMotionFlag):boolean{return this.truth.world.flags['global:forest.episode.node-motion.'+flag]?.value===true;}
  private markNodeMotion(flag:NodeMotionFlag,drafts:SessionEventDraft[]=[]):void{
    if(this.hasNodeMotion(flag))return;
    this.commit('node-motion.'+flag,[...drafts,{eventId:'episode.node-motion.'+flag,type:'world_flag_set',
      payload:{flagId:'forest.episode.node-motion.'+flag,value:true,scope:'global'}}],flag==='cast'?'cast':'learning');
  }
  get nodeMotionNotes():string{
    const s=this.physical.nodeMotion;if(!s)return '';
    return this.hasNodeMotion('completed')?'运动滑轨 · 下轨先减速再反向，上轨仍向右。tawa 改变运动，方向由焦点决定，不是瞬移。仅记录第二次 H1 场景理解，不提升容量或攻击资格。':
      s.castAge!==undefined?'运动滑轨 · 已付 2 MP，留在时间对照台旁看下轨实际反向；未验证结果前不记录理解。':
      '运动滑轨 · 上下两轨正常同向移动。机械参照不计作学习；已在水轮理解 tawa 后，可收起提示自己表达，预览并确认一次隔离练习。';
  }
  previewNodeMotion(){
    const s=this.physical.nodeMotion,mp=this.truth.mp;
    if(this.nearest()?.id!=='node-time'||!s||s.referenceAge!==NODE_MOTION.ticks||s.castAge!==undefined||
      !this.hasNodeMotion('predicted')||!nodeMotionWordReady(this.truth)||!this.has('debrief'))return null;
    return {planId:sha256Canonical({profile:'node-motion-v1',tick:this.physical.tick,player:this.physical.player,mp} as unknown as JsonValue),
      cost:NODE_MOTION.cost,canConfirm:mp.currentMp>=NODE_MOTION.cost,
      reason:mp.currentMp<NODE_MOTION.cost?'MP 不足，不降档、不扣费；可原路回隐士坐垫恢复。':
        '仅下轨：向左作用 0.4 秒，随后自由滑行；不移动人物，不生成物质。确认支付 2 MP。'};
  }
  confirmNodeMotion(planId:string):EpisodeResult{
    const p=this.previewNodeMotion();
    if(!p||p.planId!==planId||!p.canConfirm)return {accepted:false,choice:'node-motion-cast',text:p?.reason??'预览已失效，请靠近时间对照台重新预览；未扣 MP。'};
    const mp=this.truth.mp;
    this.markNodeMotion('cast',[{eventId:'episode.node-motion.mp',type:'mp_replaced',
      payload:{mp:{...mp,currentMp:mp.currentMp-NODE_MOTION.cost,worldVersion:mp.worldVersion+1}}}]);
    this.physical.nodeMotion!.castAge=0;
    return {accepted:true,text:'上下轨已同时松开，仅下轨接收有限作用；留在旁边观察。',resumeWorld:true};
  }
  private advanceNodeMotion():void{
    const s=this.physical.nodeMotion;if(!s||this.nearest()?.id!=='node-time')return;
    advanceNodeMotion(s);
    if(nodeMotionVerified(s)&&!this.hasNodeMotion('completed'))this.markNodeMotion('completed',[
      {eventId:'episode.node-motion.evidence',type:'learning_evidence_committed',payload:{evidence:nodeMotionEvidence(this.session.sessionId)}}]);
  }
  private nodeMotionInteraction(choice:string):EpisodeResult{
    const s=this.physical.nodeMotion;
    if(choice==='rail:reference'&&!this.hasNodeMotion('predicted')&&s?.castAge===undefined){
      this.physical.nodeMotion={version:1,referenceAge:0};
      return {accepted:true,text:'同时松开两轨的机械锁扣；两块滑块只靠同样的初速度滑行。',resumeWorld:true};
    }
    if(this.hasNodeMotion('completed'))return {accepted:true,text:this.nodeMotionNotes+'本轮施放已经记录，不重复扣费或授予证据。'};
    if(s?.castAge!==undefined)return {accepted:true,text:this.nodeMotionNotes};
    if(!s||s.referenceAge<NODE_MOTION.ticks)return {accepted:true,text:'时间对照台上方有两条隔离滑轨。单刻痕上轨和双刻痕下轨使用同样的滑块，先看机械参照。可跳过此练习，原主线通路不受影响。',
      actions:[{id:'rail:reference',label:'运行滑轨机械参照'}]};
    if(!nodeMotionWordReady(this.truth)||!this.has('debrief'))return {accepted:true,text:'两轨都向右。先回工坊水轮支架完成运动词的观察、调谐与预测，并完成隐士安全复盘，再尝试施放。此处不会自动授予词语。'};
    if(this.hasNodeMotion('predicted'))return {accepted:true,choice:'node-motion-cast',text:'表达与预测已准备好；先预览，再明确确认。'};
    if(choice==='rail:hint')return {accepted:true,text:'tawa 表示去、移动；不是向左，也不是瞬移。上下轨同向，焦点只朝左作用于下轨。先比较速度的变化。',
      actions:[{id:'rail:recall',label:'收起提示，自己表达'}]};
    if(parseNodeMotionPrediction(choice)){
      this.markNodeMotion('predicted');return {accepted:true,choice:'node-motion-cast',text:'预测已记录，尚未施放，也未记作理解。请预览确认。'};
    }
    return {accepted:!choice.startsWith('rail:predict:'),choice:'node-motion-recall',
      text:(choice.startsWith('rail:predict:')?'表达或预测尚不符合此机关；未扣 MP。':'')+
        '两轨原本向右。现在用已学的运动词，只让下轨接受向左的有限作用；它足以克服起始速度。预测结束时下轨与上轨的方向关系。',
      actions:[{id:'rail:hint',label:'查看运动词提示'}]};
  }
  hasArchiveRig(flag:'coupled'|'collected'):boolean{return hasArchiveRigFlag(this.truth,flag);}
  private rigWaterReady():boolean{return this.hasNodeWater('long.completed')&&this.waterwayWorld().longSatisfied;}
  get archiveRigStatus():string{
    const s=this.physical.archiveRig;if(!s)return this.rigWaterReady()?'ready':'locked';
    const f=archiveRigFrame(s);return this.hasArchiveRig('collected')?'recorded':f.delivered?'delivered':f.working?'moving':'stalled';
  }
  get archiveRigNotes():string{
    const s=this.physical.archiveRig;if(!s)return '';
    return '档案取回架 · '+(this.hasArchiveRig('collected')?RIG_NOTE:archiveRigFrame(s).delivered?'附页已送到收件端，需明确取出后记入日志。':'先用实际双杯水位解锁，再比较转向与有限供能；手摇可救回。')+
      archiveRigAccounting(s)+'这次组合应用保留真实操作记录，不自动增加词语证据、熟练度、能力或物品。';
  }
  private commitRigAction(kind:RigKind,direction?:-1|1):void{
    const s=this.physical.archiveRig!,next=appendArchiveRig(s,kind,direction),index=s.events.length,event=next.events[index]!,mp=this.truth.mp;
    const drafts:SessionEventDraft[]=kind==='winch'?[]:[{eventId:'episode.archive-rig.mp.'+index,type:'mp_replaced',
      payload:{mp:{...mp,currentMp:mp.currentMp-ARCHIVE_RIG.cost,worldVersion:mp.worldVersion+1}}}];
    drafts.push({eventId:'episode.archive-rig.action.'+index,type:'world_flag_set',
      payload:{flagId:'forest.episode.archive-rig.action.'+index,value:sha256Canonical(event as unknown as JsonValue),scope:'global'}});
    this.commit('archive-rig.action.'+index,drafts,kind==='winch'?'world':'cast');this.physical.archiveRig=next;
  }
  previewArchiveRig(input:string,direction:number){
    const word=parseRigWord(input),s=this.physical.archiveRig,mp=this.truth.mp;
    if(this.nearest()?.id!=='node-archive'||!s||!this.rigWaterReady())return null;
    const kind=word==='tawa'?'motion':'energy',validDirection=direction===-1||direction===1;
    const ready=word!==null&&rigWordReady(this.truth,word),unused=canOperateArchiveRig(s,kind);
    const canConfirm=ready&&unused&&validDirection&&mp.currentMp>=ARCHIVE_RIG.cost;
    const reason=!word?'这里只支持独立的运动词或能量词；水与尺度由左侧真实水路负责，未支持的连写不会收费。':
      !ready?'尚未完成该词理解与隐士复盘，可用手摇绞盘回收。':!validDirection?'请选择左／右焦点方向。':
      !unused?'这项输入已使用、手摇已接管或滑架已到站；不重复扣费，可用手摇回收。':mp.currentMp<ARCHIVE_RIG.cost?'MP 不足，不扣费；可手摇或沿旧路回隐士休息。':
      word==='tawa'?'支付 2 MP，使换向盘在 24 tick 内转向'+(direction===-1?'左侧收件端':'右侧止挡')+'；不瞬移滑架，不补入牵引能量。':
      '支付 2 MP，向牵引储能补入 20 格有限能量；当前朝'+(archiveRigFrame(s).gear===-1?'左':'右')+'。水位只解锁，不供能；撞止挡会空耗。';
    return {planId:sha256Canonical({profile:'archive-rig-v1',word,direction,tick:this.physical.tick,player:this.physical.player,mp,state:s} as unknown as JsonValue),canConfirm,reason};
  }
  confirmArchiveRig(planId:string,input:string,direction:number):EpisodeResult{
    const p=this.previewArchiveRig(input,direction),word=parseRigWord(input);
    if(!p||p.planId!==planId||!p.canConfirm||!word)return {accepted:false,choice:'archive-rig',text:p?.reason??'预览失效；靠近旱季配水档案重新预览，没有扣 MP。'};
    this.commitRigAction(word==='tawa'?'motion':'energy',word==='tawa'?direction as -1|1:undefined);
    return {accepted:true,text:word==='tawa'?'换向盘正在旋转，滑架位置不变。收起面板观察，动力仍需另行提供。':'有限能量已接入牵引储槽。看方向、位置和余量；错误朝向可用手摇绞盘救回。',resumeWorld:true};
  }
  private advanceArchiveRig():void{
    if(this.physical.archiveRig&&this.nearest()?.id==='node-archive'&&this.rigWaterReady())advanceArchiveRig(this.physical.archiveRig);
  }
  private archiveRigInteraction(choice:string):EpisodeResult{
    const s=this.physical.archiveRig;
    if(!s){
      if(!this.rigWaterReady())return {accepted:true,text:'档案上方有一份卡在右侧滑架中的检修附页。水位锁扣仍然闭合：先到左侧材质承托台的串联水槽，让窄口和隔开的双杯实际接水。魔法或有限备用水箱都可以。原旱季档案、碎片座和主线路线不受影响。'};
      if(choice!=='rig:couple')return {accepted:true,text:'双杯已有实际水位。连接水位联杆只解除滑架锁扣，不刷入水、不提供能量，也不消耗之前装置的记录。',
        actions:[{id:'rig:couple',label:'接上双杯水位联杆'}]};
      this.commit('archive-rig.coupled',[{eventId:'episode.archive-rig.coupled',type:'world_flag_set',
        payload:{flagId:'forest.episode.archive-rig.coupled',value:true,scope:'global'}}]);
      this.physical.archiveRig={version:1,age:0,events:[]};return this.archiveRigInteraction('rig:inspect');
    }
    const f=archiveRigFrame(s);
    if(this.hasArchiveRig('collected'))return {accepted:true,text:this.archiveRigNotes};
    if(f.delivered){
      if(choice==='rig:take'){
        this.commit('archive-rig.collected',[{eventId:'episode.archive-rig.collected',type:'world_flag_set',
          payload:{flagId:'forest.episode.archive-rig.collected',value:true,scope:'global'}}]);
        return {accepted:true,text:this.archiveRigNotes};
      }
      return {accepted:true,text:'滑架已到收件端，制动器留住未用完的能量；未返还 MP。检修附页现在可以取出。'+archiveRigAccounting(s),
        actions:[{id:'rig:take',label:'取出并记录检修附页'}]};
    }
    if(choice==='rig:winch'&&canOperateArchiveRig(s,'winch')){
      this.commitRigAction('winch');return {accepted:true,text:'手动夹住换向盘并向收件端回摇。劳动按实际所需补入牵引能量，不消耗 MP、不退款，也不伪造魔法学习。约三秒内可收回；收起面板留在旁边观察。',resumeWorld:true};
    }
    return {accepted:true,choice:s.events.some(e=>e.kind==='winch')?undefined:'archive-rig',
      text:'目标是把右侧附页送到左侧收件端。当前滑架 '+f.position+' px，传动朝'+(f.gear===-1?'左':'右')+'，'+
        (f.selectorRemaining?'换向盘还在转动；':'')+'只改变方向不会自动供能，只供能也不保证方向正确。可分次输入 tawa 或 wawa，预览后分别确认；这不是五词连写咒语。'+archiveRigAccounting(s),
      actions:canOperateArchiveRig(s,'winch')?[{id:'rig:winch',label:'改用手摇绞盘回收'}]:undefined};
  }
  hasNodeWater(flag:NodeWaterFlag):boolean{return this.truth.world.flags['global:forest.episode.node-water.'+flag]?.value===true;}
  private markNodeWater(flag:NodeWaterFlag,drafts:SessionEventDraft[]=[],domain:'world'|'cast'|'learning'='world'):void{
    if(this.hasNodeWater(flag))return;
    this.commit('node-water.'+flag,[...drafts,{eventId:'episode.node-water.'+flag,type:'world_flag_set',
      payload:{flagId:'forest.episode.node-water.'+flag,value:true,scope:'global'}}],domain);
  }
  private waterwayWorld():NodeWaterWorld{return this.nodeWaterPhysics??=new NodeWaterWorld(this.physical.nodeWater);}
  get nodeWaterCells():readonly number[]{return this.waterwayWorld().cells();}
  get nodeWaterFrame(){return {cells:this.waterwayWorld().cells(),collected:this.waterwayWorld().collected,total:this.waterwayWorld().totalWater};}
  get nodeWaterStage():NodeWaterStage{return this.hasNodeWater('short.completed')?'long':'short';}
  get nodeWaterNotes():string{
    const s=this.physical.nodeWater;if(!s)return '';
    return '地下串联接水槽 · '+WATER_STAGES.map(k=>!s[k]? (k==='short'?'窄口':'双槽')+'尚未供水':
      (k==='short'?'窄口':'双槽')+'：'+(s[k]!.source==='cast'?'施法供水':'手动释放有限旧水')+
      (this.hasNodeWater(`${k}.completed`)?'，实际接通':'，等待实际接水')).join('；')+
      '。原水箱共 240 格；显化额外增加 48／192 格水。手动供水不记作语言理解；此处不影响三路配水或主线通行。';
  }
  private nodeWaterZones():LivingSafetyZone[]{
    const p=this.physical.player;return [{entityId:'player',boundsPx:{x:p.x-NODE_WATER.x,y:p.y-NODE_WATER.y,width:12,height:14}}];
  }
  previewNodeWater(){
    const stage=this.nodeWaterStage,s=this.physical.nodeWater,mp=this.truth.mp;
    if(this.nearest()?.id!=='node-material'||s?.[stage]||!this.hasNodeWater(`${stage}.predicted`)||
      !nodeWaterWordsReady(this.truth,stage)||!this.has('debrief'))return null;
    const {plan}=previewNodeWaterWorld(s,stage,mp.currentMp,mp.maxMp,this.nodeWaterZones());
    const supported=stage==='short'||this.hasNodeWater('long.braced'),capacity=this.truth.capabilities.expressionCapacityWords>=2;
    const canConfirm=supported&&capacity&&plan.canConfirm;
    return {plan,planId:sha256Canonical({profile:'node-water-v1',stage,tick:this.physical.tick,player:this.physical.player,mp,state:s,supported,capacity,plan:plan.planId} as unknown as JsonValue),
      canConfirm,reason:!supported?'先固定长口支架，不会自动缩短。':!capacity?'媒介需要两词容量；可改走手动水箱。':
        !plan.canConfirm?(mp.currentMp<nodeWaterCost(stage)?'MP 不足，未扣费；沿原路回隐士坐垫恢复，或选择手动水箱。':'空间或生物安全区不允许这次显化，未扣费。'):
        '固定截面 12 px、长度 '+(stage==='short'?16:64)+' px，向右、零初速度、受重力、非攻击。明确支付 '+nodeWaterCost(stage)+' MP；接水结果不会由确认按钮直接完成。'};
  }
  confirmNodeWater(planId:string):EpisodeResult{
    const p=this.previewNodeWater();
    if(!p||p.planId!==planId||!p.canConfirm)return {accepted:false,choice:'node-water-cast',text:p?.reason??'预览已失效，靠近材质承托台重新预览；没有扣 MP。'};
    const stage=this.nodeWaterStage,mp=this.truth.mp,{world,plan}=previewNodeWaterWorld(this.physical.nodeWater,stage,mp.currentMp,mp.maxMp,this.nodeWaterZones());
    const result=world.confirm(plan,this.nodeWaterZones());
    if(!result.committed||result.mpCharge!==nodeWaterCost(stage))return {accepted:false,text:'物理显化被拒绝，没有扣 MP。'};
    this.markNodeWater(`${stage}.started`,[{eventId:'episode.node-water.mp.'+stage,type:'mp_replaced',
      payload:{mp:{...mp,currentMp:mp.currentMp-result.mpCharge,worldVersion:mp.worldVersion+1}}}],'cast');
    this.physical.nodeWater??={version:1};this.physical.nodeWater[stage]={source:'cast',age:0};this.nodeWaterPhysics=world;
    return {accepted:true,text:'水已显化。留在承托台旁观察实际下落与接水，关闭面板才继续。',resumeWorld:true};
  }
  private advanceNodeWater():void{
    const s=this.physical.nodeWater;if(!s||this.nearest()?.id!=='node-material')return;
    const stage=this.nodeWaterStage,run=s[stage];if(!run||run.age>=NODE_WATER.ticks)return;
    const world=this.waterwayWorld();world.advance(stage);run.age++;
    if(run.age!==NODE_WATER.ticks)return;
    const satisfied=stage==='short'?world.shortSatisfied:world.longSatisfied;if(!satisfied)return;
    if(stage==='short')world.openBaffle();
    const words:('telo'|'lili'|'suli')[]=run.source==='cast'?[stage==='short'?'lili':'suli']:[];
    if(stage==='long'&&run.source==='cast'&&s.short?.source==='cast')words.push('telo');
    this.markNodeWater(`${stage}.completed`,words.map(word=>({eventId:'episode.node-water.evidence.'+word,
      type:'learning_evidence_committed',payload:{evidence:nodeWaterEvidence(this.session.sessionId,word)}})),words.length?'learning':'world');
  }
  private nodeWaterInteraction(choice:string):EpisodeResult{
    const stage=this.nodeWaterStage,s=this.physical.nodeWater,run=s?.[stage];
    if(this.hasNodeWater('long.completed'))return {accepted:true,text:this.nodeWaterNotes+'两只接水触点都已压下，检修指示闩打开；不重复扣费或授予证据。'};
    if(run)return {accepted:true,text:this.nodeWaterNotes+'请收起面板留在旁边观察。'};
    const manual={id:'waterway:tool',label:stage==='short'?'手动释放窄口备用水箱':'手动释放双槽备用水箱'};
    if(choice==='waterway:tool'){
      const world=this.waterwayWorld();world.openTool(stage);
      this.markNodeWater(`${stage}.started`);this.physical.nodeWater??={version:1};this.physical.nodeWater[stage]={source:'tool',age:0};
      return {accepted:true,text:'只打开备用水箱底阀，旧水受重力流下；不扣 MP、不凭工具授予学习。一次有限水源，不会重复补水。',resumeWorld:true};
    }
    if(choice==='waterway:brace'&&stage==='long')this.markNodeWater('long.braced');
    const actions=[manual,...(stage==='long'&&!this.hasNodeWater('long.braced')?[{id:'waterway:brace',label:'固定长口支架'}]:[])];
    if(!nodeWaterWordsReady(this.truth,stage)||!this.has('debrief'))return {accepted:true,text:'这是独立的串联检修水槽。窄口先接水才能打开下一级挡片；之后要让隔开的两只杯子都接到水。可直接使用备用水箱；施法须先在隐士和蓄水室完成对应词的理解，不会在这里自动补学。',actions};
    if(this.hasNodeWater(`${stage}.predicted`))return {accepted:true,choice:'node-water-cast',text:'表达与预测已准备好。预览会核对空间、支撑和 MP，再明确确认。',actions};
    if(choice==='waterway:hint')return {accepted:true,text:'telo 表达水／液体；lili 在本机关缩短水结构，suli 延长结构，不是改变冲击威力。第一段窄口只能容纳短段；第二段必须跨过中间隔板上方，覆盖两只接水杯。',
      actions:[{id:'waterway:recall',label:'收起提示，自己写水路表达'},...actions]};
    if(parseNodeWaterPrediction(choice,stage)){
      this.physical.nodeWater??={version:1};this.markNodeWater(`${stage}.predicted`,[],'learning');
      return {accepted:true,choice:'node-water-cast',text:'只记录了预测，尚未扣 MP 或写入理解。',actions};
    }
    return {accepted:!choice.startsWith('waterway:predict:'),choice:'node-water-recall',
      text:(choice.startsWith('waterway:predict:')?'表达或预测还不符合现场，未扣 MP。':'')+
        (stage==='short'?'窄口前只有 22 px 空间，接水可释放下一级挡片。写出能通过窄口的水表达，预测落点。':
        '挡片已打开；远杯在焦点右侧 40 px 之外，两个杯子下方仍有隔板。写出同时覆盖两杯的水表达，预测结果。'),
      actions:[{id:'waterway:hint',label:'查看水与尺度提示'},...actions]};
  }
  hasNodeEnergy(flag:NodeEnergyFlag):boolean{return this.truth.world.flags['global:forest.episode.node-energy.'+flag]?.value===true;}
  private markNodeEnergy(flag:NodeEnergyFlag,drafts:SessionEventDraft[]=[]):void{
    if(this.hasNodeEnergy(flag))return;
    this.commit('node-energy.'+flag,[...drafts,{eventId:'episode.node-energy.'+flag,type:'world_flag_set',
      payload:{flagId:'forest.episode.node-energy.'+flag,value:true,scope:'global'}}],flag==='cast'?'cast':'learning');
  }
  get nodeEnergyNotes():string{
    const s=this.physical.nodeEnergy;if(!s)return '';
    return (this.hasNodeEnergy('completed')?'蓄能提升机 · 右机越过门闩触点后耗尽，左机只升了一小段。输入变成提升做功和损耗；不是无限动力，也不改变负载质量。仅新增第二次 H1 理解，不授予熟练掌握、容量或攻击资格。':
      s.castAge!==undefined?'蓄能提升机 · 已付 2 MP，留在守恒核验槽旁观察；实际提升并耗尽前不记录理解。':
      '蓄能提升机 · 两台手摇参照使用相同负载与传动速度；工具观察不计作词语学习。')+nodeEnergyAccounting(s);
  }
  previewNodeEnergy(){
    const s=this.physical.nodeEnergy,mp=this.truth.mp;
    if(this.nearest()?.id!=='node-conservation'||!s||s.referenceAge!==NODE_ENERGY.referenceTicks||s.castAge!==undefined||
      !this.hasNodeEnergy('predicted')||!nodeEnergyWordReady(this.truth)||!this.has('debrief'))return null;
    return {planId:sha256Canonical({profile:'node-energy-v1',tick:this.physical.tick,player:this.physical.player,mp} as unknown as JsonValue),
      cost:NODE_ENERGY.cost,canConfirm:mp.currentMp>=NODE_ENERGY.cost,
      reason:mp.currentMp<NODE_ENERGY.cost?'MP 不足，不降档、不扣费；可沿原路回隐士坐垫恢复。':
        '仅右机补入 20 格机关能量。两机各由手摇提供 10 格参照，传动每份消耗的四分之三用于提升、四分之一成为损耗；速度、质量不变。明确支付 2 MP，不补水、不伤害生物。'};
  }
  confirmNodeEnergy(planId:string):EpisodeResult{
    const p=this.previewNodeEnergy();
    if(!p||p.planId!==planId||!p.canConfirm)return {accepted:false,choice:'node-energy-cast',text:p?.reason??'预览已失效；靠近守恒核验槽重新预览，没有扣 MP。'};
    const mp=this.truth.mp;
    this.markNodeEnergy('cast',[{eventId:'episode.node-energy.mp',type:'mp_replaced',
      payload:{mp:{...mp,currentMp:mp.currentMp-NODE_ENERGY.cost,worldVersion:mp.worldVersion+1}}}]);
    this.physical.nodeEnergy!.castAge=0;
    return {accepted:true,text:'机械收回负载、手摇重置参照；右机额外接入有限能量。留在旁边，看能量降低、负载升高并最终停止。',resumeWorld:true};
  }
  private advanceNodeEnergy():void{
    const s=this.physical.nodeEnergy;if(!s||this.nearest()?.id!=='node-conservation')return;
    advanceNodeEnergy(s);
    if(nodeEnergyVerified(s)&&!this.hasNodeEnergy('completed'))this.markNodeEnergy('completed',[
      {eventId:'episode.node-energy.evidence',type:'learning_evidence_committed',payload:{evidence:nodeEnergyEvidence(this.session.sessionId)}}]);
  }
  private nodeEnergyInteraction(choice:string):EpisodeResult{
    const s=this.physical.nodeEnergy;
    if(choice==='energy:reference'&&!this.hasNodeEnergy('predicted')&&s?.castAge===undefined){
      this.physical.nodeEnergy={version:1,referenceAge:0};
      return {accepted:true,text:'手摇给两机各蓄入相同有限能量，再松开传动锁。棘轮防止停机后负载落回；只在封闭机关里比较。',resumeWorld:true};
    }
    if(this.hasNodeEnergy('completed'))return {accepted:true,text:this.nodeEnergyNotes+'本轮已记录，不再收费或重复授予证据。'};
    if(s?.castAge!==undefined)return {accepted:true,text:this.nodeEnergyNotes};
    if(!s||s.referenceAge<NODE_ENERGY.referenceTicks)return {accepted:true,text:'守恒核验槽上方是两台封闭的蓄能提升机。单刻痕左机作参照，双刻痕右机可接收有限补能；先手摇比较同样的蓄能。它不连通主水路，不是玩家升降平台，也不挡住主线。',
      actions:[{id:'energy:reference',label:'手摇运行提升参照'}]};
    if(!nodeEnergyWordReady(this.truth)||!this.has('debrief'))return {accepted:true,text:'两机在能量耗尽后停在同样高度。先完成回流检修渠测力器的力量词理解和隐士安全复盘，再尝试施放；工具参照不会自动补学词语。'+nodeEnergyAccounting(s)};
    if(this.hasNodeEnergy('predicted'))return {accepted:true,choice:'node-energy-cast',text:'表达和预测已准备好，尚未施放。先预览，再明确确认扣费。'};
    if(choice==='energy:hint')return {accepted:true,text:'wawa 可表达力量、能量。这里补入的是有限可用能量；负载和传动速度没有改变，提升与摩擦都会耗能。增加输入不等于永远运转或必然增加伤害。',
      actions:[{id:'energy:recall',label:'收起提示，自己表达'}]};
    if(parseNodeEnergyPrediction(choice)){
      this.markNodeEnergy('predicted');return {accepted:true,choice:'node-energy-cast',text:'预测已记录；只有实际提升和能量收支验证后才记录理解。'};
    }
    return {accepted:!choice.startsWith('energy:predict:'),choice:'node-energy-recall',
      text:(choice.startsWith('energy:predict:')?'表达或预测还不符合这个机关，没有扣 MP。':'')+
        '参照能量只够提升一小段。用已学的力量／能量词给右机补入有限能量，不换负载、不改变传动速度；预测它会怎样。'+nodeEnergyAccounting(s),
      actions:[{id:'energy:hint',label:'查看能量词提示'}]};
  }
  get nodeExperimentNotes():string {
    const runs=this.physical.nodeExperiments;
    if(!runs)return '';
    return (Object.keys(runs) as NodeExperiment[]).map(kind=>nodeExperimentSummary(kind,runs[kind]!)).join(' ')+
      '这是现场对照记录，不是词语学习或施法证据；复位只收回演示物，不改动章节进度。';
  }
  private nodeExperimentInteraction(kind:NodeExperiment,choice?:string):EpisodeResult {
    if(kind==='material'&&choice?.startsWith('waterway:'))return this.nodeWaterInteraction(choice);
    if(kind==='time'&&choice?.startsWith('rail:'))return this.nodeMotionInteraction(choice);
    if(kind==='conservation'&&choice?.startsWith('energy:'))return this.nodeEnergyInteraction(choice);
    if(choice==='experiment:normal'||choice==='experiment:anomaly'){
      this.physical.nodeExperiments??={};
      this.physical.nodeExperiments[kind]=beginNodeExperiment(choice==='experiment:normal'?'normal':'anomaly');
      return {accepted:true,text:'已松开机械锁扣；留在装置旁观察。',resumeWorld:true};
    }
    if(choice==='experiment:reset'){
      delete this.physical.nodeExperiments?.[kind];
      if(this.physical.nodeExperiments&&!Object.keys(this.physical.nodeExperiments).length)delete this.physical.nodeExperiments;
    }
    const run=this.physical.nodeExperiments?.[kind];
    if(choice==='experiment:ledger'&&kind==='conservation'&&run?.age===NODE_EXPERIMENTS.conservation.ticks)run.ledgerOpen=true;
    return {accepted:true,text:(kind==='gravity'?
      '两只同重铅锤从中线松开。单刻痕左槽是正常区，双刻痕右槽可接入局部异常；细绳和上下挡块把铅锤限制在槽内。':
      kind==='time'?'两只同长摆从同一角度松开。单刻痕左槽是正常区，双刻痕右槽可接入时间迟滞区；底下的小刻痕记录实际越过中线的次数。':
      kind==='material'?'两槽各有十六粒陶粒和一块石板。单刻痕左槽是正常区，双刻痕右槽可接入局部异常；比较陶粒是否被板面承托。':
      '两槽各有十六滴旧水。单刻痕左槽是正常区，双刻痕右槽可接入局部异常。先看可见出水，再打开下方隔离仓，核对整套装置的水量。')+
      (run?nodeExperimentSummary(kind,run):'先让两槽正常运行，再接入右槽异常比较。')+
      '离开装置旁或打开面板会暂停。工具不消耗 MP，不改变人物或水路，也不授予词语掌握。',
      actions:[{id:'experiment:normal',label:'两槽正常对照'},{id:'experiment:anomaly',label:'接入右槽异常对照'},
        ...(kind==='material'?[{id:'waterway:inspect',label:'查看上方串联接水槽'}]:[]),
        ...(kind==='time'?[{id:'rail:inspect',label:'查看上方运动滑轨'}]:[]),
        ...(kind==='conservation'?[{id:'energy:inspect',label:'查看上方蓄能提升机'}]:[]),
        ...(kind==='conservation'&&run?.age===NODE_EXPERIMENTS.conservation.ticks?[{id:'experiment:ledger',label:run.ledgerOpen?'重看整套水量账':'打开隔离仓核账'}]:[]),
        ...(run?[{id:'experiment:reset',label:'机械复位'}]:[])]};
  }
  get forceView(){return this.physical.forceStudy?forceStudyView(this.physical.forceStudy):null;}
  get shardSyncStage(){return this.physical.shardSync?.phase??'unvisited';}
  get epilogueSealed(){return hasEpilogueFlag(this.truth,'sealed');}
  get returnObserved(){return hasForestReturn(this.truth);}
  get epilogueStage(){return this.returnObserved?'returned':this.epilogueSealed?'sealed':hasEpilogueFlag(this.truth,'reviewed')?'reviewed':'unvisited';}
  get epilogueNotes():string{
    if(!this.hasLead('recorded'))return '';
    return (this.returnObserved?'本次水路调查的尾声与回访已记下。可以留在森林继续探索，远方地区暂未开放。':
      this.epilogueSealed?'分配与线索已封存，聚落旧门可以双向通行。回村向工务人交代后，可主动记下回访结语。':
      '地下右侧旧门旁可核对并封存本次分配与线索；原路仍可往返。')+
      this.allocationSummary+'这只是有限容量下的临时选择，不是三方问题已经解决。原碎片仍由你保管，能力与学习需要继续积累。';
  }
  private epilogueInteraction(choice?:string):EpisodeResult{
    const say=(text:string,actions?:EpisodeResult['actions']):EpisodeResult=>({accepted:true,text,actions});
    if(!forestEpilogueReady(this.truth))return say('旧门的交接簿还缺记录。先完成碎片同步和实际配水，并在档案里记下位点方向；左侧检修路始终可以返回。');
    if(this.epilogueSealed){
      if(choice==='epilogue:depart'){this.travel('settlement',810);return say('你顺着干燥的检修坡回到聚落。该把旧水渠的事告诉工务人了。');}
      return say(this.epilogueNotes,[{id:'epilogue:depart',label:'沿旧门返回聚落'}]);
    }
    if(choice==='epilogue:review'&&!hasEpilogueFlag(this.truth,'reviewed'))this.markEpilogue('reviewed');
    if(choice==='epilogue:seal'&&hasEpilogueFlag(this.truth,'reviewed')){
      this.markEpilogue('sealed',[
        {eventId:'episode.'+FOREST_EPILOGUE_FLAG,type:'world_flag_set',payload:{flagId:FOREST_EPILOGUE_FLAG,value:true,scope:'region',regionId:MIGRATION_REGION}},
        {eventId:'episode.epilogue.quest',type:'quest_stage_set',payload:{questId:'ch01_underground_water_allocation',stageId:'completed',
          stageOrdinal:(this.truth.quests.ch01_underground_water_allocation?.stageOrdinal??0)+1}},
      ]);
      return say('你把配水的安排和辨出的方向记在簿上，收起碎片，抽开门闩。旧门通了。',[{id:'epilogue:depart',label:'沿旧门返回聚落'}]);
    }
    return say(this.allocationSummary+SITE_LEAD_TEXT+'成年动物与幼体的迁徙记录仍在。修复没有抹去旧改道的代价；封存本次记录后，可以拆下内侧门闩回村。',
      [{id:hasEpilogueFlag(this.truth,'reviewed')?'epilogue:seal':'epilogue:review',label:hasEpilogueFlag(this.truth,'reviewed')?'封存本次选择并打开旧门':'核对本次分配与碎片记录'}]);
  }
  private markEpilogue(flag:'reviewed'|'sealed',extra:SessionEventDraft[]=[]):void{
    if(hasEpilogueFlag(this.truth,flag))return;
    this.commit('epilogue.'+flag,[{eventId:'episode.epilogue.'+flag,type:'world_flag_set',
      payload:{flagId:'forest.episode.epilogue.'+flag,value:true,scope:'global'}},...extra]);
  }
  async confirmEpilogueReturn():Promise<EpisodeResult>{
    if(this.nearest()?.id!=='worker'||!this.epilogueSealed||!this.hasLead('worker'))return {accepted:false,text:'请先封存记录，并在工务人身旁说明本次取舍。'};
    if(this.returnObserved)return this.epilogueReturn();
    const source=this.session;
    const r=await PrologueReturnFlowSession.observeForestEpilogue(source,FOREST_RETURN_TRANSACTION);
    if(this.session!==source||this.nearest()?.id!=='worker')return {accepted:false,text:'当前位置或进度已变化，没有提交回访；请重新确认。'};
    if(!r.accepted||!r.session)return {accepted:false,text:'回访前置尚未齐全，现有进度没有改动。'};
    this.session=r.session;this.truth=this.session.snapshot();return this.epilogueReturn();
  }
  private epilogueReturn(_choice?:string):EpisodeResult{
    const say=(text:string,actions?:EpisodeResult['actions']):EpisodeResult=>({accepted:true,text,actions,speaker:'工务人'});
    if(!this.epilogueSealed||!this.hasLead('worker'))return say('先封存地下记录，再说明旧改道和这次分配取舍；现在仍可继续调查。');

    return say(this.returnObserved
      ? '碎片你收好。要去找林子外头那些刻印，就带着它。想多待几天也行，你那张床还留着。'
      : '旧账我记下了。以后再动水渠，得叫上游下游的人都来。你那本笔记，这一页可以写完了吧？',
      this.returnObserved?[{id:'epilogue:recap',label:'重读本次回访结语'}]:[{id:'epilogue:return',label:'记下回访与下一段旅程'}]);
  }
  hasLead(flag:SiteLeadFlag):boolean{return hasSiteLead(this.truth,flag);}
  get leadStage(){return this.hasLead('recorded')?'recorded':this.hasLead('inspected')?'inspected':'unvisited';}
  get leadNotes():string{
    if(!this.hasLead('inspected'))return this.allocationMode?'配水已生效，可以回旱季配水档案查看同步后显露的位点索引。':'';
    return (this.hasLead('recorded')?'远方位点线索已记入旅途笔记。':'已看过位点索引，尚未记下方向；可回档案继续。')+SITE_LEAD_TEXT+
      (this.hasLead('worker')?'工务人已听过旧改道记录与本次分配取舍。':'可以向聚落工务人说明旧改道与本次取舍。')+
      (this.hasLead('hermit')?'隐士提醒：断线不代表终点，恢复旧网也可能唤醒危险系统。':'可以带着记录请隐士解读，旧练习仍可继续。')+
      '线索不是新地图入口；旧矿道和远方地区暂未开放。'+this.epilogueNotes;
  }
  private markLead(flag:SiteLeadFlag,extra:SessionEventDraft[]=[]):void{
    if(this.hasLead(flag))return;
    this.commit('lead.'+flag,[{eventId:'episode.lead.'+flag,type:'world_flag_set',
      payload:{flagId:'forest.episode.lead.'+flag,value:true,scope:'global'}},...extra]);
  }
  private siteLeadInteraction(target:'archive'|'worker'|'hermit',choice?:string):EpisodeResult{
    const say=(text:string,actions?:EpisodeResult['actions'],speaker?:string,systemNote?:string):EpisodeResult=>({accepted:true,text,actions,speaker,systemNote});
    if(!this.allocationMode)return say('先让已选择的三路配水实际生效，再查看同步后的位点索引。');
    if(target==='archive'){
      const history={id:'lead:history',label:'重读旱季改道记录'},inspect={id:'lead:inspect',label:'查看同步后的位点索引'};
      if(choice==='lead:history')return say(SITE_ARCHIVE_HISTORY,[inspect]);
      if(choice==='lead:inspect')this.markLead('inspected');
      if(choice==='lead:record'&&this.hasLead('inspected')&&!this.hasLead('recorded')){
        this.markLead('recorded',[
          {eventId:'episode.'+SITE_LEAD_EVENT,type:'world_flag_set',payload:{flagId:SITE_LEAD_EVENT,value:true,scope:'region',regionId:MIGRATION_REGION}},
          {eventId:'episode.lead.quest',type:'quest_stage_set',payload:{questId:'ch01_underground_water_allocation',stageId:'site_lead_revealed',
            stageOrdinal:(this.truth.quests.ch01_underground_water_allocation?.stageOrdinal??0)+1}},
        ]);
      }
      if(this.hasLead('recorded'))return say(SITE_LEAD_TEXT+'你已把残缺方向和这次分配记下，原碎片仍在行囊里。可以沿左侧检修路回村说明，也可以先请隐士解读；这些刻线还不能当作通往新地区的道路。',[history]);
      if(this.hasLead('inspected'))return say(SITE_LEAD_TEXT+'旁边留下了本次配水的刻度。要把这份记录带回去吗？',[{id:'lead:record',label:'记下残缺方向与配水取舍'},history]);
      return say('旱季改道的旧记录仍在。配水稳定后，档案底部一枚卡住的铜页松开了，露出与森林碎片相同的刻印。',[inspect,history]);
    }
    if(!this.hasLead('recorded'))return say('先在地下档案把位点索引的残缺方向记下来。');
    if(target==='worker'){
      const firstReport = choice === 'lead:report' && !this.hasLead('worker');
      if (firstReport) this.markLead('worker');
      const waterNews: Record<AllocationMode, string> = {
        settlement_priority: '村里的田有水了，可湿地的水还在退。得留心那边的兽群往哪儿走。',
        wetland_priority: '湿地总算有水了。村口的分时取水牌还得挂着，田里的水也得省着用。',
        road_trade_priority: '商路有水了，药材和盐能运过来。村里和湿地都只分到一点水。',
      };
      const reply = firstReport ? waterNews[this.allocationMode] + ' 那些刻线我认不得，你拿给隐士看看。'
        : this.hasLead('worker') ? '水渠的事我记下了。你还有什么想问的？'
        : '你找到旧水账了？跟我说说，那年水改去了哪儿？这回你先给哪边放了水？';
      return say(reply,
        this.hasLead('worker')?(this.epilogueSealed?[{id:'epilogue:recap',label:this.returnObserved?'重读本次回访结语':'查看回访结语'}]:undefined):[{id:'lead:report',label:'说明旧改道与本次取舍'}],'工务人');
    }
    if(choice==='lead:interpret')this.markLead('hermit');
    return say(this.hasLead('hermit')?SITE_LEAD_HERMIT:'森林里那些刻线，你记下来了？给我瞧瞧。断线那头我未必认得。想先练上回的词也行。',
      [{id:'lead:interpret',label:this.hasLead('hermit')?'再谈远方位点':'请隐士解读位点记录'},{id:'calibrate',label:'继续原来的两词校准'}],'隐士',this.hasLead('hermit')?'施法仍消耗自己的 MP。':undefined);
  }
  get allocationMode():AllocationMode|null{
    const mode=this.truth.world.flags['region:'+MIGRATION_REGION+':forest_water_allocation']?.value;
    return isAllocationMode(mode)?mode:null;
  }
  get allocationStage(){return this.physical.allocation?.phase??'unvisited';}
  get allocationSummary():string{return this.allocationMode?allocationDescription(forestChapter,this.allocationMode):'尚未提交三路配水。';}
  get allocationView(){
    const s=this.physical.allocation;if(!s)return null;
    return {state:s,quotas:allocationQuotas(s.mode),world:s.phase==='preview'?null:this.allocationWorld};
  }
  private get allocationWorld():AllocationWorld{
    const s=this.physical.allocation!;return this.allocationPhysics??=new AllocationWorld(s.mode,s.age);
  }
  private allocationInteraction(choice?:string):EpisodeResult{
    const say=(text:string,actions?:EpisodeResult['actions']):EpisodeResult=>({accepted:true,text,actions});
    if(!this.hasShard('synchronized'))return say('先完成碎片同步。暂时不能选择三路配水；可以沿原路返回，不会消耗 MP。');
    let s=this.physical.allocation;
    if(s?.phase==='committed')return say(this.allocationSummary+'这是本阶段的已确认分配，不能靠重开面板改选。原碎片、水路维修、动物生命和学习记录保留；其他位点线索与章节结尾尚待调查。');
    if(s?.phase==='routing')return say('分配已确认，正在用有限的旧水检定三路出口。关闭面板留在台旁观察；离开、地图和日志会暂停。此时不能取消或改选。');
    if(choice==='allocation:cancel'){delete this.physical.allocation;this.allocationPhysics=undefined;s=undefined;}
    const selected=choice?.startsWith('allocation:preview:')?choice.slice('allocation:preview:'.length):null;
    if(isAllocationMode(selected)){
      s=this.physical.allocation={version:1,mode:selected,phase:'preview',age:0};this.allocationPhysics=undefined;
    }
    if(s&&choice==='allocation:confirm:'+s.mode){
      if(!shardPrerequisites(this.truth,forestChapter))return say('同步前置记录不完整，未启动分流。');
      const world=new AllocationWorld(s.mode);
      this.commit('allocation.confirm',[{eventId:'episode.allocation.selected',type:'world_flag_set',
        payload:{flagId:'forest.episode.allocation.selected',value:s.mode,scope:'global'}}]);
      s.phase='routing';this.allocationPhysics=world;
      return {accepted:true,text:'已锁定'+ALLOCATION_NAMES[s.mode]+'。观察旧水通过计量槽，三路实际入量符合刻度后才生效。没有扣 MP。',resumeWorld:true};
    }
    const options=forestChapter.allocation.modeIds.map(mode=>({id:'allocation:preview:'+mode,label:'预览：'+ALLOCATION_NAMES[mode]}));
    if(!s)return say('损坏的系统无法同时满足三路需求。先比较收益与代价；预览可取消，不改世界、不扣 MP。确认后锁定本阶段选择，仍能沿原检修路返回。',options);
    const q=allocationQuotas(s.mode);
    return say('仅预览 · '+allocationDescription(forestChapter,s.mode)+'检定水箱共 120 格旧水：聚落 '+q.settlement+'、湿地 '+q.wetland+'、商路 '+q.road+
      '；这是本阶段可调整的设计比例，不是免费施法。确认后不能反复改选，实际出水符合刻度才生效。食品价格数值、商队与新地图尚未接入；不会自动赠送物品、声望或战斗资格。',
      [{id:'allocation:confirm:'+s.mode,label:'确认：'+ALLOCATION_NAMES[s.mode]},...options,{id:'allocation:cancel',label:'取消预览'}]);
  }
  private advanceAllocation():void{
    const s=this.physical.allocation;if(!s||s.phase!=='routing'||this.nearest()?.id!=='node-allocation')return;
    const world=this.allocationWorld;world.advance();s.age=world.age;
    if(!world.satisfied)return;
    const regional=(flagId:string,value:boolean|string):SessionEventDraft=>({eventId:'episode.allocation.result.'+flagId,
      type:'world_flag_set',payload:{flagId,value,scope:'region',regionId:MIGRATION_REGION}});
    this.commit('allocation.completed',[
      regional('forest_water_allocation',s.mode),regional(forestChapter.allocation.commitEventId,true),
      ...allocationEffects(forestChapter,s.mode).map(id=>regional('forest_allocation_effect.'+id,true)),
      {eventId:'episode.allocation.quest',type:'quest_stage_set',payload:{questId:'ch01_underground_water_allocation',
        stageId:'water_allocated',stageOrdinal:(this.truth.quests.ch01_underground_water_allocation?.stageOrdinal??0)+1}},
    ]);
    s.phase='committed';
  }
  private hasShard(flag:'started'|'aligned'|'synchronized'):boolean{
    return this.truth.world.flags['global:forest.episode.shard.'+flag]?.value===true;
  }
  private markShard(flag:'started'|'aligned'|'synchronized',extra:SessionEventDraft[]=[]):void{
    this.commit('shard.'+flag,[{eventId:'episode.shard.'+flag,type:'world_flag_set',
      payload:{flagId:'forest.episode.shard.'+flag,value:true,scope:'global'}},...extra]);
  }
  private shardInteraction(choice?:string):EpisodeResult{
    const say=(text:string,actions?:EpisodeResult['actions']):EpisodeResult=>({accepted:true,text,actions});
    if(!this.hasMigration('archive'))return say('先读左侧旱季配水档案，弄清这套装置为何停用。森林碎片仍在行囊里。');
    const missing=shardMissingWords(this.truth,forestChapter);
    if(missing.length)return say('槽口与森林碎片相符。碎片没有插入或消耗。先补齐现场理解记录：'+missing.join('、')+
      '。隐士水槽复习 telo，工坊轮轴复习 tawa，蓄水室入口回声复习 lili / suli，回流渠出水口复习 wawa。工具通路和旧练习权限仍保留；同步不会替你学会这些词。');
    if(!shardPrerequisites(this.truth,forestChapter))return say('原碎片或湿地处理记录缺失，不能同步；可沿左侧原路返回。');
    let s=this.physical.shardSync;
    if(s?.phase==='synchronized')return say('森林位点已同步，碎片已取回行囊。装置只恢复了此位点的连接，没有补充 MP、提高容量、授予词义或攻击能力。'+(this.allocationMode?this.allocationSummary:'三路配水尚未决定。')+'第一章尚未结束。');
    if(choice==='shard:withdraw'&&s){
      s.phase='packed';s.age=0;return say('碎片收回行囊，未提交同步。已有调查和学习记录保留，随时可以重新嵌入。',[{id:'shard:seat',label:'重新嵌入原碎片'}]);
    }
    if(!s||s.phase==='packed'){
      if(choice!=='shard:seat')return say('碎片的缺口与底座相合。嵌入后用手动校准柄让两道刻线重合；稳定后仍需你确认。原碎片不会消耗，不花 MP。',[{id:'shard:seat',label:'嵌入原碎片'}]);
      if(!this.hasShard('started'))this.markShard('started');
      s=this.physical.shardSync={version:1,phase:'seated',age:0};
    }
    const withdraw={id:'shard:withdraw',label:'取回碎片，暂不同步'};
    if(s.phase==='seated'){
      if(choice==='shard:align'){s.phase='aligning';return {accepted:true,text:'校准柄已松开。留在底座旁观察刻线缓慢重合；稳定后再次互动确认。',resumeWorld:true};}
      return say('原碎片已嵌入，刻线还没有对齐。可转动手动校准柄，也可取回碎片。',[{id:'shard:align',label:'转动校准柄'},withdraw]);
    }
    if(s.phase==='aligning')return say('刻线正在靠拢（'+Math.floor(s.age/SHARD_SYNC_TICKS*100)+'%）。关掉面板，留在底座旁继续观察；离开和阅读时暂停。',[withdraw]);
    if(choice!=='shard:confirm')return say('两道刻线已稳定重合。确认后只登记森林位点的同步，并取回原碎片；不分配水路，不给予能力。',[{id:'shard:confirm',label:'确认同步并取回碎片'},withdraw]);
    this.markShard('synchronized',[
      {eventId:'episode.'+SHARD_SYNC_EVENT,type:'world_flag_set',payload:{flagId:SHARD_SYNC_EVENT,value:true,scope:'region',regionId:MIGRATION_REGION}},
      {eventId:'episode.shard.quest',type:'quest_stage_set',payload:{questId:'ch01_underground_water_allocation',stageId:'shard_synchronized',
        stageOrdinal:(this.truth.quests.ch01_underground_water_allocation?.stageOrdinal??0)+1}},
    ]);
    s.phase='synchronized';
    return say('刻线锁定，森林位点已同步。你取回原碎片；三路配水台的检修指针醒了过来，但还没有改动任何水路。没有获得新的词义、MP、报酬或能力。');
  }
  get chapterWordNotes():string{
    return ['telo','tawa','wawa','lili','suli'].map(word=>{
      const p=this.truth.learning.words[word];
      const state=!p||p.discoveryState!=='discovered'?'尚未登记':
        p.learningState==='stabilized'?'已稳定':p.learningState==='produced'?'已有表达证据':
        p.learningState==='grounded'?'已有场景理解证据':p.attunementState==='attuned'?'已调谐，待场景练习':'已观察，待调谐';
      return word+'：'+state;
    }).join('；');
  }
  private markForce(flag:ForceFlag):void{
    this.commit('force.'+flag,[{eventId:'episode.force.'+flag,type:'world_flag_set',
      payload:{flagId:'forest.episode.force.'+flag,value:true,scope:'global'}}],'learning');
  }
  private forceCoordinator(action:'discover'|'attune'|'ground'):void{
    const coordinator=new PrologueReturnFlowSession(this.session);
    const result=action==='discover'?coordinator.discoverWawa('episode.force.discovery'):
      action==='attune'?coordinator.attuneWawa('episode.force.attunement'):
        coordinator.groundWawa('episode.force.grounding',{solutionId:this.flowSolution,promptLevel:1,
          predictedForceContrastCorrect:this.hasForce('predicted'),
          worldOutcomeContribution:!!this.physical.forceStudy&&forceTrialVerified(this.physical.forceStudy),answerVisible:false});
    if(!result.accepted)throw Error('测力器学习记录未提交：'+result.reason);
    this.session=coordinator.session;this.truth=this.session.snapshot();
  }
  private advanceForce():void{
    const s=this.physical.forceStudy!;
    advanceForceStudy(s);
    if(s.run==='contrast'&&forceContrastVerified(s)&&!this.hasForce('observed')){
      if(this.truth.learning.words.wawa?.discoveryState!=='discovered')this.forceCoordinator('discover');
      this.markForce('observed');
    }
    if(s.run==='trial'&&forceTrialVerified(s)&&!this.hasForce('completed')){
      this.forceCoordinator('ground');this.markForce('completed');
    }
  }
  private forceInteraction(choice?:string):EpisodeResult{
    const say=(text:string):EpisodeResult=>({accepted:true,text});
    if(!this.hasFlow('restored'))return say('两路出水稳定后才能使用测力器，不会通过教学按钮绕过维修。');
    if(choice==='force:observe'&&!this.hasForce('entered')){
      this.markForce('entered');this.physical.forceStudy=emptyForceStudy();
      return {accepted:true,text:'观察水口旁测力器的两档加载。',resumeWorld:true};
    }
    if(!this.hasForce('entered'))return {...say('水口旁有一套带护罩的弹簧测力器。它由已有流水驱动，依次施加两档同方向负载；不取走供水、不生成材料，也不是玩家免费施法。'),
      actions:[{id:'force:observe',label:'观察两档加载'}]};
    if(!this.hasForce('observed'))return say('测力器正在依次加载。关闭面板后看指针；等两档都实际稳定，再来查看旧刻槽。');
    if(this.hasForce('completed'))return say('你回忆出的 wawa 与实际结果相符：方向不变，同一弹簧在更大作用力下偏移更大。已记录一次有情境提示的理解练习，不等于熟练掌握，不增加 MP、容量、攻击资格或报酬。这里不是“所有魔法都变大”的规则。');
    if(choice==='force:attune'&&!this.hasForce('attuned')){
      if(this.truth.learning.words.wawa?.attunementState!=='attuned')this.forceCoordinator('attune');
      this.markForce('attuned');
      return {...say('你用现场不可带走的共鸣嵌片，将媒介对准测力器旧刻槽。调谐已记录，没有回复 MP；准备好后可以回忆词语并预测。'),
        actions:[{id:'force:recall',label:'开始回忆与预测'}]};
    }
    if(!this.hasForce('attuned'))return {...say('两档的方向相同，指针的稳态偏移从约 6 增至约 18。旧刻槽旁的检修注音是 wawa：强、有力、能量／力量。在这套装置里对应已有作用的强弱，不是水量、尺寸或方向，也不等于攻击。'),
      actions:[{id:'force:attune',label:'用现场嵌片校准媒介'}]};
    if(this.hasForce('predicted'))return say('预测已记录，测力器正在复现负载变化。关闭面板后观察实际结果；按下按钮不算完成。');
    if(choice==='force:hint')return {...say('提示复看 · wawa：强、有力、能量／力量。这个试验只改变同一方向的作用力，不增加水量或尺寸，不倒转方向。复看不会直接获得理解证据。'),
      actions:[{id:'force:recall',label:'收起提示，重新预测'}]};
    if(choice?.startsWith('force:predict:')){
      if(parseForcePrediction(choice)){
        this.markForce('predicted');this.physical.forceStudy={version:1,run:'trial',age:0};
        return {accepted:true,text:'预测已提交，请观察实际加载。',resumeWorld:true};
      }
      return {accepted:true,choice:'force-recall',text:'词语或预测还没有对应上，不扣 MP。可以再想一想，或复看提示；没有写入成功证据。',
        actions:[{id:'force:hint',label:'复看提示'}]};
    }
    return {accepted:true,choice:'force-recall',text:'回忆刚才表示“强／有力”的词。在已有向右作用的情况下，用它描述更强的一档，你预测同一弹簧的稳态偏移怎样变化？写出词语，再选择预测。当前提供情境提示，不是无提示掌握考核。',
      actions:[{id:'force:hint',label:'复看提示'}]};
  }
  private migrationIdentity(young=false):string {
    if(!this.migrationLifeIds.has(young))this.migrationLifeIds.set(young,createStableWildlifeLifeId({
      regionSaveId:this.session.sessionId,
      entityId:young?'return_wetland.large_creature.young':forestChapter.largeCreature.entityId,
      spawnGeneration:0,spawnSequence:0}));
    return this.migrationLifeIds.get(young)!;
  }
  get migrationControls(){
    return {cleared:this.hasMigration('cleared'),
      adultAlive:this.truth.lifeCorpseLedger.lives[this.migrationIdentity()]?.state==='alive',
      youngAlive:this.truth.lifeCorpseLedger.lives[this.migrationIdentity(true)]?.state==='alive'};
  }
  private markMigration(flag:MigrationFlag,extra:SessionEventDraft[]=[]):void{
    this.commit('migration.'+flag,[{eventId:'episode.migration.'+flag,type:'world_flag_set',
      payload:{flagId:'forest.episode.migration.'+flag,value:true,scope:'global'}},...extra]);
  }
  private enterWetland():EpisodeResult{
    if(!this.hasFlow('restored'))return {accepted:true,text:'分流口还没有稳定。先让聚落和湿地的两路出水恢复，再沿旧渠调查下游。'};
    if(!this.hasMigration('entered')){
      const drafts:SessionEventDraft[]=[];
      for(const young of [false,true]){
        const id=this.migrationIdentity(young);
        // One identity for each actual animal. Never replace an existing damaged life or death tombstone.
        if(!this.truth.lifeCorpseLedger.lives[id])drafts.push({eventId:'episode.migration.life.'+(young?'young':'adult'),
          type:'wildlife_life_registered',payload:{life:createWildlifeLifeRecord({
            lifeInstanceId:id,regionSaveId:this.session.sessionId,regionId:MIGRATION_REGION,
            entityId:young?'return_wetland.large_creature.young':forestChapter.largeCreature.entityId,
            species:'large_semiaquatic_nester',ageClass:young?'juvenile':'adult',spawnGeneration:0,spawnSequence:0,
            // Provisional lifecycle capacity only; this slice exposes no damage/harvesting actions.
            harvestProfileId:'forest.large_semiaquatic_nester.no_harvest',maxHp:young?40:100,
            registeredAtWorldTick:this.truth.survival.worldTicks})}});
      }
      this.markMigration('entered',drafts);
      this.physical.migration=emptyWetlandMigration();
      if(!this.migrationControls.adultAlive)this.physical.migration.mode='dead';
    }
    this.travel('wetland',34);
    return {accepted:true,text:'旧巢边的水痕正在上升，大型半水生动物带着幼体寻找出路。先留在左岸观察；可随时返回检修渠。'};
  }
  private advanceMigration():void{
    const s=this.physical.migration!;
    advanceWetlandMigration(s,this.migrationControls,{...this.physical.player,width:12,height:14});
    if(this.hasMigration('resolved')||!migrationSettled(s))return;
    if(!this.hasMigration('young')||!this.hasMigration('nest')||!this.hasMigration('cleared'))throw Error('迁徙缺少现场证据');
    const regional=(flagId:string,value:boolean|string):SessionEventDraft=>({
      eventId:'episode.migration.result.'+flagId,type:'world_flag_set',payload:{flagId,value,scope:'region',regionId:MIGRATION_REGION}});
    this.markMigration('resolved',[
      regional(forestChapter.largeCreature.resolutionEventId,true),
      regional('forest_large_creature_resolution','migration_restored'),
      regional('forest_large_creature_life_state',this.truth.lifeCorpseLedger.lives[this.migrationIdentity()]!.currentHp <
        this.truth.lifeCorpseLedger.lives[this.migrationIdentity()]!.maxHp?'injured':'alive'),
      {eventId:'episode.'+forestChapter.largeCreature.resolutionEventId,type:'quest_stage_set',
       payload:{questId:'ch01_large_creature_crisis',stageId:'completed',stageOrdinal:(this.truth.quests.ch01_large_creature_crisis?.stageOrdinal??0)+1}},
    ]);
  }
  private get flowSolution(){return this.hasFlow('loosened')?'return_flow.clear_mud':'return_flow.repair_overflow';}
  get flowControls():ReturnChannelControls{
    const controls:ReturnChannelControls={gate:this.hasFlow('gate'),sealed:this.hasFlow('sealed'),cleared:this.hasFlow('cleared')};
    if(this.hasFlow('loosened'))controls.mud={dug:this.hasFlow('dug'),graded:this.hasFlow('graded'),intake:this.hasFlow('intake')};
    return controls;
  }
  private markFlow(flag:FlowFlag,extra:SessionEventDraft[]=[]):void{
    this.commit('flow.'+flag,[{eventId:'episode.flow.'+flag,type:'world_flag_set',
      payload:{flagId:'forest.episode.flow.'+flag,value:true,scope:'global'}},...extra]);
  }
  private enterReturnChannel():EpisodeResult{
    if(!this.hasRoom('return_open')||this.physical.place!=='cistern')return {accepted:false,text:'先放下顶层的永久检修梯。'};
    // Lazy bridge: genuine completed winch action satisfies the existing regional entry contract.
    // Pre-bridge saves still round-trip byte-for-byte until the player chooses this route.
    if(!this.hasFlow('entered'))this.markFlow('entered',[{eventId:'episode.flow.entry.ladder',type:'world_flag_set',
      payload:{flagId:'exit_ladder_lowered',value:true,scope:'region',regionId:PROLOGUE_RETURN_FLOW_REGION_ID}}]);
    const result=PrologueReturnFlowSession.enterFromCistern(this.session,'episode.flow.entry.'+this.truth.revision);
    if(!result.accepted||!result.returnFlow)throw Error('回流渠入口未提交：'+result.reason);
    this.session=result.returnFlow.session;this.truth=this.session.snapshot();
    this.physical.returnFlow??=emptyReturnChannel();this.physical.place='return-channel';
    this.physical.player=this.spawn('return-channel',26);this.previousJump=false;this.grace=EMPTY_JUMP_GRACE;
    return {accepted:true,text:'顺着分出的旧渠走出石室。上游已经有水，分流口却在漏；两块水量标尺分别通向聚落和湿地。身后的检修路随时可以返回。'};
  }
  private advanceReturnFlow():void{
    const s=this.physical.returnFlow!,controls=this.flowControls;
    advanceReturnChannel(s,controls);
    if(this.hasFlow('restored')||!this.hasFlow('inspected'))return;
    const solution=this.flowSolution,world=returnChannelFacts(s,controls);
    if(!returnFlowWorldReady(solution,world))return;
    const steps:readonly (readonly [FlowFlag,string])[]=controls.mud
      ? [['inspected','inspect_indicator'],['loosened','loosen_blockage'],['dug','remove_mud'],['graded','restore_grade'],['intake','clear_intake']]
      : [['inspected','inspect_indicator'],['gate','reseat_gate'],['sealed','repair_seal'],['cleared','clear_conduit']];
    const completedActionIds=steps.filter(([flag])=>this.hasFlow(flag)).map(([,action])=>solution+'.'+action);
    const coordinator=new PrologueReturnFlowSession(this.session);
    const result=coordinator.completeSolution('episode.flow.restore',solution,{completedActionIds,world});
    if(!result.accepted)throw Error('回流渠结果未提交：'+result.reason);
    this.session=coordinator.session;this.truth=this.session.snapshot();this.markFlow('restored');
  }
  private markRoom(flag:RoomFlag,extra:SessionEventDraft[]=[]):void{
    this.commit('room.'+flag,[{eventId:'episode.room.'+flag,type:'world_flag_set',payload:{flagId:'forest.episode.room.'+flag,value:true,scope:'global'}},...extra]);
  }
  private get windowWorld(): CisternWindow { return this.windowPhysics ??= new CisternWindow(this.physical.window); }
  get windowCells(): readonly number[] { return this.windowCellsCache ??= this.windowWorld.cells(); }
  get windowCollected(): number { return this.windowWorld.collected; }
  private windowZones() {
    const p=this.physical.player;
    return [{entityId:'player',boundsPx:{x:p.x-CISTERN_WINDOW.x,y:p.y-CISTERN_WINDOW.y,width:12,height:14}}];
  }
  previewWindow(expression: WindowExpression): { plan: TeloCastPlan; canConfirm: boolean; reason: string } | null {
    if (!WINDOW_EXPRESSIONS.includes(expression) || this.nearest()?.id!=='window' || !this.has('entry_surveyed') || !this.has('window_inspected') || this.physical.window) return null;
    const mp=this.truth.mp, plan=windowPreview(expression,mp.currentMp,mp.maxMp,this.windowZones());
    const capacity=expression==='telo' || this.truth.capabilities.expressionCapacityWords>=2;
    const reason=!capacity ? '当前只能组成单词表达；可回隐士处休息并做回忆校准，或用右边旁通阀。' :
      plan.rejectionCode==='requested_class_cannot_be_realized_here' ? '当前空间无法形成所选形态；不会自动缩短，不扣 MP。' :
      plan.rejectionCode==='requested_class_requires_more_mp' ? 'MP 不足；不降档、不扣费，可使用旁通阀。' :
      !plan.canConfirm ? '安全范围受阻；站稳后重新预览，不扣 MP。' : '可确认。释放后水受重力下落，接水杯收到水才算完成。';
    return {plan,canConfirm:capacity&&plan.canConfirm,reason};
  }
  confirmWindow(expression: WindowExpression, planId: string): EpisodeResult {
    const preview=this.previewWindow(expression);
    if (!preview || preview.plan.planId!==planId || !preview.canConfirm) return {accepted:false,text:preview?.reason??'预览已失效。请靠近引水窗重新查看。'};
    const mp=this.truth.mp, execution=executeWindowCast(expression,mp.currentMp,mp.maxMp,this.windowZones());
    if (!execution.committed) return {accepted:false,text:'当前空间已变化，没有扣除 MP。请重新预览。'};
    this.mark('window_cast',[{eventId:'episode.window.mp',type:'mp_replaced',payload:{mp:{...mp,currentMp:mp.currentMp-execution.paid,worldVersion:mp.worldVersion+1}}}]);
    this.physical.window={source:'cast',age:0}; this.windowPhysics=undefined; this.windowCellsCache=undefined;
    return {accepted:true,text:`释放了 ${expression}，消耗 ${execution.paid} MP。关闭面板后观察水落入接水杯；此次有词语说明，不计为无提示掌握。`};
  }
  private calibratePhrase(choice?: string): EpisodeResult {
    if (this.truth.capabilities.expressionCapacityWords>=2) return {accepted:true,text:'两个词你已经能连起来用了。刻槽不用再调。',systemNote:'容量和当前 MP 均未变化。',speaker:'隐士'};
    if (!this.has('meditated')) return {accepted:true,text:'先在左边坐垫平复呼吸，再回来试着回忆。',speaker:'隐士'};
    if (choice?.trim().toLowerCase()!=='telo') return {accepted:true,choice:'recall',speaker:'隐士',
      systemNote:choice ? '未消耗 MP。' : undefined,
      text:choice ? '不是这个。翻翻你的笔记吧，想起来了再来试。' : '水壶上、石槽边，写的都是同一个词。它指水，也指别的液体。你还记得怎么写吗？'};
    if (this.truth.mp.maxMp>phraseContract.resultingState.maxMp || this.truth.capabilities.focusSlots>phraseContract.resultingState.focusSlots)
      return {accepted:false,text:'此存档已有更高阶能力配置；不会覆盖它。暂可使用旁通阀。'};
    this.mark('phrase',[...proposeCapabilityMilestone('episode.phrase',phraseContract).drafts]);
    return {accepted:true,speaker:'隐士',text:'对。两道刻槽调好了，试着把两个词连起来。lili 是小、少，suli 是大、多。用在地下那套引水架上，变的是长短，力道还是一样。',systemNote:'MP 上限提高，当前 MP 不变。'};
  }
  get objective(): string {
    if (this.has('finished')) {
      if(this.epilogueSealed)return this.epilogueNotes;
      if(this.hasLead('recorded'))return this.leadNotes;
      if(this.allocationMode)return '配水已生效：'+this.allocationSummary+'回旱季配水档案查看位点索引；仍可沿原路回访，第一章结局尚未完成';
      if(this.allocationStage==='routing')return '配水已确认；留在三路配水台旁观察有限旧水通过计量槽，实际入量达标才生效';
      if(this.hasShard('synchronized'))return '森林位点已同步，原碎片已取回；在右侧配水台比较三种取舍，预览后再确认';
      if(this.hasMigration('archive'))return '档案揭示了旱季改渠的代价；补齐五词现场理解后，在碎片座手动对齐并确认同步';
      if(this.hasMigration('node_entered'))return '调查地下档案和受损碎片座；先弄清旧水路为何改变';
      if(this.hasMigration('resolved'))return '动物与幼体已迁入右岸苇地；沿空出的浅滩到地下档案入口';
      if(this.hasMigration('cleared'))return '出口已疏通；退到旧巢左边的观察处，停留片刻，让成年动物和幼体通过';
      if(this.hasMigration('entered'))return '在左岸观察旧巢和幼体足迹，再用岸上的牵引绳疏通迁徙出口';
      if(this.hasFlow('observed'))return '两路分流已恢复；从回流渠右侧旧渠口调查湿地变化，也可回村查看水口';
      if(this.hasFlow('restored'))return '两路水流稳了，去读双路水量标尺。也可以直接从右侧旧渠口去湿地。';
      if(this.hasFlow('entered')){
        if(!this.hasFlow('inspected'))return '看看回流渠入口的检修牌。';
        if(this.hasFlow('loosened')){
          if(!this.hasFlow('dug'))return '沿旁渠往右，把撬松的淤泥铲走。';
          if(!this.hasFlow('graded'))return '把旁渠翘起的坡板垫平，让水能流向两道出水槽。';
          if(!this.hasFlow('intake'))return '清开旁渠进水口，把上游的水引过来。';
        }else{
          if(!this.hasFlow('gate')&&!this.hasFlow('sealed')&&!this.hasFlow('cleared'))return '可以动手修旧闸，也可以在检修牌旁撬开旁渠。';
          if(!this.hasFlow('gate'))return '去扶正溢流闸。';
          if(!this.hasFlow('sealed'))return '修补分流口的密封。';
          if(!this.hasFlow('cleared'))return '清理双路导管，让水流向两边。';
        }
        return '在回流渠等水流到两边，留意双路水量标尺。';
      }
      if(this.hasRoom('reported'))return '高位水路已交接；沿永久梯回到顶层，从支渠前往回流湿地';
      if(this.hasRoom('exited'))return '已沿回流道返回工坊；回聚落告诉工务人水路的变化';
      if(this.hasRoom('return_open'))return '回流道永久梯已放下；从顶层出口返回工坊，或乘升降机回访下层';
      if(this.hasRoom('lift_arrived'))return '已到顶层；转动左侧绞盘放下永久梯，再沿回流道返回工坊';
      if(this.hasRoom('siphon_primed'))return '高位虹吸已通水；右侧水力升降机可登乘，也可沿原检修梯返回';
      if(this.hasRoom('upper_seen'))return '修复任一支撑，尝试远距引水；也可用手动导水柄，沿检修梯可随时返回';
      if(this.hasRoom('valve_filled'))return '双层校准阀已开启西侧检修梯；可上行调查高位虹吸，或原路返回';
      if(this.hasRoom('entered'))return '入口回声可观察默认水段；沿东侧梯上行，在双层校准阀比较水量或使用导槽';
      if (this.has('window_filled')) return '精密引水窗已通水，右侧检修门通向高位蓄水室；碎片留在行囊';
      if (this.has('window_inspected')) return '可在引水窗比较形态，或用右侧旁通阀引入已有水；低 MP 不会卡住进度';
      if (this.has('entry_surveyed')) return '门框左侧有一套精密引水窗；查看标尺或用旁通阀，其他深处机关尚未开放';
      if (this.has('entry_open')) return '隔栅已固定，沿检修坡道看看深处门框';
      if (this.has('entry_observed')) return '检修标记说明了绞盘用途；可用手动绞盘抬起隔栅';
      return '小节已结算 · 可自由回访，或从工坊右侧进入蓄水廊检修入口';
    }
    if (this.has('debrief')) return '回聚落找工务人报平安，领取报酬';
    if (this.has('practiced')) return '找隐士复盘这次练习，问下一步去哪里';
    if (this.has('predicted')) return this.physical.casts ? '用木楔补住漏口，再试一次；让清水抵达右端接水盆' : '在石槽旁 E 小量施放 telo（2 MP），观察水往哪里走';
    if (this.has('observed')) return '石槽旁 E：先预测，再尝试，不必猜词拼写';
    if (this.has('intro')) return '靠近石槽 E，观察自然水与刻字';
    if (this.has('route')) return '沿聚落西侧林间小径，带着媒介寻找隐士';
    if (this.has('medium')) return '带着受损媒介和森林碎片回聚落，请工务人辨认';
    if (this.has('repaired')) return '水轮稳定了；到工坊右侧检修石龛取出异物';
    if (this.has('job')) return !this.has('brace') ? '去东边工坊：从木料架取木撑，装在水轮支架上' : !this.has('cleared') ? '清掉水渠淤堵，再扳动闸柄引水' : '打开水闸，观察水流抵达水轮，确认稳定运转';
    return '在林间聚落找工务人，问能否用维修换一晚落脚';
  }
  nearest(): { id: EpisodeTarget; x: number; label: string } | null {
    const p = this.physical.player;
    if(this.physical.climb||this.ridingLift)return null;
    return this.targets.filter(t => Math.abs(t.x - (p.x + 6)) <= 30 && Math.abs(p.y + 14 - this.targetFloor(t)) <= 28 &&
      (this.physical.place!=='cistern'||p.y+14<=this.targetFloor(t)+.01))
      .sort((a, b) => Math.abs(a.x - p.x - 6) - Math.abs(b.x - p.x - 6))[0] ?? null;
  }
  advance(input: PlayerMotionInput = { moveX: 0, jump: false }): void {
    const p = this.physical;
    const advanceLift=()=>{
      const before=p.lift!,wasRiding=liftCarriesPlayer(before);
      const motion=stepCisternLift(before,p.player,b=>cisternRoomCollides(b,this.hasRoom('valve_filled'),true));
      p.lift=motion.lift;if(wasRiding)p.player=motion.player;
      if(wasRiding&&motion.lift.mode==='idle'&&motion.lift.to==='top'&&!this.hasRoom('lift_arrived')){
        this.markRoom('lift_arrived',[{eventId:'episode.room.top.checkpoint',type:'checkpoint_set',
          payload:{checkpoint:{id:'forest.episode.cistern.top',sceneId:EPISODE_SCENES.cistern,position:{x:372,y:114},revision:this.truth.checkpoint.revision+1}}}]);
      }
    };
    if(p.place==='cistern'&&this.ridingLift){
      advanceLift();this.previousJump=false;this.grace=EMPTY_JUMP_GRACE;
    }else if(p.climb){
      const motion=stepCisternClimb(p.player,p.climb,this.hasRoom('valve_filled'));
      p.player=motion.player;if(motion.climb)p.climb=motion.climb;else delete p.climb;
      this.previousJump=false;this.grace=EMPTY_JUMP_GRACE;
    }else{
      const motion = stepPlayerMotion({ state: p.player, body: { width: 12, height: 14 }, input: { moveX: Number.isFinite(input.moveX) ? Math.max(-1, Math.min(1, input.moveX)) : 0, jump: !!input.jump },
        previousJump: this.previousJump, jumpGrace: this.grace, fixedSeconds: 1 / 60,
        collides: b => this.collides(b)||(p.place==='cistern'&&!!p.lift&&intersects(b,liftDeck(p.lift))) });
      p.player = motion.state; this.previousJump = motion.previousJump; this.grace = motion.jumpGrace ?? EMPTY_JUMP_GRACE;
    }
    if(p.place==='cistern'&&p.lift?.mode==='call')advanceLift();
    p.tick++;
    if(p.place==='return-channel')this.advanceReturnFlow();
    if(p.place==='return-channel'&&p.forceStudy)this.advanceForce();
    if(p.place==='wetland')this.advanceMigration();
    if(p.place==='order-node'){this.advanceAllocation();this.advanceNodeMotion();this.advanceNodeEnergy();this.advanceNodeWater();this.advanceArchiveRig();}
    if(p.place==='order-node'&&p.nodeExperiments){
      const near=this.nearest()?.id;
      for(const kind of Object.keys(p.nodeExperiments) as NodeExperiment[])
        if(near==='node-'+kind)advanceNodeExperiment(kind,p.nodeExperiments[kind]!);
    }
    if(p.place==='order-node'&&p.shardSync&&advanceShardAlignment(p.shardSync,this.nearest()?.id==='node-cradle')&&!this.hasShard('aligned'))
      this.markShard('aligned');
    // Channels freeze with the scene: no off-screen completion or forgotten input while reading dialogue.
    if (p.place === 'mill') {
      // Lazy, explicit accounting boundary: old saves round-trip unchanged until gameplay resumes.
      if (hasMillValley(this.terrainProfile)) p.tailrace ??= emptyMillTailrace(p.mill.escaped);
      const flow = advanceEpisodeWater(p.mill, this.controls('mill'), p.tailrace ? x => receiveMillOutflow(p.tailrace!, x) : undefined);
      if (p.tailrace) advanceMillTailrace(p.tailrace);
      const beforeAngle=p.wheelAngle;
      p.wheelSpeed += ((flow > 0 ? 1 : 0) - p.wheelSpeed) * 0.025;
      p.wheelAngle = (p.wheelAngle + p.wheelSpeed * 0.04) % (Math.PI * 2);
      p.stableTicks = this.has('brace') && this.has('cleared') && p.wheelSpeed > 0.08 ? Math.min(180, p.stableTicks + 1) : 0;
      if (p.stableTicks >= 180 && !this.has('repaired')) this.mark('repaired');
      if(p.motionStudy)this.advanceMotion(flow,beforeAngle);
    }
    if (p.place === 'hermit') {
      advanceEpisodeWater(p.practice, this.controls('practice'));
      if (!this.has('practiced') && this.has('predicted') && this.has('plugged') && p.casts > 0 && collectedEpisodeWater(p.practice) >= p.baselineCollected + 12) this.mark('practiced');
      if(p.waterStudy&&!this.hasWaterStudy('completed')&&waterStudyArrived(p.waterStudy,p.practice))this.markWaterStudy('completed');
    }
    const window=this.physical.window;
    if (p.place==='cistern-entry' && window && window.age<CISTERN_WINDOW.settleTicks) {
      this.windowWorld.advance(); window.age++; this.windowCellsCache=undefined;
      if (this.windowWorld.satisfied && !this.has('window_filled')) this.mark('window_filled');
    }
    if(p.place==='cistern'){
      this.advanceLengthStudy();
      const s=p.siphon;
      if(s&&s.age<s.events.at(-1)!.at+CISTERN_SIPHON.settleTicks){
        this.siphonWorld.advance();s.age++;this.siphonCellsCache=undefined;
        if(this.siphonWorld.satisfied&&!this.hasRoom('siphon_primed'))this.markRoom('siphon_primed');
      }
      if(p.echoAge!==undefined&&p.echoAge<180){void this.echoCells;this.echoPhysics!.advance();p.echoAge++;this.echoCellsCache=undefined;}
      const c=p.calibration;
      if(c&&c.age<c.events.at(-1)!.at+180){
        this.calibrationWorld.advance();c.age++;this.calibrationCellsCache=undefined;
        if(this.calibrationWorld.satisfied&&!this.hasRoom('valve_filled'))this.markRoom('valve_filled');
      }
    }
  }
  interact(target: EpisodeTarget, choice?: string): EpisodeResult {
    if (this.nearest()?.id !== target) return { accepted: false, text: '再靠近一些，站稳后互动。' };
    const say = (text: string, speaker?: string): EpisodeResult => ({ accepted: true, text, ...(speaker ? { speaker } : {}) });
    const requireJob = () => !this.has('job');
    switch (target) {
      case 'worker': {
        if(this.allocationMode){
          if(this.hasRoom('exited')&&!this.hasRoom('reported'))this.markRoom('reported');
          if(choice?.startsWith('epilogue:'))return this.epilogueReturn(choice);
          if(this.hasLead('recorded'))return this.siteLeadInteraction('worker',choice);
          return say(this.allocationSummary+(this.allocationMode==='settlement_priority'?
          '饮水和庄稼暂时稳了，但不能把湿地退水当成没有代价。':
          this.allocationMode==='wetland_priority'?'水口已经挂出分时取水牌，粮食摊还在担心灌溉的水不够。':
          '水口只能勉强够用，商路那边倒是开始通水了。那条路怎么样，还得去看看。'),'工务人');
        }
        if(this.hasRoom('exited')){
          if(this.hasFlow('restored')){
            if(!this.hasRoom('reported'))this.markRoom('reported');
            return say('公共水口又有水了，湿地那一路也通着。地下的旧渠，还得接着查。','工务人');
          }
          if(!this.hasRoom('reported'))this.markRoom('reported');
          return say('检修梯放下来了？往后不用再绕两层水阀了。上面的水路通向哪里，还得查清楚。旧矿道先别进去，那里还不安全。','工务人');
        }
        if (this.has('finished')) return say('水轮的活儿辛苦了。屋里留着你的床位。', '工务人');
        if (this.has('debrief')) {
          const e = this.truth.economy;
          this.mark('finished', [{ eventId: 'episode.reward', type: 'economy_wallet_changed', payload: {
            expectedWalletRevision: e.walletRevision, nextWalletRevision: e.walletRevision + 1, coinDelta: 8, nextCoin: e.coin + 8 } },
            { eventId: 'episode.lodging', type: 'world_flag_set', payload: { flagId: 'forest.settlement.lodging_earned', value: true, scope: 'global' } },
            { eventId: 'episode.checkpoint', type: 'checkpoint_set', payload: { checkpoint: { id: 'forest.episode.lodging', sceneId: 'scene.valley.settlement', position: { x: 340, y: this.groundAt(340, 'settlement') - 14 }, revision: this.truth.checkpoint.revision + 1 } } }]);
          return say('水又进磨房了，明早能磨面粉。说好的八枚钱，拿着，今晚的床位也留好了。你要找蓄水廊，就从工坊右边的检修口下去。', '工务人');
        }
        if (this.has('medium')) {
          if (!this.has('route')) this.mark('route');
          return say('这可不是水轮的零件。槽口倒像西边旧石碑上的刻痕。沿村西的小径去找隐士吧，他认得一些旧文字。', '工务人');
        }
        if (this.has('repaired')) return say('轮子转稳了，就看看轮轴后的石龛。凸轮会把盖板抬起来。', '工务人');
        if (this.has('job')) return say('木撑在东边工坊的料架上。扶稳轮轴，清掉渠里的淤泥，再开闸。轮子得靠水带，别硬推。', '工务人');
        if (choice === 'accept') { this.mark('job'); return say('那就拜托你了。东边工坊的轮轴松了，水渠也堵了。工具都在那儿。修好回来，我给你八枚钱，再留一晚床位。', '工务人'); }
        return { accepted: true, speaker: '工务人', text: '从溪路来的？东边的水轮坏了，正缺人帮忙。替我们修好，给你八枚钱，再留一晚床位。愿意吗？', choice: 'work' };
      }
      case 'return-channel-road':return this.enterReturnChannel();
      case 'flow-inspect':{
        if(!this.hasFlow('inspected'))this.markFlow('inspected');
        const oldRepair=this.hasFlow('gate')||this.hasFlow('sealed')||this.hasFlow('cleared');
        if(choice==='mud:loosen'&&!oldRepair&&!this.hasFlow('loosened')){
          const flow=this.physical.returnFlow!;
          this.markFlow('loosened');
          flow.mudCut={openedAt:flow.upstream.tick,water:emptyEpisodeWater()};
          return say('你用铁钎撬松了旁渠的硬泥。往右几步，把松下来的泥铲走。');
        }
        if(this.hasFlow('loosened'))return say('旁渠绕开了坏闸。先铲泥，再把坡板垫向两道出水槽，最后清开上游进水口。');
        const report=say('闸板歪了，分流口也在漏。主渠得扶正闸板、补接缝、通导管。旁边还有一条埋在泥里的浅渠。');
        return oldRepair?report:{...report,actions:[{id:'mud:loosen',label:'改走旁渠，用铁钎松泥'}]};
      }
      case 'flow-gate':case 'flow-seal':case 'flow-clear':{
        if(!this.hasFlow('inspected'))return say('先看左侧检修牌，确认上游、分流口和两路出水的位置。');
        if(this.hasFlow('loosened')){
          if(target==='flow-gate'){
            if(this.hasFlow('dug'))return say('湿泥已经堆在渠边了。');
            this.markFlow('dug');return say('你铲掉松泥，露出下面的石槽。右边的坡板还翘着。');
          }
          if(target==='flow-seal'){
            if(!this.hasFlow('dug'))return say('石槽里塞满了泥，先把泥铲出来。');
            if(this.hasFlow('graded'))return say('坡板搭稳了，两边都朝出水槽倾斜。');
            this.markFlow('graded');return say('你抬起翘板，垫实底下的石块，两道水槽接上了。');
          }
          if(!this.hasFlow('graded'))return say('先接好坡板再放水，不然泥水会漫过渠沿。');
          if(this.hasFlow('intake'))return say('进水口通着。去看两边的水尺吧。');
          this.markFlow('intake');return say('你掏出堵在进水口的草根。上游的水拐进了旁渠。');
        }
        const part=target==='flow-gate'?'gate':target==='flow-seal'?'sealed':'cleared';
        if(!this.hasFlow(part))this.markFlow(part);
        return say(part==='gate'?'闸板已扶正，卡扣固定；上游水可以穿过闸口。':
          part==='sealed'?'现场的密封纤维已压进接缝；新流出的水会进入两个导管，不再从这里漏走。':
          '两路淤泥已清出。关闭面板后看水继续向下流；只有两路实际出水稳定、接缝不再漏水，维修才会完成。');
      }
      case 'flow-gauge':{
        const rates=returnChannelRates(this.physical.returnFlow!);
        if(this.hasFlow('restored')&&!this.hasFlow('observed'))this.markFlow('observed');
        return say('最近两秒实际出水：聚落 '+rates.supply+'、湿地 '+rates.meadow+'；分流口漏水 '+rates.spill+'（水粒单位）。'+
          (this.hasFlow('restored')?'两路水量已稳定，供水修复已保存。你可以回村查看公共水口；这不等于完成地下秩序节点，也没有授予 wawa 或攻击资格。':
          this.hasFlow('loosened')?'等水流过旁渠，两边的水尺都有读数再回来。':'检查闸板、密封和导管，等水流到两边的水尺。'));
      }
      case 'flow-spout':
        if(choice?.startsWith('force:'))return this.forceInteraction(choice);
        return this.hasFlow('restored')?{...say('上路送往聚落公共水口，下路送往湿地。旧水仍沿渠道排走，没有额外复制水。水口旁的旧测力器可用来观察非战斗的力度变化。'),
          actions:[{id:'force:open',label:this.hasForce('entered')?'查看测力器记录':'观察旁侧测力器'}]}:
          say('两处出水口通向不同地方。仅仅打开上游不代表两路都有水，要看水真正到达这里。');
      case 'flow-depth':return this.enterWetland();
      case 'wetland-lookout':
        if(this.allocationMode)return say(this.allocationSummary+'成年动物与幼体仍在高岸，之前的和平迁徙没有被撤销。这里的后果是供水和栖息地压力，不会直接扣血或重新刷出生物。');
        if(!this.hasMigration('seen'))this.markMigration('seen');
        return say(this.hasMigration('resolved')?'成年动物和幼体留在右岸较高的苇地。旧巢空了；身后的水路维修状态没有改变。':
          '水回来了，旧巢却被浸湿。成年动物在寻找幼体，拍尾和拨开芦苇是警告，不是要你挑战它。先沿左岸查看痕迹；疏通出口后，回到这里让路。');
      case 'wetland-nest':
        if(!this.hasMigration('seen'))return say('先在左侧观察处看看动物和水位，别贸然接近巢穴。');
        if(!this.hasMigration('nest'))this.markMigration('nest');
        return say('新水痕高过压扁的苇叶，巢里的根茎被浸湿了。水渠修复帮助了聚落，却也改变了这里的栖息条件。更右侧有小一圈的足迹。');
      case 'wetland-young':
        if(!this.hasMigration('nest'))return say('这些小足迹来自旧巢。先查看左边被水浸湿的苇叶。');
        if(!this.hasMigration('young'))this.markMigration('young');
        return say('小足迹朝成年动物延伸；幼体还活着，没有丢失。前方倒木堵住了通向高岸的浅槽；岸边牵引绳可以拉开它，不用靠近或攻击动物。');
      case 'wetland-clear':
        if(!this.hasMigration('young'))return say('先辨认旧巢和幼体足迹，确认哪条浅槽是它们需要的出口。');
        if(!this.hasMigration('cleared'))this.markMigration('cleared');
        return say('你用岸边的牵引绳将倒木移出浅槽。工具留在原处，没有花费 MP。退回左边观察处并关闭面板，给动物和幼体留出通路；它们抵达新苇地后才算处理完毕。');
      case 'node-road':
        if(!this.hasMigration('resolved'))return say('动物还在寻找迁徙通路。先处理旧巢和幼体的处境；地下入口就在它们需要通过的浅滩旁。');
        if(!this.hasMigration('node_entered'))this.markMigration('node_entered');
        this.travel('order-node',28);return say('绕过空出的浅滩，沿石阶进入档案前厅。身后的路通回湿地，森林碎片仍由你保管。');
      case 'node-gravity':return this.nodeExperimentInteraction('gravity',choice);
      case 'node-time':return this.nodeExperimentInteraction('time',choice);
      case 'node-material':return this.nodeExperimentInteraction('material',choice);
      case 'node-conservation':return this.nodeExperimentInteraction('conservation',choice);
      case 'node-survey':return say('左边四座封闭装置可以比较重力、时间、材质承托与水量收支，不影响脚下的安全通道。三条旧水路分别通往聚落、湿地和旧商路。检修图有多处损坏，不能凭眼前两路恢复就断言整个系统平衡了。往右有旱季记录和碎片座；同步只连接位点，不自动分配水路。');
      case 'node-archive': {
        if(choice?.startsWith('rig:'))return this.archiveRigInteraction(choice);
        if(!this.hasMigration('archive'))this.markMigration('archive');
        const result=this.allocationMode?this.siteLeadInteraction('archive',choice):
          say('档案记着一次旱季：部分居民与议事者将水引向聚落，保住饮水和庄稼，却让湿地与下游承受缺水。他们随后隐去了改渠记录，担心追责和索赔。维修簿又记下：受损系统无法同时满足三路需求。修复并不意味着代价消失。');
        return {...result,actions:[...(result.actions??[]),{id:'rig:inspect',label:'查看档案取回架'}]};
      }
      case 'node-cradle':return this.shardInteraction(choice);
      case 'node-allocation':return this.allocationInteraction(choice);
      case 'node-exit':return this.epilogueInteraction(choice);
      case 'archive-road':
        if(!this.epilogueSealed)return {accepted:false,text:'聚落旧门尚未从内侧打开。'};
        this.travel('order-node',406);return say('沿旧门回到档案前厅，碎片、配水和回访记录保持不变。可重读旧账或从左侧回看湿地。');
      case 'mill-road': this.travel('mill', 100); return say('旧水渠通向东边工坊。');
      case 'hermit-road':
        if (!this.has('route')) return say('西侧小径没留下清楚的路标。先问问工务人这里住着谁。');
        this.travel('hermit', 100); return say('越过低矮灌木，石槽旁有人正在整理工具。');
      case 'cistern-road':
        if (!this.has('finished')) return say('检修入口暂未交接。先带着媒介完成隐士的练习，再回聚落领取维修报酬；之后可以从这里下行。');
        this.travel('cistern-entry', 100); return say('沿干燥的检修坡道走入地下。出口就在身后的工坊。');
      case 'entry-survey':
        if (!this.has('entry_observed')) this.mark('entry_observed');
        return say('石壁上留着工务人员的检修记号：右侧绞盘牵着隔栅，抬起后会由棘爪固定。通道地面干燥，不需要先消耗 MP。更深处的蓄水机关仍未接通。');
      case 'entry-winch':
        if (!this.has('entry_observed')) return say('铁索通往前方隔栅。先看看左边石壁上的检修标记，确认它控制什么。');
        if (!this.has('entry_open')) this.mark('entry_open');
        return say('转动手柄，隔栅沿导轨升起，棘爪将它固定在顶部。通道已打开，可以步行通过，也能随时沿原路返回。');
      case 'entry-seal':
        if (!this.has('entry_open')) return say('隔栅还没有打开。');
        if (!this.has('entry_surveyed')) this.mark('entry_surveyed');
        if (this.has('window_filled')) return say('接水杯带动了门框侧面的检修盖。盖后露出检修门的机械门栓，右边可以进入高位蓄水室。森林碎片仍在行囊，没有插入或消耗；双层阀在上方夹层，虹吸还要继续调查。');
        return say('门框上的嵌槽与森林碎片有相似的边缘，但没有足够依据将碎片装进去。左侧标尺连接一个接水杯，杯中的水会带动侧面检修盖。先看看精密引水窗；也可以用旁通阀，不必会组合魔法。');
      case 'window':
        if (!this.has('entry_surveyed')) return say('引水窗连着深处门框。先去右边查看门框，确认它控制什么。');
        if (!this.has('window_inspected')) this.mark('window_inspected');
        if (this.physical.window) return say(this.has('window_filled') ? '接水杯已通水，门框侧面检修盖打开了。去右边看看；不需要重复灌水。' : '水正在下落。关闭对话观察接水杯，不用连续施放。');
        return {accepted:true,choice:'window',text:'石挡板距锚点 20 px（1.25 格）。三档长度为 16 / 32 / 64 px，截面均为 12 px，释放后都会下落。先输入表达再预览；右边旁通阀可把已有水导进杯内，不消耗 MP。'};
      case 'window-bypass':
        if (!this.has('window_inspected')) return say('先查看左边引水窗的标尺和接水杯，再打开旁通阀。');
        if (this.physical.window) return say('已经引入一份水。等待它落入杯内，不重复取水。');
        this.mark('window_bypass'); this.physical.window={source:'bypass',age:0};
        this.windowPhysics=undefined; this.windowCellsCache=undefined;
        return say('打开旁通阀，将上方水箱的现有水引入接水杯。关闭对话后观察水流。这是工具路线，没有消耗 MP，也不计作魔法或词语掌握。');
      case 'room-road': {
        if(!this.has('window_filled'))return say('检修门的门栓还藏在盖板后。先让引水窗接水杯带动检修盖。');
        this.travel('cistern',52);
        if(!this.hasRoom('entered')){
          const mp=this.truth.mp,ledger=new CastExecutionLedger(mp.currentMp,mp.worldVersion,mp.maxMp);
          const proposal=new CisternLearningSession({playerSaveId:this.session.sessionId,expressionCapacity:this.truth.capabilities.expressionCapacityWords}).proposeCheckpointRecovery({activationId:'forest.episode.cistern.entry'});
          const recovery=ledger.applyMpRecovery(proposal);
          this.markRoom('entered',[{eventId:'episode.room.entry.mp',type:'mp_replaced',payload:{mp:{...mp,currentMp:recovery.afterMp,worldVersion:mp.worldVersion+1}}},
            {eventId:'episode.room.entry.checkpoint',type:'checkpoint_set',payload:{checkpoint:{id:'forest.episode.cistern.entry',sceneId:EPISODE_SCENES.cistern,position:{x:52,y:722},revision:this.truth.checkpoint.revision+1}}}]);
        }
        return say('进入高位蓄水室。左侧可随时返回；入口检查点只轻恢复一次，不会补满 MP。');
      }
      case 'room-echo':
        if(choice?.startsWith('length:'))return this.lengthInteraction(choice);
        if(!this.hasRoom('echo')){this.markRoom('echo');this.physical.echoAge=0;this.echoPhysics=undefined;this.echoCellsCache=undefined;}
        return {...say('回声留下 telo 的默认构形：语言上是水／液体，在这套框架中，不加尺度修饰词会形成 32 px 长、12 px 宽的水段，正常施放需 5 MP。关闭对话看水下落。这里是隔离的演示盆，不扣你的 MP，也不能把演示水带走。'),actions:[{id:'length:open',label:'查看旁侧尺度复习槽'}]};
      case 'lift-up':case 'lift-down':{
        if(!this.hasRoom('siphon_primed'))return say('升降机没有水力。先让虹吸接水槽达到刻度；魔法和手动导水都可以。');
        if(!this.hasRoom('lift_open')){this.markRoom('lift_open');this.physical.lift=emptyCisternLift();}
        const from=target==='lift-up'?'bottom':'top',s=this.physical.lift!;
        if(s.mode!=='idle')return say(s.blocked?'平台因通道有占位而停住。离开轨道后会继续，不会挤压身体。':'升降机正在靠站，等平台停稳再按 E 登乘。');
        this.physical.lift=beginCisternLift(s,from);
        return say(this.ridingLift?'沿平台登乘。Esc 可暂停，停稳后自动走到安全平台。':'已呼叫平台。它会沿轨道靠站；停稳后再按 E 登乘。');
      }
      case 'return-winch':
        if(!this.hasRoom('lift_arrived'))return say('先乘升降机抵达顶层并确认停靠。');
        if(!this.hasRoom('return_open'))this.markRoom('return_open',[
          {eventId:'episode.cistern.primed',type:'world_flag_set',payload:{flagId:'cistern.siphon_primed',value:true,scope:'global'}},
          {eventId:'episode.cistern.upper-channel',type:'world_flag_set',payload:{flagId:'valley.upper_channel',value:'available',scope:'global'}}]);
        return say('转动绞盘，通往工坊回流道的检修梯降下，棘爪永久固定。现在可以从中间出口回到工坊，也能从工坊沿这条梯子回访。没有消耗碎片，也没有恢复 MP。');
      case 'top-exit':
        if(!this.hasRoom('return_open'))return say('回流道的梯子仍收在上方。先转动左边绞盘，放下并固定检修梯。');
        if(!this.hasRoom('exited'))this.markRoom('exited');
        this.travel('mill',806);return say('沿回流道检修梯回到工坊。新的路线已保留，可以回聚落向工务人说明水路的变化。');
      case 'cistern-shortcut':
        if(!this.hasRoom('return_open'))return say('这条回流道尚未从内侧打开。');
        this.travel('cistern',266);this.physical.player={x:266,y:114,velocityX:0,velocityY:0,grounded:true};
        return say('沿永久检修梯回到蓄水室顶层。原来的水位、升降机位置、MP 和碎片保持不变。');
      case 'east-up':case 'east-down':case 'west-up':case 'west-down':
        if(target.startsWith('west')&&!this.hasRoom('valve_filled'))return say('西侧梯的隔栅由双层校准阀控制。可以用魔法，也可以调整导槽引水。');
        this.physical.climb={route:target,leg:0};return say('沿检修梯攀行。Esc 可以暂停。');
      case 'calibration':
        if(!this.hasRoom('valve_seen'))this.markRoom('valve_seen');
        if(this.hasRoom('valve_filled'))return say('两层盘已达到刻度，西侧检修梯的隔栅已抬起。没有获得额外压力或攻击能力。');
        if(!this.calibrationReady())return say('先关闭对话，让这一份水落稳，再比较或调整导槽。');
        if((this.physical.calibration?.events.filter(e=>e.kind==='cast').length??0)>=2)return say('这两份水没有带动隔栅。不必继续耗费 MP；到左侧调整导槽，可把回收槽和现场水箱接入深盘。');
        return {accepted:true,choice:'calibration',text:this.calibrationVersion===1?'旧式校准盘保留原水路：收集至少 1.6 MU（77 格）才开阀。水段长度 16 / 32 / 64 px，挡板距离 36 px；短水段单份不足，或用左侧导槽。':
          '远端水舌带动深盘入口，近端有独立回收槽。主轴向左，挡板距离 36 px；水段长度为 16 / 32 / 64 px。较短的水段落入回收槽，不算语言错误。深盘需要至少 1.6 MU（77 个水格）；也可用左侧导槽引入已有水，不消耗 MP。'};
      case 'calibration-tool':{
        if(!this.hasRoom('valve_seen'))return say('先到右边查看校准盘的刻度和导槽走向。');
        if(this.hasRoom('valve_filled')||this.hasRoom('valve_tool'))return say('水路已经接通，不需要重复打开水箱。');
        if(!this.calibrationReady())return say('先等正在落下的水稳定，再打开导槽，避免重复操作。');
        const s=this.physical.calibration??{version:2 as const,age:0,events:[]};
        this.markRoom('valve_tool');s.events.push({at:s.age,kind:'tool'});
        this.physical.calibration=s;this.calibrationPhysics=undefined;this.calibrationCellsCache=undefined;
        return say('调整导槽并打开水箱底部，已有水沿坡流向双层盘。关闭对话观察；没有消耗 MP，也不算词语掌握。');
      }
      case 'upper-survey':
        if(!this.hasRoom('upper_seen'))this.markRoom('upper_seen');
        return say(this.hasRoom('siphon_primed')?'虹吸接水槽已经达到刻度，水箱中的水进入高位水路。右侧下站可启用升降机，到顶层放下回流道的永久梯；也能沿原检修梯返回。':
          '虹吸钟在回收沟另一侧，水舌距向东锚点 58 px。修好任一支撑可稳定长水段；左侧锚点预览魔法，右侧手柄可导入现有水，不需要 MP。接水槽达到刻度后，再到最右边启用升降机。');
      case 'siphon-left':case 'siphon-right':{
        if(!this.hasRoom('upper_seen'))return say('先到右边查看高位虹吸和停靠台，确认支撑连接的水路。');
        const flag=target==='siphon-left'?'siphon_left':'siphon_right';
        if(!this.hasRoom(flag))this.markRoom(flag);
        return say('用旁边的检修楔固定支撑肋。长水段稳定度从 0.65 提高到 0.75；修好任意一侧就足够，两侧不叠加，也不增加魔法伤害。');
      }
      case 'siphon':
        if(!this.hasRoom('upper_seen'))return say('先到右边查看高位虹吸和停靠台，确认远端水舌的位置。');
        if(this.siphonReleased)return say(this.hasRoom('siphon_primed')?'虹吸已通水，无需重复灌水。右侧升降机可到顶层，也可以沿两段检修梯原路返回。':'水箱已释放。关闭面板，等水落入接水槽，不必重复施放。');
        if(!this.siphonReady())return say('先让水落稳，观察回收沟和远端接水槽，再作调整。');
        if((this.physical.siphon?.events.filter(e=>e.kind==='cast').length??0)>=2)return say('这两次引水没有够到水舌。右侧手动导水柄可释放现有水，无需继续消耗 MP。');
        return {accepted:true,choice:'siphon',text:'主轴向东，水舌距离 58 px；水段长度 16 / 32 / 64 px，截面固定 12 px。短或默认水段会落入回收沟，不算语言错误。长水段先修好任一支撑肋；MP 不足也可用右侧手动导水柄。'};
      case 'siphon-tool':{
        if(!this.hasRoom('upper_seen'))return say('先到左边查看高位虹吸与停靠台，确认导水柄的用途。');
        if(this.siphonReleased)return say('水箱已经释放，不重复供水。等接水槽达到刻度即可。');
        if(!this.siphonReady())return say('先关闭面板，让这一份水落稳，再调整导水柄。');
        const s=this.physical.siphon??{version:1 as const,age:0,events:[]};
        this.markRoom('siphon_tool');s.events.push({at:s.age,kind:'tool'});this.physical.siphon=s;
        this.siphonPhysics=undefined;this.siphonCellsCache=undefined;
        return say('转动手柄，沿检修连杆打开水箱出口，已有水流向虹吸接水槽。没有生成额外水、不消耗 MP，也不算词语掌握。关闭面板观察水位。');
      }
      case 'return':
        if(this.physical.place==='order-node'){
          this.travel('wetland',528);return say('回到空出的浅滩。成年动物和幼体的位置保持不变，档案记录留在日志里。');
        }
        if(this.physical.place==='wetland'){
          this.travel('return-channel',450);return say('回到分流检修渠。迁徙进度保留，离开现场时不会自动推进。');
        }
        if(this.physical.place==='return-channel'){
          this.travel('cistern',266);this.physical.player={x:266,y:114,velocityX:0,velocityY:0,grounded:true};
          return say('沿原检修路回到蓄水室顶层。回流渠的水量与维修状态原样保留；这里不是正式的地下剧情出口。');
        }
        if(this.physical.place==='cistern'){this.travel('cistern-entry',950);return say('回到检修入口。校准阀和入口检查点保持状态，不重复恢复 MP。');}
        if (this.physical.place === 'cistern-entry') {
          this.travel('mill', 950); return say('沿检修坡道回到工坊。隔栅的状态仍然保留。');
        }
        this.travel('settlement', this.physical.place === 'mill' ? 870 : 110); return say('回到聚落。');
      case 'timber':
        if (requireJob()) return say('这是聚落的备用木料。先和工务人商量维修。');
        if (this.has('brace')) return say('木撑已经装好了。');
        if (this.has('timber')) return say('木撑带着呢，送到右边的轮轴下去。');
        this.mark('timber');
        return say('拿到木撑了。送到右边的轮轴下去。');
      case 'brace':
        if(choice?.startsWith('motion:'))return this.motionInteraction(choice);
        if(this.has('repaired'))return {...say('木撑和轮轴仍然稳固，不必再次维修。支架旁留下了一组关于运动的刻槽。'),
          actions:[{id:'motion:open',label:this.hasMotion('entered')?'继续水轮观察':'查看水轮运动刻槽'}]};
        if (!this.has('timber')) return say('轮轴歪了。先去左侧木料架拿一根木撑。');
        if (this.has('brace')) return say('轮轴撑稳了。');
        this.mark('brace');
        return say('木撑顶住了轮轴。');
      case 'silt':
        if (requireJob()) return say('淤泥堵住了水渠。先接受工务人的维修委托。');
        if (this.has('cleared')) return say('这段水渠已经清干净了。');
        this.mark('cleared');
        return say('淤泥铲开了，水能流过去了。');
      case 'gate':
        if (requireJob()) return say('这里的闸门关系着聚落用水。先问工务人。');
        this.physical.gate = !this.physical.gate;
        return say(this.physical.gate ? '闸门开了。看看水能不能带动轮子。' : '闸门关了，渠里的余水还会往下流。');
      case 'medium':
        if (!this.has('repaired')) return say('检修石龛卡在轮轴后的凸轮下。让水轮稳定运转，凸轮才会把盖板抬起。');
        if (this.has('medium')) return say('石龛已经空了。');
        this.mark('medium', ['artifact.ancient_medium_frame', 'artifact.fragment.forest_site'].map(id => ({
          eventId: `episode.owns.${id}`, type: 'world_flag_set', payload: { flagId: `owns.${id}`, value: true, scope: 'global' } })));
        return say('收好了：一件开裂的古代媒介，还有一枚森林位点碎片。找个人问问它们的来历。');
      case 'hermit': {
        if((this.hasLead('recorded')&&choice===undefined)||choice?.startsWith('lead:'))return this.siteLeadInteraction('hermit',choice);
        const questions = [{ id: 'hermit:questions', label: '还有些事想问' }];
        // Optional conversation reads the same story state; it never grants learning or spends MP.
        if (this.has('intro') && choice?.startsWith('hermit:')) {
          const topics = [
            { id: 'hermit:medium', label: '这件媒介还能用吗？' },
            { id: 'hermit:world', label: '旧文明出了什么事？' },
            ...(this.has('debrief') ? [
              { id: 'hermit:lesson', label: '再讲讲 telo 的用法' },
              { id: 'hermit:fragment', label: '这枚碎片通向哪里？' },
            ] : []),
          ];
          const text = choice === 'hermit:medium' ? '裂口太深，只能承受很小的法术。媒介只是通路，施法还得耗你自己的 MP。休息能恢复 MP，补不好这些裂纹。'
            : choice === 'hermit:world' ? '旧人抽走维系秩序的能量，光暗和元素的规则便开始失衡。我只知道残留下来的这一部分。'
            : choice === 'hermit:lesson' && this.has('debrief') ? 'telo 指水，也指液体。你引来了水，它仍会往低处流；槽漏了，就用木楔补。想再试，水槽就在右边，一次要 2 MP。'
            : choice === 'hermit:fragment' && this.has('debrief') ? '这些碎片属于散落的古代位点。工坊下面的蓄水廊，或许有相同的刻痕。' + (this.has('finished') ? '检修入口就在工坊右边。' : '先回村交代水轮的事，再下去看看。')
            : '你想问什么？';
          return { ...say(text, '隐士'), actions: topics.filter(t => t.id !== choice) };
        }
        if (this.has('debrief') && choice !== undefined) return this.calibratePhrase(choice==='calibrate' ? undefined : choice);
        if (this.has('practiced')) {
          if (this.has('debrief')) return {
            ...say(this.has('phrase') ? '还想练练？水槽就在右边。有不明白的，问我。' : this.has('meditated') ? '歇好了？想试组合，就先回忆一下水的表达。' : '想试组合的话，先去坐垫歇一会儿，再来找我。水槽也随时能用。', '隐士'),
            choice: 'calibrate', actions: questions,
          };
          this.mark('debrief');
          return { ...say('水留住了。telo 指水，也指液体。媒介只是通路，施法还要耗你的 MP。先把水轮修好的消息带回村里吧。那枚碎片的线索，也许就在工坊下的蓄水廊。', '隐士'),
            choice: 'calibrate', actions: questions };
        }
        const firstVisit = !this.has('intro');
        if (firstVisit) this.mark('intro');
        return { ...say(firstVisit
          ? '旧人抽走维系秩序的能量，光暗和元素才会失衡。这件媒介也伤得很重，只能试很小的法术。去右边看看水槽，壶上的字读 telo。'
          : '水槽在右边。先看水怎么流，再试着用媒介引来一点。', '隐士'), actions: questions };
      }
      case 'pool': {
        if(choice?.startsWith('water:'))return this.waterStudyInteraction(choice);
        if (!this.has('intro')) return say('石槽旁有陌生文字，先请隐士说明。');
        if (!this.has('observed')) {
          supplyEpisodeWater(this.physical.practice, 32, this.controls('practice')); this.mark('observed');
          return say('看这点水，沿槽往低处流，中间却漏走了。壶上和槽边写的是同一个词：telo。先看看，想好了再试。', '隐士');
        }
        if (!this.has('predicted')) {
          if (choice === 'downhill') { this.mark('predicted'); return say('对，水还是往低处流。先试一小团，消耗 2 MP；漏口还得另想办法。准备好后，再按 E 施放。', '隐士'); }
          if (choice) return say('再看看槽底的坡度。重力还在，水可不会停在半空。想一想，再试。', '隐士');
          return { accepted: true, speaker: '隐士', text: '如果在槽左侧引来一小团 telo，它会怎样？', choice: 'predict' };
        }
        if (this.has('practiced')) return this.has('debrief')?{...say('接水盆里还有水。要不要收起注音，再试着回忆 telo 的用法？'),
          actions:[{id:'water:open',label:this.hasWaterStudy('seen')?'继续水槽复习':'试试水槽回忆练习'}]}:say('接水盆里留住了清水。回去和隐士谈谈你观察到了什么。');
        if (this.physical.practice.cells.some((v, i) => v === 1 && i % 160 < 137)) return say('先等这次水流走完，或去右边用木楔堵住漏口；不要连续灌水。');
        if (this.truth.mp.currentMp < 2) return say('MP 不足，需要 2 MP。去隐士旁的坐垫歇一会儿。');
        const n = this.physical.casts + 1, mp = this.truth.mp;
        this.commit(`cast.${n}`, [{ eventId: `episode.cast.${n}`, type: 'mp_replaced', payload: { mp: { ...mp, currentMp: mp.currentMp - 2, worldVersion: mp.worldVersion + 1 } } }], 'cast');
        this.physical.casts = n; this.physical.baselineCollected = collectedEpisodeWater(this.physical.practice);
        supplyEpisodeWater(this.physical.practice, 32, this.controls('practice'));
        return say('telo。水落进了槽里。MP −2。');
      }
      case 'plug':
        if (!this.has('observed')) return say('槽边放着一枚木楔。先观察石槽里的水。');
        if (this.has('plugged')) return say('木楔还堵得严实。');
        this.mark('plugged');
        return say('漏口堵住了。');
      case 'rest': {
        if (!this.has('intro')) return say('先和隐士打个招呼。');
        if (this.has('debrief') && !this.has('meditated')) this.mark('meditated');
        const mp = this.truth.mp;
        if (mp.currentMp >= mp.maxMp) return say('MP 已满。');
        const recovered = Math.min(4, mp.maxMp - mp.currentMp);
        this.commit(`rest.${this.truth.revision}`, [{ eventId: `episode.rest.${this.truth.revision}`, type: 'mp_replaced', payload: { mp: { ...mp, currentMp: Math.min(mp.maxMp, mp.currentMp + 4), worldVersion: mp.worldVersion + 1 } } }], 'mp_recovery');
        return say(`歇了一会儿。MP +${recovered}。`);
      }
    }
  }
  private spawn(place: EpisodePlace, x: number): PlayerMotionState {
    return { x, y: Math.min(...Array.from({ length: 12 }, (_, i) => this.groundAt(x + i, place))) - 14, velocityX: 0, velocityY: 0, grounded: true };
  }
  private travel(place: EpisodePlace, x: number): void {
    this.commit(`travel.${this.truth.revision}`, [{ eventId: `episode.travel.${this.truth.revision}`, type: 'scene_entered', payload: { sceneId: EPISODE_SCENES[place] } }]);
    this.physical.place = place; this.physical.player = this.spawn(place, x); this.previousJump = false; this.grace = EMPTY_JUMP_GRACE;
  }
  private mark(flag: EpisodeFlag, extra: SessionEventDraft[] = []): void {
    this.commit(flag, [{ eventId: `episode.flag.${flag}`, type: 'world_flag_set', payload: { flagId: FLAG + flag, value: true, scope: 'global' } }, ...extra],
      flag==='window_cast' ? 'cast' : ['observed', 'predicted', 'practiced'].includes(flag) ? 'learning' : 'world');
  }
  private commit(id: string, drafts: SessionEventDraft[], domain: 'world' | 'cast' | 'mp_recovery' | 'learning' = 'world'): void {
    const result = commitSessionProposal(this.session, { transactionId: `episode.${id}`, drafts: [...drafts, {
      eventId: `episode.receipt.${id}`, type: 'receipt_recorded', payload: { receiptId: `forest.episode.${id}`, domain,
        payloadHash: sha256Canonical({ place: this.physical.place, tick: this.physical.tick, player: this.physical.player, drafts } as unknown as JsonValue) } }] });
    if (!result.committed) throw new Error(`章节事务未提交：${id}/${result.reason}`);
    this.session = result.session; this.truth = this.session.snapshot();
  }
  private validate(): void {
    const p = this.physical;
    if (!p || !Object.hasOwn(EPISODE_PLACES, p.place) || !p.player || typeof p.player.grounded !== 'boolean' || typeof p.gate !== 'boolean' ||
        ![p.tick, p.casts, p.stableTicks, p.baselineCollected].every(n => Number.isSafeInteger(n) && n >= 0) || p.stableTicks > 180 ||
        ![p.wheelSpeed, p.wheelAngle, p.player.x, p.player.y, p.player.velocityX, p.player.velocityY].every(Number.isFinite) ||
        p.wheelSpeed < 0 || p.wheelSpeed > 1 || p.wheelAngle < 0 || p.wheelAngle >= Math.PI * 2 ||
        Math.abs(p.player.velocityX) > 88.001 || Math.abs(p.player.velocityY) > 240.001 ||
        this.collides({ ...p.player, width: 12, height: 14 })) throw new Error('章节空间存档无效');
    validateEpisodeWater(p.mill); validateEpisodeWater(p.practice);
    validateArchiveRigLedger(this.session.toSave(),p.archiveRig,p.tick,this.rigWaterReady());
    if(p.nodeWater!==undefined){
      validateNodeWater(p.nodeWater,p.tick);
      if(!this.hasMigration('node_entered'))throw Error('地下接水机关入口无效');
    }
    for(const f of NODE_WATER_FLAGS)if(this.hasNodeWater(f)&&(!p.nodeWater||!this.truth.receiptIndex['forest.episode.node-water.'+f]))
      throw Error('地下接水机关凭证缺失');
    if(this.hasNodeWater('long.braced')&&!this.hasNodeWater('short.completed'))throw Error('地下接水机关支撑顺序无效');
    for(const stage of WATER_STAGES){
      const run=p.nodeWater?.[stage],predicted=this.hasNodeWater(`${stage}.predicted`),started=this.hasNodeWater(`${stage}.started`),done=this.hasNodeWater(`${stage}.completed`);
      if(started!==!!run||predicted&&(!nodeWaterWordsReady(this.truth,stage)||!this.has('debrief'))||
        (predicted||started)&&stage==='long'&&!this.hasNodeWater('short.completed'))throw Error('地下接水机关前置无效');
      if(done!==(run?.age===NODE_WATER.ticks&&(stage==='short'?this.waterwayWorld().shortSatisfied:this.waterwayWorld().longSatisfied)))
        throw Error('地下接水机关接水结果无效');
      if(run?.source==='cast'){
        const save=this.session.toSave(),ledger=save.eventLedger,id='episode.node-water.mp.'+stage,i=ledger.findIndex(e=>e.eventId===id),event=ledger[i];
        const prior=i<0?null:GameSession.replayLedger(save.sessionId,save.origin,ledger.slice(0,i)),before=prior?.ok?prior.session.snapshot():null;
        if(!predicted||stage==='long'&&!this.hasNodeWater('long.braced')||!before||!event||event.type!=='mp_replaced'||
          ledger.filter(e=>e.eventId===id).length!==1||!nodeWaterWordsReady(before,stage)||before.capabilities.expressionCapacityWords<2||
          before.world.flags['global:forest.episode.node-water.'+`${stage}.predicted`]?.value!==true||
          before.world.flags['global:forest.episode.debrief']?.value!==true||
          stage==='long'&&before.world.flags['global:forest.episode.node-water.long.braced']?.value!==true||
          event.payload.mp.currentMp!==before.mp.currentMp-nodeWaterCost(stage)||event.payload.mp.maxMp!==before.mp.maxMp||
          event.payload.mp.worldVersion!==before.mp.worldVersion+1||this.truth.receiptIndex['forest.episode.node-water.'+`${stage}.started`]?.domain!=='cast')
          throw Error('地下接水机关扣费凭证无效');
      }else if(this.session.toSave().eventLedger.some(e=>e.eventId==='episode.node-water.mp.'+stage))throw Error('地下接水机关工具路线不能扣费');
    }
    for(const word of ['telo','lili','suli'] as const){
      const stage=word==='lili'?'short':'long',expected=this.hasNodeWater(`${stage}.completed`)&&p.nodeWater?.[stage]?.source==='cast'&&
        (word!=='telo'||p.nodeWater?.short?.source==='cast');
      const evidence=this.truth.learning.words[word]?.evidence.filter(e=>e.eventId==='episode.node-water.grounding.'+word)??[];
      if(expected!==(evidence.length===1)||evidence.length>0&&(!expected||evidence.some(e=>
        e.taskFamilyId!=='forest_water_scale_transfer'||e.sourceObjectClass!=='underground_serial_waterway'||
        e.eventType!=='grounding_trial_resolved'||e.promptLevel!==1||e.toolBypass||e.answerVisible!==false)))
        throw Error('地下接水机关学习证据不一致');
    }
    if(p.nodeEnergy!==undefined){
      validateNodeEnergy(p.nodeEnergy,p.tick);
      if(!this.hasMigration('node_entered'))throw Error('地下蓄能提升机入口无效');
    }
    for(const [i,f] of NODE_ENERGY_FLAGS.entries())if(this.hasNodeEnergy(f)&&(!p.nodeEnergy||
      !this.truth.receiptIndex['forest.episode.node-energy.'+f]||i>0&&!this.hasNodeEnergy(NODE_ENERGY_FLAGS[i-1]!)))
      throw Error('地下蓄能提升机学习顺序无效');
    if(this.hasNodeEnergy('predicted')&&(!p.nodeEnergy||p.nodeEnergy.referenceAge!==NODE_ENERGY.referenceTicks||
      !nodeEnergyWordReady(this.truth)||!this.has('debrief'))||this.hasNodeEnergy('cast')!==(p.nodeEnergy?.castAge!==undefined))
      throw Error('地下蓄能提升机前置或施放状态无效');
    if(p.nodeEnergy?.castAge!==undefined){
      const save=this.session.toSave(),ledger=save.eventLedger,i=ledger.findIndex(e=>e.eventId==='episode.node-energy.mp'),cast=ledger[i];
      const prior=i<0?null:GameSession.replayLedger(save.sessionId,save.origin,ledger.slice(0,i)),before=prior?.ok?prior.session.snapshot():null;
      if(!before||!cast||cast.type!=='mp_replaced'||ledger.filter(e=>e.eventId==='episode.node-energy.mp').length!==1||
        !nodeEnergyWordReady(before)||before.world.flags['global:forest.episode.node-energy.predicted']?.value!==true||
        cast.payload.mp.currentMp!==before.mp.currentMp-NODE_ENERGY.cost||cast.payload.mp.maxMp!==before.mp.maxMp||
        cast.payload.mp.worldVersion!==before.mp.worldVersion+1||this.truth.receiptIndex['forest.episode.node-energy.cast']?.domain!=='cast')
        throw Error('地下蓄能提升机扣费凭证无效');
      if(this.hasNodeEnergy('completed')!==nodeEnergyVerified(p.nodeEnergy)||this.hasNodeEnergy('completed')&&
        !this.truth.learning.words.wawa?.evidence.some(e=>e.eventId==='episode.node-energy.grounding'&&e.taskFamilyId==='forest_energy_budget'&&
          e.sourceObjectClass==='underground_energy_hoist'&&e.eventType==='grounding_trial_resolved'&&e.promptLevel===1&&e.answerVisible===false))
        throw Error('地下蓄能提升机结果与学习证据不一致');
    }
    if(p.nodeMotion) {
      validateNodeMotion(p.nodeMotion,p.tick);
      if(!this.hasMigration('node_entered'))throw Error('地下运动滑轨入口无效');
    }
    for(const [i,f] of NODE_MOTION_FLAGS.entries())if(this.hasNodeMotion(f)&&(!p.nodeMotion||
      !this.truth.receiptIndex['forest.episode.node-motion.'+f]||i>0&&!this.hasNodeMotion(NODE_MOTION_FLAGS[i-1]!)))
      throw Error('地下运动滑轨学习顺序无效');
    if(this.hasNodeMotion('predicted')&&(!p.nodeMotion||p.nodeMotion.referenceAge!==NODE_MOTION.ticks||
      !nodeMotionWordReady(this.truth)||!this.has('debrief'))||this.hasNodeMotion('cast')!==(p.nodeMotion?.castAge!==undefined))
      throw Error('地下运动滑轨前置或施放状态无效');
    if(p.nodeMotion?.castAge!==undefined){
      const save=this.session.toSave(),ledger=save.eventLedger,i=ledger.findIndex(e=>e.eventId==='episode.node-motion.mp'),cast=ledger[i];
      const prior=i<0?null:GameSession.replayLedger(save.sessionId,save.origin,ledger.slice(0,i)),before=prior?.ok?prior.session.snapshot():null;
      if(!before||!cast||cast.type!=='mp_replaced'||ledger.filter(e=>e.eventId==='episode.node-motion.mp').length!==1||
        !nodeMotionWordReady(before)||before.world.flags['global:forest.episode.node-motion.predicted']?.value!==true||
        cast.payload.mp.currentMp!==before.mp.currentMp-NODE_MOTION.cost||cast.payload.mp.maxMp!==before.mp.maxMp||
        cast.payload.mp.worldVersion!==before.mp.worldVersion+1||this.truth.receiptIndex['forest.episode.node-motion.cast']?.domain!=='cast')
        throw Error('地下运动滑轨扣费凭证无效');
      if(this.hasNodeMotion('completed')!==nodeMotionVerified(p.nodeMotion)||this.hasNodeMotion('completed')&&
        !this.truth.learning.words.tawa?.evidence.some(e=>e.eventId==='episode.node-motion.grounding'&&e.taskFamilyId==='forest_motion_relations'&&
          e.sourceObjectClass==='underground_motion_rail'&&e.eventType==='grounding_trial_resolved'&&e.promptLevel===1&&e.answerVisible===false))
        throw Error('地下运动滑轨结果与学习证据不一致');
    }
    if(p.nodeExperiments!==undefined){
      if(!this.hasMigration('node_entered'))throw Error('地下对照装置入口尚未开放');
      validateNodeExperiments(p.nodeExperiments,p.tick);
    }
    if (p.tailrace !== undefined) {
      if (!hasMillValley(this.terrainProfile)) throw new Error('工坊下游地形版本不兼容');
      validateMillTailrace(p.tailrace, p.mill.escaped, p.mill.tick);
    }
    for(const [i,f] of WATER_STUDY_FLAGS.entries())if(this.hasWaterStudy(f)&&(!this.truth.receiptIndex['forest.episode.water-study.'+f]||
      i>0&&!this.hasWaterStudy(WATER_STUDY_FLAGS[i-1]!)))throw Error('水槽复习的学习顺序不一致');
    if(this.hasWaterStudy('seen')&&(!this.has('debrief')||this.truth.learning.words.telo?.discoveryState!=='discovered')||
      this.hasWaterStudy('attuned')&&this.truth.learning.words.telo?.attunementState!=='attuned'||
      this.hasWaterStudy('casting')!==!!p.waterStudy)throw Error('水槽复习的前置无效');
    if(p.waterStudy){
      validateWaterStudy(p.waterStudy,p.practice,p.casts);
      if(this.truth.world.flags['global:forest.episode.water-study.origin']?.value!==waterStudyOrigin(p.waterStudy)||
        this.hasWaterStudy('completed')!==waterStudyArrived(p.waterStudy,p.practice)||
        this.hasWaterStudy('completed')&&!this.truth.learning.words.telo?.evidence.some(e=>e.eventId==='episode.water-study.completed'&&
          e.eventType==='grounding_trial_resolved'&&e.sourceObjectClass===WATER_STUDY.source&&e.promptLevel===1&&e.answerVisible===false))
        throw Error('水槽复习的水量与学习记录不一致');
    }
    const ss=p.shardSync,synced=this.truth.world.flags['region:'+MIGRATION_REGION+':'+SHARD_SYNC_EVENT]?.value===true;
    for(const f of ['started','aligned','synchronized'] as const)if(this.hasShard(f)&&
      (!ss||!this.truth.receiptIndex['forest.episode.shard.'+f]||f!=='started'&&!this.hasShard('started')))
      throw Error('碎片同步凭证缺失');
    if(ss){
      validateShardState(ss);
      if(!this.hasShard('started')||!shardPrerequisites(this.truth,forestChapter)||
        ['ready','synchronized'].includes(ss.phase)&&!this.hasShard('aligned'))throw Error('碎片同步前置不一致');
    }
    if(synced!==(ss?.phase==='synchronized')||synced!==this.hasShard('synchronized'))throw Error('碎片同步结果与现场不一致');
    if(synced){
      const save=this.session.toSave(),i=save.eventLedger.findIndex(e=>e.eventId==='episode.shard.synchronized');
      const prior=i<0?null:GameSession.replayLedger(save.sessionId,save.origin,save.eventLedger.slice(0,i));
      if(!prior?.ok||!shardPrerequisites(prior.session.snapshot(),forestChapter)||
        prior.session.snapshot().world.flags['global:forest.episode.shard.aligned']?.value!==true||
        this.truth.quests.ch01_underground_water_allocation?.stageId!==(this.epilogueSealed?'completed':this.hasLead('recorded')?'site_lead_revealed':this.allocationMode?'water_allocated':'shard_synchronized'))
        throw Error('碎片同步提交顺序无效');
    }
    const allocation=p.allocation,selected=this.truth.world.flags['global:forest.episode.allocation.selected']?.value;
    const allocationCommitted=this.truth.world.flags['region:'+MIGRATION_REGION+':'+forestChapter.allocation.commitEventId]?.value===true;
    if(allocation){
      validateAllocationState(allocation);
      if(!this.hasShard('synchronized'))throw Error('配水缺少碎片同步');
      if(allocation.phase==='preview'){
        if(selected!==undefined||allocationCommitted)throw Error('已确认配水不能退回预览');
      }else{
        if(selected!==allocation.mode||!this.truth.receiptIndex['forest.episode.allocation.confirm'])throw Error('配水确认记录无效');
        const save=this.session.toSave(),i=save.eventLedger.findIndex(e=>e.eventId==='episode.allocation.selected');
        const prior=i<0?null:GameSession.replayLedger(save.sessionId,save.origin,save.eventLedger.slice(0,i));
        if(!prior?.ok||prior.session.snapshot().world.flags['region:'+MIGRATION_REGION+':'+SHARD_SYNC_EVENT]?.value!==true)
          throw Error('配水早于碎片同步');
        if(this.allocationWorld.satisfied!==(allocation.phase==='committed'))throw Error('配水记录与实际出水不一致');
      }
    }else if(selected!==undefined)throw Error('已确认配水缺少现场状态');
    if(allocationCommitted!==(allocation?.phase==='committed')||!!this.allocationMode!==allocationCommitted||
      allocationCommitted&&(this.allocationMode!==allocation?.mode||!this.truth.receiptIndex['forest.episode.allocation.completed']))
      throw Error('配水提交与现场不一致');
    validateSiteLead(this.session);
    validateForestEpilogue(this.session);
    const expectedEffects=this.allocationMode?allocationEffects(forestChapter,this.allocationMode):[];
    const allEffects=new Set(forestChapter.allocation.modeIds.flatMap(m=>[...allocationEffects(forestChapter,m)]));
    for(const id of allEffects)if((this.truth.world.flags['region:'+MIGRATION_REGION+':forest_allocation_effect.'+id]?.value===true)!==expectedEffects.includes(id))
      throw Error('配水后果与所选方案不一致');
    const ls=p.lengthStudy;
    if(ls){
      validateLengthStudy(ls);
      if(!LENGTH_WORDS.some(w=>this.hasLength(w,'observed'))||!this.hasRoom('entered')||!this.has('debrief')||(p.echoAge??0)<180||ls.view!=='baseline'&&!this.hasLength(ls.view,'observed'))
        throw Error('尺度复习入口不一致');
    }
    for(const w of LENGTH_WORDS){
      for(const [i,f] of LENGTH_PHASES.entries())if(this.hasLength(w,f)&&(!ls||!this.truth.receiptIndex['forest.episode.length.'+w+'.'+f]||
        i>0&&!this.hasLength(w,LENGTH_PHASES[i-1]!)))throw Error('尺度复习顺序不一致');
      if(this.hasLength(w,'cast')!==!!ls?.[w])throw Error('尺度复习施放状态缺失');
      if(this.hasLength(w,'braced')&&(w!=='suli'||!this.hasLength(w,'attuned')||!this.truth.receiptIndex['forest.episode.length.'+w+'.braced']))throw Error('尺度复习支撑状态无效');
      const word=this.truth.learning.words[w];
      if(this.hasLength(w,'observed')&&word?.discoveryState!=='discovered'||this.hasLength(w,'attuned')&&word?.attunementState!=='attuned')throw Error('尺度复习学习账本不一致');
      const t=ls?.[w];
      if(t){
        const save=this.session.toSave(),ledger=save.eventLedger,i=ledger.findIndex(e=>e.eventId==='episode.length.mp.'+w),cast=ledger[i];
        const prior=i<0?null:GameSession.replayLedger(save.sessionId,save.origin,ledger.slice(0,i)),before=prior?.ok?prior.session.snapshot():null;
        if(!before||!cast||cast.type!=='mp_replaced'||ledger.filter(e=>e.eventId==='episode.length.mp.'+w).length!==1||
          cast.payload.mp.currentMp!==before.mp.currentMp-lengthCost(w)||cast.payload.mp.maxMp!==before.mp.maxMp||
          cast.payload.mp.worldVersion!==before.mp.worldVersion+1||before.capabilities.expressionCapacityWords<2||
          this.truth.receiptIndex['forest.episode.length.'+w+'.cast']?.domain!=='cast'||
          w==='suli'&&before.world.flags['global:forest.episode.length.suli.braced']?.value!==true)throw Error('尺度复习施放凭证无效');
        const world=new LengthStudyWorld(w,t);
        if(this.hasLength(w,'completed')!==world.satisfied||this.hasLength(w,'completed')&&!word?.evidence.some(e=>
          e.eventId==='cistern.grounding.episode.length.'+w+'.'+w&&e.eventType==='grounding_trial_resolved'&&e.promptLevel===1&&e.answerVisible===false))
          throw Error('尺度复习水体与理解证据不一致');
      }
    }
    for(const [i,f] of MOTION_FLAGS.entries())if(this.hasMotion(f)&&(!this.truth.receiptIndex['forest.episode.motion.'+f]||
      i>0&&!this.hasMotion(MOTION_FLAGS[i-1]!)))throw Error('水轮运动学习顺序无效');
    if(this.hasMotion('entered')!==!!p.motionStudy||this.hasMotion('entered')&&!this.has('repaired')||
      this.hasMotion('attuned')&&!this.has('debrief'))throw Error('水轮运动学习入口无效');
    if(p.motionStudy){
      validateMotionStudy(p.motionStudy);const w=this.truth.learning.words.tawa;
      if(this.hasMotion('observed')&&w?.discoveryState!=='discovered'||this.hasMotion('attuned')&&w?.attunementState!=='attuned'||
        this.hasMotion('predicted')!==(p.motionStudy.phase==='trial')||
        p.motionStudy.phase==='observe'&&this.hasMotion('observed')!==motionVerified(p.motionStudy)||
        p.motionStudy.phase==='trial'&&this.hasMotion('completed')!==motionVerified(p.motionStudy)||
        this.hasMotion('completed')&&!w?.evidence.some(e=>e.eventId==='infrastructure.tawa.grounding.episode.motion.grounding'&&
          e.eventType==='grounding_trial_resolved'&&e.taskFamilyId==='infrastructure_flow'&&e.promptLevel===1&&e.answerVisible===false))
        throw Error('水轮运动与理解证据不一致');
    }
    const scene = EPISODE_SCENES[p.place];
    for(const [i,f] of FORCE_FLAGS.entries())if(this.hasForce(f)&&(!this.truth.receiptIndex['forest.episode.force.'+f]||
      i>0&&!this.hasForce(FORCE_FLAGS[i-1]!)))throw Error('测力器学习凭证不一致');
    if(this.hasForce('entered')!==!!p.forceStudy||p.forceStudy&&!this.hasFlow('restored'))throw Error('测力器入口未开放');
    if(p.forceStudy){
      validateForceStudy(p.forceStudy);
      const word=this.truth.learning.words.wawa;
      if(this.hasForce('observed')&&word?.discoveryState!=='discovered'||
        this.hasForce('attuned')&&word?.attunementState!=='attuned'||
        this.hasForce('predicted')!==(p.forceStudy.run==='trial')||
        p.forceStudy.run==='contrast'&&this.hasForce('observed')!==forceContrastVerified(p.forceStudy)||
        p.forceStudy.run==='trial'&&this.hasForce('completed')!==forceTrialVerified(p.forceStudy)||
        this.hasForce('completed')&&!word?.evidence.some(e=>e.eventType==='grounding_trial_resolved'&&
          e.sourceObjectClass===RETURN_FLOW_WAWA_SOURCE_OBJECT_CLASS&&e.taskFamilyId==='ecology_and_return_flow'&&
          e.worldOutcomeContribution===true&&e.answerVisible===false))
        throw Error('测力器物理与学习证据不一致');
    }
    const migrationDeps:Partial<Record<MigrationFlag,MigrationFlag[]>>={seen:['entered'],nest:['seen'],young:['nest'],
      cleared:['young'],resolved:['cleared'],node_entered:['resolved'],archive:['node_entered']};
    for(const f of MIGRATION_FLAGS)if(this.hasMigration(f)&&(!this.truth.receiptIndex['forest.episode.migration.'+f]||
      migrationDeps[f]?.some(d=>!this.hasMigration(d))))throw Error('湿地调查凭证不一致');
    if(this.hasMigration('entered')!==!!p.migration||p.migration&&!this.hasFlow('restored')||
      (p.place==='wetland'||p.place==='order-node')&&!p.migration||p.place==='order-node'&&!this.hasMigration('node_entered'))
      throw Error('湿地入口状态不一致');
    if(p.migration){
      validateWetlandMigration(p.migration,this.migrationControls);
      for(const young of [false,true]){
        const life=this.truth.lifeCorpseLedger.lives[this.migrationIdentity(young)];
        if(!life||life.regionSaveId!==this.session.sessionId||life.regionId!==MIGRATION_REGION||
          life.entityId!==(young?'return_wetland.large_creature.young':forestChapter.largeCreature.entityId)||
          life.species!=='large_semiaquatic_nester'||life.ageClass!==(young?'juvenile':'adult'))
          throw Error('湿地生物生命身份不一致');
      }
      const regional=(id:string)=>this.truth.world.flags['region:'+MIGRATION_REGION+':'+id]?.value;
      if(!this.hasMigration('resolved')&&migrationSettled(p.migration)||
        this.hasMigration('resolved')&&(p.migration.adultX!==MIGRATION.adultEnd||p.migration.youngX!==MIGRATION.youngEnd)||
        this.hasMigration('resolved')&&(regional(forestChapter.largeCreature.resolutionEventId)!==true||
          regional('forest_large_creature_resolution')!=='migration_restored'||this.truth.quests.ch01_large_creature_crisis?.stageId!=='completed'))
        throw Error('湿地迁徙结果与现场不一致');
    }
    const roomDeps:Partial<Record<RoomFlag,RoomFlag[]>>={echo:['entered'],valve_seen:['entered'],valve_tool:['valve_seen'],valve_filled:['valve_seen'],upper_seen:['valve_filled'],
      siphon_left:['upper_seen'],siphon_right:['upper_seen'],siphon_tool:['upper_seen'],siphon_primed:['upper_seen'],
      lift_open:['siphon_primed'],lift_arrived:['lift_open'],return_open:['lift_arrived'],exited:['return_open'],reported:['exited']};
    const flow=p.returnFlow;
    for(const f of FLOW_FLAGS)if(this.hasFlow(f)&&(!this.truth.receiptIndex['forest.episode.flow.'+f]||!this.hasFlow('entered')||
      f!=='entered'&&f!=='inspected'&&!this.hasFlow('inspected')))throw Error('回流渠维修凭证不一致');
    if(this.hasFlow('entered')!==!!flow||flow&&!this.hasRoom('return_open')||p.place==='return-channel'&&!flow)throw Error('回流渠入口状态不一致');
    if(flow){
      validateReturnChannel(flow);
      const regional=(id:string)=>this.truth.world.flags['region:'+PROLOGUE_RETURN_FLOW_REGION_ID+':'+id]?.value;
      if(regional('exit_ladder_lowered')!==true)throw Error('回流渠入口缺少永久梯');
      if(this.hasFlow('observed')&&!this.hasFlow('restored'))throw Error('回流渠尚未稳定');
      const mudRoute=this.hasFlow('loosened');
      if(mudRoute!==!!flow.mudCut || mudRoute&&(this.hasFlow('gate')||this.hasFlow('sealed')||this.hasFlow('cleared')) ||
         this.hasFlow('dug')&&!mudRoute || this.hasFlow('graded')&&!this.hasFlow('dug') || this.hasFlow('intake')&&!this.hasFlow('graded') ||
         flow.mudCut&&!this.hasFlow('intake')&&flow.mudCut.water.supplied!==0)throw Error('旁渠施工记录不一致');
      const completedWorks=mudRoute?this.hasFlow('intake'):this.hasFlow('gate')&&this.hasFlow('sealed')&&this.hasFlow('cleared');
      if(this.hasFlow('restored')&&(!completedWorks||regional('return_flow_solution_id')!==this.flowSolution||
        regional('settlement_supply_stable')!==true||regional('wet_meadow_restored')!==true||
        this.truth.quests.ch01_return_flow?.stageId!=='completed'))throw Error('回流渠供水凭证不一致');
    }
    for(const f of ROOM_FLAGS)if(this.hasRoom(f)&&(!this.truth.receiptIndex['forest.episode.room.'+f]||roomDeps[f]?.some(d=>!this.hasRoom(d))))throw Error('蓄水室进度凭证不一致');
    if(this.hasRoom('entered')&&!this.has('window_filled')||p.place==='cistern'&&!this.hasRoom('entered'))throw Error('蓄水室入口未开放');
    if(p.climb){
      if(p.place!=='cistern')throw Error('检修梯场景不一致');
      validateCisternClimb(p.climb,p.player,this.hasRoom('valve_filled'));
    }
    if(this.hasRoom('lift_open')!==(p.lift!==undefined)||p.climb&&this.ridingLift)throw Error('升降机启用凭证不一致');
    if(p.lift){
      validateCisternLift(p.lift,p.player);
      if(this.ridingLift&&p.place!=='cistern'||p.place==='cistern'&&intersects({...p.player,width:12,height:14},liftDeck(p.lift)))throw Error('升降机乘客位置不一致');
    }
    if(p.place==='cistern'&&p.player.y<140&&!this.hasRoom('lift_open'))throw Error('顶层尚未开放');
    if(this.hasRoom('return_open')&&(this.truth.world.flags['global:cistern.siphon_primed']?.value!==true||
      this.truth.world.flags['global:valley.upper_channel']?.value!=='available'))throw Error('回流道世界状态不一致');
    if(p.place==='cistern'&&!this.hasRoom('valve_filled')&&p.player.y<384)throw Error('西侧梯隔栅尚未打开');
    if(this.hasRoom('echo')!==(p.echoAge!==undefined)||p.echoAge!==undefined&&(!Number.isInteger(p.echoAge)||p.echoAge<0||p.echoAge>180))throw Error('入口回声存档无效');
    const siphon=p.siphon,sc=Object.values(this.truth.receiptIndex).filter(r=>r.receiptId.startsWith('forest.episode.siphon.cast.'));
    if(siphon){
      if(!this.hasRoom('upper_seen'))throw Error('虹吸尚未观察');
      const world=new CisternSiphon(siphon),casts=siphon.events.filter(e=>e.kind==='cast');
      if(this.hasRoom('siphon_primed')!==world.satisfied||this.hasRoom('siphon_tool')!==siphon.events.some(e=>e.kind==='tool')||
        sc.length!==casts.length||sc.some(r=>r.domain!=='cast')||casts.some(e=>e.braced&&!this.siphonSupported))throw Error('虹吸水位或支撑凭证不一致');
      siphon.events.forEach((e,i)=>{
        if(e.kind==='cast'&&(!this.truth.receiptIndex['forest.episode.siphon.cast.'+i]||
          this.truth.world.flags['global:forest.episode.siphon.cast.'+i]?.value!==e.expression+':'+e.at+':'+e.braced))throw Error('虹吸表达记录不一致');
      });
    }else if(sc.length||this.hasRoom('siphon_primed')||this.hasRoom('siphon_tool'))throw Error('虹吸缺少水源');
    const calibration=p.calibration;
    const castReceipts2=Object.values(this.truth.receiptIndex).filter(r=>r.receiptId.startsWith('forest.episode.valve.cast.'));
    if(calibration){
      if(!this.hasRoom('valve_seen'))throw Error('校准盘尚未观察');
      const world=new CisternCalibration(calibration),casts=calibration.events.filter(e=>e.kind==='cast');
      if(this.hasRoom('valve_filled')!==world.satisfied||this.hasRoom('valve_tool')!==calibration.events.some(e=>e.kind==='tool')||
        castReceipts2.length!==casts.length||castReceipts2.some(r=>r.domain!=='cast'))throw Error('校准阀凭证或接水结果不一致');
      calibration.events.forEach((e,i)=>{
        if(e.kind==='cast'&&this.truth.world.flags['global:forest.episode.room.cast.'+i]?.value!==e.expression+':'+e.at)throw Error('校准阀表达记录不一致');
      });
    }else if(castReceipts2.length||this.hasRoom('valve_filled')||this.hasRoom('valve_tool'))throw Error('校准阀缺少水源');
    if (p.place === 'cistern-entry' && !this.has('finished')) throw new Error('地下入口尚未交接');
    if (p.place === 'cistern-entry' && !this.has('entry_open') && p.player.x + 12 > CISTERN_ENTRY_GATE.left)
      throw new Error('地下隔栅尚未打开');
    const castReceipts = Object.values(this.truth.receiptIndex).filter(r => r.receiptId.startsWith('forest.episode.cast.'));
    if (this.truth.world.currentSceneId !== scene || !this.truth.receiptIndex['forest.episode.enter'] ||
        this.has('repaired') && p.mill.escaped < 1 ||
        castReceipts.length !== p.casts || castReceipts.some((_, i) => this.truth.receiptIndex[`forest.episode.cast.${i + 1}`]?.domain !== 'cast')) throw new Error('章节场景或施法凭证不一致');
    const deps: Partial<Record<EpisodeFlag, EpisodeFlag[]>> = { timber: ['job'], brace: ['timber'], cleared: ['job'], repaired: ['brace', 'cleared'], medium: ['repaired'], route: ['medium'], intro: ['route'], observed: ['intro'], predicted: ['observed'], plugged: ['observed'], practiced: ['predicted', 'plugged'], debrief: ['practiced'], finished: ['debrief'] };
    deps.entry_observed = ['finished']; deps.entry_open = ['entry_observed']; deps.entry_surveyed = ['entry_open'];
    deps.meditated=['debrief']; deps.phrase=['meditated'];
    deps.window_inspected=['entry_surveyed']; deps.window_cast=['window_inspected']; deps.window_bypass=['window_inspected']; deps.window_filled=['window_inspected'];
    const w=p.window, cast=this.has('window_cast'), bypass=this.has('window_bypass');
    if (cast&&bypass || !!w!==(cast||bypass) || w && (w.source==='cast'?!cast:!bypass) ||
        this.has('phrase') && !this.truth.capabilities.appliedMilestones[phraseContract.milestoneId] ||
        cast && this.truth.capabilities.expressionCapacityWords<2) throw Error('引水窗进度或能力凭证不一致');
    if (w) {
      const simulation=new CisternWindow(w);
      if (this.has('window_filled')!==simulation.satisfied) throw Error('引水窗接水结果与物理不一致');
    } else if (this.has('window_filled')) throw Error('引水窗没有水源');
    for (const flag of CHECKS) {
      if (this.has(flag) && (!(this.truth.receiptIndex[`forest.episode.${flag}`]) || deps[flag]?.some(dep => !this.has(dep)))) throw new Error('章节进度前后不一致');
    }
    if (p.place === 'hermit' && !this.has('route') || p.casts > 0 && !this.has('predicted') ||
        this.has('practiced') && (p.casts === 0 || collectedEpisodeWater(p.practice) < p.baselineCollected + 12) ||
        p.practice.supplied !== (this.has('observed') ? 32 : 0) + p.casts * 32 ||
        this.has('medium') !== (this.truth.world.flags['global:owns.artifact.ancient_medium_frame']?.value === true) ||
        this.has('medium') !== (this.truth.world.flags['global:owns.artifact.fragment.forest_site']?.value === true)) throw new Error('章节媒介或练习证据不一致');
  }
}
