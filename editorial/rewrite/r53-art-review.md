# R53 原画・本文・人物照合の記録

候補のファイル名は今回の作業領域で実際に開いた識別子。本番パスではない。未採用候補を公開しない。次回存在を再確認し、取得できない場合は下記の場面仕様から版別に再生成する。途中の判定は後段の更新で上書きされる。最終合格はma-04およびsg-01〜03の更新版のみ。

---

# 第1〜24話の修正箇所と原画の照合

承認済みの現行版から、変更場面を含む17コマを1536×1024の原寸で開き、画像ごとにファイルのSHA-256と台帳の一致を確認した。候補は7話10行。地の文3行、対訳7行のうち英語の変更4行。新たな台詞の追加、話者や場面の入れ替えはない。吹き出しや地の文の焼き込みはなく、対訳と絵の食い違いもない。ここで確認した範囲は変更場面と関連コマに限る。

|話・現行版|原寸で確認したコマ|採用の理由|
|---|---|---|
|sg-08 v3|5、6、7|レンが手を差し出し、自転車を背にしたファリドが腕を組む。仲間二人が彼を知っているため、自分で声をかける。自転車を押す後ろ姿を見送り、座って話す二人。誰の名前が紙に残ったかは第10話まで明かさず、誰が運んだかを問う。第7コマの既存代替文は「記録を確認したい」と意図を推定している。絵の説明には「夕方、柱のそばに腰を下ろし、レンに手のひらを向けて話すリナ。」がより正確。|
|sg-12 v3|8|隣席に茶のザック。レンは絵葉書を見て口を閉じて微笑む。声として聞こえるのはノック。写真面が見え、台詞の文字は見えない。席を空ける直前の絵。|
|th-04 v1|6、7|旅人が皿を貸してから、食卓でマイがノックに話す。パットはこの場にいない。紹介相手を名前で受けて、本人に直接尋ねたいという意図を保つ。|
|th-05 v1|5|模型と閉じた冊子がある作業台で、ラットがパットに手を差し出す。ほかの作業員に話を聞きに行くのはこの後。呼びかけの相手と同行者が分かる訳にする。|
|th-06 v1|1、2、3、5|空いた丸椅子を示すレンと湯気の上がる鉢を指す船員。Go ahead. が着席を受け入れる動作に一致。第2コマは頭巾の船員、第3コマは地図を指す白髪の男性、第5コマは帽子の船員。声の本配役では別々に扱う。|
|th-08 v1|6、7、8|川辺で通話。宿でも電話を耳に当て、反対の手に楔形の木片を持つ。最後は電話も木片も卓上。初案の終話後に指で鳴らす描写を外した。宿まで話し続けた二人が、切る間際に交わした言葉を思い出す。|
|th-10 v1|3、4、7|白い袖口が一枚の控えに伸びる場面から、二枚の控えを比べる場面へ。ラットと船員は別々の箱を指す。荷札の線は台詞でも判読できる宛先でもない。二箱が届いたと確認する英語と、待つ人へ届けたいという和訳に一致。|

early-final.patch が採用候補。early-text.patch は旧案。正本、台帳、画材は未変更。判定は上記原稿差分の範囲で既存絵を継続使用できるというもの。音声の再生成・検品、公開判定は含まない。

---

# 第25〜48話　改稿と原画の再照合

24話190場面443対訳。第25、26、30、31、33、41、42、46話に絞り、現行版の関連16コマを1536×1024の原寸で開いて確認した。全てv1、ファイルのSHA-256は台帳と一致。mid-final.patch の変更は地の文9行、対訳7行、うち英語3行。吹き出しや台詞の焼き込みなし。変更した場面の全対応画像を mid-scope.json に含めた。役名、話者順、場面数は変えず、正本は未変更。

|話|原寸照合コマ|絵と本文の対応|
|---|---|---|
|kh-01|4、5、6、7|映像の果物屋は笑っていて、子どもが実を拾う。カメラの前でこの笑顔になるまで通った撮影者をレイが語る。空欄を指すレイの前の茶にはまだ湯気が立つ。試写用カードには三本の白い帯。最初に気づいた撮影者のほかにも二人いる。th-10第7コマは別々の箱を示す二枚の控えなので、青い箱一つの控え二枚という回想を修正。|
|kh-02|5|チェンダとレンが帳面を開いた受付の男性に頼む。同室のベッド二台と誤解されないよう、各自一部屋を求める短い会話に整理。|
|kh-06|6、7|椅子を運ぶのは中庭。レンとチェンダは一脚を二人で、隣の人は片手で持っている。借りるのは椅子、支払うのは運び賃。座席の背が一つずつ違い、まだ何も映っていない壁を照らす。後ろの席から市場の子が拾う果物まで見えるか、レンの関心を最初の試写の場面へ戻す。|
|kh-07|1、2、7|軒下の畳んだ椅子と、雨の中で倒れた木の椅子を区別。最後に電話を耳に戻す男性と、水滴を拭くレンの手。相手に食堂の音を届けるために向けるのはマイク。第10話のきしむ椅子の会話に続く。|
|kh-09|5|箱のふたにあるのは四角い古い紙片。第1話の白帯と第4話の申込書のＶ字を区別し、pattern を「模様」とした訳を、レンが別々の手掛かりを結びつけすぎる意味に修正。|
|in-05|4|ケーブルを差し出すユスフの手首に時計が見える。「針が聞こえる」を、店の時計の音だとレンが早合点する会話に。続く腕時計の返しを保つ。|
|in-06|2、5|金属のコップを抱えたレンの後ろで姉妹が話す。針仕事の腕前を尋ねる冗談を短くし、緑の鞄を掲げる姉が待っていたのは、妹が鞄について聞くことだと明確にした。|
|in-10|4、6|階段前で白髪の女性が振り返る場面は変更不要。第6コマでレンとラヴィが低い姿勢で離れた青年を見ている。交代を申し出る青年は、席を空けて待つ人がいると伝える。次のナイナの朝四時からの席の話につなげた。|

