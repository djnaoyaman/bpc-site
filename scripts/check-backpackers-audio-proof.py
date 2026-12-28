"""Check local timing proofs without FFmpeg or network access.

Usage: python3 scripts/check-backpackers-audio-proof.py /tmp/bpc-proof [...]
"""

import argparse
from array import array
from hashlib import sha256
from io import BytesIO
import json
import math
from pathlib import Path
import re
import unicodedata
import sys
import wave


SAMPLE_RATE = 24_000
VOICES = {"rms", "slt", "awb", "kal16"}
DATA = Path(__file__).resolve().parents[1] / "rewrite" / "data.mjs"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def load_scripts():
    _, marker, payload = DATA.read_text(encoding="utf-8").partition("export default ")
    require(marker, f"Missing export in {DATA}")
    episodes = json.loads(payload.strip().removesuffix(";"))["episodes"]
    scripts = {episode["id"]: episode for episode in episodes}
    require(len(scripts) == len(episodes), f"Duplicate episode ID in {DATA}")
    return scripts


def check_pcm(path, row, start):
    wav = path.read_bytes()
    require(sha256(wav).hexdigest() == row["sha256"], f"{path}: WAV hash mismatch")
    with wave.open(BytesIO(wav), "rb") as source:
        require(
            (source.getnchannels(), source.getsampwidth(), source.getframerate())
            == (1, 2, SAMPLE_RATE),
            f"{path}: expected mono PCM16 at {SAMPLE_RATE} Hz",
        )
        frames = source.getnframes()
        pcm = source.readframes(frames)
    require(len(pcm) == frames * 2, f"{path}: truncated PCM data")

    samples = array("h")
    samples.frombytes(pcm)
    if sys.byteorder == "big":
        samples.byteswap()
    peak = max(map(abs, samples), default=0)
    require(
        type(row["peak"]) is int and row["peak"] == peak and peak > 0,
        f"{path}: silent or inconsistent PCM peak",
    )
    require(row["checkLevel"] is (peak >= 32767), f"{path}: incorrect level flag")
    end = start + frames
    require(
        all(type(row[key]) is int for key in ("startSample", "endSample"))
        and row["startSample"] == start and row["endSample"] == end,
        f"{path}: inconsistent sample timeline",
    )
    seconds = row["seconds"]
    require(
        type(seconds) in (float, int) and math.isfinite(seconds)
        and seconds >= 0.2 and abs(seconds * SAMPLE_RATE - frames) <= 1,
        f"{path}: duration does not match PCM",
    )
    return end


