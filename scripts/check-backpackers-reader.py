"""From the repository root, serve the reader on localhost:8803 and run this file with Playwright.
BPC_CHROME optionally selects an installed Chromium executable.
BPC_READER_URL optionally selects a different local reader URL.
"""
import json
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def read_json(filename):
    return json.loads(Path(filename).read_text(encoding="utf-8"))


stats = read_json("rewrite/status.json")
data_module = Path("rewrite/data.mjs").read_text(encoding="utf-8")
episodes = json.loads(data_module.split("export default ", 1)[1].strip().removesuffix(";"))["episodes"]
episodes_by_id = {episode["id"]: episode for episode in episodes}
releases = read_json("editorial/rewrite/release-manifest.json")["episodes"]
studies = read_json("editorial/rewrite/costume-studies.json")["studies"]

root = os.environ.get("BPC_READER_URL", "http://127.0.0.1:8803/rewrite/")
chrome = os.environ.get("BPC_CHROME")
manga_ids = [episode["id"] for episode in episodes if releases.get(episode["id"], {}).get("manga")]
dedicated_panel_ids = {f"np-{number:02}" for number in range(1, 13)} | {"tr-01", "tr-02", "tr-03", "tr-04", "tr-05", "tr-06", "tr-07", "tr-08", "tr-09", "tr-10", "tr-11", "tr-12", "ma-01", "ma-02", "ma-03", "ma-04", "ma-06", "ma-07", "ma-10", "ma-11", "ma-12"}
expanded_ids = [f"{country}-{number:02}" for country in ("ar", "cl", "nz", "mx", "pe", "bo", "we", "ee", "us") for number in range(1, 13)]
assert len(manga_ids) == stats["drawnManga"]
expanded_ids += [f"kh-{number:02}" for number in range(8, 13)]
final_arc_ids = [e["id"] for e in episodes if e["countryId"] in {"au","tw","uz","neva","oman","fr","es"}]
assert len(final_arc_ids) == 42
expanded_ids += final_arc_ids + ["sg-01", "sg-02"]
expanded_ids += ["sg-04", "sg-05", "in-02", "in-03"]
expanded_ids += [f"{country}-{number:02}" for country in ("mg", "br") for number in range(1, 13)]
expanded_ids += ["sg-07", "sg-08", "in-04", "in-05"]
r42_countries = {"sn", "ke", "zf", "za"}
expanded_ids += [f"{country}-{number:02}" for country in sorted(r42_countries) for number in range(1, 13)]
assert len(expanded_ids) == len(set(expanded_ids)) == 237
expanded_set = set(expanded_ids)
assert expanded_set <= episodes_by_id.keys()
assert len(episodes_by_id) == len(episodes) == 332
chapter_minimums = {
    "mx": (9, 19), "pe": (9, 19), "bo": (9, 19), "sg": (5, 8),
    "we": (11, 22), "ee": (11, 22), "us": (11, 22), "sn": (8, 16), "ke": (8, 16), "zf": (8, 16), "za": (8, 16),
    "neva": (12, 26), "oman": (12, 26), "fr": (12, 26), "es": (12, 26),
    "mg": (8, 16), "br": (8, 16), "ar": (8, 16), "cl": (8, 16),
}

latest_studies = [studies[episode["id"]] for episode in episodes if episode["id"] in studies]
assert len(latest_studies) == 29
assert all(study["designRevision"] == "runway-20261227" for study in latest_studies)
archived_studies = [old for study in latest_studies for old in study.get("previousVersions", [])]


def original_link(page, episode_id):
    country_id = episodes_by_id[episode_id]["countryId"]
    return page.locator(f'.view-controls a[href="../journeys/{country_id}/{episode_id}/"]')


def open_episode(page, episode_id):
    page.goto(root + "#" + episode_id, wait_until="domcontentloaded")
    expect(original_link(page, episode_id)).to_be_visible()
    expect(page.locator(".episode-heading h1")).to_have_text(episodes_by_id[episode_id]["title"])


def check_layout(page, label):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"Overflow: {label}"


def follow_episode_link(page, link, target):
    link.click()
    expect(original_link(page, target)).to_be_visible()
    assert page.url == root + "#" + target


def decode_images(images):
    return images.evaluate_all(r"""async (images) => {
      const results = [];
      for (const image of images) {
        image.loading = 'eager';
        await image.decode();
        results.push([
            'rewrite/' + image.getAttribute('src').replace(/^\.\//, ''),
            image.naturalWidth,
            image.naturalHeight,
            image.alt,
        ]);
      }
      return results;
    }""")