出典を要する新しい地名や制度の追加はない。kh-01の名前を出すかどうかは本人の確認前、kh-09のラベルは組織の証拠にしない。全コマや音声の再検品を意味しない。

---

# 第1〜3話　原寸再点検

対象は release-manifest.json 掲載の sg-01-manga-v6、sg-02-manga-v5、sg-03-manga-v5。各 panel-01〜08 の WebP を1枚ずつ開いた。全24枚が1536×1024、台帳のSHA-256と一致。画像内に台詞・和訳なし。以下は既存絵の点検結果。正本の承認記録や画像は変更していない。

## 作画の連続性で保留する3箇所

- 第1話 3→4。隣の眼鏡の男性が器を持つ左手首には黒文字盤の銀時計。次のコマでは手前の右手首に白文字盤の銀時計。手を組んでいるため左手首は隠れる。4の手前の時計を消すと、片腕にだけ時計をした状態を保てる。
- 第2話 2〜4→5。ノアは案内表示を指す左手、地図を指す左手、頬杖をつく左手に黒いバンド。5で手を振る左手首にはバンドがない。5の左手首に黒いバンドを戻す。
- 第3話 6→7。後列の巻き毛の男性は、薄茶の半袖Tシャツに紺の丸首。7の左端で襟のある袖まくりのシャツと柄物のスカーフに変わる。7を6の服装に合わせる。さらに6でレンのパーカが前開きからかぶりに変わり、7でまた前開きになる。6にも前中心のファスナーを通す。

## 24枚の照合記録

|コマ|第1話|第2話|第3話|
|---|---|---|---|
|1|工房の鍵束を渡す直前。右下は卓上の部品箱。|レンと駅員が路線図を指す。図には駅名の記載なし。|予約の携帯を見せ、アミルが棚を案内。画面に二次元コード風の模様あり。|
|2|マヤがメニューを広げる。トーストの写真には器なし。青い襟はスプールの右肩。|ノアが左手で表示を指す。二人の肩紐と角形の留め具。|扉の開いた棚にザックを置く。雨具を戻した後として読める。|
|3|レンはザックを背負う。小鉢に卵が二つあるのは隣卓。|ノアとレンがホームで地図を見る。|ザックはなく、店先の花・青い壺・獅子が見える。|
|4|椅子にザック、トーストから黄身が垂れる。上記の時計に注意。|膝にザックが一つずつ。|ソファでリナが建物の写真を広げる。獅子や肘の写った写真はまだ見えない。左腕に銀時計。|
|5|レンの肩紐が戻り、マヤがカップを出す。|ドアが開いたままノアが手を振る。レンの両手に携帯は見えない。|右手に会食の写真、左手を広げる。時計は左のまま。卓上にはカメラと二客のカップ。|
|6|欠け輪と琥珀の駒。銀のケースは襟の切れ目からではなく、画面右奥に見える。|縦どいの口から排水溝へ流れる水。|レン・リナ・アミル、後ろに帽子の女性と巻き毛の男性。リナのカメラは腰、時計は左腕。|
|7|器を持ってひとさじを口元へ。卵の粒は4より固く見えるが料理の変更とは断定しない。|案内図と青い標識、通行人が方向を示す。|同じ五人の丸卓。長卓の記述と不一致。リナの時計は左。|
|8|マヤが手を差し伸べ、レンが背負ったまま振り向く。|地図の赤い丸、黒い軸の筆記具。コーヒーとトースト。|上段に本人とザック。下段は空だが、ほかの二段ベッドもある。|

## 地の文の対応

sg01-03-prose.patch が初期3話の追加候補。3話計8行、台詞・和訳・発話役・段落数は不変。第1話でメニューを広げる人と卵が来る順を明確にし、ケースの見える位置を合わせた。第2話は手を振ってから携帯を出す順に整え、雨どいと赤い丸を拾った。第3話は外観写真の後に獅子の一枚が加わり、丸卓で二皿目に箸が伸びない理由をレンの肘に置いた。肘は初対面の写真のやり取りを受ける演出案。いずれも変更後の文と絵は同じ場面内で成立する。作画上の保留事項は別途残る。

---

# 第1〜3話　修正画像の照合

初回点検は sg01-03-review.md。採用候補のパスは select-sg.json。修正候補は原寸PNGを既刊の該当コマおよび前後と照合した。判定は物語の動作、登場人物の識別、持ち物の位置、衣装の連続性に関するもの。

## sg-01 第4コマ　採用可

第3コマで器を持つ左手に黒文字盤の時計。第4コマの新候補では手前の右腕から白文字盤の時計が消え、左手首は組んだ手の陰に入る。眼鏡の隣客の姿勢と笑顔、中央のマヤと布巾、右のレンがつまむトーストと黄身、椅子のザックを維持。第5コマでマヤがコーヒーを出す場面に続く。画中に台詞なし。

## sg-03 第6・7コマ　採用可

