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
    require(cue_version in (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15), "Unsupported pronunciation cues")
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
        speaker = re.sub(r"（(?:メッセージ|通話|電話|音声|小声|録音)）$", "", line["speaker"])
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
                if cue_version >= 15:
                    chapter_roles["neva"]["店員"] = ("ネヴァの食堂の店員", "awb")
                suffix_match = re.search(r"（(?:メッセージ|通話|電話|音声|小声|録音)）$", role)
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
            if cue_version >= 10:
                regional_cast = {'vn-03': {'宿主': 'ハノイの宿の受付'}, 'vn-04': {'係員': 'ハノイの列車窓口係'}, 'vn-06': {'子ども': 'リンの子ども'}, 'vn-07': {'宿主': 'ホイアンの宿の母'}, 'vn-10': {'客': '雨合羽の母親'}, 'vn-11': {'宿主': 'ホイアンの宿の母', '係の男': 'ダナン行き仲介窓口の男'}, 'vn-12': {'店主': 'カオラウの店主'}, 'np-02': {'荷運びの人': '谷の茶屋の荷運びの男', '旅行者': '靴下をなくした旅人', 'おかみ': '谷の茶屋のおかみ'}, 'np-03': {'旅行者': '村の友人を訪ねる旅人'}, 'np-04': {'宿主': 'ナムチェの宿主', '店員': 'ヤクのチーズの店員'}, 'np-05': {'宿主': 'ナムチェの宿主'}, 'np-06': {'旅行者': '鳥の絵を撮る旅行者'}, 'np-07': {'荷運びの人': 'ディンボチェの食堂の荷運びの人'}, 'np-08': {'旅行者': '写真家の夫'}, 'np-11': {'旅行者': '山の写真を頼んだ旅人'}, 'np-12': {'宿主': 'ナムチェの宿主', 'おかみ': '谷の茶屋のおかみ'}, 'tr-01': {'係員': 'カラキョイの搬入口係'}, 'tr-02': {'店主': 'カドゥキョイの喫茶店主'}, 'tr-04': {'近所の人': 'カラキョイの隣店の人', '旅行者': 'カッパドキアの写真の旅人', '受付': 'イスタンブールの宿の受付'}, 'tr-06': {'店主': '四人卓の喫茶店主'}, 'tr-08': {'自転車の人': '通りの自転車の人'}, 'tr-09': {'店員': 'バスターミナルの売店員', '係員': 'バスの荷物係'}, 'tr-10': {'宿の人': 'ギョレメの宿主', '店主': 'ギョレメの通りの店主', '宿の娘': 'ギョレメの宿の娘'}, 'tr-11': {'案内人': '谷を歩く案内人'}, 'tr-12': {'宿の人': 'ギョレメの宿主'}, 'ma-01': {'少年': 'フェズのパン屋の少年'}, 'ma-05': {'少年': 'フェズのパン屋の少年'}, 'ma-09': {'店主': '星の板を仕入れた店主', '売り子': 'フェズの陶器店の売り子', '客': '金曜に帰る器の客'}, 'ma-10': {'旅行者': '宿のフランス人旅行者'}, 'ma-11': {'主人': 'フェズの茶屋の主人'}, 'ma-12': {'主人': 'フェズの茶屋の主人', '少年': 'フェズのパン屋の少年'}, 'eg-01': {'主人': 'ギザの宿の主人'}, 'eg-05': {'サルマ': 'ルクソールのサルマ'}, 'eg-06': {'友人': '西岸のマリアムの友人', '旅行者': 'アスワンへ向かう旅行者', '旅仲間': '船着き場を間違えた旅仲間'}, 'eg-07': {'作業員': '幕の支柱に手を挟まれた作業員', '責任者': '幕を保管した倉庫責任者'}, 'eg-08': {'宿主': 'ルクソールの宿主', '旅仲間': '船着き場を間違えた旅仲間'}, 'eg-10': {'旅仲間': '船着き場を間違えた旅仲間', '客': '満席の劇場の最後の客'}, 'eg-11': {'旅人': '隣席で芝居を見る旅人', '子ども': '椅子をたたいた子ども', '客': '子どもの隣で見ていた観客'}, 'mx-01': {'店員': 'メキシコシティの売店員', '楽器店員': '楽器店の店員', '青年': '夜行バスの娘を持つ青年'}, 'mx-02': {'旅人': '中庭で日程を教えた旅人', '店員': '宿近くの店の店員'}, 'mx-03': {'配達員': '隣の店に豆を届けた別の配達員'}, 'mx-04': {'案内人': 'エトラの料理教室の案内人'}, 'mx-05': {'配達員': 'ルペのいつもの配達員', '運転手': '待機していた代車の運転手'}, 'mx-06': {'係員': 'バス予約の取消窓口係', '旅人': 'モンテ・アルバンのみかんの旅人', '同室の客': '宿の上段の客'}, 'mx-08': {'客': '織物博物館で出会った客', '係員': '織物博物館係員', '隣の客': '昼食の隣の客'}, 'mx-09': {'配達員': 'ルペのいつもの配達員', '帰宅中の配達員': '帰宅バスの別の配達員'}, 'mx-10': {'配達員': 'ルペのいつもの配達員'}, 'mx-11': {'配達員': 'ルペのいつもの配達員', '作業員': '荷物置き場で救助された作業員'}}
                regional_voices = {'ハノイの宿の受付': 'awb', 'ハノイの列車窓口係': 'kal16', 'リンの子ども': 'slt', 'ホイアンの宿の母': 'slt', '雨合羽の母親': 'slt', 'ダナン行き仲介窓口の男': 'awb', 'カオラウの店主': 'kal16', '谷の茶屋の荷運びの男': 'awb', '靴下をなくした旅人': 'kal16', '谷の茶屋のおかみ': 'slt', '村の友人を訪ねる旅人': 'kal16', 'ナムチェの宿主': 'awb', 'ヤクのチーズの店員': 'awb', '鳥の絵を撮る旅行者': 'awb', 'ディンボチェの食堂の荷運びの人': 'awb', '写真家の夫': 'awb', '山の写真を頼んだ旅人': 'awb', 'カラキョイの搬入口係': 'kal16', 'カドゥキョイの喫茶店主': 'awb', 'カラキョイの隣店の人': 'slt', 'カッパドキアの写真の旅人': 'awb', 'イスタンブールの宿の受付': 'awb', '四人卓の喫茶店主': 'awb', '通りの自転車の人': 'kal16', 'バスターミナルの売店員': 'kal16', 'バスの荷物係': 'kal16', 'ギョレメの宿主': 'awb', 'ギョレメの通りの店主': 'kal16', 'ギョレメの宿の娘': 'slt', '谷を歩く案内人': 'kal16', 'フェズのパン屋の少年': 'slt', '星の板を仕入れた店主': 'awb', '金曜に帰る器の客': 'kal16', '宿のフランス人旅行者': 'awb', 'ルクソールのサルマ': 'slt', 'ギザの宿の主人': 'awb', '西岸のマリアムの友人': 'slt', 'アスワンへ向かう旅行者': 'kal16', '船着き場を間違えた旅仲間': 'slt', '幕の支柱に手を挟まれた作業員': 'awb', '幕を保管した倉庫責任者': 'kal16', 'ルクソールの宿主': 'awb', '満席の劇場の最後の客': 'awb', '隣席で芝居を見る旅人': 'awb', '椅子をたたいた子ども': 'slt', '子どもの隣で見ていた観客': 'kal16', 'メキシコシティの売店員': 'kal16', '楽器店の店員': 'awb', '夜行バスの娘を持つ青年': 'kal16', '中庭で日程を教えた旅人': 'awb', '宿近くの店の店員': 'kal16', '隣の店に豆を届けた別の配達員': 'kal16', 'エトラの料理教室の案内人': 'slt', 'ルペのいつもの配達員': 'awb', '待機していた代車の運転手': 'kal16', 'バス予約の取消窓口係': 'kal16', 'モンテ・アルバンのみかんの旅人': 'awb', '宿の上段の客': 'awb', '織物博物館で出会った客': 'awb', '織物博物館係員': 'kal16', '昼食の隣の客': 'kal16', '帰宅バスの別の配達員': 'kal16', '荷物置き場で救助された作業員': 'awb', 'ドリフト': 'slt'}
                suffix_match = re.search(r"（(?:メッセージ|通話|電話|音声|小声|録音)）$", line["speaker"])
                suffix = suffix_match.group(0) if suffix_match else ""
                root = line["speaker"][:-len(suffix)] if suffix else line["speaker"]
                resolved = regional_cast.get(episode_id, {}).get(root)
                if resolved:
                    role, speaker = resolved + suffix, resolved
                    expected_voice = regional_voices.get(resolved)
                    if expected_voice:
                        require(row["voice"] == expected_voice, f"{line_id}: regional role voice")
                if episode_id.startswith("mx-") and root == "ドリフト":
                    require(row["voice"] == "slt", f"{line_id}: Drift placeholder voice")
            if cue_version >= 11 and episode_id.startswith(('pe-', 'bo-', 'we-', 'ee-')):
                episode_cast = {'pe-01': {'店主': 'クスコのパン屋の女主人'}, 'pe-02': {'職人': 'サン・ブラスの木彫職人'}, 'pe-03': {'店主': 'クスコの野菜店主'}, 'pe-04': {'助手': '扉の前で待った助手'}, 'pe-05': {'担当者': 'クスコで機材を確認した会社担当者'}, 'pe-06': {'旅人': '共用台所でパンを切る旅人'}, 'pe-07': {'店の人': '食堂の見送りの人', '売り手': '川辺の帯の売り手'}, 'pe-09': {'係員': 'クスコ空港窓口係', '宿主': 'クスコの延泊先の宿主'}, 'pe-11': {'会場管理者': 'クスコ上映会の管理者', '職人': 'サン・ブラスの木彫職人', '娘': '木彫職人の娘', '観客': '木彫工房を知る観客'}, 'bo-01': {'係員': 'エルアルト空港係員', '宿主': 'ラパス到着時の宿主'}, 'bo-03': {'店員': 'コパカバーナの食堂店員'}, 'bo-04': {'窓口係': 'ウユニの振替窓口係'}, 'bo-05': {'宿主': 'ウユニの宿主', '旅人': '控えを握った女性の旅人'}, 'bo-07': {'宿主': 'ウユニの宿主', '旅人': 'カードを配った旅人', '旅行者': 'ペルードを教える男'}, 'bo-08': {'案内人': '塩原の地元案内人', '旅人': 'カードを配った旅人'}, 'bo-09': {'窓口係': 'ウユニの取引窓口係', '旅人': '控えを握った女性の旅人', '男性客': '同じ席番号の男性客', '責任者': 'ウユニの取引責任者'}, 'bo-11': {'宿主': 'ウユニの宿主', '責任者': 'ウユニの取引責任者', '旅行者': '隣席でパンの写真を見せた旅人'}, 'we-01': {'客': '時計の女の子の同行者', '旅人': {'6': 'ロンドンの相部屋の旅人A', '8': 'ロンドンの相部屋の旅人B', '10': 'ロンドンの相部屋の旅人A'}, '通りすがり': '横断歩道の通行人', '老人': '絵の前の老人'}, 'we-02': {'老人': '絵の前の老人'}, 'we-05': {'宿の人': 'シャルトルの延泊受付', '旅人': '上段の新しい旅人'}, 'we-07': {'家族': {'1': '家族・電話の声A', '2': '家族・電話の声B', '3': '家族・電話の声C', '10': '家族・電話の声A'}, '旅人': '湯沸かしをする宿の客'}, 'we-09': {'店員': 'スープの店の店員'}, 'we-10': {'旅人': '青い鳥の前の学生'}, 'we-12': {'旅人': 'リスボンの宿の学生'}, 'ee-02': {'記録担当': 'アダの町の記録担当'}, 'ee-03': {'宿の客': '茶葉をくれた出発客', '乗客': '湖畔の駅で降りた乗客', '店の人': '湖畔の店の人'}, 'ee-06': {'乗客': 'バスの隣席の乗客', '通行人': 'プリズレンの道を教えた男', '店の人': 'プリズレンの豆料理店の人'}, 'ee-07': {'映写技師': 'プリズレンの元映写技師'}, 'ee-08': {'管理人': '映画館建物の管理人', '宿の人': 'ミラの世話になった家の息子'}, 'ee-09': {'管理人': '映画館建物の管理人'}, 'ee-12': {'宿の人': 'スコピエの洗濯かごの人', '乗客': '空港の列でペンを貸した乗客'}}
                resolved = episode_cast.get(episode_id, {}).get(speaker)
                if isinstance(resolved, dict):
                    resolved = resolved.get(str(scene_number))
                    require(resolved is not None, f"{line_id}: unresolved scene cast")
                if resolved:
                    role = speaker = resolved
                voices_r56 = {'クスコのパン屋の女主人': 'slt', 'サン・ブラスの木彫職人': 'awb', 'クスコの野菜店主': 'kal16', '扉の前で待った助手': 'kal16', 'クスコで機材を確認した会社担当者': 'kal16', '共用台所でパンを切る旅人': 'kal16', '食堂の見送りの人': 'kal16', '川辺の帯の売り手': 'slt', 'クスコ空港窓口係': 'kal16', 'クスコの延泊先の宿主': 'kal16', 'クスコ上映会の管理者': 'kal16', '木彫職人の娘': 'slt', '木彫工房を知る観客': 'kal16', 'エルアルト空港係員': 'kal16', 'ラパス到着時の宿主': 'kal16', 'コパカバーナの食堂店員': 'kal16', 'ウユニの振替窓口係': 'kal16', 'ウユニの宿主': 'kal16', '控えを握った女性の旅人': 'slt', 'カードを配った旅人': 'slt', 'ペルードを教える男': 'awb', '塩原の地元案内人': 'kal16', 'ウユニの取引窓口係': 'kal16', '同じ席番号の男性客': 'awb', 'ウユニの取引責任者': 'awb', '隣席でパンの写真を見せた旅人': 'kal16', '時計の女の子の同行者': 'kal16', 'ロンドンの相部屋の旅人A': 'kal16', 'ロンドンの相部屋の旅人B': 'awb', '横断歩道の通行人': 'kal16', '絵の前の老人': 'awb', 'シャルトルの延泊受付': 'kal16', '上段の新しい旅人': 'kal16', '家族・電話の声A': 'slt', '家族・電話の声B': 'slt', '家族・電話の声C': 'awb', '湯沸かしをする宿の客': 'kal16', 'スープの店の店員': 'kal16', '青い鳥の前の学生': 'kal16', 'リスボンの宿の学生': 'kal16', 'アダの町の記録担当': 'kal16', '茶葉をくれた出発客': 'kal16', '湖畔の駅で降りた乗客': 'kal16', '湖畔の店の人': 'kal16', 'バスの隣席の乗客': 'kal16', 'プリズレンの道を教えた男': 'awb', 'プリズレンの豆料理店の人': 'kal16', 'プリズレンの元映写技師': 'awb', '映画館建物の管理人': 'kal16', 'ミラの世話になった家の息子': 'awb', 'スコピエの洗濯かごの人': 'awb', '空港の列でペンを貸した乗客': 'kal16'}
                if speaker in voices_r56:
                    require(row["voice"] == voices_r56[speaker], f"{line_id}: regional voice")
            if cue_version >= 12 and episode_id.startswith(('us-', 'sn-', 'ke-')):
                episode_cast = {'us-01': {'乗客': 'ブロンクスへ乗り換える乗客', '店員': '高架下のピザ店員', '店主': 'ブロンクスのレコード店主', '客': '箱の下を探す常連客', '通行人': '盤を抱えた通行人', '旅人': '向かいの寝台の旅人'}, 'us-03': {'店主': 'ブロンクスのレコード店主', '旅人': '向かいの寝台の旅人'}, 'us-04': {'客': {'3': '仕事帰りのダンス客', '6': 'イマニの旧友'}}, 'us-05': {'店主': 'ブロンクスのレコード店主'}, 'us-07': {'知人': 'ダニに鍵を届けた年配の男性'}, 'us-08': {'撮影担当': '八分のセットの撮影担当'}, 'us-09': {'撮影担当': '八分のセットの撮影担当'}, 'us-10': {'友人': '水を取りに行った友人の相方'}, 'us-11': {'撮影担当': '八分のセットの撮影担当', '客': '二番から歌った女性'}, 'us-12': {'友人': '東京の盤の友人', '乗客': '搭乗口の後ろの乗客'}, 'sn-01': {'旅人': '洗濯ばさみを借りた旅人'}, 'sn-04': {'近所の人': '大陸側の店から子を迎える女性', '友人': '魚を売る友人', '娘': '紙の魚を選んだ娘', '船で働く友人': 'チャーリーの船の仕事仲間'}, 'sn-06': {'近所の人': '荷車の通り道を使う近所の人', '会場の人': {'4': '島の会場担当', '8': '窓枠を管理する担当'}, '店主': '島で椅子を貸した店主'}, 'sn-08': {'子ども': '濡れた廊下で跳ねる子', '近所の人': '雨の中で椅子運びを待つ人', '娘': '紙の魚を選んだ娘'}, 'sn-09': {'子ども': {'1': '島の最前列の子', '3': '島の最前列の子', '4': '島の最前列の子', '9': '大陸側の前席の子', '11': '大陸側の前席の子'}, '観客': '島の最前列の子の母', '親': '島の満席で待つ親', '娘': '紙の魚を選んだ娘'}, 'sn-10': {'撮影担当': 'サン＝ルイの劇団撮影担当', '大工': '舞台枠を受け取る大工', '店主': '島で椅子を貸した店主'}, 'sn-12': {'運転手': 'サン＝ルイを出る車の運転手'}, 'ke-03': {'店主': 'カルダモンを量る店主'}, 'ke-04': {'店主': '茶屋で小包を受け取る店主'}, 'ke-05': {'持ち主': '中庭の厨房の持ち主'}, 'ke-06': {'持ち主': '中庭の厨房の持ち主', '客': '腕時計を気にする昼の客'}, 'ke-07': {'持ち主': '中庭の厨房の持ち主'}, 'ke-08': {'客': {'5': 'かばんを置いた老人', '6': 'かばんを置いた老人', '7': 'かばんを置いた老人', '9': '返金を受けた客', '10': 'かばんを置いた老人'}, '持ち主': '中庭の厨房の持ち主'}, 'ke-09': {'店の人': '朝の屋台の店の人'}, 'ke-10': {'持ち主': 'ハミシの知人の屋根の持ち主'}, 'ke-11': {'持ち主': '中庭の厨房の持ち主', '客': 'ピラウの看板に足を止めた客'}, 'ke-12': {'店の人': '朝の屋台の店の人'}}
                resolved = episode_cast.get(episode_id, {}).get(speaker)
                if isinstance(resolved, dict):
                    resolved = resolved.get(str(scene_number))
                    require(resolved is not None, f"{line_id}: unresolved scene cast")
                if resolved:
                    role = speaker = resolved
                voices_r57 = {'ブロンクスへ乗り換える乗客': 'kal16', '高架下のピザ店員': 'kal16', 'ブロンクスのレコード店主': 'awb', '箱の下を探す常連客': 'kal16', '盤を抱えた通行人': 'awb', '向かいの寝台の旅人': 'kal16', '仕事帰りのダンス客': 'kal16', 'イマニの旧友': 'slt', 'ダニに鍵を届けた年配の男性': 'awb', '八分のセットの撮影担当': 'kal16', '水を取りに行った友人の相方': 'kal16', '二番から歌った女性': 'slt', '東京の盤の友人': 'kal16', '搭乗口の後ろの乗客': 'kal16', '洗濯ばさみを借りた旅人': 'kal16', '大陸側の店から子を迎える女性': 'slt', '魚を売る友人': 'awb', '紙の魚を選んだ娘': 'slt', 'チャーリーの船の仕事仲間': 'kal16', '荷車の通り道を使う近所の人': 'kal16', '島の会場担当': 'kal16', '窓枠を管理する担当': 'kal16', '島で椅子を貸した店主': 'kal16', '濡れた廊下で跳ねる子': 'slt', '雨の中で椅子運びを待つ人': 'kal16', '島の最前列の子': 'slt', '大陸側の前席の子': 'slt', '島の最前列の子の母': 'slt', '島の満席で待つ親': 'kal16', 'サン＝ルイの劇団撮影担当': 'kal16', '舞台枠を受け取る大工': 'awb', 'サン＝ルイを出る車の運転手': 'awb', 'カルダモンを量る店主': 'kal16', '茶屋で小包を受け取る店主': 'kal16', '中庭の厨房の持ち主': 'kal16', '腕時計を気にする昼の客': 'kal16', 'かばんを置いた老人': 'awb', '返金を受けた客': 'kal16', '朝の屋台の店の人': 'slt', 'ハミシの知人の屋根の持ち主': 'kal16', 'ピラウの看板に足を止めた客': 'kal16'}
                if speaker in voices_r57:
                    require(row["voice"] == voices_r57[speaker], f"{line_id}: regional voice")
            if cue_version >= 13 and episode_id.startswith(('zf-', 'za-', 'mg-', 'br-', 'ar-', 'cl-', 'nz-')):
                episode_cast = {'zf-01': {'宿の客': '濡れた靴の相部屋の客', '宿の人': '延泊先の宿の受付'}, 'zf-04': {'宿の人': '延泊先の宿の受付'}, 'zf-07': {'旅行者': {'1': '白い手袋の広告の質問客', '9': '銀の輪ゴムの女性', '10': '銀の輪ゴムの女性', '11': '銀の輪ゴムの女性', '12': '銀の輪ゴムの女性'}, '会場係': '説明会の受付担当', '子ども': '広告の破れから顔を出した子', '客': '短い散策を尋ねる窓際の客', '父親': '娘の歩く速さを考える父親'}, 'zf-08': {'旅行者': '銀の輪ゴムの女性', '父親': '娘の歩く速さを考える父親', '子ども': '傘の絵を描いた娘'}, 'zf-09': {'旅行者': '銀の輪ゴムの女性とパンを食べた旅人'}, 'zf-12': {'弟': 'テンダイの弟'}, 'za-01': {'店員': '山の麓のパン店員', '店主': '地図を教えた坂の店主', '旅行者': '荷物の端を持った旅人'}, 'za-03': {'女性': '鍋を貸した女性'}, 'za-04': {'店員': '車輪を探した店員'}, 'za-08': {'店員': 'クロスワードの新聞の店員'}, 'za-09': {'旅行者': '栓抜きを九年持つ旅人'}, 'za-10': {'旅行者': '栓抜きを九年持つ旅人', '宿主': 'ケープタウンの宿主'}, 'za-12': {'旅行者': '栓抜きを九年持つ旅人', '宿主': 'ケープタウンの宿主'}, 'mg-01': {'運転手': '娘に分数を教える運転手'}, 'mg-03': {'店の人': 'トヴォの配達先の店の人', '運転手（電話）': '娘に分数を教える運転手（電話）'}, 'mg-04': {'案内人': '広場の荷車を見守る案内人'}, 'mg-05': {'運転手': '娘に分数を教える運転手', '店の人': '三脚を預かった店の人'}, 'mg-06': {'運転手': '娘に分数を教える運転手'}, 'mg-07': {'運転手': '娘に分数を教える運転手'}, 'mg-09': {'宿の人': '乗合車の席を取る宿の人'}, 'mg-10': {'運転手': '娘に分数を教える運転手'}, 'br-01': {'通行人': '要塞の名前を教えた人', '同室の客': '靴下を尋ねた同室の客'}, 'br-02': {'宿の人': 'サルヴァドールの宿の人'}, 'br-03': {'売り手': 'アカラジェの女性売り手', '同室の客': '靴下を尋ねた同室の客'}, 'br-04': {'同室の客': '靴下を尋ねた同室の客'}, 'br-08': {'宿の人': 'サルヴァドールの宿の人'}, 'br-09': {'見物客': '輪のそばで食べ物を勧める客', '見学の子': '輪を見学する子'}, 'br-10': {'見学の子': '輪を見学する子', '見物客': '椅子のかかとが引っかかった女性'}, 'br-11': {'見物客': '椅子のかかとが引っかかった女性', '旅人': 'ほつれた肩紐の新人旅人'}, 'br-12': {'通行人': '市場への道の通行人', '旅人': 'ほつれた肩紐の新人旅人', '見物客': '輪のそばで食べ物を勧める客'}, 'ar-02': {'通行人': '店の再開を尋ねた女性', '隣人': '卵の箱を運ぶ隣人'}, 'ar-04': {'隣人': '箱の絵を頼む隣人', '客': {'8': '店の再開を尋ねた女性', '9': '玉ねぎのエンパナーダを頼む姉', '10': '昔の店を知る客'}}, 'ar-08': {'通行人': '看板を歩きながら試した人', '女性': '看板の文字を読んだ女性', '男性': '工具箱の祝いを計画する男性'}, 'ar-10': {'通行人': '夜の通りのパンの人', '旅人': '知っている道まで待った旅人'}, 'ar-11': {'客': {'2': '赤い線を見上げた客', '3': '夜の通りのパンの人', '5': '玉ねぎのエンパナーダを頼む姉', '7': '玉ねぎのエンパナーダを頼む姉', '13': '玉ねぎのエンパナーダを頼む姉'}, '妹': 'バス運転手の母である妹', '男性': '工具箱の祝いを計画する男性'}, 'cl-01': {'宿の人': 'バルパライソの宿の人'}, 'cl-03': {'男性': '荷物の連れを探す男性'}, 'cl-04': {'主人': '卵を出した坂の店主'}, 'cl-06': {'係': '組番号を確かめる係'}, 'cl-08': {'客': '黄色い影の広場の客'}, 'cl-09': {'係': '赤い札の受付係'}, 'cl-10': {'客': 'ポストをよけて蹴る客'}, 'nz-01': {'乗客': '頭を下げてほしいバスの乗客', '宿の人': 'テカポの宿の受付', '宿の客': 'スープとパンの相部屋の客'}, 'nz-02': {'店員': '手袋を試す店の店員'}, 'nz-05': {'宿の客': 'スープとパンの相部屋の客', '宿の人': 'テカポの宿の受付'}, 'nz-06': {'旅人': '手が冷える写真の旅人'}, 'nz-09': {'店の仲間': 'テカポのパン屋の仲間', '宿の客': 'スープとパンの相部屋の客'}, 'nz-11': {'子ども': '祖母と星を見に来た子', '旅人': '三脚を抱えた明日発つ旅人', '客': '祖父に星を教わった客', '店の仲間': 'テカポのパン屋の仲間'}, 'nz-12': {'乗客': '湖側の席を譲るバスの乗客'}}
                resolved = episode_cast.get(episode_id, {}).get(line["speaker"])
                if isinstance(resolved, dict):
                    resolved = resolved.get(str(scene_number))
                    require(resolved is not None, f"{line_id}: unresolved scene cast")
                if resolved:
                    role = resolved
                    speaker = resolved.split('（')[0]
                voices_r58 = {'濡れた靴の相部屋の客': 'kal16', '延泊先の宿の受付': 'kal16', '白い手袋の広告の質問客': 'kal16', '銀の輪ゴムの女性': 'slt', '説明会の受付担当': 'kal16', '広告の破れから顔を出した子': 'slt', '短い散策を尋ねる窓際の客': 'kal16', '娘の歩く速さを考える父親': 'awb', '傘の絵を描いた娘': 'slt', '銀の輪ゴムの女性とパンを食べた旅人': 'awb', 'テンダイの弟': 'awb', '山の麓のパン店員': 'kal16', '地図を教えた坂の店主': 'kal16', '荷物の端を持った旅人': 'kal16', '鍋を貸した女性': 'slt', '車輪を探した店員': 'kal16', 'クロスワードの新聞の店員': 'kal16', '栓抜きを九年持つ旅人': 'awb', 'ケープタウンの宿主': 'kal16', '娘に分数を教える運転手': 'awb', 'トヴォの配達先の店の人': 'kal16', '広場の荷車を見守る案内人': 'kal16', '三脚を預かった店の人': 'kal16', '乗合車の席を取る宿の人': 'kal16', '要塞の名前を教えた人': 'kal16', '靴下を尋ねた同室の客': 'kal16', 'サルヴァドールの宿の人': 'kal16', 'アカラジェの女性売り手': 'slt', '輪のそばで食べ物を勧める客': 'kal16', '輪を見学する子': 'slt', '椅子のかかとが引っかかった女性': 'slt', 'ほつれた肩紐の新人旅人': 'kal16', '市場への道の通行人': 'kal16', '店の再開を尋ねた女性': 'slt', '卵の箱を運ぶ隣人': 'kal16', '箱の絵を頼む隣人': 'kal16', '玉ねぎのエンパナーダを頼む姉': 'slt', '昔の店を知る客': 'kal16', '看板を歩きながら試した人': 'kal16', '看板の文字を読んだ女性': 'slt', '工具箱の祝いを計画する男性': 'awb', '夜の通りのパンの人': 'kal16', '知っている道まで待った旅人': 'kal16', '赤い線を見上げた客': 'kal16', 'バス運転手の母である妹': 'slt', 'バルパライソの宿の人': 'kal16', '荷物の連れを探す男性': 'awb', '卵を出した坂の店主': 'kal16', '組番号を確かめる係': 'kal16', '黄色い影の広場の客': 'kal16', '赤い札の受付係': 'kal16', 'ポストをよけて蹴る客': 'kal16', '頭を下げてほしいバスの乗客': 'kal16', 'テカポの宿の受付': 'kal16', 'スープとパンの相部屋の客': 'awb', '手袋を試す店の店員': 'kal16', '手が冷える写真の旅人': 'kal16', 'テカポのパン屋の仲間': 'awb', '祖母と星を見に来た子': 'slt', '三脚を抱えた明日発つ旅人': 'kal16', '祖父に星を教わった客': 'kal16', '湖側の席を譲るバスの乗客': 'kal16', '木戸の男': 'awb', '新聞売り': 'kal16', '退職する男性': 'awb', '親友': 'slt'}
                if speaker in voices_r58:
                    require(row["voice"] == voices_r58[speaker], f"{line_id}: regional voice")
            if cue_version >= 14 and episode_id.startswith(('au-', 'tw-', 'uz-', 'neva-', 'oman-', 'fr-', 'es-')):
                episode_cast = {'au-01': {'男': '新聞の旅行広告を見せた男性'}, 'tw-01': {'同室の青年': '揚げパンを半分食べる同室の青年', '宿の人': '鹿港の宿の受付'}, 'tw-02': {'同室の青年': '揚げパンを半分食べる同室の青年'}, 'tw-06': {'宿の人': '鹿港の宿の受付'}, 'tw-07': {'来場者': 'ねぎを持つメイの旧友'}, 'uz-01': {'男': '市場への道を教えた男性'}, 'uz-02': {'案内の人': '紙工房の案内人'}, 'uz-03': {'売り手': '干し杏を量る売り手'}, 'uz-05': {'宿の人': 'サマルカンドの宿の受付'}, 'uz-07': {'見学者': '試し紙を手帳に写した客'}}
                resolved = episode_cast.get(episode_id, {}).get(line["speaker"])
                if resolved:
                    role = speaker = resolved
                voices_r58_end = {'新聞の旅行広告を見せた男性': 'awb', '揚げパンを半分食べる同室の青年': 'kal16', '鹿港の宿の受付': 'kal16', 'ねぎを持つメイの旧友': 'awb', '市場への道を教えた男性': 'awb', '紙工房の案内人': 'kal16', '干し杏を量る売り手': 'kal16', 'サマルカンドの宿の受付': 'kal16', '試し紙を手帳に写した客': 'kal16'}
                if speaker in voices_r58_end:
                    require(row["voice"] == voices_r58_end[speaker], f"{line_id}: regional voice")
            require(row["castRole"] == role, f"{line_id}: wrong cast role")
        if cue_version >= 9:
            rates = {'チェンダ': 16640, 'リライト': 14880, 'シェムリアップの宿の受付': 15520, '上映会の中庭の家主': 15040, 'バッタンバンの食堂の店主': 15200, 'ミーラ': 15040, 'スイッチ': 14720, 'リハーサルの弦奏者': 16800}
            expected_rate = rates.get(speaker, 16000) if episode_id.startswith(('kh-', 'in-')) else 16000
            if cue_version >= 10 and episode_id.startswith(('vn-', 'np-', 'tr-', 'ma-', 'eg-', 'mx-')) or (cue_version >= 11 and episode_id.startswith(('pe-', 'bo-', 'we-', 'ee-'))):
                regional_rates = {'ハー': 15360, 'ズエン': 15040, 'リン': 16000, 'リンの子ども': 17600, 'トゥイ': 16800, 'ディンボチェの女主人': 14960, 'セリン': 15440, 'カラキョイの隣店の人': 16800, '引き札屋': 14960, 'フェズの見習い': 16720, 'ラシード': 16480, 'ヤスミン': 16640, '椀を持った女性客': 15360, 'フェズの陶器店主': 15200, '星の板を仕入れた店主': 15200, 'フェズのパン屋の少年': 17600, 'ルクソールのサルマ': 15040, 'マリアム': 16400, '椅子をたたいた子ども': 17600, 'ユースフ': 15360, '船着き場を間違えた旅仲間': 16800, 'ルペ': 14960, 'イネス': 16800, 'ホイアンの宿の母': 14560, '雨合羽の母親': 16800, 'ヤクのチーズの店員': 15360, '写真家の夫': 14720, 'エトラの料理教室の案内人': 15200, 'ドリフト': 14800, 'ルペのいつもの配達員': 16640}
                expected_rate = regional_rates.get(speaker, 16000)
            if cue_version >= 11 and episode_id.startswith(('pe-', 'bo-', 'we-', 'ee-')):
                rates_r56 = {'レン': 16000, 'リナ': 16000, 'イネス': 16800, 'トマス': 16000, 'アダ': 15680, 'エレナ': 15680, 'ルシア': 16000, 'ミラ': 16480, 'ノラ': 16000, 'サン・ブラスの木彫職人': 16000, 'カストディアン': 15680, 'マーチャント': 16000, '控えを握った女性の旅人': 15680, 'ハル': 16000, 'カードを配った旅人': 15680, '同じ席番号の男性客': 16000, 'ウユニの取引責任者': 16000, 'マルゴ': 15680, 'エディン': 16000, '額縁師': 15680, '扉の前で待った助手': 16000, 'ウユニの宿主': 16000, 'ロンドンの相部屋の旅人A': 16000, 'プリズレンの元映写技師': 16000, '映画館建物の管理人': 16000, 'クスコのパン屋の女主人': 16000, 'クスコの野菜店主': 16000, '川辺の帯の売り手': 15680, 'クスコ空港窓口係': 16000, 'クスコ上映会の管理者': 16000, 'エルアルト空港係員': 16000, 'コパカバーナの食堂店員': 16000, 'ウユニの振替窓口係': 15680, 'ペルードを教える男': 16000, '塩原の地元案内人': 16000, 'ウユニの取引窓口係': 16000, '隣席でパンの写真を見せた旅人': 16000, '時計の女の子の同行者': 16000, '横断歩道の通行人': 16000, '絵の前の老人': 16000, 'シャルトルの延泊受付': 16000, '上段の新しい旅人': 15680, '家族・電話の声A': 16000, '見出し屋': 16000, 'ジョアン': 16000, 'アダの町の記録担当': 16000, 'ミラの世話になった家の息子': 16000, 'エルヴァ': 16000, 'クスコで機材を確認した会社担当者': 16000, '共用台所でパンを切る旅人': 16000, '食堂の見送りの人': 16000, 'クスコの延泊先の宿主': 16000, '木彫工房を知る観客': 16000, '木彫職人の娘': 16000, 'ラパス到着時の宿主': 16000, 'ロンドンの相部屋の旅人B': 16000, '家族・電話の声B': 16000, '家族・電話の声C': 16000, '湯沸かしをする宿の客': 16000, 'スープの店の店員': 16000, '青い鳥の前の学生': 16000, 'リスボンの宿の学生': 16000, '茶葉をくれた出発客': 16000, '湖畔の駅で降りた乗客': 16000, '湖畔の店の人': 16000, 'バスの隣席の乗客': 16000, 'プリズレンの道を教えた男': 16000, 'プリズレンの豆料理店の人': 16000, 'スコピエの洗濯かごの人': 16000, '空港の列でペンを貸した乗客': 16000, '夜渡り': 16000}
                expected_rate = rates_r56.get(speaker, 16000)
            if cue_version >= 12 and episode_id.startswith(('us-', 'sn-', 'ke-')):
                rates_r57 = {'レン': 16000, 'リナ': 16000, 'イネス': 16800, 'アワ': 16000, 'チャーリー': 16000, '正面屋': 15680, 'ムワナイディ': 16000, 'ビンタ': 15680, 'エリック': 16000, 'ファリダ': 15680, 'ハミシ': 15680, 'ソル': 16000, 'ダニ': 16000, 'レイラ': 15680, 'イドリサ': 16000, 'ブロンクスのレコード店主': 16000, 'イマニ': 16000, '中庭の厨房の持ち主': 16000, '紙の魚を選んだ娘': 15680, '島で椅子を貸した店主': 16480, '鍵括り': 16000, 'かばんを置いた老人': 16480, 'カウント': 16000, '八分のセットの撮影担当': 16000, '島の最前列の子': 15680, '大陸側の前席の子': 16480, '腕時計を気にする昼の客': 16000, '朝の屋台の店の人': 15680, '高架下のピザ店員': 16000, '箱の下を探す常連客': 16000, '盤を抱えた通行人': 15680, '仕事帰りのダンス客': 16000, 'イマニの旧友': 15680, 'ダニに鍵を届けた年配の男性': 16000, '水を取りに行った友人の相方': 16000, '二番から歌った女性': 16000, '大陸側の店から子を迎える女性': 15680, '魚を売る友人': 16000, '荷車の通り道を使う近所の人': 16000, '島の会場担当': 15680, '窓枠を管理する担当': 15680, '濡れた廊下で跳ねる子': 16000, '雨の中で椅子運びを待つ人': 16000, '島の最前列の子の母': 16000, '島の満席で待つ親': 16000, 'サン＝ルイの劇団撮影担当': 16000, '舞台枠を受け取る大工': 16000, 'サン＝ルイを出る車の運転手': 16000, 'カルダモンを量る店主': 16000, '茶屋で小包を受け取る店主': 16000, 'ピラウの看板に足を止めた客': 16000, 'ブロンクスへ乗り換える乗客': 16000, 'アダ': 16000, '向かいの寝台の旅人': 16000, '東京の盤の友人': 16000, '搭乗口の後ろの乗客': 16000, '洗濯ばさみを借りた旅人': 16000, 'チャーリーの船の仕事仲間': 16000, '返金を受けた客': 16000, 'ハミシの知人の屋根の持ち主': 16000, '夜渡り': 16000}
                expected_rate = rates_r57.get(speaker, 16000)
            if cue_version >= 13 and episode_id.startswith(('zf-', 'za-', 'mg-', 'br-', 'ar-', 'cl-', 'nz-')):
                rates_r58 = {'レン': 16000, 'リナ': 16000, 'イネス': 16800, 'ハル': 16000, 'カミラ': 16000, 'ブルーノ': 16000, '半券屋': 16000, 'エヴァ': 15680, 'テンダイ': 16000, 'アンドレ': 16000, 'ピラール': 16000, 'ナディア': 16000, 'ルシア': 16000, '参加者': 16000, '予報師': 15680, 'タンディ': 16000, '相方': 16000, 'ドーラ': 15680, '銀の輪ゴムの女性': 15680, 'ヴォラ': 15680, 'マヤ': 16000, '拍取り': 16000, 'ほつれた肩紐の新人旅人': 15680, '白抜き': 16000, 'トマス': 15680, '斜度屋': 16000, 'ノア': 16000, '祖母と星を見に来た子': 16000, '娘の歩く速さを考える父親': 15680, '娘に分数を教える運転手': 16000, '秒針師': 16000, '輪のそばで食べ物を勧める客': 16000, '輪を見学する子': 15680, '椅子のかかとが引っかかった女性': 15680, '工具箱の祝いを計画する男性': 15680, '赤い札の受付係': 15680, '三脚を抱えた明日発つ旅人': 15680, '説明会の受付担当': 16000, 'ユスフ': 16000, '宛名師': 16000, '栓抜きを九年持つ旅人': 16000, '木戸の男': 15680, '玉ねぎのエンパナーダを頼む姉': 16000, '看板を歩きながら試した人': 15680, 'バス運転手の母である妹': 15680, '退職する男性': 16480, '荷物の連れを探す男性': 15680, 'テカポの宿の受付': 16000, 'スープとパンの相部屋の客': 16000, '手が冷える写真の旅人': 16000, 'テカポのパン屋の仲間': 16000, '延泊先の宿の受付': 15680, '短い散策を尋ねる窓際の客': 15680, '傘の絵を描いた娘': 16000, '銀の輪ゴムの女性とパンを食べた旅人': 16000, 'テンダイの弟': 15680, '山の麓のパン店員': 16000, '地図を教えた坂の店主': 16000, 'アミーナ': 15680, 'ケープタウンの宿主': 16000, 'トヴォ': 16000, 'トヴォの配達先の店の人': 16000, '広場の荷車を見守る案内人': 15680, '三脚を預かった店の人': 16000, '要塞の名前を教えた人': 16000, '靴下を尋ねた同室の客': 16000, 'サルヴァドールの宿の人': 16000, 'アカラジェの女性売り手': 16000, '市場への道の通行人': 16000, '新聞売り': 15680, '卵の箱を運ぶ隣人': 16000, '昔の店を知る客': 15680, '看板の文字を読んだ女性': 15680, '夜の通りのパンの人': 16000, '赤い線を見上げた客': 16000, 'バルパライソの宿の人': 16000, '住人': 16000, '卵を出した坂の店主': 16000, '組番号を確かめる係': 16000, '親友': 15680, 'ポストをよけて蹴る客': 16000, '湖側の席を譲るバスの乗客': 16000, '濡れた靴の相部屋の客': 16000, '白い手袋の広告の質問客': 15680, '広告の破れから顔を出した子': 16000, '荷物の端を持った旅人': 16000, '鍋を貸した女性': 16000, '車輪を探した店員': 16000, 'クロスワードの新聞の店員': 16000, '乗合車の席を取る宿の人': 16000, '店の再開を尋ねた女性': 16000, '箱の絵を頼む隣人': 16000, '知っている道まで待った旅人': 16000, '黄色い影の広場の客': 16000, '頭を下げてほしいバスの乗客': 16000, '手袋を試す店の店員': 16000, '祖父に星を教わった客': 16000, '夜渡り': 16000}
                expected_rate = rates_r58.get(speaker, 16000)
            if cue_version >= 14 and episode_id.startswith(('au-', 'tw-', 'uz-', 'neva-', 'oman-', 'fr-', 'es-')):
                rates_r58_end = {'レン': 16000, 'リナ': 16000, 'イネス': 16800, 'ハル': 16000, 'ヴェーラ': 16000, 'リン': 15680, 'ナヴォ': 16000, 'スールのラシド': 15680, 'ネル': 16000, '空席卿': 16000, '無地屋': 16000, 'ミナ': 15680, 'ミハイル': 16000, 'クレール': 15680, '二針': 16000, '鍋の女性の息子': 15680, '表紙屋': 16000, '椅子の作り手': 15680, '赤ん坊を抱く観客': 16000, 'スールのサルマ': 16000, 'ネルの父': 16000, '八つの鍋の女性': 16000, 'メイ': 16000, 'ねぎを持つメイの旧友': 15680, 'パン屋': 15680, '仲間': 15680, '白帆侯': 16000, 'ブロークンヒルの上段の旅人': 16000, '通りすがり': 16000, '揚げパンを半分食べる同室の青年': 16000, '鹿港の宿の受付': 15680, '通りの客': 16000, '朝の店の人': 16000, '野菜売り': 16000, 'アレックス': 16000, '女の子': 16000, '母親': 15680, 'ネヴァの案内係': 15680, 'ネヴァの傘の客': 15680, 'ネヴァの男の子': 16000, 'ネヴァの果物売り': 15680, 'スールの隣室の客': 16000, 'スールの食堂の男': 16000, '娘をもつ見学者': 16000, 'スールの中央の見学者': 16000, 'ドールの店員': 16000, 'ドールの常連客': 16000, 'ドールの監督': 16000, '東京の鞄の客': 15680, '新聞の旅行広告を見せた男性': 16000, 'ネルの叔母': 15680, '新入り': 16000, '市場への道を教えた男性': 16000, '紙工房の案内人': 16000, '干し杏を量る売り手': 16000, 'サマルカンドの宿の受付': 16000, '試し紙を手帳に写した客': 16000, 'ネヴァの宿の人': 16000, 'ネヴァのパン屋': 16000, 'ネヴァの食堂の店員': 16000, 'スールの店主': 16000, 'スールの鉛筆の男': 16000, 'マルタ': 16000, 'オリオル': 16000, '夜渡り': 16000}
                expected_rate = rates_r58_end.get(speaker, 16000)
            require(row.get('cueRate') == expected_rate, f'{line_id}: placeholder rate')
        voice = row["voice"]
        require(voice in VOICES, f"{line_id}: unknown placeholder voice {voice!r}")
        require(
            voices.setdefault(speaker, voice) == voice,
            f"{line_id}: inconsistent placeholder voice for {speaker}",
        )
        if (cue_version >= 10 and episode_id.startswith(('vn-', 'np-', 'tr-', 'ma-', 'eg-', 'mx-'))) or (cue_version >= 11 and episode_id.startswith(('pe-', 'bo-', 'we-', 'ee-'))) or (cue_version >= 12 and episode_id.startswith(('us-', 'sn-', 'ke-'))) or (cue_version >= 13 and episode_id.startswith(('zf-', 'za-', 'mg-', 'br-', 'ar-', 'cl-', 'nz-'))) or (cue_version >= 14 and episode_id.startswith(('au-', 'tw-', 'uz-', 'neva-', 'oman-', 'fr-', 'es-'))):
            identity = 'レン' if speaker == '夜渡り' else speaker
            signature = (voice, row.get('cueRate'))
            if index > 1:
                require(previous_identity == identity or previous_signature != signature,
                        f"{line_id}: indistinguishable adjacent placeholder roles {previous_identity} / {identity}")
            previous_identity, previous_signature = identity, signature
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
