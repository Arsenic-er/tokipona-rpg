# Prologue playtest cohort gate

This gate evaluates anonymized, observed playtest summaries against the authored
three-hour prologue thresholds. It does not generate samples, infer human
participation, or treat the deterministic acceptance runner as playtest data.

## Current release-certification boundary

The playable forest chapter supports both repairing the overflow gate and opening
the mud side channel. Run `pnpm run acceptance:forest-return` to check each route
from its own opening through water delivery, migration, shard synchronization,
underground allocation, sealing the archive and reporting back in the settlement.
These automated runs check actual saved progress, including a single player-confirmed
return receipt; they do not provide human playtime measurements.

`pnpm run acceptance:three-hour` also includes these routes. Its older whole-chapter
scenario still tries to return from N07 without the underground handoff and is
rejected with `underground_handoff_required`. A real forest return can resume the
coordinator in a focused test; it cannot be substituted into an unrelated save.
The two forest routes do not establish distinct upstream waterwheel and service-canal
solutions, formal range qualification, or a public release. A passing peaceful
mine test in the coordinator does not mean the mine is open in the playable forest UI.

## Collect a browser sample

This exporter currently covers `rpg.html`, the older coordinator interface. Do not
use its timings as observations of the playable `chapter-one.html` or the Windows
build. For a coordinator sample, open `rpg.html` and play normally. The browser
stores an aggregate-only,
checksummed observation beside the GameSession save under
`tokipona.rpg.prologue.v0.3.telemetry.playtest`. Save, reload, `pagehide`, and
companion-first recovery flush this observation without copying the event ledger
or any raw utterance, player identifier, inventory lot ID, or save payload into
the telemetry record.

After at least 180 content-active minutes, choose **导出实测样本**. Export is
fail-closed when the observation is corrupt, belongs to a different ledger
prefix, started after measurable play had already occurred, or still contains
an unresolved user-visible failure. The downloaded file is a valid cohort
envelope containing one pseudonymous sample. Paused, idle, settings, and
optional free-roam time do not count toward the 180-minute threshold.

Merge independently exported envelopes with the strict CLI. The output path
must not exist and cannot be one of the inputs:

```powershell
pnpm acceptance:cohort:merge -- cohort.prologue.alpha `
  .\private-input\prologue-cohort.json `
  .\exports\session-a.json .\exports\session-b.json
```

The repository ignores the root-level `private-input/` and `exports/` directories. Keep observed
samples there (or outside the repository), never force-add them, and publish only the aggregate
release-readiness result. Pseudonymization and field minimization reduce exposure; they do not turn
individual playtest samples into public source artifacts.

The merger validates every sample, rejects duplicate pseudonymous session IDs
and privacy-expanding fields, and sorts samples deterministically. Do not replace
`collectionMode` or add identifying metadata.

## Evaluate a cohort

Run it with:

```powershell
pnpm acceptance:cohort -- .\private-input\prologue-cohort.json
```

The evaluator process sets exit code `0` when every threshold passed, `1` when
the input was valid but at least one threshold failed, and `2` when the envelope
or a sample was invalid. Package runners may normalize nonzero child exit codes.
The report contains aggregates only and does not echo session records.

The input envelope has exactly four fields:

```json
{
  "schemaVersion": "tokipona.prologue-playtest-cohort.v0.1",
  "collectionMode": "anonymized_observed_playtest",
  "cohortId": "cohort.prologue.alpha",
  "samples": []
}
```

Each sample uses schema `prologue.playtest-session.v0.1`, covers at least 180
content-active minutes, and contains only the 22 fields projected by
`playtestSessionSummary.requiredFields` in the generated runtime manifest.
Session IDs must be unique pseudonymous semantic IDs. Never include raw
utterances, raw text, inventory lot IDs, save payloads, player identifiers,
damage overrides, or world-flag overrides.

The three exclusive activity totals must add up exactly to `contentActiveMs`.
Missing discovery, recovery, permission, or signature observations fail their
corresponding percentile/proportion gate instead of being imputed. Hunting and
nonviolent income rates are computed from aggregate coin and active time; counts
are summed. The collection mode is a provenance declaration, not a signature or
cryptographic attestation of human participation.

## Final public release readiness

After the cohort report is accepted and the separate private-asset handoff is approved, run:

```powershell
pnpm run release:check -- .\private-input\prologue-cohort.json
```

This remains the final public-release command, but it is currently blocked before
asset or cohort evaluation because its `acceptance:three-hour` predecessor exits
with `underground_handoff_required`. Certification and human/public release must
wait for the authored underground runtime handoff. Once that implementation
exists, the command will additionally require approved and hash-matched Core-120
runtime assets and a nonempty observed cohort whose authored thresholds all pass.
Its output contains only asset/cohort statuses, sample count, and blocker codes;
it does not echo the cohort ID or individual session data.
