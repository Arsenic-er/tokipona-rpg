import {beforeAll,describe,it,expect} from 'vitest';
import {ForestEpisode,type ForestEpisodeSave} from './forest-episode';
import {cisternReadyFixture,actEpisode as act,tickEpisode as tick} from '../../scripts/testing/forest-cistern-fixture';
import {sha256Canonical,type JsonValue} from '../canonical-json';
let ready:ForestEpisodeSave;
beforeAll(()=>{
  const g=cisternReadyFixture(false);act(g,'room-road');act(g,'east-up');tick(g,360);
  act(g,'calibration');act(g,'calibration-tool');tick(g,200);act(g,'west-up');tick(g,360);
  act(g,'upper-survey');act(g,'siphon-tool');tick(g,200);act(g,'lift-up');tick(g,360);act(g,'return-winch');
  ready=g.toSave();
},60000);
const rehash=(s:ForestEpisodeSave)=>{const{checksum:_,...b}=s;return {...b,checksum:sha256Canonical(b as unknown as JsonValue)};};
const repair=(g:ForestEpisode)=>{act(g,'flow-inspect');act(g,'flow-gate');act(g,'flow-seal');act(g,'flow-clear');tick(g,1800);};
const unchanged=(g:ForestEpisode,before:ForestEpisodeSave['session']['state'])=>{
  for(const key of ['mp','learning','economy','capabilities'] as const)expect(g.sessionState[key]).toEqual(before[key]);
  for(const flag of ['prologue_return_observed','first_attack_signature_available'])expect(g.sessionState.world.flags['global:'+flag]?.value).not.toBe(true);
};
describe('embedded return channel preserves canonical boundaries',()=>{
  it('keeps old top saves exact and cannot activate distant or hidden interactions',()=>{
    const g=ForestEpisode.restore(ready);expect(g.toSave()).toEqual(ready);expect(g.state.returnFlow).toBeUndefined();
    expect(g.interact('return-channel-road').accepted).toBe(false);expect(g.interact('flow-clear').accepted).toBe(false);
  });
  it('enters through the canonical coordinator, restores partial repairs, then commits actual world flow',()=>{
    let g=ForestEpisode.restore(ready);const before=g.sessionState;
    act(g,'return-channel-road');expect(g.state.place).toBe('return-channel');expect(g.hasFlow('restored')).toBe(false);
    act(g,'flow-gate');expect(g.hasFlow('gate')).toBe(false);
    act(g,'flow-inspect');act(g,'flow-gate');tick(g,300);act(g,'flow-gauge');expect(g.hasFlow('observed')).toBe(false);
    const partial=g.toSave();g=ForestEpisode.restore(partial);expect(g.toSave()).toEqual(partial);
    act(g,'flow-seal');act(g,'flow-clear');tick(g,1800);
    expect(g.hasFlow('restored')).toBe(true);expect(g.sessionState.quests.ch01_return_flow?.stageId).toBe('completed');
    expect(g.sessionState.world.flags['region:valley_prologue:wet_meadow_restored']?.value).toBe(true);
    expect(g.hasFlow('observed')).toBe(false);act(g,'flow-gauge');expect(g.hasFlow('observed')).toBe(true);
    const once=g.toSave();g.interact('flow-gauge');expect(g.toSave()).toEqual(once);
    unchanged(g,before);expect(ForestEpisode.restore(g.toSave()).toSave()).toEqual(g.toSave());
  },30000);
  it('lets one-word tool-only players backtrack and revisit without water, MP or reward duplication',()=>{
    const g=ForestEpisode.restore(ready),before=g.sessionState;expect(before.capabilities.expressionCapacityWords).toBe(1);
    act(g,'return-channel-road');repair(g);act(g,'flow-depth');expect(g.state.place).toBe('wetland');
    act(g,'return');expect(g.state.place).toBe('return-channel');
    act(g,'return');const water=structuredClone(g.state.returnFlow);act(g,'top-exit');act(g,'return');act(g,'worker');
    expect(g.state.returnFlow).toEqual(water);expect(g.hasRoom('reported')).toBe(true);
    act(g,'mill-road');act(g,'cistern-shortcut');act(g,'return-channel-road');
    expect(g.state.returnFlow).toEqual(water);expect(g.hasFlow('restored')).toBe(true);
    expect(ForestEpisode.restore(g.toSave()).toSave()).toEqual(g.toSave());unchanged(g,before);
  },30000);
  it('digs and grades a side channel, physically restores both outlets and keeps the tool-only route on reload',()=>{
    let g=ForestEpisode.restore(ready);const before=g.sessionState;
    act(g,'return-channel-road');expect(act(g,'flow-inspect').actions?.some(a=>a.id==='mud:loosen')).toBe(true);
    act(g,'flow-inspect','mud:loosen');act(g,'flow-clear');act(g,'flow-seal');
    expect(g.hasFlow('intake')||g.hasFlow('graded')).toBe(false);
    act(g,'flow-gate');const partial=g.toSave();g=ForestEpisode.restore(partial);expect(g.toSave()).toEqual(partial);
    expect(g.state.returnFlow!.mudCut!.water.supplied).toBe(0);
    act(g,'flow-seal');tick(g,200);expect(g.hasFlow('restored')).toBe(false);
    act(g,'flow-clear');tick(g,70);const flowing=g.toSave();g=ForestEpisode.restore(flowing);tick(g,1400);
    const water=g.state.returnFlow!;expect(water.mudCut!.water.escaped).toBeGreaterThan(30);
    expect(water.supply.escaped).toBeGreaterThan(30);expect(water.meadow.escaped).toBeGreaterThan(30);
    expect(g.hasFlow('gate')||g.hasFlow('sealed')||g.hasFlow('cleared')).toBe(false);
    expect(g.hasFlow('restored')).toBe(true);expect(g.sessionState.quests.ch01_return_flow?.stageId).toBe('completed');
    expect(g.sessionState.world.flags['region:valley_prologue:return_flow_solution_id']?.value).toBe('return_flow.clear_mud');
    expect(g.sessionState.world.flags['region:valley_prologue:wet_meadow_restored']?.value).toBe(true);
    const finished=g.toSave();expect(ForestEpisode.restore(finished).toSave()).toEqual(finished);unchanged(g,before);
    const forged=g.toSave();delete forged.physical.returnFlow!.mudCut;expect(()=>ForestEpisode.restore(rehash(forged))).toThrow();
    act(g,'flow-depth');expect(g.state.place).toBe('wetland');act(g,'return');expect(g.hasFlow('restored')).toBe(true);
    // The optional lesson must accept the route actually used, not manufacture an overflow repair.
    act(g,'flow-spout','force:open');g.interact('flow-spout','force:observe');tick(g,240);
    g.interact('flow-spout','force:attune');g.interact('flow-spout','force:predict:wawa:more');tick(g,120);
    expect(g.hasForce('completed')).toBe(true);expect(g.sessionState.learning.words.wawa.learningState).toBe('grounded');
    expect(ForestEpisode.restore(g.toSave()).toSave()).toEqual(g.toSave());
  },30000);
  it('shows the next unfinished task on each route, including after a reload',()=>{
    const start=()=>{
      const g=ForestEpisode.restore(ready);act(g,'return-channel-road');
      expect(g.objective).toContain('检修牌');act(g,'flow-inspect');
      expect(g.objective).toMatch(/修.*旧闸.*旁渠/);return g;
    };
    let main=start();
    // The old route permits the three repairs in any order, including seal first.
    act(main,'flow-seal');expect(main.objective).toContain('扶正溢流闸');expect(main.objective).not.toContain('旁渠');
    main=ForestEpisode.restore(main.toSave());expect(main.objective).toContain('扶正溢流闸');
    act(main,'flow-gate');expect(main.objective).toContain('清理双路导管');
    act(main,'flow-clear');expect(main.objective).toContain('等水');expect(main.hasFlow('restored')).toBe(false);
    tick(main,1800);expect(main.objective).toContain('双路水量标尺');
    act(main,'flow-gauge');expect(main.objective).toContain('旧渠口');
    act(main,'flow-depth');expect(main.objective).toContain('旧巢');

    let mud=start();act(mud,'flow-inspect','mud:loosen');expect(mud.objective).toContain('铲走');
    act(mud,'flow-gate');mud=ForestEpisode.restore(mud.toSave());
    expect(mud.objective).toContain('坡板垫平');expect(mud.objective).not.toMatch(/溢流闸|密封|导管/);
    act(mud,'flow-seal');expect(mud.objective).toContain('进水口');
    act(mud,'flow-clear');expect(mud.objective).toContain('等水');tick(mud,1800);
    // Reading the gauges is optional: entering the wetland replaces all repair prompts.
    expect(mud.objective).toContain('双路水量标尺');act(mud,'flow-depth');expect(mud.hasFlow('observed')).toBe(false);
    expect(mud.objective).toContain('旧巢');expect(mud.objective).not.toContain('水量标尺');
  },30000);
  it('disallows switching a partially repaired original channel into a duplicate solution',()=>{
    const g=ForestEpisode.restore(ready);act(g,'return-channel-road');act(g,'flow-inspect');act(g,'flow-gate');
    expect(act(g,'flow-inspect','mud:loosen').actions).toBeUndefined();expect(g.hasFlow('loosened')).toBe(false);
    expect(g.state.returnFlow!.mudCut).toBeUndefined();
  });
  it('rejects a duplicated supply or state without entry evidence',()=>{
    const g=ForestEpisode.restore(ready);act(g,'return-channel-road');tick(g,20);
    const bad=g.toSave();bad.physical.returnFlow!.spilled++;expect(()=>ForestEpisode.restore(rehash(bad))).toThrow();
    const missing=g.toSave();delete missing.physical.returnFlow;expect(()=>ForestEpisode.restore(rehash(missing))).toThrow();
  });
});
