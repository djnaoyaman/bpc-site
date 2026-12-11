# ROAD TALK 公開チェックリスト
## 共有URLと検索
- 既刊の旅の目次: `/bpc-site/journeys/`
- 編: `/bpc-site/journeys/<編ID>/`
- 各話: `/bpc-site/journeys/<編ID>/<話ID>/`
- 旧式の `#/explore?country=…`、`#/read/…` は互換導線。公開済みで条件のない旧リンクは正式URLに移す。絞り込み付きの旧URLは条件を保つ。
- HTMLを最初に取得した時点でタイトル、説明、canonical、Open Graph、X Cards、構造化データが固有。画像検索向けの画像情報は同じサイトマップに含む。作品の検索掲載やSNS側のキャッシュ反映を保証するものではない。
- WebPのみの作品群ではJPEG互換画像を最初に、当該話の絵を次に渡す。互換画像は当該編の既刊画像からの非生成サムネイル。X Cardsは記事固有画像を使う。
- Search discovery: GitHub Pagesのオリジン直下のrobots.txtにROAD TALKのsitemap.xmlの登録がある。別プロジェクトのrobots.txtや外部の検索管理設定は変更しない。
- 画像・動画は既存の別リポジトリへの参照。JPEG互換画像を含む画像は bpc-images、通し動画は bpc-media。本文・音声およびギャラリーの既存リンクも保持する。

## 次の公開
1. 静的配信の現行 `main` を取得し、並行デプロイがないことを確かめる。
2. 作品データ更新後、Node.jsで `node scripts/build-public-pages.mjs --source . --output .` を実行。編・話のHTMLと `data/public-pages.mjs` および `sitemap.xml` を同じ差分で更新。参照する画像は先に本番確認。
3. 公開前に、公開中の台帳とサイトマップに一致しない古い生成ルートが残っていないか確認。新規・非公開は運用部で確認してから台帳へ登録。重複生成をしない。
4. 新たな編にJPEGがなければ `data/public-preview-jpegs.json` に出典パネル・寸法・ altを記録したJPEGをbpc-imagesに先に置く。既刊の同一素材を無駄に再作成しない。
5. 旅・話の表題・導入・主画像、旧URL、共有ボタンで得るURL、本文と前後リンク、JavaScriptを使わない本文、スマホとPC幅を確認。既存と新規のURLに別の円形参照がないことを確認。
6. プレビュー検査は、まずHTTPの生HTMLで本文とURLが一致しているかを見る。各SNSの表示実機はプラットフォーム側の取得・キャッシュ条件がある。URLを自動投稿して確認しない。
7. 変更と影響範囲のみを直列で本番へ反映。4xxには既存404を維持し、タイトル・誤ったcanonical・公開日時の確定は本番データから確認。
