import { beforeAll, describe, expect, it, vi } from "vitest";
import { epilogueReadyFixture } from "../../scripts/testing/forest-epilogue-fixture";
import { actEpisode } from "../../scripts/testing/forest-cistern-fixture";
import { completedOpeningFixture } from "../../scripts/testing/forest-episode-fixture";
import { sha256Canonical, type JsonValue } from "../canonical-json";
import { ForestEpisode, type ForestEpisodeSave } from "../game/forest-episode";
import { PrologueFlowSession } from "../game/prologue-flow";
import type { PrologueForestOpeningSave } from "../game/prologue-forest-opening";
import { resumeAfterForestReturn } from "./forest-return-handoff";

describe("playable forest return to the prologue coordinator", { timeout: 30_000 }, () => {
  let opening: PrologueForestOpeningSave;
  let reported: ForestEpisodeSave;
  let returned: ForestEpisodeSave;

  beforeAll(async () => {
    // Observe the actual initial save. The fixture and ForestEpisode.begin still perform their normal work.
    const begin = vi.spyOn(ForestEpisode, "begin");
    let episode: ForestEpisode;
    try {
      episode = epilogueReadyFixture();
      expect(begin).toHaveBeenCalledTimes(1);
      opening = begin.mock.calls[0]![0].toSave();
    } finally {
      begin.mockRestore();
    }
    episode.interact("node-exit", "epilogue:review");
    episode.interact("node-exit", "epilogue:seal");
    episode.interact("node-exit", "epilogue:depart");
    actEpisode(episode, "worker", "lead:report");
    reported = episode.toSave();
    expect((await episode.confirmEpilogueReturn()).accepted).toBe(true);
    returned = episode.toSave();
  }, 90_000);

  it("resumes exactly the same session and can visit the peaceful mine and return across a reload", () => {
    const flow = resumeAfterForestReturn(opening, returned);
    expect(flow.toSave()).toEqual(returned.session);
    expect(flow.snapshot().mode).toBe("settlement");
    expect(flow.safeRangeView()).toMatchObject({ returnObservationComplete: true, permissionGranted: false, attackCapacityCalibrated: false });
    expect(flow.oldMineView().entryAvailable).toBe(true);
    expect(flow.enterOldMine("acceptance.forest-return.mine").accepted).toBe(true);
    const reloaded = PrologueFlowSession.fromSave(flow.toSave());
    expect(reloaded.oldMineView()).toMatchObject({ inOldMine: true, chapterComplete: true, killCount: 0 });
    expect(reloaded.returnOldMineToSettlement("acceptance.forest-return.settlement").accepted).toBe(true);
    expect(reloaded.snapshot().mode).toBe("settlement");
    const final = reloaded.toSave();
    expect(final.sessionId).toBe(opening.session.sessionId);
    expect(final.eventLedger.slice(0, returned.session.eventLedger.length)).toEqual(returned.session.eventLedger);
    expect(final.eventLedger.filter(event => event.type === "prologue_return_observation_committed")).toHaveLength(1);
  });

  it("requires the player's explicit return confirmation after the report", () => {
    expect(() => resumeAfterForestReturn(opening, reported)).toThrow(/confirmed worker handoff/);
  });

  it("rejects a different opening even when its session ID matches and the outer checksum is recalculated", () => {
    const other = completedOpeningFixture(6).toSave();
    expect(other.session.sessionId).toBe(opening.session.sessionId);
    expect(() => resumeAfterForestReturn(other, returned)).toThrow(/opening that started/);
    const { checksum, ...body } = returned;
    const relinked = { ...body, openingChecksum: other.checksum };
    expect(() => resumeAfterForestReturn(other, {
      ...relinked,
      checksum: sha256Canonical(relinked as unknown as JsonValue),
    })).toThrow(/opening session ledger/);
  });
});
