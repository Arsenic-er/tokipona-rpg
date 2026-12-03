import type {ForestEpisode,ForestEpisodeSave} from '../../src/game/forest-episode';
import type {AllocationMode} from '../../src/world/forest-water-allocation';
import {actEpisode,advanceToCisternWindow} from './forest-cistern-fixture';
import {descendToReturnChannel,restoreReturnChannel,type ForestChannelSolution} from './forest-wetland-fixture';
import {advanceToShardCradle} from './forest-shard-sync-fixture';
import {synchronizeForestShard} from './forest-allocation-fixture';
import {allocateAndReadArchive} from './forest-site-lead-fixture';
import {recordLeadAndReachExit} from './forest-epilogue-fixture';

/** A player-action driver, not a converter between the legacy and playable save formats. */
export async function playForestReturnRoute(episode:ForestEpisode,solution:ForestChannelSolution,mode:AllocationMode='wetland_priority'):Promise<ForestEpisodeSave>{
  playToForestReturnReport(episode,solution,mode);
  return confirmForestReturn(episode);
}

/** Same journey as the full route, stopping at the explicit return-confirmation boundary. */
export function playToForestReturnReport(episode:ForestEpisode,solution:ForestChannelSolution,mode:AllocationMode='wetland_priority'):ForestEpisodeSave{
  advanceToCisternWindow(episode);
  descendToReturnChannel(episode);
  restoreReturnChannel(episode,solution);
  return reportFromObservedChannel(episode,mode);
}

/** From a real, untouched N07 through its chosen work, study, migration, allocation and return. */
export async function playFromReturnChannel(episode:ForestEpisode,solution:ForestChannelSolution,mode:AllocationMode='wetland_priority'):Promise<ForestEpisodeSave>{
  restoreReturnChannel(episode,solution);
  return playFromObservedChannel(episode,mode);
}

/** This boundary also accepts a regular save reloaded after reading both water gauges. */
export async function playFromObservedChannel(episode:ForestEpisode,mode:AllocationMode='wetland_priority'):Promise<ForestEpisodeSave>{
  reportFromObservedChannel(episode,mode);
  return confirmForestReturn(episode);
}

function reportFromObservedChannel(episode:ForestEpisode,mode:AllocationMode):ForestEpisodeSave{
  advanceToShardCradle(episode);
  synchronizeForestShard(episode);
  allocateAndReadArchive(episode,mode);
  recordLeadAndReachExit(episode);
  return reportToWorkerAfterArchive(episode);
}

async function confirmForestReturn(episode:ForestEpisode):Promise<ForestEpisodeSave>{
  const confirmed=await episode.confirmEpilogueReturn();
  if(!confirmed.accepted||!episode.returnObserved||!episode.epilogueSealed||episode.state.place!=='settlement')throw Error('Player did not earn the forest return');
  return episode.toSave();
}

/** Stand at the recorded archive exit, depart, and report. The player must still confirm the return. */
export function reportToWorkerAfterArchive(episode:ForestEpisode):ForestEpisodeSave{
  episode.interact('node-exit','epilogue:review');
  episode.interact('node-exit','epilogue:seal');
  episode.interact('node-exit','epilogue:depart');
  actEpisode(episode,'worker','lead:report');
  if(episode.state.place!=='settlement'||!episode.epilogueSealed||!episode.hasLead('worker')||episode.returnObserved)throw Error('Expected a reported, unconfirmed return');
  return episode.toSave();
}
