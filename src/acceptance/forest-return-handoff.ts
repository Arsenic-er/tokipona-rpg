import { canonicalJson, type JsonValue } from "../canonical-json";
import { ForestEpisode, type ForestEpisodeSave } from "../game/forest-episode";
import { forestEpilogueReturnReady } from "../game/forest-epilogue-contract";
import { PrologueFlowSession } from "../game/prologue-flow";
import { PrologueForestOpeningSession, type PrologueForestOpeningSave } from "../game/prologue-forest-opening";
import { replayGameSession } from "../session/game-session";

/** Resume certification at settlement using the ledger earned by the playable chapter. */
export function resumeAfterForestReturn(
  openingSave: PrologueForestOpeningSave,
  episodeSave: ForestEpisodeSave,
): PrologueFlowSession {
  const opening = PrologueForestOpeningSession.fromSave(openingSave);
  const episode = ForestEpisode.restore(episodeSave);
  if (opening.snapshot().mode !== "settlement_perimeter" ||
      episodeSave.openingChecksum !== openingSave.checksum) {
    throw new Error("Forest return requires the completed opening that started this episode");
  }

  // A matching opening checksum is only a reference. Verify the chapter actually continued its ledger.
  const session = episode.toSave().session;
  const start = opening.toSave().session;
  const prefix = replayGameSession(session.sessionId, session.origin, session.eventLedger.slice(0, start.eventLedger.length));
  if (!prefix.ok ||
      canonicalJson(prefix.session.toSave() as unknown as JsonValue) !== canonicalJson(start as unknown as JsonValue)) {
    throw new Error("Forest return does not continue the supplied opening session ledger");
  }

  if (episode.state.place !== "settlement" || !episode.returnObserved || !forestEpilogueReturnReady(episode.sessionState)) {
    throw new Error("Forest return requires a sealed chapter and confirmed worker handoff at settlement");
  }
  return PrologueFlowSession.fromSave(session);
}
