import { cisternReadyFixture, actEpisode as act, tickEpisode as tick } from './forest-cistern-fixture';
import type {ForestEpisode} from '../../src/game/forest-episode';
export type ForestChannelSolution = 'return_flow.repair_overflow'|'return_flow.clear_mud';
/** Public test helper: every prerequisite is earned via normal input; no injected progression. */
export function wetlandReadyFixture(enter=true){
  const g=cisternReadyFixture(false);
  descendToReturnChannel(g);
  restoreReturnChannel(g,'return_flow.repair_overflow');
  if(enter)act(g,'flow-depth');
  if(enter&&g.state.place!=='wetland')throw Error('Wetland fixture failed to earn entry');
  return g;
}
export function descendToReturnChannel(g:ForestEpisode):void{
  act(g,'room-road');act(g,'east-up');tick(g,360);
  act(g,'calibration');act(g,'calibration-tool');tick(g,200);act(g,'west-up');tick(g,360);
  act(g,'upper-survey');act(g,'siphon-tool');tick(g,200);act(g,'lift-up');tick(g,360);act(g,'return-winch');
  act(g,'return-channel-road');
  if(g.state.place!=='return-channel')throw Error('Winch route did not reach return channel');
}
export function restoreReturnChannel(g:ForestEpisode,solution:ForestChannelSolution):void{
  if(g.state.place!=='return-channel'||!g.hasFlow('entered')||g.hasFlow('gate')||g.hasFlow('sealed')||g.hasFlow('cleared')||g.hasFlow('loosened')||g.hasFlow('restored'))throw Error('Expected a return channel with no previous construction');
  act(g,'flow-inspect');
  if(solution==='return_flow.clear_mud')act(g,'flow-inspect','mud:loosen');
  act(g,'flow-gate');act(g,'flow-seal');act(g,'flow-clear');
  tick(g,1800);act(g,'flow-gauge');
  if(!g.hasFlow('observed')||g.sessionState.world.flags['region:valley_prologue:return_flow_solution_id']?.value!==solution)throw Error('Return channel did not earn '+solution);
}