第6コマでレンの濃紺パーカに前中心のファスナーが入り、第5コマの宿、第7コマの食卓、第8コマの上段ベッドと同じ前開き。屋外では胸まで閉め、食卓では開けている。第6コマのフードの紐は目立たなくなった。後列の巻き毛男性は、第7コマ左端でも紺の丸首を配した薄茶の半袖で、右手首のバンドを維持。柄スカーフが消えた。リナの左腕の時計と橙色のシャツ、道中のカメラ、アミルの緑のシャツ、帽子の女性、丸卓を囲む五人を確認。画中に台詞なし。

## sg-02 第5コマ　採用可

第2〜4コマでノアが表示や地図を指し、頬杖をついた左手の黒いバンドが、手を振る左手にも戻った。指は5本、反対の手首は素のまま。赤茶のシャツ、巻き毛、ザックを維持。ドアが開き、レンの手に携帯がない段階。手を振る姿を見てから携帯を出す地の文に合う。次は雨の駅前でレン一人。画中に台詞なし。

---

# R53 independent QA — ma04 / ma05

Overall HOLD for both episodes. Exact script checked in editorial/rewrite/08-ma.txt. R52 source paths below are under generated_images/exec-<ID>.png. The five prioritized 04-04, 04-09, 05-03/04/05 originals plus 05-06, 05-08, 05-11 were independently opened at full resolution in R53; other preliminary selections below explicitly inherit the earlier original-image review in .r52/art-review-b.md, not an independent R53 certification. Do not treat these provisional selections as an episode-wide pass.

## Ma04
- 01 provisional select 2784e3f3-d717-4f60-8989-042965ed136e (R52 reviewed).
- 02 HOLD — no ma4-2 entry in .r52/generated.log. Need candidate showing mother demonstrating large carrot cuts, Ren chopping, three ledgers and the two older men's assigned glasses/bread; preserve mother's olive scarf and Rashid teal vest.
- 03 provisional select 287eb969-8dc1-4842-a999-e02d8a27f704 (R52 correction).
- 04 HOLD 882db9b6-d50e-4971-8665-b7a1c978205c — apprentice conspicuously in household background without script basis, and Ren retains pack during meal preparation. Correct to Rashid opening ledger for Idris, old star row and receiving stamp, no apprentice, no backpack.
- 05 provisional select 8b1f3ea3-3bd3-4030-9c3a-f9585e9040b3 (R52 correction).
- 06 provisional select 4c148120-e3fb-41c4-bc11-0c798cfd2dbc (R52 correction).
- 07 provisional select bfaac98c-302d-45d9-ad99-8ac599b53451 (R52 correction).
- 08 provisional select 1b465a09-5f58-46ed-93b2-bc32b4a32713 (R52 correction).
- 09 HOLD 897549c4-03a4-4b35-b192-7d2b8c73639f — washing and wrapped carrot read, but mother changes to red patterned scarf, Ren inexplicably wears his pack, and young apprentice/crowd appear in background. Preserve olive-scarf mother, Ren without pack, Yasmin drying, and family table continuity.
- 10 provisional select 9a0e3263-859b-4566-9bd9-f2c12659d2e1 (R52 reviewed).

## Ma05
- 01 provisional select b44b87ec-9277-4c65-93ca-c54c8abb6db3 (R52 reviewed).
- 02 provisional select 159777c8-3aff-4839-9b78-881e155dc3ed (R52 corrected mature gray-coated moldmaker and orange hip box).
- 03 HOLD 770f6260-d6f2-4d1f-bd26-aeb9bdd04436 — masked identity is exposed by unmistakable Ren face/hoodie. Moonlit nighttime breaks continuous late-afternoon accident; moldmaker/hip-box snag is absent, cart carries closed crate instead of sample. Use concealed Nightwalker, evening continuity, apprentice at wall and moldmaker catching box on strap.
- 04 HOLD ba8d9272-ee5f-4651-a8eb-67be193af6f0 — backpacked Ren appears prematurely; frame is empty and cart piled with textile rolls; sample should remain in frame except the single blue piece sliding at apprentice's feet. Show Idris passing frame to bald, white-moustached Rashid, Yasmin pointing out carrier's trapped foot.
- 05 HOLD ef18a75b-48c7-49ac-82a5-e1078cec774b — unmasked backpacked Ren visibly braces cart; carrier changes white turban to red fez between scenes. Conceal Nightwalker's identity, maintain carrier appearance and have shopkeeper brace cart while Idris assists carrier and apprentice stops roll with foot.
- 06 HOLD 5a033791-f7db-4509-8861-54b053a72863 — Ren appears before Nightwalker leaves; Rashid becomes a dark-haired man in glasses, moldmaker becomes flat-cap laborer, and the distinctive sample disappears from frame. Show recognizable Rashid with ledger and marked frame, established moldmaker with hip box, and shadowed Nightwalker beside apprentice. Preserve blue sample minus one piece.
- 07 provisional select c4886a5f-634b-400c-990e-8cbd4be0899c (R52 correction; Ren removed).
- 08 HOLD e79a2e39-f853-47e8-a4b7-54837f0b1a4c — Ren with backpack appears before Nightwalker departs in scene 09. Remove him; apprentice carries restored blue sample, Idris and Yasmin present, gray-coated moldmaker's orange hip box visible as he leaves.
- 09 HOLD — no ma5-9 entry in .r52/generated.log; need Nightwalker returning carrier's shoe and vanishing behind curtain before Ren emerges with backpack to meet bakery boy.
- 10 provisional select 7790483f-36de-4cf8-8738-ceaff9e60aea (R52 review; steaming tea contradicts cold tea, minor).
- 11 PASS scene-level fb717273-b76e-4b64-a623-2b710d7aebc2 — tea merchant returns change, muddy knee reads, Ren and Yasmin together. The background places Idris/apprentice near tea shop; incidental geography is not specified and should not be taken as an exact location guarantee.

