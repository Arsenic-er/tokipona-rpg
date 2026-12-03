import {it,expect} from 'vitest';
import {mkdirSync,writeFileSync} from 'node:fs';
import {epilogueReadyFixture} from './forest-epilogue-fixture';
import {ForestEpisode} from '../../src/game/forest-episode';
import {actEpisode as act,advanceToCisternWindow} from './forest-cistern-fixture';
import {completedOpeningFixture} from './forest-episode-fixture';
import {descendToReturnChannel,restoreReturnChannel} from './forest-wetland-fixture';
import {advanceToShardCradle} from './forest-shard-sync-fixture';
import {synchronizeForestShard} from './forest-allocation-fixture';
it('exports earned epilogue stages without shortcutting narrative or return qualification',async()=>{
 const g=epilogueReadyFixture(),dir='.codex-tmp/epilogue';mkdirSync(dir,{recursive:true});
 const save=(name:string)=>{const s=g.toSave();expect(ForestEpisode.restore(s).toSave()).toEqual(s);writeFileSync(dir+'/'+name+'.json',JSON.stringify(s));};
 save('ready');g.interact('node-exit','epilogue:review');save('reviewed');
 g.interact('node-exit','epilogue:seal');save('sealed');g.interact('node-exit','epilogue:depart');
 expect(g.state.place).toBe('settlement');expect(g.returnObserved).toBe(false);save('arrived');
 act(g,'worker','lead:report');expect(g.returnObserved).toBe(false);save('worker-ready');
 await g.confirmEpilogueReturn();expect(g.returnObserved).toBe(true);save('returned');
 act(g,'archive-road');save('revisited');
},90000);

it('exports the earned mud-cut checkpoint before any water allocation, lead or return',()=>{
 const opening=completedOpeningFixture(12,'browser.epilogue.clear-mud');
 const g=ForestEpisode.begin(opening);
 advanceToCisternWindow(g);descendToReturnChannel(g);restoreReturnChannel(g,'return_flow.clear_mud');
 advanceToShardCradle(g);synchronizeForestShard(g);
 const save=g.toSave();expect(ForestEpisode.restore(save).toSave()).toEqual(save);
 expect(save.openingChecksum).toBe(opening.toSave().checksum);
 expect(g.nearest()?.id).toBe('node-allocation');expect(g.allocationStage).toBe('unvisited');
 expect(g.leadStage).toBe('unvisited');expect(g.returnObserved).toBe(false);
 expect(g.sessionState.world.flags['region:valley_prologue:return_flow_solution_id']?.value).toBe('return_flow.clear_mud');
 const dir='.codex-tmp/epilogue';mkdirSync(dir,{recursive:true});writeFileSync(dir+'/mud-allocation-ready.json',JSON.stringify(save));
},90000);