def check_episode(folder, proof, script, voices, cue_version=1):
    require(cue_version in (1, 2, 3, 4, 5, 6, 7, 8, 9), "Unsupported pronunciation cues")
    episode_id = script["id"]
    manuscript = {field: script[field] for field in ("id", "title", "scenes")}
    encoded = json.dumps(manuscript, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    digest = sha256(encoded).hexdigest()
    require(
        script["status"] == "script" and proof["scriptSha256"] == script["scriptSha256"] == digest,
        f"{episode_id}: script or manuscript hash mismatch",
    )
    require(proof["sampleRate"] == SAMPLE_RATE, f"{episode_id}: incorrect report sample rate")
    lines = [
        (scene_number, line)
        for scene_number, scene in enumerate(script["scenes"], 1)
        for line in scene["lines"]
    ]
    rows = proof["lines"]
    require(len(rows) == len(lines) > 0, f"{episode_id}: dialogue count mismatch")
    end = 0
    level_flags = []
    for index, ((scene_number, line), row) in enumerate(zip(lines, rows), 1):
        line_id = f"{episode_id}-l{index:02d}"
        file_name = f"{line_id}.wav"
        require(
            (row["lineId"], row["sceneId"], row["file"])
            == (line_id, f"{episode_id}-s{scene_number:02d}", file_name),
            f"{line_id}: dialogue ID, scene ID or WAV filename mismatch",
        )
        require(
            all(row[field] == line[field] for field in ("speaker", "en", "ja")),
            f"{line_id}: speaker or dialogue text mismatch",
        )
        # The WAV script may differ from the English shown to readers only by
        # documented punctuation normalization and local pronunciation cues.
        raw = unicodedata.normalize("NFKC", line["en"]).translate(str.maketrans({"‘": chr(39), "’": chr(39), "“": chr(34), "”": chr(34)}))
        expected = re.sub(r"\bOaxaca\b", "Wahaka", raw) if "spokenText" in row else raw
        if "spokenText" in row:
            expected = re.sub(r"\bJaipur\b", "Jai poor", expected)
        if cue_version >= 5:
            expected = re.sub(r"\bLa Paz\b", "Lah Pahs", expected)
        if cue_version >= 4:
            expected = re.sub(r"\bNuptse\b", "Noop tsay", expected)
        if cue_version >= 2:
            require("spokenText" in row, f"{line_id}: missing voice cue")
            expected = re.sub(r"\bAma Dablam\b", "Ah mah Dah blam", expected)
            expected = re.sub(r"\bPraça Cairu\b", "Prah sah Kye roo", expected)
            expected = re.sub(r"^R, E, N\. ", "Are. Eee. En. " if cue_version == 2 else "Are. E. En. ", expected)
        require(
            row.get("spokenText", raw) == expected
            and (folder / f"{line_id}.txt").read_text(encoding="utf-8") == expected,
            f"{line_id}: synthesis input mismatch",
        )
        speaker = re.sub(r"（(?:メッセージ|通話|電話|音声|小声)）$", "", line["speaker"])
        # Preserve earlier private proofs. A split role must match the script scene.
        if "castRole" in row:
            role = line["speaker"]
            if episode_id == "vn-01" and role in ("客", "店主"):
                role = {("客", 1): "湖畔の客", ("客", 6): "扇風機の客",
                        ("店主", 2): "湖畔の店主", ("店主", 3): "湖畔の店主"}.get((role, scene_number))
                require(role is not None, f"{line_id}: unresolved Hanoi role")
                require(row["voice"] == ("awb" if role == "湖畔の客" else "slt"), f"{line_id}: Hanoi voice")
                speaker = role
            if cue_version >= 3 and episode_id == "np-07" and role == "宿主":
                require(scene_number in (3, 4) and row["voice"] == "slt", f"{line_id}: Dingboche casting")
                speaker = role = "ディンボチェの女主人"
            if episode_id == "tr-09" and role == "旅人":
                role = {1: "ジョー", 7: "イスタンブール行きの旅人"}.get(scene_number)
                require(role is not None, f"{line_id}: unresolved coach role")
                speaker = role
            if episode_id == "tr-10" and role == "旅人":
                require(scene_number == 1, f"{line_id}: unresolved Göreme role")
                speaker = role = "ジョー"
            if cue_version >= 6:
                if episode_id.startswith("au-"):
                    au_roles = {
                        "カメラの男": ("二針", "awb"),
                        "旅人": ("ブロークンヒルの上段の旅人", "kal16"),
                        "客": ("八つの鍋の女性", "slt"),
                        "父": ("ネルの父", "awb"),
                        "叔母": ("ネルの叔母", "slt"),
                        "青年": ("鍋の女性の息子", "rms"),
                    }
                    if role in au_roles:
                        role, expected_voice = au_roles[role]
                        require(row["voice"] == expected_voice, f"{line_id}: Broken Hill casting")
                        speaker = role
                fes_roles = {
                    ("ma-01", "主人", 4): ("フェズの茶屋の主人", "awb"),
                    ("ma-01", "主人", 5): ("フェズの茶屋の主人", "awb"),
                    ("ma-03", "客", 4): ("椀を持った女性客", "slt"),
                    ("ma-03", "店主", 7): ("フェズの陶器店主", "awb"),
                    ("ma-03", "売り子", 6): ("フェズの陶器店の売り子", "rms"),
                }
                if any((episode_id, role) == key[:2] for key in fes_roles):
                    require((episode_id, role, scene_number) in fes_roles, f"{line_id}: unresolved Fes role")
                    role, expected_voice = fes_roles[(episode_id, role, scene_number)]
                    require(row["voice"] == expected_voice, f"{line_id}: Fes casting")
                    speaker = role
            if cue_version >= 7:
                chapter_roles = {'neva': {'案内係': ('ネヴァの案内係', 'slt'), '客': ('ネヴァの傘の客', 'slt'), '観客': ('赤ん坊を抱く観客', 'slt'), '子ども': ('ネヴァの男の子', 'slt'), '店員': ('ネヴァのパン屋', 'awb'), '宿の人': ('ネヴァの宿の人', 'awb'), '果物売り': ('ネヴァの果物売り', 'kal16')}, 'oman': {'店主': ('スールの店主', 'awb'), '客': ('スールの鉛筆の男', 'kal16'), '隣の客': ('スールの隣室の客', 'awb'), '食堂の男': ('スールの食堂の男', 'awb'), '父親': ('娘をもつ見学者', 'awb'), '来訪者': ('スールの中央の見学者', 'kal16'), 'サルマ': ('スールのサルマ', 'slt'), 'ラシド': ('スールのラシド', 'rms')}, 'fr': {'店員': ('ドールの店員', 'awb'), '常連客': ('ドールの常連客', 'awb'), '連れの男': ('ドールの監督', 'kal16')}, 'es': {'客': ('東京の鞄の客', 'slt'), 'オリオル': ('オリオル', 'awb'), 'ラシド': ('スールのラシド', 'rms')}, 'ma': {'若者': ('フェズの見習い', 'rms')}}
                chapter = episode_id.split("-")[0]
                suffix_match = re.search(r"（(?:メッセージ|通話|電話|音声|小声)）$", role)
                suffix = suffix_match.group(0) if suffix_match else ""
                root = role[:-len(suffix)] if suffix else role
                if cue_version >= 8:
                    chapter_roles.update({'sg': {'配達員': ('ニザム', 'kal16'), '店主': ('リナが撮影を頼んだ店主', 'kal16'), '旅人': ('上段に移った旅人', 'awb'), '店員': ('宿近くの店員', 'kal16'), '作業員': ('港の黄色い仕事着の作業員', 'kal16'), '隣の客': ('チャンギの眼鏡の客', 'kal16'), '通りすがり': ('シンガポールの通行人', 'kal16')}, 'th': {'係員': ('ター・ティアンの係員', 'kal16'), '駅員': ('北行き列車の窓口係', 'kal16'), '店主': ('皿を貸す店主', 'kal16'), '担当者': ('対岸の倉庫担当者', 'kal16'), '主人': ('チェンマイの宿主', 'awb'), '旅人': ('ワローロット市場の旅仲間', 'awb')}})
                    if episode_id in ("th-06", "th-10"):
                        chapter_roles["th"]["船員"] = {'th-06': ('花市場の船員', 'kal16'), 'th-10': ('もう片方の箱を待つ船員', 'awb')}[episode_id]
                    if chapter in ("sg", "th"):
                        expected = {'アミル': 'awb', 'ベン': 'kal16', 'サム': 'kal16', 'ウェイク': 'kal16', 'マイ': 'slt', 'パット': 'kal16'}.get(root)
                        if expected:
                            require(row["voice"] == expected, f"{line_id}: early voice")
                if cue_version >= 9:
                    episode_cast = {
                        'th-06': {'船員': {1: ('花市場の頭巾の船員', 'kal16'), 2: ('花市場で地図を指す男性', 'awb'), 3: ('花市場の帽子の船員', 'kal16')}},
                        'kh-01': {'受付係': ('シェムリアップの宿の受付', 'slt'), '案内人': ('アンコールの案内人', 'kal16')},
                        'kh-02': {'受付係': ('バッタンバンの宿の受付', 'kal16')},
                        'kh-03': {'受付係': ('バッタンバンの宿の受付', 'kal16'), '店主': ('バッタンバンの食堂の店主', 'slt')},
                        'kh-05': {'運転手': ('トゥクトゥクの運転手', 'awb')},
                        'kh-06': {'家主': ('上映会の中庭の家主', 'slt')},
                        'kh-07': {'家主': ('上映会の中庭の家主', 'slt'), '男性': ('門で雨宿りをした男性', 'awb')},
                        'kh-09': {'店員': ('市場の果物の売り手', 'awb'), '撮影者': ('桟橋の写真の撮影者', 'awb')},
                        'kh-10': {'家主': ('上映会の中庭の家主', 'slt'), '男性': ('門で雨宿りをした男性', 'awb'), '友人': ('きしむ椅子を気に入った友人', 'kal16')},
                        'kh-11': {'客': {1: ('市場の場面で声を上げた父親', 'awb'), 3: ('上映会の最後列の男性', 'awb'), 7: ('市場の場面で声を上げた父親', 'awb')}, '子ども': ('市場の場面で父をたしなめる息子', 'slt'), '撮影者': ('桟橋の写真の撮影者', 'awb')},
                        'kh-12': {'店主': ('バッタンバンの食堂の店主', 'slt')},
                        'in-01': {'宿の人': ('デリーの予約先の宿の人', 'awb')},
                        'in-02': {'店主': ('ジャイプールの茶屋の店主', 'kal16'), '客': ('ジャイプールの自転車屋', 'awb')},
                        'in-08': {'演奏家': ('リハーサルの弦奏者', 'slt'), '宿の人': ('ジャイサルメールの宿の人', 'awb')},
                        'in-09': {'運転手': ('機材搬送の運転手', 'kal16')},
                        'in-10': {'男': ('鍵穴を照らしてもらう住人', 'awb'), '旅行者': ('古い案内を持つ旅行者', 'kal16'), '客': ('階段前の白髪の女性客', 'slt'), '青年': ('路地で交代する青年', 'kal16')},
                        'in-11': {'歌い手': ('最後に駆けつけた歌い手', 'kal16')},
                        'in-12': {'男': ('手押し車の男性', 'awb')},
                    }
                    assignment = episode_cast.get(episode_id, {}).get(root)
                    if isinstance(assignment, dict):
                        assignment = assignment[scene_number]
                    if assignment:
                        chapter_roles.setdefault(chapter, {})[root] = assignment
                    if root == 'チェンダ' and chapter == 'kh':
                        require(row['voice'] == 'slt', f'{line_id}: Chenda voice')
                if root in chapter_roles.get(chapter, {}):
                    resolved, expected_voice = chapter_roles[chapter][root]
                    role = resolved + suffix
                    require(row["voice"] == expected_voice, f"{line_id}: chapter casting")
                    speaker = resolved
            require(row["castRole"] == role, f"{line_id}: wrong cast role")
        if cue_version >= 9:
            rates = {'チェンダ': 16640, 'リライト': 14880, 'シェムリアップの宿の受付': 15520, '上映会の中庭の家主': 15040, 'バッタンバンの食堂の店主': 15200, 'ミーラ': 15040, 'スイッチ': 14720, 'リハーサルの弦奏者': 16800}
            expected_rate = rates.get(speaker, 16000) if episode_id.startswith(('kh-', 'in-')) else 16000
            require(row.get('cueRate') == expected_rate, f'{line_id}: placeholder rate')
        voice = row["voice"]
        require(voice in VOICES, f"{line_id}: unknown placeholder voice {voice!r}")
        require(
            voices.setdefault(speaker, voice) == voice,
            f"{line_id}: inconsistent placeholder voice for {speaker}",
        )
        end = check_pcm(folder / file_name, row, end)
        if row["checkLevel"]:
            level_flags.append(line_id)
    require(
        type(proof["totalSamples"]) is int and proof["totalSamples"] == end,
        f"{episode_id}: total sample count mismatch",
    )
    return {"id": episode_id, "lines": len(rows), "totalSamples": end, "checkLevel": level_flags}


def check_folders(folders):
    scripts = load_scripts()
    seen = set()
    voices = {}
    results = []
    for folder in folders:
        report = json.loads((folder / "report.json").read_text(encoding="utf-8"))
        require(
            report["schema"] == 1 and report["verified"] is False,
            f"{folder}: expected an unverified timing proof with schema 1",
        )
        require(report["episodes"], f"{folder}: report has no episodes")
        for proof in report["episodes"]:
            episode_id = proof["id"]
            require(episode_id in scripts, f"{folder}: unknown episode {episode_id!r}")
            require(episode_id not in seen, f"{folder}: duplicate episode {episode_id}")
            seen.add(episode_id)
            results.append(check_episode(folder / episode_id, proof, scripts[episode_id], voices, report.get("cueVersion", 1)))
    return {"verified": False, "sampleRate": SAMPLE_RATE, "episodes": results}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folders", type=Path, nargs="+")
    args = parser.parse_args()
    try:
        result = check_folders(args.folders)
    except (EOFError, KeyError, OSError, TypeError, ValueError, wave.Error) as error:
        parser.exit(1, f"Audio proof check failed: {error}\n")
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