Review state is limited to currently available R52 paths. New .r53 candidates require separate full-original inspection before selection; no latest-by-default approval.

## R53 second-pass originals (supersedes earlier provisional notes)

- ma4-01 PASS `generated_images/exec-2784e3f3-d717-4f60-8989-042965ed136e.png` — Ren cuts, mother indicates size, two men and books behind.
- ma4-03 PASS `generated_images/exec-287eb969-8dc1-4842-a999-e02d8a27f704.png` — mother hands carrot, Yasmin present, tagine closed; Idris touches lid before scene 07 but does not lift it.
- ma4-04 PASS new selection `generated_images/exec-71d473ae-1c13-487b-8b1e-13f68f5f6427.png` — two established men, three books, blank rows and red receiving marks, household setting. Several stamps instead of a single specified mark are a minor discrepancy. Prefer to 882db9b6.
- ma4-05 HOLD `generated_images/exec-8b1f3ea3-3bd3-4030-9c3a-f9585e9040b3.png` — coat, chair, timetable correct, but Ren wears backpack and room reads as tile shop. Repair household setting and remove backpack.
- ma4-06 HOLD `generated_images/exec-4c148120-e3fb-41c4-bc11-0c798cfd2dbc.png` — photo exchange and identity match, but Ren has backpack in continuous home visit. Remove pack.
- ma4-07 HOLD `generated_images/exec-bfaac98c-302d-45d9-ad99-8ac599b53451.png` — right people and action, but Ren wears backpack and liquid appears to fall from the raised books. Remove pack; droplets should originate at bread/tagine, not books.
- ma4-08 HOLD `generated_images/exec-1b465a09-5f58-46ed-93b2-bc32b4a32713.png` — plate and shelving correct, but backpack returns during same visit. Remove pack.
- ma4-10 PASS `generated_images/exec-9a0e3263-859b-4566-9bd9-f2c12659d2e1.png` — hostel cook, wrapped carrot and chair correctly depicted.
- ma5-01 PASS `generated_images/exec-b44b87ec-9277-4c65-93ca-c54c8abb6db3.png` — money, sample, Ren setting down pack, moldmaker identity and departing Yasmin readable.
- ma5-02 PASS `generated_images/exec-159777c8-3aff-4839-9b78-881e155dc3ed.png` — sample/cart, moldmaker, apprentice and carrier legible and continuous.
- ma5-07 PASS `generated_images/exec-c4886a5f-634b-400c-990e-8cbd4be0899c.png` — apprentice and Idris replace blue piece, no exposed Ren. Dark night-like lighting and spare extra pieces are small continuity differences.
- ma5-03 PASS new selection `generated_images/exec-ad408108-a1a3-4607-ac93-913ba8c7a5a6.png` — concealed Nightwalker catches apprentice, grey-coated moldmaker's orange hip box snags rope, framed blue sample and evening light preserve continuity. Yasmin, Rashid and mother appear earlier than script specifies, a minor staging difference. Prefer over 770f6260.
- ma4-05 PASS new selection `generated_images/exec-a637c8d3-b7d1-47ed-b04f-b8da56d1452a.png` — family kitchen, no backpack, coat/chair and crossed schedule. Schedule is held rather than lying on floor; knife is on board rather than being wiped. Prefer over 8b1f3ea3.
- ma4-09 PASS new selection `generated_images/exec-29e1a36e-7299-4ea6-96d9-24e1f02662ca.png` — olive scarf, Ren washing without backpack, Yasmin drying, raw carrot. Unwrapped carrot depicts the moment before wrapping. Prefer over 897549c4.
- ma4-06 HOLD new `generated_images/exec-b3c5234a-b7e0-422a-9a5a-66d267b57e02.png` — backpack removed and house matches, but Rashid is not holding old photo, Ren's screen shows an empty workshop instead of Haru alongside him, and served food precedes opening tagine in scene 07. Neither new nor 4c148120 fully passes; correct these details with no pack.
- ma5-05 HOLD new `generated_images/exec-ee260877-45c2-4f19-b023-4abc826bb411.png` — stronger than old: Nightwalker concealed, white-turban carrier assisted by Idris and young man stopping roll. But Rashid, not the shopkeeper, braces the cart and Yasmin's mother appears without script basis. If those casting differences are accepted, this is strongest available provisional choice; strict script requires a replacement.
- ma4-08 PASS new selection `generated_images/exec-df53c8c8-1c15-49d6-aae6-112f34688266.png` — no backpack; books on shelf, shared plate and carrots. Plate holder and bread hand are reversed versus script, a minor staging variation. Prefer over 1b465a09.
- ma5-04 HOLD new `generated_images/exec-cfdf0ec1-e63d-43f9-9588-a0665310603f.png` — improved frame/sample, no Ren; but carrier's foot does not appear trapped under roll, apprentice is absent, cart is upright, and loose square piece does not fit star-shaped hole. Restore trapped foot, apprentice and one matching blue piece; strongest available candidate but not strict pass.
- ma5-06 HOLD new `generated_images/exec-9945ac18-6909-411c-90a5-2b0b41e3482f.png` — established Rashid, moldmaker, missing-piece sample, concealed Nightwalker improve old candidate. But Nightwalker displays the blue piece, contradicting apprentice secretly holding it until scene 07. Keep the piece concealed in the apprentice's fist and Nightwalker's hands empty; mother also remains unscripted.
- ma4-06 PASS new 6b selection `generated_images/exec-cdd6e1e7-1eed-4c41-a78f-7b1ad2f913dd.png` — Rashid holds old photo, Ren shows photo of himself and Haru, tagine closed, no backpack. Prefer this over b3c5234a and 4c148120.
- ma4-07 PASS new selection `generated_images/exec-b3394e70-99c7-46bd-b0bb-0fc4a5306f1f.png` — mother opens tagine, carrots and juice, Rashid protects ledger, no pack; splash emerges from carrot instead of books. Prefer over bfaac98c.
- ma4-08b ALTERNATIVE `generated_images/exec-8fc3a383-1261-4a0b-88fc-5c823cdcce71.png` — exact characters holding plate and adding bread, three books, but carrots look raw and retain green tops. 8a df53c8c8 has cooked carrots but reversed roles; 8b is preferred for role precision if raw appearance is acceptable.
- ma5-04b provisional PASS `generated_images/exec-9c223ac9-ea0b-40bb-a56f-37f9c2eea69b.png` — Rashid and Idris transfer sample, Yasmin points to roll, apprentice and fallen blue piece visible. Foot is adjacent to roll rather than visibly trapped, and square tile differs from hole shape. Stronger than 4a; interpret as moment just as foot begins to free.
- ma5-05b HOLD `generated_images/exec-78f8754d-23da-4e7e-8236-9bf738652c25.png` — Nightwalker and shopkeeper brace, Idris assists carrier, apprentice stops roll; however full undamaged blue sample remains on cart after its removal and losing a piece in 04. 5a has the cart free of sample but substitution of Rashid for shopkeeper; neither is strict pass.
- ma5-10 PASS `generated_images/exec-3607dd06-0d94-4f36-bd95-6e0fc33032bc.png` — muddy cloth and knee, Ren coughs, no steam. Yasmin pours from pot rather than dividing her glass, a minor prop difference.
- ma4-08c PASS preferred `generated_images/exec-3c143e44-ffea-45f9-a818-ab7059fa29fb.png` — correct plate and bread roles, cooked carrot pieces, three books; resolves 8a/8b tradeoff.
- ma5-09 PASS `generated_images/exec-158aff50-5942-4b5b-8c46-e665181a4930.png` — Ren emerges from curtain with pack and speaks to bakery boy; Ren rather than boy makes hand gesture, a minor difference.
- ma5-06b HOLD `generated_images/exec-dc75ee0e-fa39-4047-9fd6-217afb36c3e2.png` — Nightwalker empty-handed and apprentice's fist closed fix reveal; large missing quarter of mosaic cannot be filled by one small blue piece, contradicting 04 and 07. Require one small matching gap.
- ma5-05c PASS preferred `generated_images/exec-a3e3e7c9-150a-4c9d-95dd-1f8c32ba49b6.png` — sample no longer in cart, concealed Nightwalker and shopkeeper brace it, Idris supports white-turban carrier, apprentice stops cloth.
- ma5-08 PASS `generated_images/exec-9342db4d-0999-45c3-8801-6be30d524783.png` — restored frame, apprentice and Idris, departing gray coat and orange box, no Ren. Mother appears in background without textual basis, minor staging difference.
- ma5-10b PASS preferred `generated_images/exec-df20d6d7-2828-49ca-9d46-2e62d9471a21.png` — cold tea split glass-to-glass, muddy handkerchief and knee, Ren coughs. Resolves 10a pouring from pot.
- ma4-02 PASS `generated_images/exec-f78ad66a-c053-40b7-b398-943fcb89d5d8.png` — mother's carrot size demonstration, Ren chopping, three ledgers, Idris carrying glasses and Rashid taking bread match; continuity of kitchen, clothing and no pack.

