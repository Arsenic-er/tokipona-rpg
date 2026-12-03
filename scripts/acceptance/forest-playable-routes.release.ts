import { describe, expect, it } from "vitest";
import { completedOpeningFixture } from "../testing/forest-episode-fixture";
import { playForestReturnRoute } from "../testing/forest-return-route";
import { resumeAfterForestReturn } from "../../src/acceptance/forest-return-handoff";
import { ForestEpisode } from "../../src/game/forest-episode";

const scenarios = [
  { id: "overflow", solution: "return_flow.repair_overflow", allocation: "settlement_priority" },
  { id: "mud", solution: "return_flow.clear_mud", allocation: "wetland_priority" },
] as const;

describe("playable forest: earned opening to confirmed settlement return", () => {
  it.each(scenarios)("$solution keeps its own water, allocation and single handoff across reload", async (scenario) => {
    const sessionId = "acceptance.forest.route." + scenario.id;
    const opening = completedOpeningFixture(12, sessionId);
    const start = opening.toSave();
    const returned = await playForestReturnRoute(ForestEpisode.begin(opening), scenario.solution, scenario.allocation);
    const restored = ForestEpisode.restore(JSON.parse(JSON.stringify(returned)));
    const flow = resumeAfterForestReturn(start, restored.toSave());

    expect(returned.session.sessionId).toBe(sessionId);
    expect(returned.session.eventLedger.slice(0, start.session.eventLedger.length)).toEqual(start.session.eventLedger);
    expect(flow.toSave()).toEqual(returned.session);
    expect(restored.state.place).toBe("settlement");
    expect(restored.epilogueStage).toBe("returned");
    expect(restored.allocationMode).toBe(scenario.allocation);
    expect(restored.hasFlow("observed")).toBe(true);
    const water = restored.state.returnFlow!;
    expect(water.supply.escaped).toBeGreaterThan(0);
    expect(water.meadow.escaped).toBeGreaterThan(0);
    expect(restored.sessionState.world.flags["region:valley_prologue:return_flow_solution_id"]?.value).toBe(scenario.solution);
    if (scenario.id === "mud") {
      expect(water.mudCut?.water.escaped).toBeGreaterThan(0);
      expect(restored.hasFlow("intake")).toBe(true);
      expect(restored.hasFlow("gate")).toBe(false);
    } else {
      expect(water.mudCut).toBeUndefined();
      expect(restored.hasFlow("gate")).toBe(true);
    }

    // Verify each stage was earned on this timeline, not just present in the final state.
    const ledger = returned.session.eventLedger;
    let previous = start.session.eventLedger.length - 1;
    for (const flag of [
      "forest.episode.flow.restored", "forest_large_creature_resolution_committed",
      "forest_site_synchronized", "forest_water_allocation_committed", "forest_site_lead_revealed",
      "forest.episode.epilogue.sealed", "forest.episode.lead.worker",
    ]) {
      const indices = ledger.flatMap((e, i) =>
        e.type === "world_flag_set" && e.payload.flagId === flag && e.payload.value === true ? [i] : []);
      expect(indices, flag).toHaveLength(1);
      expect(indices[0]!, flag).toBeGreaterThan(previous);
      previous = indices[0]!;
    }
    const receipts = ledger.flatMap((e, i) => e.type === "prologue_return_observation_committed" ? [i] : []);
    expect(receipts).toHaveLength(1);
    expect(receipts[0]!).toBeGreaterThan(previous);
    expect(flow.safeRangeView()).toMatchObject({ returnObservationComplete: true, permissionGranted: false });
    expect(flow.oldMineView().killCount).toBe(0);
    await restored.confirmEpilogueReturn();
    expect(restored.toSave()).toEqual(returned);
  }, 120_000);
});
