"""Tests for the play-by-play corpus pull's pair rule (ADR-0058 as amended
2026-12-02 and 2026-12-07): a pair counts only when its latest play-by-play
has actions, and the puller writes only a pair that reconciles.

The feed can answer a finished game's request before it fills in, two ways.
Game 0022600326 (at Golden State, 2026-12-01), pulled at 23:45 that night,
came back with an empty actions list beside a final box score. Game
0022601206 (Milwaukee at Utah, 2026-12-06), pulled at 23:45 that night, came
back half-filled: every shot there, but the Bucks' descriptions still bare,
no assist credits, 0 parsed against the box's 25. Every session of the next
morning's loop halted on each, and nothing pulled either again, because a
pair was on disk. The puller now writes no pair that fails the derive's own
assist reconciliation, and finds an empty one already on disk missing, so
the next pull replaces it. The endpoints are faked, serving the shot-context
fixture pair (one assisted make a side).
"""

from __future__ import annotations

import copy
import json
import sys
from datetime import date
from pathlib import Path
from types import SimpleNamespace

import derive_shot_context as dsc
import pull_play_by_play as ppbp

GAME = "0022600326"
ACTIONS = [{"actionNumber": 1, "actionType": "period"}]
FIXTURES = Path(__file__).resolve().parents[1] / "tests" / "fixtures"


def fixture_response(name: str) -> dict:
    """A fixture's response, its game id rewritten to GAME."""
    response = json.loads((FIXTURES / name).read_text(encoding="utf-8"))["response"]
    response = copy.deepcopy(response)
    (response.get("game") or response["boxScoreTraditional"])["gameId"] = GAME
    return response


PBP = fixture_response("playbyplay.truncated.json")
BOX = fixture_response("boxscore.truncated.json")


def half_filled(pbp: dict) -> dict:
    """The 2026-12-06 shape: one side's makes with their assist credits not
    filled in yet ("Step Back Jump shot" where the filled feed reads
    "Herro 26' 3PT Step Back Jump Shot (3 PTS) (Ware 1 AST)")."""
    pbp = copy.deepcopy(pbp)
    away_id = BOX["boxScoreTraditional"]["awayTeam"]["teamId"]
    for action in pbp["game"]["actions"]:
        if action.get("teamId") == away_id:
            action["description"] = dsc.ASSIST_CREDIT.sub("", action.get("description", "")).strip()
    return pbp


def write_pair(root, pull_date: str, actions: list) -> None:
    halves = (("play-by-play", {"game": {"gameId": GAME, "actions": actions}}),
              ("box-score", {"boxScoreTraditional": {"gameId": GAME}}))
    for kind, response in halves:
        path = root / kind / GAME / f"{pull_date}.json"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(ppbp.snapshot(GAME, pull_date, kind, response)),
                        encoding="utf-8")


def test_pbp_has_actions():
    assert ppbp.pbp_has_actions({"game": {"actions": ACTIONS}})
    assert not ppbp.pbp_has_actions({"game": {"gameId": GAME, "actions": []}})
    assert not ppbp.pbp_has_actions({"game": {"gameId": GAME}})
    assert not ppbp.pbp_has_actions({})


def test_pair_with_actions_is_complete(tmp_path):
    write_pair(tmp_path, "2026-12-02", ACTIONS)
    assert ppbp.paired_snapshot_exists(tmp_path, GAME)


def test_empty_pair_is_pulled_again(tmp_path):
    assert not ppbp.paired_snapshot_exists(tmp_path, GAME)
    write_pair(tmp_path, "2026-12-01", [])
    assert not ppbp.paired_snapshot_exists(tmp_path, GAME)
    write_pair(tmp_path, "2026-12-02", ACTIONS)
    assert ppbp.paired_snapshot_exists(tmp_path, GAME)


def test_why_a_pair_is_not_ready():
    assert ppbp.unready_reason(GAME, "2026-12-07", PBP, BOX) is None
    empty = {"meta": {"version": 1}, "game": {"gameId": GAME, "actions": []}}
    assert ppbp.unready_reason(GAME, "2026-12-01", empty, BOX) == "play-by-play has no actions yet"
    reason = ppbp.unready_reason(GAME, "2026-12-06", half_filled(PBP), BOX)
    assert reason is not None
    assert reason.startswith("play-by-play does not reconcile with its box score yet")
    assert "parsed assists 0 != official box-score assists 1" in reason


def fake_endpoints(monkeypatch, pbp: dict, box: dict = BOX) -> None:
    class Endpoint:
        def __init__(self, response: dict, **_kw):
            self.response = response

        def get_dict(self) -> dict:
            return self.response

    monkeypatch.setattr(ppbp, "playbyplayv3", SimpleNamespace(
        PlayByPlayV3=lambda **kw: Endpoint(pbp, **kw)))
    monkeypatch.setattr(ppbp, "boxscoretraditionalv3", SimpleNamespace(
        BoxScoreTraditionalV3=lambda **kw: Endpoint(box, **kw)))


def pull(monkeypatch, tmp_path, *extra: str) -> None:
    monkeypatch.setattr(sys, "argv", ["pull_play_by_play.py", "--game-ids", GAME,
                                      "--out", str(tmp_path), "--sleep", "0", *extra])
    ppbp.main()


def test_empty_pull_writes_nothing(monkeypatch, tmp_path, capsys):
    fake_endpoints(monkeypatch, {"meta": {"version": 1}, "game": {"gameId": GAME, "actions": []}})
    pull(monkeypatch, tmp_path)
    assert not (tmp_path / "play-by-play").exists()
    assert not (tmp_path / "box-score").exists()
    out = capsys.readouterr().out
    assert f"{GAME} play-by-play has no actions yet: nothing written, pull again later" in out
    assert "1 not ready yet" in out


def test_half_filled_pull_writes_nothing(monkeypatch, tmp_path, capsys):
    fake_endpoints(monkeypatch, half_filled(PBP))
    pull(monkeypatch, tmp_path)
    assert not (tmp_path / "play-by-play").exists()
    assert not (tmp_path / "box-score").exists()
    out = capsys.readouterr().out
    assert f"{GAME} play-by-play does not reconcile with its box score yet" in out
    assert "nothing written, pull again later" in out
    assert "1 not ready yet" in out


def test_half_filled_repull_keeps_the_pair_on_disk(monkeypatch, tmp_path):
    # --repull adds a snapshot only when the new one reconciles: a half-filled
    # answer never supersedes a good pair (the loaders read the latest).
    write_pair(tmp_path, "2026-12-02", ACTIONS)
    fake_endpoints(monkeypatch, half_filled(PBP))
    pull(monkeypatch, tmp_path, "--repull")
    assert sorted(p.name for p in (tmp_path / "play-by-play" / GAME).iterdir()) == ["2026-12-02.json"]


def test_pull_writes_the_pair(monkeypatch, tmp_path):
    fake_endpoints(monkeypatch, PBP)
    pull(monkeypatch, tmp_path)
    today = date.today().isoformat()
    assert (tmp_path / "play-by-play" / GAME / f"{today}.json").is_file()
    assert (tmp_path / "box-score" / GAME / f"{today}.json").is_file()
    assert ppbp.paired_snapshot_exists(tmp_path, GAME)


def test_empty_pair_on_disk_is_replaced(monkeypatch, tmp_path):
    # The 2026-12-01 case: no --repull needed, the empty pair is missing.
    write_pair(tmp_path, "2026-12-01", [])
    fake_endpoints(monkeypatch, PBP)
    pull(monkeypatch, tmp_path)
    assert ppbp.paired_snapshot_exists(tmp_path, GAME)