Ma04 full sequence PASS on selected paths in .r53/select45.json. Originals inspected individually; character appearance, kitchen and prop continuity checked end to end. Minor staging differences documented above remain.

## Ma05 final recheck
- ma5-06c HOLD `generated_images/exec-05af848c-26fb-435d-9147-9e4b4ed3defb.png` — original inspected in full. Mosaic is completely filled and shows no missing blue piece; 04 shows a fallen piece and 07 returns it, so the image breaks the pivotal prop continuity. 6b has a much-too-large missing area and also fails. Need precisely one small empty tile location, matching the loose piece, with the apprentice's fist closed.
- Ma05 overall HOLD pending correction of 06. 04b and 07 contain differing sample and loose-piece shapes, a further continuity concern already documented; 03–09 identity staging is otherwise substantially repaired in preferred candidates. No ma-05 entry was added to select45.json.

---

# R53 independent original-image QA — ma06 / ma07

Scope: full originals individually viewed; script `editorial/rewrite/08-ma.txt` and `comic-art-direction.md` checked. This is an interim review, not episode approval. The image log currently lists ma06-10 and ma07-08/09 only; ma06-01–09 and ma07-01–07/10 have no logged candidate. Do not count either episode as complete. Fixed-reference original images have not yet been individually compared in this review; all individual findings below remain provisional for that comparison.

