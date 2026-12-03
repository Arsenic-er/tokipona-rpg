import {describe,it,expect} from 'vitest';
import {ForestEpisode} from '../../src/game/forest-episode';
import {completedOpeningFixture} from './forest-episode-fixture';
import {actEpisode,advanceToCisternWindow} from './forest-cistern-fixture';
import {descendToReturnChannel,restoreReturnChannel} from './forest-wetland-fixture';
import {playFromReturnChannel,playFromObservedChannel} from './forest-return-route';

describe('existing chapter checkpoints',()=>{
  it('refuses an out-of-scene return or an attempt to replace an existing repair choice',async()=>{
    const g=ForestEpisode.begin(completedOpeningFixture(12,'route.driver.refusal')),opening=g.toSave();
    await expect(playFromReturnChannel(g,'return_flow.clear_mud')).rejects.toThrow('no previous construction');
    expect(g.toSave()).toEqual(opening);
    advanceToCisternWindow(g);descendToReturnChannel(g);
    actEpisode(g,'flow-inspect');actEpisode(g,'flow-seal');
    const started=g.toSave();
    expect(()=>restoreReturnChannel(g,'return_flow.clear_mud')).toThrow('no previous construction');
    expect(g.toSave()).toEqual(started);
  },45_000);
  it('can fork the same untouched channel into either repair with the same later allocation and one return each',async()=>{
    const source=ForestEpisode.begin(completedOpeningFixture(12,'route.driver.independent-choices'));
    advanceToCisternWindow(source);descendToReturnChannel(source);
    expect(source.state.place).toBe('return-channel');
    expect(source.hasFlow('inspected')).toBe(false);
    const base=source.toSave(),json=JSON.stringify(base),ledger=base.session.eventLedger;
    for(const solution of ['return_flow.repair_overflow','return_flow.clear_mud'] as const){
      const g=ForestEpisode.restore(JSON.parse(json));
      const end=await playFromReturnChannel(g,solution,'settlement_priority');
      expect(end.session.sessionId).toBe(base.session.sessionId);expect(end.openingChecksum).toBe(base.openingChecksum);
      expect(end.session.eventLedger.slice(0,ledger.length)).toEqual(ledger);
      const receipts=end.session.eventLedger.flatMap(event=>event.type==='world_flag_set'&&event.payload.flagId==='return_flow_solution_id'?[event.payload.value]:[]);
      expect(receipts).toEqual([solution]);
      expect(g.hasFlow('gate')).toBe(solution==='return_flow.repair_overflow');
      expect(g.hasFlow('loosened')).toBe(solution==='return_flow.clear_mud');
      expect(g.allocationMode).toBe('settlement_priority');
      expect(end.session.eventLedger.filter(event=>event.type==='prologue_return_observation_committed')).toHaveLength(1);
      expect(g.returnObserved).toBe(true);expect(g.state.place).toBe('settlement');
    }
    expect(source.toSave()).toEqual(base);expect(JSON.stringify(base)).toBe(json);
  },90_000);
  it('resumes the serialized mud-route checkpoint without substituting a fresh opening or a second repair',async()=>{
    const source=ForestEpisode.begin(completedOpeningFixture(12,'route.driver.resume'));
    advanceToCisternWindow(source);descendToReturnChannel(source);restoreReturnChannel(source,'return_flow.clear_mud');
    const checkpoint=source.toSave();
    const g=ForestEpisode.restore(JSON.parse(JSON.stringify(checkpoint)));
    const end=await playFromObservedChannel(g,'road_trade_priority');
    expect(end.openingChecksum).toBe(checkpoint.openingChecksum);
    expect(end.session.sessionId).toBe('route.driver.resume');
    expect(end.session.eventLedger.slice(0,checkpoint.session.eventLedger.length)).toEqual(checkpoint.session.eventLedger);
    expect(g.sessionState.world.flags['region:valley_prologue:return_flow_solution_id']?.value).toBe('return_flow.clear_mud');
    expect(g.allocationMode).toBe('road_trade_priority');expect(g.returnObserved).toBe(true);
    expect(ForestEpisode.restore(end).toSave()).toEqual(end);
    expect(source.toSave()).toEqual(checkpoint);
  },90_000);
});