def asset_details(asset):
    return [asset["path"], asset["width"], asset["height"]]


def check_dialogue_and_navigation(page, episode_id):
    current = episodes_by_id[episode_id]
    actual = page.locator(".scenes > .scene").evaluate_all("""(scenes) => scenes.map((scene) => ({
        text: scene.querySelector('.scene-narration')?.textContent,
        lines: Array.from(scene.querySelectorAll('.dialogue'), (line) => ({
            speaker: line.querySelector('.speaker')?.textContent,
            en: line.querySelector('p[lang="en"]')?.textContent,
            ja: line.querySelector('p[lang="ja"].translation')?.textContent,
        })),
    }))""")
    assert actual == current["scenes"], f"Scene or bilingual dialogue mismatch: {episode_id}"
    if current["countryId"] in r42_countries | {"mg", "br", "ar", "cl"}:
        narration_length = sum(len(scene["text"].encode("utf-16-le")) // 2 for scene in actual)
        assert narration_length >= 740, f"Expanded narration length: {episode_id}"
    expect(page.locator(".translation").first).to_be_visible()

    index = current["number"] - 1
    neighbors = episodes[max(index - 1, 0):index] + episodes[index + 1:index + 2]
    links = page.locator(".prev-next a")
    assert links.evaluate_all("(links) => links.map((link) => link.getAttribute('href'))") == [
        "#" + neighbor["id"] for neighbor in neighbors
    ], episode_id


def check_translation_toggle(page):
    page.evaluate("""() => {window.originalSave = Storage.prototype.setItem; Storage.prototype.setItem=()=>{throw new Error("blocked")}}""")
    toggle = page.locator("#translation")
    toggle.click()
    expect(toggle).to_have_attribute("aria-pressed", "false")
    expect(page.locator("#read-message")).to_contain_text("和訳の設定はこのブラウザでは保存できません")
    page.evaluate("() => { Storage.prototype.setItem=window.originalSave;delete window.originalSave }")
    expect(page.locator(".translation:visible")).to_have_count(0)
    expect(page.locator('.dialogue p[lang="en"]').first).to_be_visible()
    toggle.click()
    expect(toggle).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#read-message")).not_to_contain_text("保存できません")
    expect(page.locator(".translation").first).to_be_visible()


def check_filters(page):
    page.goto(root, wait_until="domcontentloaded")
    expect(page.locator("#search")).to_be_visible()
    filters = {
        "script": {e["id"] for e in episodes if e["status"] == "script" and "art" not in e and not e["media"]["audio"]},
        "manga": {e["id"] for e in episodes if e["media"]["manga"]},
        "recheck": {e["id"] for e in episodes if e.get("artReview", {}).get("status") == "recheck"},
        "audio": {e["id"] for e in episodes if e["media"]["audio"]},
        "complete": {e["id"] for e in episodes if e["media"]["published"]},
        "outline": {e["id"] for e in episodes if e["status"] == "outline"},
        "all": set(episodes_by_id),
    }
    assert page.locator('[name="stage"]').count() == sum(
        bool(ids) or stage == "script" for stage, ids in filters.items()
    )
    for stage, ids in filters.items():
        if not ids and stage != "script":
            continue
        page.locator(f'[name="stage"][value="{stage}"]').check()
        expect(page.get_by_role("status")).to_have_text(f"{len(ids)}話")
        links = page.locator(".episodes a")
        expect(links).to_have_count(len(ids))
        assert set(links.evaluate_all("links => links.map(link => link.hash.slice(1))")) == ids, stage
    page.locator("#search").fill("nz-12")
    expect(page.locator("#matches")).to_have_text("1話")
    expect(page.locator(".episodes a")).to_have_attribute("href", "#nz-12")
    for query, target in [("116", episodes[115]["id"]), ("第１１６話", episodes[115]["id"]),
                          ("エジプト 1", "eg-01"), ("エジプト編第１話", "eg-01"), ("ＥＧ-０１", "eg-01")]:
        page.locator("#search").fill(query)
        expect(page.locator("#matches")).to_have_text("1話")
        expect(page.locator(".episodes a")).to_have_attribute("href", "#" + target)
    page.locator("#search").fill("エジプト coffee")
    expected = {e["id"] for e in episodes if e["countryId"] == "eg" and "coffee" in json.dumps(e, ensure_ascii=False).lower()}
    assert set(page.locator(".episodes a").evaluate_all("links => links.map(link => link.hash.slice(1))")) == expected
    page.locator("#search").fill("第999話")
    expect(page.locator("#matches")).to_have_text("0話")
    page.locator("#search").fill("")


def check_manga(page, episode_id):
    release = releases[episode_id]
    manga = release["manga"]
    open_episode(page, episode_id)
    check_dialogue_and_navigation(page, episode_id)

    scenes = page.locator(".scene").evaluate_all("""(scenes) => scenes.map(
        (scene) => scene.querySelectorAll('.art-panel img').length
    )""")
    assert scenes == [len(scene) for scene in manga["scenes"]], episode_id
    if episode_id in dedicated_panel_ids:
        assert scenes == [1] * len(episodes_by_id[episode_id]["scenes"]), episode_id
    alts = [panel["alt"] for scene in manga["scenes"] for panel in scene]
    expected = [asset_details(asset) + [alt] for asset, alt in zip(manga["assets"], alts, strict=True)]
    assert decode_images(page.locator(".art-panel img")) == expected, f"Panel mismatch: {episode_id}"
    buttons = page.get_by_role("button", name="コマを拡大。", exact=False)
    assert buttons.evaluate_all("""buttons => buttons.map(button => [
        button.getAttribute('aria-haspopup'), button.getAttribute('aria-label')
    ])""") == [["dialog", f"第{index}コマを拡大。{alt}"] for index, alt in enumerate(alts, start=1)], episode_id
    expect(page.locator("audio")).to_have_count(len(release.get("audio", {}).get("assets", [])))

    toggle = page.locator("#proof-toggle")
    expect(toggle).to_have_attribute("aria-pressed", "true")
    toggle.click()
    expect(toggle).to_have_attribute("aria-pressed", "false")
    expect(page.locator(".art-panels:visible")).to_have_count(0)
    toggle.click()
    expect(toggle).to_have_attribute("aria-pressed", "true")
    expect(page.locator(".art-panels:visible")).to_have_count(len(manga["scenes"]))
    check_translation_toggle(page)
    check_layout(page, episode_id)
    return len(expected)


def check_reading_progress(page):
    episode_id = "nz-12"
    open_episode(page, episode_id)
    public_records = {"bpc:v1:read-episodes": '["nz-12"]', "bpc:v1:saved-phrases": '["example-phrase"]'}
    page.evaluate("(records) => Object.entries(records).forEach(([key, value]) => localStorage.setItem(key, value))", public_records)
    page.reload(wait_until="domcontentloaded")
    toggle = page.locator("#read-toggle")
    expect(toggle).to_have_attribute("aria-pressed", "false")
    toggle.click()
    page.locator("#translation").click()
    page.reload(wait_until="domcontentloaded")
    expect(toggle).to_have_attribute("aria-pressed", "true")
    expect(page.get_by_role("status")).to_have_text(f"読了 1 / {stats['script']} 話")
    expect(page.locator("#translation")).to_have_attribute("aria-pressed", "false")
    expect(page.locator(".translation:visible")).to_have_count(0)
    page.locator("#translation").click()

    follow_episode_link(page, page.locator(".prev-next a").first, "nz-11")
    follow_episode_link(page, page.locator(".prev-next a").last, episode_id)
    expect(toggle).to_have_attribute("aria-pressed", "true")
    page.locator(".return-link a").click()
    expect(page.locator(".progress-summary progress")).to_have_attribute("value", "1")
    expect(page.locator(f'.episodes a[href="#{episode_id}"] .read-mark')).to_have_text("読了")
    unread = page.locator("#unread-only")
    unread.check()
    expect(page.locator("#matches")).to_have_text(f"{stats['script'] - 1}話")
    expect(page.locator(f'.episodes a[href="#{episode_id}"]')).to_have_count(0)
    page.locator("#search").fill(episode_id)
    expect(page.locator("#matches")).to_have_text("0話")
    unread.uncheck()
    expect(page.locator("#matches")).to_have_text("1話")
    page.locator("#search").fill("")
    follow_episode_link(page, page.locator(".resume-link"), episode_id)
    toggle.click()
    expect(toggle).to_have_attribute("aria-pressed", "false")
    expect(page.get_by_role("status")).to_have_text(f"読了 0 / {stats['script']} 話")
    assert page.evaluate("(keys) => keys.map(key => localStorage.getItem(key))", list(public_records)) == list(public_records.values())


def check_panel_viewer(page, touch):
    episode_id = manga_ids[0]
    open_episode(page, episode_id)
    panels = page.locator(".panel-open")
    panel_count = panels.count()
    assert panel_count > 2
    dialog = page.get_by_role("dialog", name="漫画のコマ")
    previous = dialog.get_by_role("button", name="前のコマ")
    following = dialog.get_by_role("button", name="次のコマ")
    close = dialog.get_by_role("button", name="閉じる")
    zoom = dialog.get_by_role("button", name="拡大")
    viewport = dialog.get_by_role("region", name="コマの画像")
    announcement = dialog.locator("#panel-viewer-status")
    status = announcement.locator(".panel-position")
    progress = page.evaluate("localStorage.getItem('bpc.rewrite.reader.v1')")

    panels.first.scroll_into_view_if_needed()
    scroll_before = page.evaluate("scrollY")
    if touch:
        panels.first.tap()
    else:
        panels.first.press("Enter")
    expect(dialog).to_be_visible()
    expect(close).to_be_focused()
    expect(previous).to_have_attribute("aria-disabled", "true")
    expect(status).to_have_text(f"1 / {panel_count} コマ")
    expect(announcement).to_have_attribute("role", "status")
    expect(announcement).to_have_attribute("aria-atomic", "true")
    if touch:
        following.tap()
    else:
        page.keyboard.press("ArrowLeft")
        expect(status).to_have_text(f"1 / {panel_count} コマ")
        page.keyboard.press("ArrowRight")
    expect(status).to_have_text(f"2 / {panel_count} コマ")
    second_description = panels.nth(1).locator("img").get_attribute("alt")
    expect(announcement).to_have_text(f"2 / {panel_count} コマ {second_description}")
    expect(dialog).to_have_accessible_description(f"2 / {panel_count} コマ {second_description}")
    if not touch:
        expect(close).to_be_focused()
    for attribute in ("src", "alt"):
        expect(viewport.locator("img")).to_have_attribute(attribute, panels.nth(1).locator("img").get_attribute(attribute))
    if touch:
        zoom.tap()
    else:
        zoom.press("Space")
    expect(zoom).to_have_attribute("aria-pressed", "true")
    assert viewport.evaluate("area => area.scrollWidth > area.clientWidth")
    check_layout(page, "zoomed panel")
    viewport.focus()
    for key in ("End", "Home"):
        page.keyboard.press(key)
        expect(status).to_have_text(f"2 / {panel_count} コマ")
        expect(zoom).to_have_attribute("aria-pressed", "true")
        if viewport.evaluate("area => area.scrollHeight > area.clientHeight"):
            page.wait_for_function(
                """end => {const a=document.querySelector('.panel-viewport');
                return end ? a.scrollTop + a.clientHeight >= a.scrollHeight - 1 : a.scrollTop <= 1}""",
                arg=key == "End", timeout=5000
            )
    if touch:
        close.tap()
    else:
        for _ in range(8):
            page.keyboard.press("Tab")
            assert dialog.evaluate("element => element.contains(document.activeElement)")
        page.keyboard.press("Escape")
    expect(dialog).to_be_hidden()
    expect(panels.first).to_be_focused()
    assert page.evaluate("scrollY") == scroll_before
    assert page.url == root + "#" + episode_id
    assert page.evaluate("localStorage.getItem('bpc.rewrite.reader.v1')") == progress

    # A delayed close event must not undo a new keyboard selection.
    panels.last.focus()
    page.locator('dialog').evaluate("d => d.dispatchEvent(new Event('close'))")
    expect(panels.last).to_be_focused()
    page.keyboard.press("Space")
    expect(status).to_have_text(f"{panel_count} / {panel_count} コマ")
    expect(zoom).to_have_attribute("aria-pressed", "false")
    expect(following).to_have_attribute("aria-disabled", "true")
    page.keyboard.press("ArrowRight")
    expect(status).to_have_text(f"{panel_count} / {panel_count} コマ")
    page.keyboard.press("ArrowLeft")
    expect(status).to_have_text(f"{panel_count - 1} / {panel_count} コマ")
    page.keyboard.press("Home")
    expect(status).to_have_text(f"1 / {panel_count} コマ")
    page.keyboard.press("End")
    expect(status).to_have_text(f"{panel_count} / {panel_count} コマ")
    page.evaluate("location.hash = 'mx-05'")
    expect(dialog).to_have_count(0)
    expect(page.get_by_role("heading", level=1)).to_be_focused()
    page.go_back()
    expect(dialog).to_be_hidden()
    expect(original_link(page, episode_id)).to_be_visible()


def check_panel_loading(page):
    open_episode(page, manga_ids[0])
    panels = page.locator(".panel-open")
    dialog = page.get_by_role("dialog", name="漫画のコマ")
    viewport = dialog.get_by_role("region", name="コマの画像")
    message = viewport.get_by_role("status")
    retry = viewport.get_by_role("button", name="再試行")
    image = viewport.locator("img")
    page.evaluate("""() => {
        const prototype = HTMLImageElement.prototype;
        const decode = prototype.decode;
        const pending = [];
        window.panelDecodes = pending;
        window.restorePanelDecode = () => { prototype.decode = decode; };
        prototype.decode = function () {
            return new Promise((resolve, reject) => {
                pending.push({
                    succeed: () => decode.call(this).then(resolve, reject),
                    fail: () => reject(new Error("Simulated panel decode failure")),
                });
            });
        };
    }""")

    try:
        panels.first.press("Enter")
        expect(message).to_have_text("コマの画像を読み込み中…")
        expect(image).to_have_count(0)
        page.keyboard.press("ArrowRight")
        page.keyboard.press("ArrowLeft")
        page.evaluate("async () => { await window.panelDecodes[0].succeed(); window.panelDecodes[1].fail(); }")
        expect(message).to_have_text("コマの画像を読み込み中…")
        expect(image).to_have_count(0)
        expect(retry).to_be_hidden()

        page.evaluate("window.panelDecodes[2].fail()")
        expect(message).to_have_text("コマの画像を読み込めませんでした。")
        expect(retry).to_be_visible()
        retry.press("Enter")
        expect(viewport).to_be_focused()
        expect(message).to_have_text("コマの画像を読み込み中…")
        page.evaluate("window.panelDecodes[3].succeed()")
        expect(image).to_have_attribute("src", panels.first.locator("img").get_attribute("src"))
        expect(message).to_be_hidden()

        page.keyboard.press("ArrowRight")
        page.keyboard.press("Escape")
        expect(panels.first).to_be_focused()
        panels.nth(2).press("Enter")
        page.evaluate("window.panelDecodes[4].succeed()")
        expect(message).to_have_text("コマの画像を読み込み中…")
        expect(image).to_have_count(0)
        page.evaluate("window.panelDecodes[5].succeed()")
        expect(image).to_have_attribute("src", panels.nth(2).locator("img").get_attribute("src"))
        page.keyboard.press("Escape")
    finally:
        page.evaluate("window.restorePanelDecode()")


def check_keyboard_navigation(page):
    page.goto(root, wait_until="domcontentloaded")
    page.keyboard.press("Tab")
    skip = page.get_by_role("link", name="本文へ")
    expect(skip).to_be_focused()
    skip.press("Enter")
    expect(page.locator("#main")).to_be_focused()
    assert page.url == root

    search = page.get_by_role("searchbox")
    search.fill("mx-05")
    expect(page.get_by_role("status")).to_have_text("1話")
    page.keyboard.press("Tab")
    # Move past the filter group, unread checkbox and region summary.
    page.keyboard.press("Tab")
    page.keyboard.press("Tab")
    page.keyboard.press("Tab")
    result = page.locator('.episodes a[href="#mx-05"]')
    expect(result).to_be_focused()
    page.keyboard.press("Enter")
    expect(page.get_by_role("heading", level=1)).to_be_focused()

    toggle = page.get_by_role("button", name="和訳", exact=True)
    toggle.focus()
    page.keyboard.press("Space")
    expect(toggle).to_be_focused()
    expect(toggle).to_have_attribute("aria-pressed", "false")
    expect(page.locator(".translation:visible")).to_have_count(0)
    page.keyboard.press("Space")
    expect(toggle).to_have_attribute("aria-pressed", "true")

    page.go_back()
    expect(result).to_be_focused()
    expect(search).to_have_value("mx-05")
    assert page.url == root
    page.go_forward()
    expect(page.get_by_role("heading", level=1)).to_be_focused()
    assert page.url == root + "#mx-05"

    page.locator(".prev-next a").last.press("Enter")
    expect(page.get_by_role("heading", level=1)).to_be_focused()
    assert page.url == root + "#mx-06"
    page.locator(".return-link a").press("Enter")
    expect(page.get_by_role("heading", level=1)).to_be_focused()
    expect(search).to_have_value("mx-05")
    assert page.url == root
    page.go_back()
    expect(page.get_by_role("heading", level=1)).to_be_focused()
    assert page.url == root + "#mx-06"


def check_costumes(page):
    page.goto(root + "costumes.html", wait_until="domcontentloaded")
    page.keyboard.press("Tab")
    expect(page.get_by_role("link", name="本文へ")).to_be_focused()
    page.keyboard.press("Enter")
    expect(page.locator("#main")).to_be_focused()
    latest = page.locator(".study-gallery > .study-grid img")
    archive = page.locator(".study-archive img")
    expect(latest).to_have_count(29)
    expect(archive).to_have_count(len(archived_studies))
    if archived_studies:
        expect(archive.first).to_be_hidden()
        page.locator(".study-archive > summary").click()
        expect(archive.first).to_be_visible()

    for images, expected in [(latest, latest_studies), (archive, archived_studies)]:
        actual = decode_images(images)
        assert [image[:3] for image in actual] == [asset_details(study) for study in expected]
        assert all(study["name"] in image[3] for image, study in zip(actual, expected, strict=True))
    check_layout(page, "costumes")
    assert page.locator(".study-gallery > .study-grid").evaluate(
        "(grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length"
    ) == (1 if page.viewport_size["width"] <= 650 else 2)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        headless=True,
        executable_path=chrome,
        args=["--disable-dev-shm-usage", "--disable-gpu", "--renderer-process-limit=2"],
    )
    for width in (390, 1280):
        page = browser.new_page(viewport={"width": width, "height": 844}, has_touch=width == 390)
        page.set_default_timeout(90000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        check_filters(page)
        check_layout(page, "contents")
        # A fresh browser context keeps production bookmarks out of this local check.
        # Close the decoded bitmaps between groups. A single reader tab retaining
        # every full-size panel can exhaust the renderer on small CI machines.
        panels = 0
        for episode_id in manga_ids:
            batch = browser.new_page(viewport={"width": width, "height": 844}, has_touch=width == 390)
            batch.set_default_timeout(90000)
            batch.on("pageerror", lambda error: errors.append(str(error)))
            try:
                panels += check_manga(batch, episode_id)
            finally:
                batch.close()
        assert panels == sum(len(releases[episode_id]["manga"]["assets"]) for episode_id in manga_ids)
        # All 31 regions, including the shorter scripts that predate expansion.
        # Release decoded images retained by Chromium during the full sequential pass.
        # Keep the final tab alive for the progress and browser history tests.
        for index, episode_id in enumerate(episodes_by_id):
            if index and (index % 48 == 0 or (episode_id in manga_ids and index % 8 == 0)):
                page.close()
                page = browser.new_page(viewport={"width": width, "height": 844}, has_touch=width == 390)
                page.set_default_timeout(90000)
                page.on("pageerror", lambda error: errors.append(str(error)))
            open_episode(page, episode_id)
            region = episodes_by_id[episode_id]["countryId"]
            min_scenes, min_dialogue = chapter_minimums.get(region, (7, 12)) if episode_id in expanded_set else (1, 1)
            if region in {"nz"} or episode_id in {"sg-07", "sg-08", "in-04", "in-05"}:
                min_scenes, min_dialogue = 8, 15
            assert page.locator(".scene").count() >= min_scenes, episode_id
            assert page.locator(".dialogue").count() >= min_dialogue, episode_id
            check_dialogue_and_navigation(page, episode_id)
            check_layout(page, episode_id)
        check_reading_progress(page)
        check_keyboard_navigation(page)
        check_panel_viewer(page, touch=width == 390)
        check_panel_loading(page)
        check_costumes(page)
        assert not errors, errors
        print(
            f"{width}px: {len(manga_ids)} manga / {panels} decoded panels, "
            f"{len(episodes_by_id)} bilingual scripts, 29 costume studies / {len(archived_studies)} archived, "
            "filters, translations, reading progress, panel viewer, keyboard and history navigation, and layout"
        )
        page.close()
    browser.close()