## ma06 — HOLD

- 01–09: missing candidates, HOLD.
- 10: HOLD — `generated_images/exec-4a8e86f1-5d6e-454b-8300-974584eb6eba.png`. Bread wiping the plate reads, but the meal is shown against an open street rather than in the back room being converted into a classroom; Ren is wearing his backpack. Correction: place Ren and Yasmin inside Rashid's back room at the repaired low worktable in daylight, backpack set down; Yasmin wipes the last oil with bread and moves her knee toward the table leg. Keep established faces and indigo scarf.

## ma07 — HOLD

- 01–07 and 10: missing candidates, HOLD.
- 08: HOLD — `generated_images/exec-72f86978-c3c1-4692-a175-dfa7016dbd06.png`. The wet street and departure read, but Idris and the apprentice appear at the shop edge even though the two are working in the back room in this sequence. Correction: after rain, Yasmin carrying the fabric parcel walks alone in one direction, Ren heads into another unfamiliar alley; omit Idris and the apprentice, retain established identities and daylight.
- 09: provisional PASS — `generated_images/exec-010b05a4-a9f1-4bdb-9910-058b2ec22bfc.png`. Ren alone looks up at his socks hanging outside the hostel window, phone in hand; props and action read. Dense golden hatching and hair rim lighting merit comparison against fixed original references before final selection.

No full-episode selection possible while images are missing. Candidate paths are originals, not thumbnails.

## Fixed-reference comparison update
ma07-09 `010b05a4` — PASS at panel level. Full images of approved `rewrite/versions/ma-01-manga-v1/panel-09.webp` and `ma-02-manga-v1/panel-02.webp` compared: Ren's hair, profile, dark hood, brown pack, daylight and line density match chapter references. Adjacent-scene continuity remains pending until new candidates arrive.

## R53 newly arrived originals
- ma06-04 `generated_images/exec-8b882d01-4279-470c-b163-d987ca68eff4.png` — PASS, panel-level. Rashid's bald head, white moustache and teal vest, Idris's gray hair and brown vest, the key exchange and Ren returning tools to the box are legible. Backpack remains on Ren; script does not specify it was removed. Recheck room and character continuity after adjacent panels arrive.
- ma06-03 `generated_images/exec-eea88175-9112-4726-b0d7-c00759dbcf5b.png` — HOLD. Rashid appears to have three arms: one carries bowls and two support the platter. Correction: exactly two arms; both hands lower the platter, bowls in box; Idris crumples paper. Match bald white-moustached Rashid / gray-haired Idris to panel 04.
- ma06-02 `generated_images/exec-27f13aa0-d5a5-4f3b-b22a-650da76c2017.png` — PASS panel-level. Ren checks the leg, pack on floor; established Rashid, Idris and Yasmin identifiable. Apprentice's brown cap and clothing differ from approved ma02 green clothing; check next candidates for continuity.
- ma06-03b `generated_images/exec-021e26e1-fcde-4de2-b110-1c4284883077.png` — PASS. Two arms correctly support platter; Idris crumples paper, bowls in box. Replaces held 03.
- ma06-05 `generated_images/exec-b464aada-52d1-4fda-8ed9-f372ffaad7c1.png` — HOLD. Door and tray have ample clearance so blockage central to scene does not read; diagonal brace appears before its installation in 07. Correction: put low table end against the door's path and young man's tray of bowls visibly cannot pass; keep leg unbraced until subsequent repair.
- ma06-01 `generated_images/exec-b625e7a8-14bb-4828-921f-fe1106195f57.png` — PASS. Rashid uncovers low table, Idris observes; their identities and unbraced leg are clear, matching 02–04.
- ma07-01 `generated_images/exec-05637c68-fbf9-4a32-9c1b-7b3112b5fc80.png` — PASS. Ren and Yasmin breathless on hill with earthen city and green roofs; identity and palette match approved references.
- ma06-05b `generated_images/exec-d886a4ca-de0e-476a-9b94-31f456321860.png` — HOLD. Blockage now reads, but the low small table of 01–02 becomes an enormous tall table filling most of the room. Correction: preserve the same small low wooden table from 01–02, push its end near doorway so a bowl tray cannot pass. Young apprentice's green shirt matches approved ma02.
- ma06-06 `generated_images/exec-bcdf39ed-90d4-4fe2-b249-628f6e2b41c9.png` — PASS. Yasmin calls, Idris proposes paper and tile pieces; faces match.
- ma06-05c `generated_images/exec-2539cd98-cc72-4d63-84f9-c42f1d9effd2.png` — HOLD. Low table and doorway restored, but tray bowls visibly filled with food before lunch. Replace contents with empty ceramic bowls and retain matching table and blocked doorway.
- ma07-10 `generated_images/exec-f11a1033-0812-49a5-974d-d50f441b7c8e.png` — HOLD. Green fabric image and camera lenses are drawn on same face of phone. Render a normal front display with fabric image only; rear camera hidden on opposite face. Ren and Idris identities match.
- ma06-08 `generated_images/exec-58094d47-e177-4036-b962-3de4c4c31618.png` — HOLD. Two lamps illuminate different objects (paper and separate bowl), not the same paper from both sides to remove the hand shadow. Correction: paper flat on the low table, Idris's left hand rests on it, lamps illuminate it from opposite sides; Rashid places small bowl removed from shade aside.
- ma07-07 `generated_images/exec-0c3f7dd1-66cc-412d-a736-ce35da4e3270.png` — HOLD. Rashid and Idris appear at cloth shop; Idris wrongly acts as merchant while both remain at classroom. Replace with unrelated cloth merchant; keep only Ren, Yasmin and merchant, green fabric parcel and ink-stained fingertips.
- ma07-05 `generated_images/exec-adf00eb8-9107-4f5d-bf91-d0e04551292a.png` — PASS. Two characters hold the same translucent green fabric under rain shelter; identities consistent.
- ma06-10 `generated_images/exec-a22cb696-e9c8-400b-b14b-9db36b045e89.png` — PASS. Back room, low table, Ren's pack off, Yasmin wipes plate with bread; prior candidate's location and pack issues corrected.
- ma06-09 `generated_images/exec-0a0edfba-3c6c-4db3-b203-1b2610b0fca2.png` — PASS. Shared lunch indoors, identifiable Rashid and Idris; Ren and Yasmin's exchange leads into 10. Pack remains off in both.
- ma07-07b `generated_images/exec-940ea6ed-d6b2-4e4e-8bbd-515f6f9589e0.png` — PASS. Merchant is distinct from Idris and Rashid; green parcel and ink-stained fingers remain.
- ma07-03 `generated_images/exec-ffb16e17-40dd-421c-b3c4-e80d2116fcdb.png` — HOLD. Idris, Rashid and apprentice wrongly appear at cloth shop; Idris acts as merchant. Green patterned fabric differs from translucent plain 05. Replace with unrelated merchant from 07b and two travelers only; compare blue with plain translucent green, matching 05.


