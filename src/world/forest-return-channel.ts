import { advanceEpisodeWater, emptyEpisodeWater, supplyEpisodeWater, validateEpisodeWater, episodeWaterSolid,
  type EpisodeWaterState, type EpisodeWaterControls } from './forest-episode-water';
import type { ReturnFlowWorldFacts } from '../game/return-flow-predicates';

export const RETURN_CHANNEL_BOUNDS = {x:0,y:0,width:480,height:416} as const;
export const RETURN_CHANNEL_FLOOR = 400;
export const RETURN_CHANNEL_PORTS = {upstream:{x:80,y:206},supply:{x:250,y:242},meadow:{x:250,y:310}} as const;
export type ReturnChannelPart = keyof typeof RETURN_CHANNEL_PORTS;
export const MUD_CUT_PORT = {x:80,y:144} as const;
export interface MudCutControls { dug:boolean; graded:boolean; intake:boolean }
export function mudCutControls(c:MudCutControls):EpisodeWaterControls {
  // The entrance and the silt bank are separate solids in this cut.
  return {kind:'mill',gate:c.intake,cleared:c.dug,plugged:false,sourceRate:2};
}
export interface ReturnChannelControls { gate:boolean; sealed:boolean; cleared:boolean; mud?:MudCutControls }
export interface ReturnChannelState {
  version:1; upstream:EpisodeWaterState; supply:EpisodeWaterState; meadow:EpisodeWaterState;
  spilled:number;
  mudCut?:{openedAt:number; water:EpisodeWaterState};
  /** Actual outlet counts for the last two simulation seconds, not elapsed wall time. */
  recent:[number,number,number][];
}
export function emptyReturnChannel():ReturnChannelState {
  return {version:1,upstream:emptyEpisodeWater(),supply:emptyEpisodeWater(),meadow:emptyEpisodeWater(),spilled:0,recent:[]};
}
export function returnChannelControls(part:ReturnChannelPart,c:ReturnChannelControls):EpisodeWaterControls {
  return {kind:'mill',gate:true,cleared:part==='upstream'?c.gate:c.cleared||c.mud?.graded===true,plugged:false,sourceRate:part==='upstream'&&!c.mud?.intake?2:0};
}
/** Metered native-pixel channels share one source: clearing the side cut diverts the inlet.
 * Stored upstream water is not deleted when diverted. Neither downstream branch self-fills. */
export function advanceReturnChannel(s:ReturnChannelState,c:ReturnChannelControls):void {
  const lost=s.spilled;
  advanceEpisodeWater(s.upstream,returnChannelControls('upstream',c),()=>{
    const part=s.upstream.escaped%2?'supply':'meadow';
    if(!c.sealed||supplyEpisodeWater(s[part],1,returnChannelControls(part,c))!==1)s.spilled++;
  });
  const mud=c.mud;
  if (s.mudCut && mud) {
    const {water} = s.mudCut;
    advanceEpisodeWater(water,mudCutControls(mud),()=>{
      const port = water.escaped % 2 ? 'supply' : 'meadow';
      if (!mud.graded || supplyEpisodeWater(s[port],1,returnChannelControls(port,c))!==1) s.spilled++;
    });
  }
  const supply=advanceEpisodeWater(s.supply,returnChannelControls('supply',c));
  const meadow=advanceEpisodeWater(s.meadow,returnChannelControls('meadow',c));
  s.recent.push([supply,meadow,s.spilled-lost]);if(s.recent.length>120)s.recent.shift();
}
export function returnChannelRates(s:ReturnChannelState):{supply:number;meadow:number;spill:number} {
  return s.recent.reduce((a,r)=>({supply:a.supply+r[0],meadow:a.meadow+r[1],spill:a.spill+r[2]}),{supply:0,meadow:0,spill:0});
}
export function returnChannelFacts(s:ReturnChannelState,c:ReturnChannelControls):ReturnFlowWorldFacts {
  const rates=returnChannelRates(s),full=s.recent.length===120;
  return {settlementSupplyFlowInBand:full&&rates.supply>=30&&rates.supply<=240,
    wetMeadowFlowInBand:full&&rates.meadow>=30&&rates.meadow<=240,overflowContact:rates.spill>0,
    ...(c.mud && s.mudCut ? {mudMassBelowLimit:c.mud.dug,channelGradeContinuous:c.mud.graded,returnIntakeClear:c.mud.intake} : {}),
    overflowGateSeated:c.gate,overflowSealIntact:c.sealed,overflowConduitClear:c.cleared};
}
export function validateReturnChannel(s:ReturnChannelState):void {
  if(!s||s.version!==1)throw Error('回流渠版本不兼容');
  for(const part of ['upstream','supply','meadow'] as const)validateEpisodeWater(s[part]);
  if (s.mudCut) {
    validateEpisodeWater(s.mudCut.water);
    if (!Number.isSafeInteger(s.mudCut.openedAt) || s.mudCut.openedAt<0 ||
        s.mudCut.water.tick+s.mudCut.openedAt!==s.upstream.tick ||
        s.mudCut.water.supplied>2*s.mudCut.water.tick) throw Error('旁渠水量或开渠时间无效');
  }
  if(!Number.isSafeInteger(s.spilled)||s.spilled<0||s.upstream.tick!==s.supply.tick||s.supply.tick!==s.meadow.tick||
    s.upstream.supplied+(s.mudCut?.water.supplied??0)>s.upstream.tick*2||s.upstream.escaped+(s.mudCut?.water.escaped??0)!==s.supply.supplied+s.meadow.supplied+s.spilled||
    !Array.isArray(s.recent)||s.recent.length!==Math.min(120,s.upstream.tick)||
    s.recent.some(r=>!Array.isArray(r)||r.length!==3||r.some(n=>!Number.isSafeInteger(n)||n<0||n>160)))throw Error('回流渠水量或时间记录不一致');
  const rates=returnChannelRates(s);
  if(rates.supply>s.supply.escaped||rates.meadow>s.meadow.escaped||rates.spill>s.spilled)throw Error('回流渠出水记录不一致');
}
export function returnChannelMapMaterial(s:ReturnChannelState|undefined,c:ReturnChannelControls,x:number,y:number):number|null {
  if (s?.mudCut && c.mud) {
    const lx=Math.floor(x-MUD_CUT_PORT.x),ly=Math.floor(y-MUD_CUT_PORT.y);
    if(lx>=0&&lx<160&&ly>=0&&ly<48){
      if(episodeWaterSolid(lx,ly,mudCutControls(c.mud)))return 4;
      if(s.mudCut.water.cells[ly*160+lx])return 7;
    }
  }
  for(const part of ['upstream','supply','meadow'] as const){
    const o=RETURN_CHANNEL_PORTS[part],lx=x-o.x,ly=y-o.y;
    if(lx<0||lx>=160||ly<0||ly>=48)continue;
    if(episodeWaterSolid(lx,ly,returnChannelControls(part,c)))return 4;
    if(s?.[part].cells[Math.floor(ly)*160+Math.floor(lx)])return 7;
  }
  return null;
}
