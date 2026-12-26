# 改稿制作・公開台帳

## 2026-12-27 — 第37〜86話

基点 main: 8b96b9b254251fa57be94e1b4da41e50e8d69745。台本正本を優先し、旧漫画・既存録音と改稿読書版は分離して維持する。

|地域|通算話数|新脚本|場面|日英台詞|
|---|---|---:|---:|---:|
|インド|37–50|14|67|111|
|ベトナム|51–62|12|51|83|
|ネパール|63–74|12|52|83|
|トルコ|75–86|12|48|80|
|計||50|218|357|

累計 332話（脚本100・構成232、場面1078、日英台詞629、着想・背景資料25、出典付き脚本26）。既存の50脚本は変更していない。新作画・新録音の完成話数は0、改稿の完成版は0。構成稿を脚本数に数えない。

### 内容
- インド：茶屋への再訪、同乗者との交流、音響技師ナイナと姉ミーラ、公演の対立と安全な会場変更、別れ・故郷への手紙。スイッチの赤い機材ケース・白い線を残す。
- ベトナム：フォー、鉄道の海景、ホイアンの家庭と一緒の食事、リンとトゥイの独立した仕事、バオと切符入れの切り欠き。荷物は台を外したミシン本体。
- ネパール：テンジンの絵帳、叔母パサン、渡橋、ナムチェの滞在、アマ・ダブラム、ディンボチェ、写真売り、ゴラクシェプ周辺からの山頂の眺めとベースキャンプの到達を区別。無理な進行の推奨を避けた。十四日目に到達、帰路も描写。
- トルコ：海峡の船、カドゥキョイの茶とパン、友人セリン・ライバル律、ケマルと引き札屋、夜行バス、ギョレメの宿の仲間と別行動。結果未確定の手続きが即座に解決したかのように描かない。方位磁針状の星は次章へ残す。

### 調査資料・限定
旅行者の具体的な記録と創作を分けて sources.json に追加。既存候補 in01, in02, vn02 の該当箇所を確認。tr01 は本文を再取得できなかったため、新しい tr02（Ali's Adventures）を採用。実際の事件や会話の再現ではない。
地理・食文化の確認： Rajasthan Tourism [Hawa Mahal](https://www.tourism.rajasthan.gov.in/hawa-mahal.html)・[Jodhpur](https://www.tourism.rajasthan.gov.in/jodhpur.html)・[Jaisalmer](https://www.tourism.rajasthan.gov.in/jaisalmer.html)、[UNESCO Mahabodhi Temple](https://whc.unesco.org/en/list/1056)、Vietnam Tourism [Hanoi cuisine](https://vietnam.travel/things-to-do/cuisine-gateway-hanoi%E2%80%99s-culture/)・[Hoi An cuisine](https://vietnam.travel/things-to-do/4-must-try-dishes-in-hoi-an/)、[Vietnam train travel](https://www.lonelyplanet.com/articles/train-travel-vietnam)、[EBC trek guide](https://www.goingthewholehogg.com/everest-base-camp-trek-guide/)・[CDC 高所移動](https://wwwnc.cdc.gov/travel/page/travel-to-high-altitudes)・[Adventure Consultants EBC trip notes](https://adventureconsultants.com/files/Trip-Notes-Himalaya/Luxury-EBC-Trek-2027-Trip-Notes.pdf)、Go Türkiye [Kadıköy](https://goturkiye.com/istanbul/kadikoy)・[Cappadocia landscape](https://goturkiye.com/blog/nature-in-motion-cycling-amid-cappadocias-fairy-chimneys)。旅程・最新の交通・登山の安全情報を推奨するものではない。

### 検査
- 生成：332 ID、31章、100脚本、232構成稿。重複場面なし。今回50話は4場面以上・6台詞以上・日英対応。台詞の細かな演出は後工程でも再評価。
- 既存データ：443話、3188台詞、2062フレーズを保存。38編、公開地図485URL、旧50脚本の差分なし。新脚本50話の静的・動的導線を検査。新規画像・録音は未作成。既存画像音声を新脚本の完成素材として流用しない。
- reader.mjs の本文スキップが作品のルーティングを壊さないよう修正、生成データのキャッシュ更新。
- 次回：モロッコ・エジプト、ペルー・ボリビア以降。既存メキシコ・フランス・スペインの脚本を欠落させず順次進める。全脚本化後、新規素材を制作・品質検査し、完成版を既存URLに反映。