## 候補の保全識別子（02:04時点）
取得ログ計77件（前便から31、今回46）、採用14点、未採用・要検品63件。未採用候補は未公開。生成途中は含まない。

- ma4-6 exec-4edf82b0-98d9-438c-b67d-6d508e6651a9.png 未収載 現物あり
- ma4-8 exec-dd319420-28a9-4885-8756-37475ed755b1.png 未収載 現物あり
- ma4-7 exec-94985899-0265-4f20-9899-a2a6e6f104f0.png 未収載 現物あり
- ma4-1 exec-2784e3f3-d717-4f60-8989-042965ed136e.png 採用 現物あり
- ma4-5 exec-113c2eaa-2bbb-4aa8-a5fc-a943a956db5c.png 未収載 現物あり
- ma5-7 exec-00b78fea-2424-4260-8a9b-82da4b5fafe5.png 未収載 現物あり
- ma5-2 exec-01c65f6c-9d0f-4715-94e3-07f069b39857.png 未収載 現物あり
- ma4-4 exec-882db9b6-d50e-4971-8665-b7a1c978205c.png 未収載 現物あり
- ma4-5 exec-8b1f3ea3-3bd3-4030-9c3a-f9585e9040b3.png 未収載 現物あり
- ma5-3 exec-770f6260-d6f2-4d1f-bd26-aeb9bdd04436.png 未収載 現物あり
- ma4-6 exec-74496129-4449-4e89-b767-b000bef16173.png 未収載 現物あり
- ma5-10 exec-7790483f-36de-4cf8-8738-ceaff9e60aea.png 未収載 現物あり
- ma4-8 exec-1b465a09-5f58-46ed-93b2-bc32b4a32713.png 未収載 現物あり
- ma4-10 exec-9a0e3263-859b-4566-9bd9-f2c12659d2e1.png 採用 現物あり
- ma5-7 exec-c4886a5f-634b-400c-990e-8cbd4be0899c.png 未収載 現物あり
- ma4-3 exec-1462eff7-2f9e-4984-a801-7bc9eacbb805.png 未収載 現物あり
- ma5-2 exec-c70e853b-513a-42b8-9965-8bc77c28d8e2.png 未収載 現物あり
- ma5-1 exec-b44b87ec-9277-4c65-93ca-c54c8abb6db3.png 未収載 現物あり
- ma4-9 exec-897549c4-03a4-4b35-b192-7d2b8c73639f.png 未収載 現物あり
- ma4-3 exec-287eb969-8dc1-4842-a999-e02d8a27f704.png 採用 現物あり
- ma4-7 exec-bfaac98c-302d-45d9-ad99-8ac599b53451.png 未収載 現物あり
- ma5-2 exec-159777c8-3aff-4839-9b78-881e155dc3ed.png 未収載 現物あり
- ma5-4 exec-ba8d9272-ee5f-4651-a8eb-67be193af6f0.png 未収載 現物あり
- ma4-6 exec-4c148120-e3fb-41c4-bc11-0c798cfd2dbc.png 未収載 現物あり
- ma5-5 exec-ef18a75b-48c7-49ac-82a5-e1078cec774b.png 未収載 現物あり
- ma6-10 exec-4a8e86f1-5d6e-454b-8300-974584eb6eba.png 未収載 現物あり
- ma5-8 exec-e79a2e39-f853-47e8-a4b7-54837f0b1a4c.png 未収載 現物あり
- ma5-6 exec-5a033791-f7db-4509-8861-54b053a72863.png 未収載 現物あり
- ma7-9 exec-010b05a4-a9f1-4bdb-9910-058b2ec22bfc.png 未収載 現物あり
- ma7-8 exec-72f86978-c3c1-4692-a175-dfa7016dbd06.png 未収載 現物あり
- ma5-11 exec-fb717273-b76e-4b64-a623-2b710d7aebc2.png 未収載 現物あり
- ma4-4 exec-71d473ae-1c13-487b-8b1e-13f68f5f6427.png 採用 現物あり
- ma6-4 exec-8b882d01-4279-470c-b163-d987ca68eff4.png 未収載 現物あり
- ma5-3 exec-ad408108-a1a3-4607-ac93-913ba8c7a5a6.png 未収載 現物あり
- ma6-3 exec-eea88175-9112-4726-b0d7-c00759dbcf5b.png 未収載 現物あり
- ma4-9 exec-29e1a36e-7299-4ea6-96d9-24e1f02662ca.png 採用 現物あり
- ma4-5 exec-a637c8d3-b7d1-47ed-b04f-b8da56d1452a.png 採用 現物あり
- ma4-6 exec-b3c5234a-b7e0-422a-9a5a-66d267b57e02.png 未収載 現物あり
- ma6-2 exec-27f13aa0-d5a5-4f3b-b22a-650da76c2017.png 未収載 現物あり
- ma5-5 exec-ee260877-45c2-4f19-b023-4abc826bb411.png 未収載 現物あり
- ma4-8 exec-df53c8c8-1c15-49d6-aae6-112f34688266.png 未収載 現物あり
- ma5-4 exec-cfdf0ec1-e63d-43f9-9588-a0665310603f.png 未収載 現物あり
- ma5-6 exec-9945ac18-6909-411c-90a5-2b0b41e3482f.png 未収載 現物あり
- ma6-3b exec-021e26e1-fcde-4de2-b110-1c4284883077.png 未収載 現物あり
- ma6-5 exec-b464aada-52d1-4fda-8ed9-f372ffaad7c1.png 未収載 現物あり
- ma4-7 exec-b3394e70-99c7-46bd-b0bb-0fc4a5306f1f.png 採用 現物あり
- ma7-1 exec-05637c68-fbf9-4a32-9c1b-7b3112b5fc80.png 未収載 現物あり
- ma4-6b exec-cdd6e1e7-1eed-4c41-a78f-7b1ad2f913dd.png 採用 現物あり
- ma4-8b exec-8fc3a383-1261-4a0b-88fc-5c823cdcce71.png 未収載 現物あり
- ma6-1 exec-b625e7a8-14bb-4828-921f-fe1106195f57.png 未収載 現物あり
- ma5-10 exec-3607dd06-0d94-4f36-bd95-6e0fc33032bc.png 未収載 現物あり
- ma6-5b exec-d886a4ca-de0e-476a-9b94-31f456321860.png 未収載 現物あり
- ma5-5b exec-78f8754d-23da-4e7e-8236-9bf738652c25.png 未収載 現物あり
- ma5-4b exec-9c223ac9-ea0b-40bb-a56f-37f9c2eea69b.png 未収載 現物あり
- ma5-9 exec-158aff50-5942-4b5b-8c46-e665181a4930.png 未収載 現物あり
- ma5-6b exec-dc75ee0e-fa39-4047-9fd6-217afb36c3e2.png 未収載 現物あり
- ma4-8c exec-3c143e44-ffea-45f9-a818-ab7059fa29fb.png 採用 現物あり
- ma5-5c exec-a3e3e7c9-150a-4c9d-95dd-1f8c32ba49b6.png 未収載 現物あり
- ma5-8 exec-9342db4d-0999-45c3-8801-6be30d524783.png 未収載 現物あり
- ma7-10 exec-f11a1033-0812-49a5-974d-d50f441b7c8e.png 未収載 現物あり
- ma6-6 exec-bcdf39ed-90d4-4fe2-b249-628f6e2b41c9.png 未収載 現物あり
- ma6-5c exec-2539cd98-cc72-4d63-84f9-c42f1d9effd2.png 未収載 現物あり
- ma5-10b exec-df20d6d7-2828-49ca-9d46-2e62d9471a21.png 未収載 現物あり
- ma4-2 exec-f78ad66a-c053-40b7-b398-943fcb89d5d8.png 採用 現物あり
- ma6-8 exec-58094d47-e177-4036-b962-3de4c4c31618.png 未収載 現物あり
- ma7-7 exec-0c3f7dd1-66cc-412d-a736-ce35da4e3270.png 未収載 現物あり
- sg1-4 exec-a4651d18-5bdc-4388-9692-4b7cbcceae09.png 採用 現物あり
- sg3-6 exec-05648626-63e5-4a1c-a8dc-e211e31c3db1.png 採用 現物あり
- ma7-5 exec-adf00eb8-9107-4f5d-bf91-d0e04551292a.png 未収載 現物あり
- sg3-7 exec-f80c2f0a-52bc-44f5-9ec4-595f25c0923e.png 採用 現物あり
- ma6-10 exec-a22cb696-e9c8-400b-b14b-9db36b045e89.png 未収載 現物あり
- sg2-5 exec-8cad71b8-33ec-4f13-9790-fe8b105d1b17.png 採用 現物あり
- ma6-9 exec-0a0edfba-3c6c-4db3-b203-1b2610b0fca2.png 未収載 現物あり
- ma7-7b exec-940ea6ed-d6b2-4e4e-8bbd-515f6f9589e0.png 未収載 現物あり
- ma5-6c exec-05af848c-26fb-435d-9147-9e4b4ed3defb.png 未収載 現物あり
- ma7-3 exec-ffb16e17-40dd-421c-b3c4-e80d2116fcdb.png 未収載 現物あり
- ma7-10b exec-0d20c40a-b731-4748-917c-9898c4db6126.png 未収載 現物あり
