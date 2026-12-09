// Road Talk: one-shot, using the approved art and dialogue in their original order.
export const esEpisodes=[
  {
    "id": "es-01",
    "number": 332,
    "chapterNumber": 1,
    "title": "机の端",
    "countryId": "es",
    "place": "スペイン・バルセロナ",
    "summary": "バルセロナの工房で、レンは古い布に伸ばしかけた手を止める。机には、もう一枚の布がある。",
    "status": "published",
    "scriptedComic": true,
    "oneShot": true,
    "category": "travel",
    "personIds": [
      "creator"
    ],
    "situationIds": [
      "experience"
    ],
    "fictionNote": "バルセロナを舞台にした創作です。工房と登場人物は架空です。",
    "panels": [
      {
        "src": "./assets/noir-es-short/es-01-panel-01.jpg",
        "alt": "見上げた聖堂。手前の太い石の柱が、天井へ向かっていくつも枝分かれする。奥に青や緑の高い窓。",
        "width": 800,
        "height": 440,
        "layout": "wide",
        "locationLabel": "バルセロナ、サグラダ・ファミリア"
      },
      {
        "src": "./assets/noir-es-short/es-01-panel-02.jpg",
        "alt": "共同作業室。作業台の左でしゃがんだ白髪の人が、床の木の糸巻きに手を伸ばす。台の向こうでは、赤茶色の布を縫う人が手元を見ている。",
        "width": 800,
        "height": 440,
        "layout": "wide"
      },
      {
        "src": "./assets/noir-es-short/es-01-panel-03.jpg",
        "alt": "黒い上着のレンが戸口に立ち、鞄の肩紐のほつれを指で持つ。机ではマルタが青い布を縫い、白髪のオリオルが右端の木箱の脇で灰色の折り布を押さえる。",
        "width": 800,
        "height": 440,
        "layout": "wide"
      },
      {
        "src": "./assets/noir-es-short/es-01-panel-04.jpg",
        "alt": "机に置かれた灰色の布。厚い折り縁の両端に暗い口があり、少し離れた布の表面が毛羽立っている。手前の手は布に触れていない。",
        "width": 800,
        "height": 440,
        "layout": "wide"
      },
      {
        "src": "./assets/noir-es-short/es-01-panel-05.jpg",
        "alt": "机の奥の箱には灰色の布が入っている。マルタが手前に広げた明るい布の端をつまむ。鞄を肩に掛けたレンの手は布のそばで止まる。",
        "width": 800,
        "height": 440,
        "layout": "wide"
      },
      {
        "src": "./assets/noir-es-short/es-01-panel-06.jpg",
        "alt": "右から伸びた手の先で、糸巻きが机の縁にかかっている。",
        "width": 800,
        "height": 440,
        "layout": "wide"
      },
      {
        "src": "./assets/noir-es-short/es-01-panel-07.jpg",
        "alt": "糸巻きが垂れた布のくぼみにある。その下に床が見える。",
        "width": 800,
        "height": 440,
        "layout": "wide"
      },
      {
        "src": "./assets/noir-es-short/es-01-panel-08.jpg",
        "alt": "左から伸びた手が、布のくぼみにある糸巻きに指をかける。",
        "width": 800,
        "height": 440,
        "layout": "wide"
      },
      {
        "src": "./assets/noir-es-short/es-01-panel-09.jpg",
        "alt": "机の上の木箱に灰色の布が収まっている。灰青色の袖の人物が箱を支え、もう一方の手で蓋を押さえる。",
        "width": 800,
        "height": 440,
        "layout": "wide"
      },
      {
        "src": "./assets/noir-es-short/es-01-panel-10.jpg",
        "alt": "明るい窓の下、左から伸びた手が、机の脇に掛けた明るい布のくぼみから糸巻きを取る。右の手は赤茶色の布の縫い目を押さえている。",
        "width": 800,
        "height": 440,
        "layout": "wide"
      }
    ],
    "phraseIds": [
      "es-01-phrase-01",
      "es-01-phrase-02"
    ]
  }
];
export const esDialogue=[
  {
    "id": "es-one-shot-line-ren-01",
    "episodeId": "es-01",
    "panel": 5,
    "speaker": "レン",
    "en": "Could we try it with that piece instead?",
    "ja": "そっちの布で試してみてもいいですか？",
    "phraseId": "es-01-phrase-01"
  },
  {
    "id": "es-one-shot-line-marta-01",
    "episodeId": "es-01",
    "panel": 5,
    "speaker": "マルタ",
    "en": "Hold this end, please.",
    "ja": "こっちの端を持ってください",
    "phraseId": "es-01-phrase-02"
  }
];
export const esPhrases=[
  {
    "id": "es-01-phrase-01",
    "category": "travel",
    "episodeIds": [
      "es-01"
    ],
    "personIds": [
      "creator"
    ],
    "situationIds": [
      "experience"
    ],
    "en": "Could we try it with that piece instead?",
    "ja": "そっちの布で試してみてもいいですか？",
    "note": "instead を添えると、今とは別の案を提案できます。"
  },
  {
    "id": "es-01-phrase-02",
    "category": "travel",
    "episodeIds": [
      "es-01"
    ],
    "personIds": [
      "creator"
    ],
    "situationIds": [
      "experience"
    ],
    "en": "Hold this end, please.",
    "ja": "こっちの端を持ってください",
    "note": "this end は、布やひもなどの「こちらの端」です。"
  }
];
