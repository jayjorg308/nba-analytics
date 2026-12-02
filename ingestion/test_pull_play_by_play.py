"""Tests for the play-by-play corpus pull's pair rule (ADR-0058 as amended
2026-12-02): a pair counts only when its latest play-by-play has actions.

The feed can answer a finished game's request before it fills in. Game
0022600326 (at Golden State, 2026-12-01), pulled at 23:45 that night, came
back with an empty actions list beside a final box score; every session of
the next morning's loop halted on it, and nothing pulled it again, because a
pair was on disk. The puller now writes no such pair, and finds one already
on disk missing, so the next pull replaces it. The endpoints are faked.
"""

from __future__ import annotations

import json
import sys
from datetime import date
from types import SimpleNamespace

import pull_play_by_play as ppbp

GAME = "0022600326"
ACTIONS = [{"actionNumber": 1, "actionType": "period"}]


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


def fake_endpoints(monkeypatch, actions: list) -> None:
    class Endpoint:
        def __init__(self, response: dict, **_kw):
            self.response = response

        def get_dict(self) -> dict:
            return self.response

    pbp = {"meta": {"version": 1}, "game": {"gameId": GAME, "actions": actions}}
    box = {"meta": {"version": 1}, "boxScoreTraditional": {"gameId": GAME}}
    monkeypatch.setattr(ppbp, "playbyplayv3", SimpleNamespace(
        PlayByPlayV3=lambda **kw: Endpoint(pbp, **kw)))
    monkeypatch.setattr(ppbp, "boxscoretraditionalv3", SimpleNamespace(
        BoxScoreTraditionalV3=lambda **kw: Endpoint(box, **kw)))


def pull(monkeypatch, tmp_path, *extra: str) -> None:
    monkeypatch.setattr(sys, "argv", ["pull_play_by_play.py", "--game-ids", GAME,
                                      "--out", str(tmp_path), "--sleep", "0", *extra])
    ppbp.main()


def test_empty_pull_writes_nothing(monkeypatch, tmp_path, capsys):
    fake_endpoints(monkeypatch, [])
    pull(monkeypatch, tmp_path)
    assert not (tmp_path / "play-by-play").exists()
    assert not (tmp_path / "box-score").exists()
    assert "no actions yet" in capsys.readouterr().out


def test_pull_writes_the_pair(monkeypatch, tmp_path):
    fake_endpoints(monkeypatch, ACTIONS)
    pull(monkeypatch, tmp_path)
    today = date.today().isoformat()
    assert (tmp_path / "play-by-play" / GAME / f"{today}.json").is_file()
    assert (tmp_path / "box-score" / GAME / f"{today}.json").is_file()
    assert ppbp.paired_snapshot_exists(tmp_path, GAME)


def test_empty_pair_on_disk_is_replaced(monkeypatch, tmp_path):
    # The 2026-12-01 case: no --repull needed, the empty pair is missing.
    write_pair(tmp_path, "2026-12-01", [])
    fake_endpoints(monkeypatch, ACTIONS)
    pull(monkeypatch, tmp_path)
    assert ppbp.paired_snapshot_exists(tmp_path, GAME)
