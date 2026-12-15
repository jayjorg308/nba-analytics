"""Derive the free-throw payload (fourth contract, ADR-0053) from the shared
Case 3 game corpus plus the league season-totals artifact (Gate 5, ADR-0054).

Trips are reconstructed from play-by-play free-throw events under a versioned
grammar, classified by their causing foul, and reconciled before persisting:
every hero free-throw event must classify into exactly one trip class or
technical (taxonomy totality), every game must match the hero's box-score
free-throw line, every and-one must link to a made shot in the sibling shot
payload, and the season must reconcile exactly with the league artifact's
hero line. A payload contradicting an oracle is never written.

LOCAL ONLY: run from a developer machine. The deployed app and CI consume
committed derived payloads and never call NBA endpoints.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

from derive_payload import repo_relative
from derive_shot_context import _load, load_game_snapshots, validate_game_pair

# v2: _meta.dataThrough/gamesIncluded — the reconciled frontier, copied from
#     the sibling shot payload (ADR-0058; v3 Phase 2).
# v3: the split-trip families (ADR-0053 as amended): fouledDuringMake joins
#     the trip classes (an earned one-FT add-on: fouled by a common foul
#     during a TEAMMATE'S make), and split free throws (one foul's award
#     divided between players — injury/ejection substitutions) are counted
#     in _meta.splitFtm/splitFta beside technicals, never trips. Surfaced by
#     the league-wide card-roster import; no hero has either case.
SCHEMA_VERSION = 3
LEAGUE_TOTALS_SOURCE = "stats.nba.com leaguedashplayerstats (unofficial)"

# Pinned on both sides like the schema version: src/domain/freethrowPayload.ts
TRIP_CLASSES = (
    "shootingFoul2",
    "shootingFoul3",
    "bonus",
    "andOne",
    "flagrant",
    "awayFromPlay",
    "transitionTake",
    "clearPath",
    "fouledDuringMake",
)

# The versioned free-throw grammar (ADR-0053). The closed subtype vocabulary
# observed across the full 146-game corpus; anything outside it is drift.
FT_SUBTYPE = re.compile(
    r"Free Throw(?: (?P<kind>Technical|Flagrant|Clear Path))?"
    r"(?: (?P<n>\d) of (?P<m>\d))?"
)

SHOOTING_FOULS = frozenset({"Shooting"})
BONUS_FOULS = frozenset({"Personal", "Loose Ball", "Personal Take", "Double Personal"})

# Actions scanned backward from a trip's first free throw to find the causing
# foul and any and-one made shot; covers the interleaved substitutions and
# timeouts observed in the corpus (zero unresolved trips at this window).
FOUL_SEARCH_WINDOW = 12


def fail(message: str) -> None:
    sys.exit(f"derive_freethrow: {message}")


# A game ID encodes its season: '00', the season-type digit, the season's
# start year, then a five-digit sequence (0022500087 is a 2025-26 regular
# season game, 0022600089 a 2026-27 one). The corpus is shared across
# seasons, so a scan for a hero's shotless free-throw games must stay inside
# the season it derives: on 2026-10-22 Keyonte George's 7 free-throw
# attempts in 2026-27's opener entered his 2025-26 derive.
SEASON_TYPE_DIGIT = {"Regular Season": "2", "Playoffs": "4"}


def season_game_prefix(season: str, season_type: str = "Regular Season") -> str:
    """The game-ID prefix every game of a season shares ('00225' for the
    2025-26 regular season)."""
    digit = SEASON_TYPE_DIGIT.get(season_type)
    if digit is None or not re.fullmatch(r"\d{4}-\d{2}", season):
        fail(f"no game-ID prefix for season {season!r} {season_type!r}")
    return f"00{digit}{season[2:4]}"


@dataclass(frozen=True)
class Trip:
    game_id: str
    period: int
    clock: str
    trip_class: str
    ftm: int
    fta: int
    shot_id: int | None
    # Position of the trip's first free throw in the game's actions list —
    # the trip's natural identity for the record store (ADR-0080): it always
    # exists, unlike the causing foul (flagrant/clear-path trips never
    # resolve one). Not part of the payload contract.
    first_ft_index: int = -1


def _same_second(a: str, b: str) -> bool:
    """Clocks agree at whole-second grain. Raw string equality missed a real
    and-one whose make and foul differ by a tenth (PT00M19.40S vs
    PT00M19.30S — the census's fifth flagged case)."""
    from derive_shot_context import _clock_parts

    pa, pb = _clock_parts(a), _clock_parts(b)
    return pa is not None and pa == pb


@dataclass(frozen=True)
class TripContext:
    """The events around a trip's first free throw (ADR-0053 as amended)."""

    and_one_shot: dict | None
    foul_subtype: str | None
    foul_penalty: bool  # the causing foul carries the '.PN)' penalty marker
    teammate_make: bool  # a same-second made shot by a TEAMMATE
    substitution: bool  # a same-second substitution (split-family signal)
    ft_violation: bool  # a same-second free-throw violation turnover voided
    #                     the remainder of the visit (lane / 10-second)


def _trip_context(
    actions: list, first_index: int, period: int, clock: str, player_id: int, hero_team: int
) -> TripContext:
    """Read the trip's neighborhood: backward for the causing opponent foul,
    the own and-one make, the teammate make, and substitutions; forward for
    the free-throw violation that truncates a visit (the feed renumbers the
    shortened sequence, so the violation lands AFTER the surviving throws).

    Technical-family fouls and flopping never cause a trip's free throws, so
    they are skipped rather than accepted as the causing foul.
    """
    and_one_shot: dict | None = None
    foul_subtype: str | None = None
    foul_penalty = False
    teammate_make = False
    substitution = False
    ft_violation = False
    for j in range(first_index - 1, max(-1, first_index - 1 - FOUL_SEARCH_WINDOW), -1):
        action = actions[j]
        if not isinstance(action, dict) or int(action.get("period", 0)) != period:
            break
        action_type = action.get("actionType")
        same = _same_second(str(action.get("clock", "")), clock)
        if (
            action_type == "Made Shot"
            and same
            and int(action.get("teamId", 0)) == hero_team
        ):
            if int(action.get("personId", 0)) == player_id:
                and_one_shot = and_one_shot or action
            else:
                teammate_make = True
        if action_type == "Substitution" and same:
            substitution = True
        if (
            foul_subtype is None
            and action_type == "Foul"
            and same
            and int(action.get("teamId", 0)) != hero_team
        ):
            subtype = str(action.get("subType", ""))
            if "Technical" not in subtype and subtype != "Flopping":
                foul_subtype = subtype
                foul_penalty = ".PN)" in str(action.get("description", ""))
    for j in range(first_index + 1, min(len(actions), first_index + 1 + FOUL_SEARCH_WINDOW)):
        action = actions[j]
        if not isinstance(action, dict) or int(action.get("period", 0)) != period:
            break
        if not _same_second(str(action.get("clock", "")), clock):
            break
        if action.get("actionType") == "Substitution":
            substitution = True
        # The feed's violation spellings drift ('10 Second Violaton'), so
        # match the stem; corroboration-only, never a classifier by itself.
        if action.get("actionType") == "Turnover" and "Violat" in str(action.get("subType", "")):
            ft_violation = True
    return TripContext(and_one_shot, foul_subtype, foul_penalty,
                       teammate_make, substitution, ft_violation)


# The late-stamped and-one (ADR-0053 as amended 2026-10-22): on 2026-27's
# opening night the feed stamped Keyonte George's made three at PT08M11.00S
# and the shooting foul and his one free throw at PT08M10.00S (game
# 0022600089), and the next morning's feed still did. The same-second
# linkage above cannot see it. The fallback reaches back at most this many
# whole seconds, and only for a trip that would otherwise be unclassifiable,
# so no trip any earlier grammar classified can change.
AND_ONE_MAX_CLOCK_GAP = 2


def _late_and_one_make(
    actions: list, first_index: int, period: int, clock: str, player_id: int
) -> dict | None:
    """The shooter's own made shot one or two seconds before a one-throw
    shooting-foul trip, when nothing else could have earned the throw: the
    nearest made shot scanning back from the trip's first free throw must be
    the shooter's, in the same period, with no made shot by anyone between
    them. None otherwise."""
    from derive_shot_context import _clock_parts

    trip_parts = _clock_parts(clock)
    if trip_parts is None:
        return None
    trip_seconds = trip_parts[0] * 60 + trip_parts[1]
    for j in range(first_index - 1, max(-1, first_index - 1 - FOUL_SEARCH_WINDOW), -1):
        action = actions[j]
        if not isinstance(action, dict) or int(action.get("period", 0)) != period:
            return None
        if action.get("actionType") != "Made Shot":
            continue
        parts = _clock_parts(str(action.get("clock", "")))
        if parts is None or int(action.get("personId", 0)) != player_id:
            return None
        gap = parts[0] * 60 + parts[1] - trip_seconds
        return action if 1 <= gap <= AND_ONE_MAX_CLOCK_GAP else None
    return None


# The mislabeled technical (ADR-0053 as amended 2026-10-28): in game
# 0022600100 Hayes's hanging technical at P4 PT08M14.00S sent Saddiq Bey to
# the line, and the feed labeled his one throw 'Free Throw 1 of 1', not
# 'Free Throw Technical' (the corpus's seven earlier hanging technicals were
# all labeled). A technical's throw is never a trip. Like the late-stamped
# and-one, the fallback runs only for a trip no earlier rule classified. A
# double technical awards no throws and never qualifies.
def _mislabeled_technical(
    actions: list, first_index: int, period: int, clock: str, hero_team: int
) -> bool:
    """A same-second technical foul by the shooter's opponent within the
    search window, scanning back from the trip's first free throw."""
    for j in range(first_index - 1, max(-1, first_index - 1 - FOUL_SEARCH_WINDOW), -1):
        action = actions[j]
        if not isinstance(action, dict) or int(action.get("period", 0)) != period:
            return False
        if (
            action.get("actionType") == "Foul"
            and _same_second(str(action.get("clock", "")), clock)
            and int(action.get("teamId", 0)) not in (0, hero_team)
        ):
            subtype = str(action.get("subType", ""))
            if "Technical" in subtype and subtype != "Double Technical":
                return True
    return False


def reconstruct_game_trips(
    game_id: str, actions: list, player_id: int, made_shot_ids: set[int]
) -> tuple[list[Trip], int, int, int, int]:
    """Reconstruct one game's hero trips plus its technical and split
    free-throw lines: (trips, technical_ftm, technical_fta, split_ftm,
    split_fta). Split free throws (ADR-0053 as amended) are one foul's award
    divided between players — counted and reported, never trips."""
    hero_team = 0
    for action in actions:
        if (
            isinstance(action, dict)
            and int(action.get("personId", 0)) == player_id
            and int(action.get("teamId", 0))
        ):
            hero_team = int(action["teamId"])
            break

    groups: dict[tuple[int, str, str], list[tuple[int, bool, int, int]]] = {}
    technical_ftm = technical_fta = 0
    for index, action in enumerate(actions):
        if not isinstance(action, dict) or action.get("actionType") != "Free Throw":
            continue
        if int(action.get("personId", 0)) != player_id:
            continue
        subtype = str(action.get("subType", ""))
        match = FT_SUBTYPE.fullmatch(subtype)
        if not match:
            fail(
                f"game {game_id} action {action.get('actionNumber')}: "
                f"unknown free-throw subtype {subtype!r}"
            )
        description = str(action.get("description", ""))
        if "Free Throw" not in description:
            fail(
                f"game {game_id} action {action.get('actionNumber')}: "
                f"free-throw description grammar drift: {description!r}"
            )
        made = not description.startswith("MISS")
        kind = match.group("kind") or "regular"
        if kind == "Technical":
            # Technical free throws are never trips (CONTEXT.md): the shooter
            # is a designated taker, not the player who earned the visit.
            technical_fta += 1
            technical_ftm += int(made)
            continue
        if match.group("n") is None:
            fail(
                f"game {game_id} action {action.get('actionNumber')}: "
                f"non-technical free throw without an N-of-M sequence: {subtype!r}"
            )
        key = (int(action.get("period", 0)), str(action.get("clock", "")), kind)
        groups.setdefault(key, []).append(
            (index, made, int(match.group("n")), int(match.group("m")))
        )

    if groups and hero_team == 0:
        fail(f"game {game_id}: hero has free throws but no team identity")

    trips: list[Trip] = []
    split_ftm = split_fta = 0
    for key in sorted(groups, key=lambda k: groups[k][0][0]):
        period, clock, kind = key
        events = groups[key]
        declared_sizes = {declared for (_, _, _, declared) in events}
        if len(declared_sizes) != 1:
            fail(f"game {game_id} P{period} {clock}: trip mixes declared sizes {sorted(declared_sizes)}")
        declared = declared_sizes.pop()
        numbers = sorted(number for (_, _, number, _) in events)
        ftm = sum(1 for (_, made, _, _) in events if made)
        first_index = events[0][0]

        if numbers != list(range(1, declared + 1)):
            # A strict, duplicate-free subset of the sequence is a SPLIT
            # fragment (ADR-0053 as amended): the visit's other throws
            # belong to a teammate (injury/ejection mid-trip). Counted and
            # reported, never a trip. Anything else is still drift.
            if len(set(numbers)) == len(numbers) and set(numbers) < set(
                range(1, declared + 1)
            ):
                split_fta += len(events)
                split_ftm += ftm
                continue
            fail(
                f"game {game_id} P{period} {clock}: duplicated trip "
                f"sequence {numbers} of {declared} — investigate before persisting"
            )

        shot_id: int | None = None
        if kind == "Flagrant":
            trip_class = "flagrant"
        elif kind == "Clear Path" and declared == 2:
            trip_class = "clearPath"
        elif kind == "Clear Path":
            ctx = _trip_context(
                actions, first_index, period, clock, player_id, hero_team
            )
            if (
                declared == 1
                and ctx.foul_subtype == "Clear Path"
                and not ctx.ft_violation
            ):
                # The mislabeled clear path (ADR-0053 as amended 2026-12-15):
                # a clear-path foul awards two throws, and one throw, which
                # any player may take, is the transition take foul's award.
                # A same-second violation could have cut a two-throw visit
                # short, so that visit still fails totality.
                trip_class = "transitionTake"
            else:
                fail(
                    f"game {game_id} P{period} {clock}: unclassifiable trip "
                    f"(M={declared}, Clear Path label, causing foul "
                    f"{ctx.foul_subtype!r}) — taxonomy totality (ADR-0053)"
                )
        else:
            ctx = _trip_context(
                actions, first_index, period, clock, player_id, hero_team
            )
            if declared == 1 and ctx.and_one_shot is not None:
                trip_class = "andOne"
                shot_id = int(ctx.and_one_shot.get("actionNumber", -1))
                if shot_id not in made_shot_ids:
                    fail(
                        f"game {game_id}: and-one linkage failed — made shot "
                        f"{shot_id} absent from the sibling shot payload "
                        f"(zone-conflict drop?)"
                    )
            elif (
                declared == 1
                and ctx.foul_subtype in SHOOTING_FOULS
                and ctx.ft_violation
            ):
                # A violation-truncated shooting-foul visit: the feed voids
                # the remaining throw(s) and renumbers to the shortened
                # sequence. Same visit, observed FTA.
                trip_class = "shootingFoul2"
            elif (
                declared == 1
                and ctx.foul_subtype in SHOOTING_FOULS
                and ctx.teammate_make
                and ctx.substitution
            ):
                # The substitute and-one (the Nesmith case): the maker left
                # injured and this shooter took his free throw. A split, not
                # a trip — not earned by the shooter's own play.
                split_fta += len(events)
                split_ftm += ftm
                continue
            elif (
                declared == 1
                and ctx.foul_subtype in BONUS_FOULS
                and ctx.teammate_make
            ):
                # Fouled by a common foul during a TEAMMATE'S make: an
                # earned one-throw add-on trip (ADR-0053 as amended).
                trip_class = "fouledDuringMake"
            elif (
                declared == 1
                and ctx.foul_subtype in BONUS_FOULS
                and ctx.foul_penalty
            ):
                # A dead-ball common foul in the penalty awards one throw —
                # rule-equivalent to away-from-play, classified with it.
                trip_class = "awayFromPlay"
            elif ctx.foul_subtype in SHOOTING_FOULS and declared == 2:
                trip_class = "shootingFoul2"
            elif ctx.foul_subtype in SHOOTING_FOULS and declared == 3:
                trip_class = "shootingFoul3"
            elif ctx.foul_subtype in BONUS_FOULS and declared == 2:
                trip_class = "bonus"
            elif ctx.foul_subtype == "Away From Play" and declared in (1, 2):
                # 2 in the penalty (the '.PN' variant), 1 otherwise.
                trip_class = "awayFromPlay"
            elif ctx.foul_subtype == "Transition Take" and declared == 1:
                trip_class = "transitionTake"
            elif (
                declared == 1
                and ctx.foul_subtype in SHOOTING_FOULS
                and (late := _late_and_one_make(
                    actions, first_index, period, clock, player_id)) is not None
            ):
                # The late-stamped and-one (AND_ONE_MAX_CLOCK_GAP): with the
                # mislabeled technical below, the last branches before
                # totality fails, so they only ever classify a trip no
                # earlier rule could.
                trip_class = "andOne"
                shot_id = int(late.get("actionNumber", -1))
                if shot_id not in made_shot_ids:
                    fail(
                        f"game {game_id}: and-one linkage failed — made shot "
                        f"{shot_id} absent from the sibling shot payload "
                        f"(zone-conflict drop?)"
                    )
            elif (
                declared == 1
                and ctx.foul_subtype is None
                and _mislabeled_technical(
                    actions, first_index, period, clock, hero_team)
            ):
                # The mislabeled technical: a technical's throw under a
                # regular label, counted with the technicals, never a trip.
                technical_fta += len(events)
                technical_ftm += ftm
                continue
            else:
                fail(
                    f"game {game_id} P{period} {clock}: unclassifiable trip "
                    f"(M={declared}, causing foul {ctx.foul_subtype!r}) — "
                    f"taxonomy totality (ADR-0053)"
                )
        trips.append(
            Trip(
                game_id=game_id,
                period=period,
                clock=clock,
                trip_class=trip_class,
                ftm=ftm,
                fta=declared,
                shot_id=shot_id,
                first_ft_index=first_index,
            )
        )
    return trips, technical_ftm, technical_fta, split_ftm, split_fta


def _hero_box_line(box_game: dict, player_id: int, game_id: str) -> tuple[int, int]:
    """The hero's official box-score free-throw line; 0/0 when no row exists
    (a nonzero reconstruction then fails the oracle loudly, never silently)."""
    for side in ("homeTeam", "awayTeam"):
        team = box_game.get(side)
        if not isinstance(team, dict):
            fail(f"game {game_id}: box score missing {side}")
        for player in team.get("players", []) or []:
            if not isinstance(player, dict) or int(player.get("personId", 0)) != player_id:
                continue
            stats = player.get("statistics")
            if not isinstance(stats, dict):
                fail(f"game {game_id}: hero box-score row missing statistics")
            try:
                return int(stats["freeThrowsMade"]), int(stats["freeThrowsAttempted"])
            except (KeyError, TypeError, ValueError) as exc:
                fail(f"game {game_id}: hero box-score free-throw line unreadable: {exc}")
    return 0, 0


def _league_totals_rows(league_snapshot: dict, season: str) -> tuple[list, list, str]:
    """Validate the Gate 5 season-totals artifact; return (headers, rows, pull date)."""
    lt_meta = league_snapshot.get("_meta")
    if not isinstance(lt_meta, dict):
        fail("league totals artifact missing _meta")
    if lt_meta.get("source") != LEAGUE_TOTALS_SOURCE:
        fail(f"league totals artifact has unexpected source {lt_meta.get('source')!r}")
    if str(lt_meta.get("season", "")) != season:
        fail(
            f"league totals artifact season {lt_meta.get('season')!r} "
            f"!= payload season {season!r}"
        )
    if lt_meta.get("per_mode") != "Totals":
        fail("league totals artifact is not Totals per-mode")
    pull_date = str(lt_meta.get("pull_date", ""))
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", pull_date):
        fail("league totals artifact has an invalid pull date")

    response = league_snapshot.get("response")
    result_sets = response.get("resultSets") if isinstance(response, dict) else None
    if not isinstance(result_sets, list) or not result_sets:
        fail("league totals artifact missing resultSets")
    result = result_sets[0]
    if not isinstance(result, dict) or result.get("name") != "LeagueDashPlayerStats":
        fail("league totals artifact first result set is not LeagueDashPlayerStats")
    headers = result.get("headers")
    rows = result.get("rowSet")
    if not isinstance(headers, list) or not isinstance(rows, list) or not rows:
        fail("league totals artifact has no headers/rows")
    return headers, rows, pull_date


def derive(
    shot_payload: dict,
    game_snapshots: dict[str, tuple[dict, dict]],
    league_totals: dict,
    *,
    source_shot_payload: str,
    source_league_totals: str,
) -> dict:
    """Derive the free-throw payload; every oracle breach is a hard fail."""
    meta = shot_payload.get("_meta")
    shots = shot_payload.get("shots")
    if not isinstance(meta, dict) or not isinstance(shots, list):
        fail("shot payload missing _meta or shots")
    if int(meta.get("totalShots", -1)) != len(shots):
        fail("shot payload totalShots does not equal shots length")
    player_id = int(meta.get("playerId", 0))
    if player_id <= 0:
        fail("shot payload has invalid playerId")
    if "dataThrough" not in meta or "gamesIncluded" not in meta:
        fail("shot payload predates the frontier contract (no dataThrough/"
             "gamesIncluded) — re-run derive_payload.py first")
    season = str(meta.get("season", ""))
    pre_drop_fga = int(meta.get("totalShots", 0)) + int(meta.get("zoneConflictsDropped", 0))

    made_ids_by_game: dict[str, set[int]] = {}
    for shot in shots:
        if shot.get("made"):
            made_ids_by_game.setdefault(str(shot["gameId"]), set()).add(
                int(shot["gameEventId"])
            )
    expected_games = sorted({str(shot["gameId"]) for shot in shots})

    all_trips: list[Trip] = []
    technical_ftm = technical_fta = 0
    split_ftm = split_fta = 0
    source_games: list[dict] = []
    for game_id, (pbp_snapshot, box_snapshot) in sorted(game_snapshots.items()):
        pbp_game, box_game, parsed_id = validate_game_pair(pbp_snapshot, box_snapshot)
        if parsed_id != game_id:
            fail(f"snapshot mapping key {game_id} != parsed game ID {parsed_id}")
        actions = pbp_game.get("actions")
        if not isinstance(actions, list):
            fail(f"game {game_id}: play-by-play game missing actions")
        (trips, game_technical_ftm, game_technical_fta,
         game_split_ftm, game_split_fta) = reconstruct_game_trips(
            game_id, actions, player_id, made_ids_by_game.get(game_id, set())
        )
        box_ftm, box_fta = _hero_box_line(box_game, player_id, game_id)
        game_ftm = sum(trip.ftm for trip in trips) + game_technical_ftm + game_split_ftm
        game_fta = sum(trip.fta for trip in trips) + game_technical_fta + game_split_fta
        if (game_ftm, game_fta) != (box_ftm, box_fta):
            fail(
                f"game {game_id}: reconstructed free-throw line {game_ftm}/{game_fta} "
                f"!= box-score line {box_ftm}/{box_fta}"
            )
        all_trips.extend(trips)
        technical_ftm += game_technical_ftm
        technical_fta += game_technical_fta
        split_ftm += game_split_ftm
        split_fta += game_split_fta
        source_games.append(
            {
                "gameId": game_id,
                "playByPlayPullDate": str(pbp_snapshot.get("_meta", {}).get("pull_date", "")),
                "boxScorePullDate": str(box_snapshot.get("_meta", {}).get("pull_date", "")),
            }
        )

    headers, rows, league_pull_date = _league_totals_rows(league_totals, season)
    column = {}
    for name in ("PLAYER_ID", "FTM", "FTA", "FGA", "PTS"):
        if name not in headers:
            fail(f"league totals artifact missing column {name}")
        column[name] = headers.index(name)
    hero_row = next(
        (row for row in rows if int(row[column["PLAYER_ID"]]) == player_id), None
    )
    if hero_row is None:
        fail(f"league totals artifact has no row for player {player_id}")
    season_ftm = int(hero_row[column["FTM"]])
    season_fta = int(hero_row[column["FTA"]])
    season_fga = int(hero_row[column["FGA"]])
    season_points = int(hero_row[column["PTS"]])

    total_ftm = sum(trip.ftm for trip in all_trips) + technical_ftm + split_ftm
    total_fta = sum(trip.fta for trip in all_trips) + technical_fta + split_fta
    if (total_ftm, total_fta) != (season_ftm, season_fta):
        fail(
            f"free-throw gate (Gate 5): reconstructed season line "
            f"{total_ftm}/{total_fta} != league artifact line "
            f"{season_ftm}/{season_fta} — a game outside the corpus contained "
            f"free throws, or the grammar drifted"
        )
    if season_fga != pre_drop_fga:
        fail(
            f"league artifact FGA {season_fga} != shot payload pre-drop season "
            f"FGA {pre_drop_fga}"
        )

    league_ftm = sum(int(row[column["FTM"]]) for row in rows)
    league_fta = sum(int(row[column["FTA"]]) for row in rows)
    league_fga = sum(int(row[column["FGA"]]) for row in rows)
    league_points = sum(int(row[column["PTS"]]) for row in rows)

    return {
        "_meta": {
            "schemaVersion": SCHEMA_VERSION,
            "player": str(meta.get("player", "")),
            "playerId": player_id,
            "season": season,
            # The reconciled frontier, copied from the sibling shot payload
            # (ADR-0058) — four-way equality by construction.
            "dataThrough": str(meta["dataThrough"]),
            "gamesIncluded": int(meta["gamesIncluded"]),
            "sourceShotPayload": source_shot_payload,
            "sourceLeagueTotals": source_league_totals,
            "leagueTotalsPullDate": league_pull_date,
            "seasonFga": pre_drop_fga,
            "seasonPoints": season_points,
            "seasonFtm": total_ftm,
            "seasonFta": total_fta,
            "technicalFtm": technical_ftm,
            "technicalFta": technical_fta,
            "splitFtm": split_ftm,
            "splitFta": split_fta,
            "totalTrips": len(all_trips),
            "tripClassCounts": {
                trip_class: sum(1 for trip in all_trips if trip.trip_class == trip_class)
                for trip_class in TRIP_CLASSES
            },
            # The reconstruction universe: the shot payload's games plus any
            # corpus-discovered hero free-throw games (ADR-0054's remedy) —
            # so completeness (gamesLoaded == gamesExpected) covers the whole
            # universe, not only the shot-keyed subset.
            "gamesExpected": len(set(expected_games) | set(game_snapshots)),
            "gamesLoaded": len(source_games),
            "sourceGames": source_games,
        },
        "trips": [
            {
                "gameId": trip.game_id,
                "period": trip.period,
                "clock": trip.clock,
                "tripClass": trip.trip_class,
                "ftm": trip.ftm,
                "fta": trip.fta,
                "shotId": trip.shot_id,
            }
            for trip in all_trips
        ],
        "leagueBaseline": {
            "ftm": league_ftm,
            "fta": league_fta,
            "fga": league_fga,
            "points": league_points,
        },
    }


def load_freethrow_game_snapshots(
    shot_payload: dict,
    raw_root: Path,
    player_id: int,
    *,
    allow_missing_games: bool,
) -> dict[str, tuple[dict, dict]]:
    """The free-throw reconstruction universe: the shot-keyed corpus games
    plus any pulled corpus game whose box score credits the hero with a
    free-throw attempt (ADR-0054's remedy, made mechanical).

    Free throws do not require a field-goal attempt, so a hero's shotless
    free-throw game can never enter the shot-keyed set — pulling the named
    pair (ADR-0054's remedy) must also let the derive consume it. First
    observed on Nique Clifford 2025-26: 3/4 free throws in a zero-FGA game.
    Discovery reads only committed raw artifacts, never an endpoint, and is
    byte-neutral for a hero whose season reconciles from shot games alone:
    extra games enter only on a nonzero hero free-throw line, and every
    prior hero's Gate 5 pass proves no such game exists for them. A shotless
    free-throw game whose pair is NOT in the corpus still fails the
    season-total oracle loudly, naming the gap (ADR-0054 unchanged).
    """
    snapshots = load_game_snapshots(
        shot_payload, raw_root, allow_missing_games=allow_missing_games
    )
    shot_game_ids = {str(shot["gameId"]) for shot in shot_payload.get("shots", [])}
    meta = shot_payload.get("_meta", {})
    prefix = season_game_prefix(str(meta.get("season", "")),
                                str(meta.get("seasonType", "Regular Season")))
    box_root = raw_root / "box-score"
    if not box_root.exists():
        return snapshots
    for box_dir in sorted(path for path in box_root.iterdir() if path.is_dir()):
        game_id = box_dir.name
        if game_id in shot_game_ids or not game_id.startswith(prefix):
            continue
        pbp_dir = raw_root / "play-by-play" / game_id
        box_files = {path.name: path for path in box_dir.glob("*.json")}
        pbp_files = (
            {path.name: path for path in pbp_dir.glob("*.json")} if pbp_dir.exists() else {}
        )
        common = sorted(set(box_files) & set(pbp_files))
        if not common:
            # An unpaired snapshot cannot be reconstructed; if the hero has
            # free throws here, the season-total oracle names the gap.
            continue
        pair_name = common[-1]
        box_snapshot = _load(box_files[pair_name])
        response = box_snapshot.get("response")
        box_game = response.get("boxScoreTraditional") if isinstance(response, dict) else None
        if not isinstance(box_game, dict):
            fail(f"corpus scan: game {game_id} box snapshot has no boxScoreTraditional")
        _, fta = _hero_box_line(box_game, player_id, game_id)
        if fta <= 0:
            continue
        pbp_snapshot = _load(pbp_files[pair_name])
        _, _, parsed_id = validate_game_pair(pbp_snapshot, box_snapshot)
        if parsed_id != game_id:
            fail(f"corpus scan: snapshot directory {game_id} != parsed game ID {parsed_id}")
        snapshots[game_id] = (pbp_snapshot, box_snapshot)
    return snapshots


def _latest_league_totals(raw_root: Path, season: str) -> Path:
    totals_dir = raw_root / "_league" / season / "totals"
    files = sorted(totals_dir.glob("*.json")) if totals_dir.exists() else []
    if not files:
        fail(
            f"no league season-totals artifact under {totals_dir} — "
            f"run: python ingestion/pull_league_totals.py --season {season}"
        )
    return files[-1]


def main() -> None:
    ap = argparse.ArgumentParser(description="Derive the free-throw payload (fourth contract).")
    ap.add_argument("--shot-payload-file", required=True)
    ap.add_argument("--raw-root", default="data/raw")
    ap.add_argument("--league-totals-file")
    ap.add_argument("--play-by-play-file")
    ap.add_argument("--box-score-file")
    ap.add_argument("--out-file")
    ap.add_argument("--out-root", default="data/derived")
    ap.add_argument(
        "--allow-missing-games",
        action="store_true",
        help="fixture/audit mode only; registered hero derives enforce Gate 4",
    )
    args = ap.parse_args()

    shot = _load(Path(args.shot_payload_file))
    season = str(shot.get("_meta", {}).get("season", ""))
    if bool(args.play_by_play_file) != bool(args.box_score_file):
        fail("--play-by-play-file and --box-score-file must be supplied together")
    if args.play_by_play_file:
        pbp = _load(Path(args.play_by_play_file))
        box = _load(Path(args.box_score_file))
        game_id = str(pbp.get("_meta", {}).get("game_id", ""))
        if not game_id:
            fail("explicit play-by-play fixture has no _meta.game_id")
        games = {game_id: (pbp, box)}
    else:
        hero_id = int(shot.get("_meta", {}).get("playerId", 0))
        games = load_freethrow_game_snapshots(
            shot,
            Path(args.raw_root),
            hero_id,
            allow_missing_games=args.allow_missing_games,
        )

    league_path = (
        Path(args.league_totals_file)
        if args.league_totals_file
        else _latest_league_totals(Path(args.raw_root), season)
    )
    league = _load(league_path)

    # Provenance paths are repo-relative posix, whatever form the caller
    # passed: hero_add invokes this with absolute Windows paths, which once
    # shipped verbatim (username and all) inside deployed payloads.
    payload = derive(
        shot,
        games,
        league,
        source_shot_payload=repo_relative(Path(args.shot_payload_file)),
        source_league_totals=repo_relative(league_path),
    )
    if args.out_file:
        out_path = Path(args.out_file)
    else:
        payload_meta = payload["_meta"]
        slug = str(payload_meta["player"]).lower().replace(" ", "-")
        dates = [game["playByPlayPullDate"] for game in payload_meta["sourceGames"]]
        version_date = max(dates) if dates else "no-source-games"
        out_path = (
            Path(args.out_root)
            / slug
            / str(payload_meta["season"])
            / "freethrow"
            / f"{version_date}.json"
        )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"derived free-throw payload -> {out_path}")


if __name__ == "__main__":
    main()
