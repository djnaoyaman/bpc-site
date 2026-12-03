// BPC: Thailand, episodes 13–24.
export const thailand = {
  "th-01": {
    "episode": {
      "title": "次は、北へ行くつもりです。",
      "summary": "バンコク到着。残る理由をレン自身が選ぶ。",
      "place": "バンコク／空港からター・ティアンへ",
      "travelerMoment": "北行きの予定を閉じた。絵葉書の船着き場を見つけるまで、あと、ひと晩だけ。",
      "status": "published",
      "scriptedComic": true,
      "personIds": [
        "staff",
        "local"
      ],
      "situationIds": [
        "arrival",
        "transport",
        "first-meeting"
      ],
      "panels": [
        {
          "src": "./assets/noir-thailand/th-01-01.webp",
          "alt": "荷物の流れる受取所。レンが四角いリュックを拾う。",
          "caption": "今日は、北へ。",
          "layout": "wide",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-01-02.webp",
          "alt": "到着ロビーの案内係が地図を広げる。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-01-03.webp",
          "alt": "レンの親指が絵葉書の折れた角を伸ばす。",
          "caption": "宛名は「夜渡りへ」。裏返すと、川と古い船着き場。",
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-01-04.webp",
          "alt": "案内カウンターを見下ろす。地図を指す二人の手。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-01-05.webp",
          "alt": "公開桟橋の向こうから、ノックが手を振る。",
          "caption": null,
          "layout": "wide",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-01-06.webp",
          "alt": "レンはノックに風景写真の面だけを見せる。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-01-07.webp",
          "alt": "レンは北行きの予定を閉じる。",
          "caption": "レンは北行きの予定を閉じた。古い船着き場を知っているノックの仕事が終わるのを、川べりで待つ。",
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        }
      ],
      "phraseIds": [
        "th-01-phrase-01",
        "th-01-phrase-02",
        "th-01-phrase-03",
        "th-01-phrase-04",
        "th-01-phrase-05",
        "th-01-phrase-06"
      ],
      "practice": {
        "speaker": "場面を思い出す",
        "prompt": "通過するだけで、滞在する予定はないと伝えるには？",
        "instruction": "場面に合う英語を一つ選んでください。",
        "options": [
          {
            "en": "Where are you headed?",
            "ja": "どちらへ向かいますか。",
            "correct": false,
            "id": "choice-1",
            "feedback": "この表現は「どちらへ向かいますか。」という意味です。"
          },
          {
            "en": "I'm only passing through Bangkok.",
            "ja": "バンコクは通り過ぎるだけです。",
            "correct": true,
            "id": "choice-2",
            "feedback": "「I'm only passing through Bangkok.」は「バンコクは通り過ぎるだけです。」という意味です。"
          },
          {
            "en": "Are you looking for the pier?",
            "ja": "船着き場を探していますか。",
            "correct": false,
            "id": "choice-3",
            "feedback": "この表現は「船着き場を探していますか。」という意味です。"
          }
        ]
      },
      "goalIds": [],
      "category": "travel",
      "fictionNote": "実在する地名を舞台にしています。登場人物・施設の描写・川辺で起きる事件は創作です。",
      "storyEvidence": {
        "status": "fiction",
        "sourceIds": [],
        "confirmedFacts": [],
        "dramatization": [
          "登場人物・施設の描写・川辺で起きる事件は創作。"
        ]
      },
      "source": {
        "url": "https://expat.bangkok.go.th/expat/transportation?slug=transportation",
        "label": "バンコク都公式（市内交通の参考）"
      }
    },
    "dialogue": [
      {
        "id": "th-01-airport-guide-01",
        "episodeId": "th-01",
        "panel": 2,
        "speaker": "空港案内係",
        "en": "Where are you headed?",
        "ja": "どちらへ向かいますか。",
        "phraseId": "th-01-phrase-01"
      },
      {
        "id": "th-01-ren-02",
        "episodeId": "th-01",
        "panel": 2,
        "speaker": "レン",
        "en": "I'm heading north.",
        "ja": "北へ行くつもりです。",
        "phraseId": "th-01-phrase-02"
      },
      {
        "id": "th-01-ren-03",
        "episodeId": "th-01",
        "panel": 3,
        "speaker": "レン",
        "en": "I'm only passing through Bangkok.",
        "ja": "バンコクは通り過ぎるだけです。",
        "phraseId": "th-01-phrase-03"
      },
      {
        "id": "th-01-ren-04",
        "episodeId": "th-01",
        "panel": 4,
        "speaker": "レン",
        "en": "Could you show me on the map?",
        "ja": "地図で教えてもらえますか。",
        "phraseId": "th-01-phrase-04"
      },
      {
        "id": "th-01-airport-guide-05",
        "episodeId": "th-01",
        "panel": 4,
        "speaker": "空港案内係",
        "en": "This is Tha Tien. The photo looks old.",
        "ja": "ここがター・ティアンです。写真は古そうですね。"
      },
      {
        "id": "th-01-nok-06",
        "episodeId": "th-01",
        "panel": 5,
        "speaker": "ノック",
        "en": "Are you looking for the pier?",
        "ja": "船着き場を探していますか。",
        "phraseId": "th-01-phrase-05"
      },
      {
        "id": "th-01-ren-07",
        "episodeId": "th-01",
        "panel": 6,
        "speaker": "レン",
        "en": "Is this the same place?",
        "ja": "ここは同じ場所ですか。",
        "phraseId": "th-01-phrase-06"
      },
      {
        "id": "th-01-nok-08",
        "episodeId": "th-01",
        "panel": 6,
        "speaker": "ノック",
        "en": "Same bend in the river. Different pier.",
        "ja": "川の曲がりは同じ。でも桟橋は別です。"
      },
      {
        "id": "th-01-nok-09",
        "episodeId": "th-01",
        "panel": 6,
        "speaker": "ノック",
        "en": "I can show you the old landing after work.",
        "ja": "仕事が終わったら、昔の船着き場を教えますよ。"
      }
    ],
    "phrases": [
      {
        "id": "th-01-phrase-01",
        "en": "Where are you headed?",
        "ja": "どちらへ向かいますか。",
        "episodeIds": [
          "th-01"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "arrival",
          "transport",
          "first-meeting"
        ]
      },
      {
        "id": "th-01-phrase-02",
        "en": "I'm heading north.",
        "ja": "北へ行くつもりです。",
        "episodeIds": [
          "th-01"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "arrival",
          "transport",
          "first-meeting"
        ]
      },
      {
        "id": "th-01-phrase-03",
        "en": "I'm only passing through Bangkok.",
        "ja": "バンコクは通り過ぎるだけです。",
        "episodeIds": [
          "th-01"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "arrival",
          "transport",
          "first-meeting"
        ]
      },
      {
        "id": "th-01-phrase-04",
        "en": "Could you show me on the map?",
        "ja": "地図で教えてもらえますか。",
        "episodeIds": [
          "th-01"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "arrival",
          "transport",
          "first-meeting"
        ]
      },
      {
        "id": "th-01-phrase-05",
        "en": "Are you looking for the pier?",
        "ja": "船着き場を探していますか。",
        "episodeIds": [
          "th-01"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "arrival",
          "transport",
          "first-meeting"
        ]
      },
      {
        "id": "th-01-phrase-06",
        "en": "Is this the same place?",
        "ja": "ここは同じ場所ですか。",
        "episodeIds": [
          "th-01"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "arrival",
          "transport",
          "first-meeting"
        ]
      }
    ]
  },
  "th-02": {
    "episode": {
      "title": "まだ、渡していない。",
      "summary": "川沿い。ウェイクの親切がノックの話を途中で止める。",
      "place": "バンコク／川辺の作業桟橋",
      "travelerMoment": "川辺で待っていたのは、届くはずの青い木箱。事情を説明し始めたノックに、別の男が水を差し出す。",
      "status": "published",
      "scriptedComic": true,
      "personIds": [
        "local",
        "friend"
      ],
      "situationIds": [
        "trouble",
        "boundaries"
      ],
      "panels": [
        {
          "src": "./assets/noir-thailand/th-02-01.webp",
          "alt": "水上から見た桟橋。ラットが荷物を待つ。",
          "caption": "ラットが待っているのは、白い紐で結んだ青い木箱だ。",
          "layout": "wide",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-02-02.webp",
          "alt": "箱の置き場を前に、ノックが両手を開く。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-02-03.webp",
          "alt": "受取票と、作業台に残る乾いた四角。",
          "caption": null,
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-02-04-wake-v1.webp",
          "alt": "黒い上着の左前に暗い朱色の布をあしらったウェイクが、川辺で椅子と水を差し出す。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-02-05-wake-v1.webp",
          "alt": "白い右袖をのぞかせたウェイクが、ラットの手元の受取票に手を伸ばす。",
          "caption": "「何かの手違いでしょう」。ノックより先に、ウェイクが答えた。",
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-02-06-wake-v2.webp",
          "alt": "桟橋の出口。レンとノックが足を止め、ウェイクが手を開いて口を挟む。",
          "caption": null,
          "layout": "wide",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-02-07.webp",
          "alt": "ウェイクが去り、ノックの指から水が落ちる。",
          "caption": "足音が消えるまで、ノックはコップを握ったままだった。次は、ウェイクがいないところで聞こう。",
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        }
      ],
      "phraseIds": [
        "th-02-phrase-01",
        "th-02-phrase-02",
        "th-02-phrase-03",
        "th-02-phrase-04",
        "th-02-phrase-05",
        "th-02-phrase-06"
      ],
      "practice": {
        "speaker": "場面を思い出す",
        "prompt": "誰かが引き取ったか、相手に確認したいときは？",
        "instruction": "場面に合う英語を一つ選んでください。",
        "options": [
          {
            "en": "There must be a mistake.",
            "ja": "何かの手違いでしょう。",
            "correct": false,
            "id": "choice-1",
            "feedback": "この表現は「何かの手違いでしょう。」という意味です。"
          },
          {
            "en": "Where did you leave it?",
            "ja": "どこに置いたの？",
            "correct": false,
            "id": "choice-2",
            "feedback": "この表現は「どこに置いたの？」という意味です。"
          },
          {
            "en": "Did anyone pick it up?",
            "ja": "誰か引き取った？",
            "correct": true,
            "id": "choice-3",
            "feedback": "「Did anyone pick it up?」は「誰か引き取った？」という意味です。"
          }
        ]
      },
      "goalIds": [],
      "category": "relationships",
      "fictionNote": "実在する地名を舞台にしています。登場人物・施設の描写・川辺で起きる事件は創作です。",
      "storyEvidence": {
        "status": "fiction",
        "sourceIds": [],
        "confirmedFacts": [],
        "dramatization": [
          "登場人物・施設の描写・川辺で起きる事件は創作。"
        ]
      }
    },
    "dialogue": [
      {
        "id": "th-02-rat-01",
        "episodeId": "th-02",
        "panel": 2,
        "speaker": "ラット",
        "en": "Where did you leave it?",
        "ja": "どこに置いたの？",
        "phraseId": "th-02-phrase-01"
      },
      {
        "id": "th-02-nok-02",
        "episodeId": "th-02",
        "panel": 2,
        "speaker": "ノック",
        "en": "I left it by the steps.",
        "ja": "階段のそばに置いたよ。",
        "phraseId": "th-02-phrase-02"
      },
      {
        "id": "th-02-rat-03",
        "episodeId": "th-02",
        "panel": 3,
        "speaker": "ラット",
        "en": "Did anyone pick it up?",
        "ja": "誰か引き取った？",
        "phraseId": "th-02-phrase-03"
      },
      {
        "id": "th-02-nok-04",
        "episodeId": "th-02",
        "panel": 3,
        "speaker": "ノック",
        "en": "I didn't see anyone take it.",
        "ja": "持っていくところは見てない。"
      },
      {
        "id": "th-02-wake-05",
        "episodeId": "th-02",
        "panel": 4,
        "speaker": "ウェイク",
        "en": "People call me Wake.",
        "ja": "ウェイクと呼んでください。"
      },
      {
        "id": "th-02-wake-06",
        "episodeId": "th-02",
        "panel": 4,
        "speaker": "ウェイク",
        "en": "Let me handle this.",
        "ja": "ここは私に任せて。",
        "phraseId": "th-02-phrase-04"
      },
      {
        "id": "th-02-nok-07",
        "episodeId": "th-02",
        "panel": 4,
        "speaker": "ノック",
        "en": "I was trying to explain.",
        "ja": "説明しようとしてたんです。"
      },
      {
        "id": "th-02-wake-08",
        "episodeId": "th-02",
        "panel": 5,
        "speaker": "ウェイク",
        "en": "There must be a mistake.",
        "ja": "何かの手違いでしょう。",
        "phraseId": "th-02-phrase-05"
      },
      {
        "id": "th-02-ren-09",
        "episodeId": "th-02",
        "panel": 6,
        "speaker": "レン",
        "en": "Could I hear what he saw?",
        "ja": "本人が見たことを聞いてもいいですか。",
        "phraseId": "th-02-phrase-06"
      },
      {
        "id": "th-02-wake-10",
        "episodeId": "th-02",
        "panel": 6,
        "speaker": "ウェイク",
        "en": "He's had a long day.",
        "ja": "彼も今日は疲れてるんです。"
      }
    ],
    "phrases": [
      {
        "id": "th-02-phrase-01",
        "en": "Where did you leave it?",
        "ja": "どこに置いたの？",
        "episodeIds": [
          "th-02"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-02-phrase-02",
        "en": "I left it by the steps.",
        "ja": "階段のそばに置いたよ。",
        "episodeIds": [
          "th-02"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-02-phrase-03",
        "en": "Did anyone pick it up?",
        "ja": "誰か引き取った？",
        "episodeIds": [
          "th-02"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-02-phrase-04",
        "en": "Let me handle this.",
        "ja": "ここは私に任せて。",
        "episodeIds": [
          "th-02"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-02-phrase-05",
        "en": "There must be a mistake.",
        "ja": "何かの手違いでしょう。",
        "episodeIds": [
          "th-02"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-02-phrase-06",
        "en": "Could I hear what he saw?",
        "ja": "本人が見たことを聞いてもいいですか。",
        "episodeIds": [
          "th-02"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      }
    ]
  },
  "th-03": {
    "episode": {
      "title": "その名前、誰が書いた？",
      "summary": "鉄道駅と川。記憶と記録を分ける。",
      "place": "バンコク／長距離駅と川沿いの店",
      "travelerMoment": "レンは切符を買わずに駅を出た。受取票に二つの名義がある。どちらが先だったのか。",
      "status": "published",
      "scriptedComic": true,
      "personIds": [
        "staff",
        "local"
      ],
      "situationIds": [
        "transport",
        "trouble"
      ],
      "panels": [
        {
          "src": "./assets/noir-thailand/th-03-01.webp",
          "alt": "駅の客列が二手に分かれる。レンは列を外れる。",
          "caption": null,
          "layout": "wide",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-03-02.webp",
          "alt": "男性駅員とレンが窓口で空席を尋ねる。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-03-03.webp",
          "alt": "レンは売場の外で財布を閉じる。",
          "caption": null,
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-03-04.webp",
          "alt": "冷蔵ケースの向こうにノックが立つ。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 630
        },
        {
          "src": "./assets/noir-thailand/th-03-05.webp",
          "alt": "ラットが封筒から取り出した控えを卓上に置く。",
          "caption": "〔発送控え〕元の受取人：川沿いの船員協同組合。",
          "layout": "standard",
          "width": 1120,
          "height": 630
        },
        {
          "src": "./assets/noir-thailand/th-03-06.webp",
          "alt": "古い控えと、ノックの手元。",
          "caption": null,
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-03-07.webp",
          "alt": "戻ってきた人影の向こうに、空の棚が見える。",
          "caption": "控えは現物。船と票の前後関係は、まだノックの記憶だけだ。",
          "layout": "wide",
          "width": 1120,
          "height": 630
        }
      ],
      "phraseIds": [
        "th-03-phrase-01",
        "th-03-phrase-02",
        "th-03-phrase-03",
        "th-03-phrase-04",
        "th-03-phrase-05",
        "th-03-phrase-06"
      ],
      "practice": {
        "speaker": "場面を思い出す",
        "prompt": "明日乗れる列車があるか、窓口で聞くには？",
        "instruction": "場面に合う英語を一つ選んでください。",
        "options": [
          {
            "en": "Can we check the date?",
            "ja": "日付を確認してみる？",
            "correct": false,
            "id": "choice-1",
            "feedback": "この表現は「日付を確認してみる？」という意味です。"
          },
          {
            "en": "Is there a train tomorrow?",
            "ja": "明日の列車はありますか。",
            "correct": true,
            "id": "choice-2",
            "feedback": "「Is there a train tomorrow?」は「明日の列車はありますか。」という意味です。"
          },
          {
            "en": "I'll come back later.",
            "ja": "あとでまた来ます。",
            "correct": false,
            "id": "choice-3",
            "feedback": "この表現は「あとでまた来ます。」という意味です。"
          }
        ]
      },
      "goalIds": [],
      "category": "travel",
      "fictionNote": "実在する地名を舞台にしています。登場人物・施設の描写・川辺で起きる事件は創作です。",
      "storyEvidence": {
        "status": "fiction",
        "sourceIds": [],
        "confirmedFacts": [],
        "dramatization": [
          "登場人物・施設の描写・川辺で起きる事件は創作。"
        ]
      }
    },
    "dialogue": [
      {
        "id": "th-03-ren-01",
        "episodeId": "th-03",
        "panel": 2,
        "speaker": "レン",
        "en": "Is there a train tomorrow?",
        "ja": "明日の列車はありますか。",
        "phraseId": "th-03-phrase-01"
      },
      {
        "id": "th-03-rail-clerk-02",
        "episodeId": "th-03",
        "panel": 2,
        "speaker": "駅員",
        "en": "Morning or evening?",
        "ja": "朝と夜、どちらがいいですか。",
        "phraseId": "th-03-phrase-02"
      },
      {
        "id": "th-03-ren-03",
        "episodeId": "th-03",
        "panel": 3,
        "speaker": "レン",
        "en": "I'll come back later.",
        "ja": "あとでまた来ます。",
        "phraseId": "th-03-phrase-03"
      },
      {
        "id": "th-03-nok-04",
        "episodeId": "th-03",
        "panel": 4,
        "speaker": "ノック",
        "en": "That's not the name I saw.",
        "ja": "俺が見た名前と違う。",
        "phraseId": "th-03-phrase-04"
      },
      {
        "id": "th-03-rat-05",
        "episodeId": "th-03",
        "panel": 5,
        "speaker": "ラット",
        "en": "Can we check the date?",
        "ja": "日付を確認してみる？",
        "phraseId": "th-03-phrase-05"
      },
      {
        "id": "th-03-ren-06",
        "episodeId": "th-03",
        "panel": 5,
        "speaker": "レン",
        "en": "This is your copy. Let's keep it here.",
        "ja": "あなたの控えだ。ここに置いておこう。"
      },
      {
        "id": "th-03-ren-07",
        "episodeId": "th-03",
        "panel": 6,
        "speaker": "レン",
        "en": "Was that before or after the boat left?",
        "ja": "それは船が出る前、それとも後？",
        "phraseId": "th-03-phrase-06"
      },
      {
        "id": "th-03-nok-08",
        "episodeId": "th-03",
        "panel": 6,
        "speaker": "ノック",
        "en": "Before. I remember closing the gate afterwards.",
        "ja": "前だよ。そのあと柵を閉めたから覚えてる。"
      }
    ],
    "phrases": [
      {
        "id": "th-03-phrase-01",
        "en": "Is there a train tomorrow?",
        "ja": "明日の列車はありますか。",
        "episodeIds": [
          "th-03"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "transport",
          "trouble"
        ]
      },
      {
        "id": "th-03-phrase-02",
        "en": "Morning or evening?",
        "ja": "朝と夜、どちらがいいですか。",
        "episodeIds": [
          "th-03"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "transport",
          "trouble"
        ]
      },
      {
        "id": "th-03-phrase-03",
        "en": "I'll come back later.",
        "ja": "あとでまた来ます。",
        "episodeIds": [
          "th-03"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "transport",
          "trouble"
        ]
      },
      {
        "id": "th-03-phrase-04",
        "en": "That's not the name I saw.",
        "ja": "俺が見た名前と違う。",
        "episodeIds": [
          "th-03"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "transport",
          "trouble"
        ]
      },
      {
        "id": "th-03-phrase-05",
        "en": "Can we check the date?",
        "ja": "日付を確認してみる？",
        "episodeIds": [
          "th-03"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "transport",
          "trouble"
        ]
      },
      {
        "id": "th-03-phrase-06",
        "en": "Was that before or after the boat left?",
        "ja": "それは船が出る前、それとも後？",
        "episodeIds": [
          "th-03"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "transport",
          "trouble"
        ]
      }
    ]
  },
  "th-04": {
    "episode": {
      "title": "台所、使ってもいいですか。",
      "summary": "川沿いの宿。レンは頼り、ノックは戻ることを自分で決める。",
      "place": "バンコク／川沿いの宿",
      "travelerMoment": "宿の台所で、ノックが先に言った。「俺の代わりに話さないでほしい。」",
      "status": "published",
      "scriptedComic": true,
      "personIds": [
        "staff",
        "local"
      ],
      "situationIds": [
        "stay",
        "food",
        "boundaries"
      ],
      "panels": [
        {
          "src": "./assets/noir-thailand/th-04-01.webp",
          "alt": "宿の共用台所を扇風機の下から見下ろす。",
          "caption": null,
          "layout": "wide",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-04-02.webp",
          "alt": "レンが流しのマイに台所を借りたいと頼む。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-04-03.webp",
          "alt": "火のついていないコンロ。鍋に水を足す手が止まる。",
          "caption": null,
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-04-04.webp",
          "alt": "格子の向こうの戸口にノックが立つ。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-04-05.webp",
          "alt": "皿を並べる手の上に湯気が重なる。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-04-06.webp",
          "alt": "二つ目の椀にご飯を盛る。",
          "caption": null,
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-04-07.webp",
          "alt": "戸口に二人が並び、川の方を見る。",
          "caption": "ノック「照らし合わせるなら、明日、パットさんに会おう。」",
          "layout": "wide",
          "width": 1120,
          "height": 630
        }
      ],
      "phraseIds": [
        "th-04-phrase-01",
        "th-04-phrase-02",
        "th-04-phrase-03",
        "th-04-phrase-04",
        "th-04-phrase-05",
        "th-04-phrase-06"
      ],
      "practice": {
        "speaker": "場面を思い出す",
        "prompt": "宿の共用台所を使っていいか、最初に確認するには？",
        "instruction": "場面に合う英語を一つ選んでください。",
        "options": [
          {
            "en": "Is anyone using this pot?",
            "ja": "この鍋、誰か使っていますか。",
            "correct": false,
            "id": "choice-1",
            "feedback": "この表現は「この鍋、誰か使っていますか。」という意味です。"
          },
          {
            "en": "Please don't speak for me.",
            "ja": "俺の代わりに話さないでほしい。",
            "correct": false,
            "id": "choice-2",
            "feedback": "この表現は「俺の代わりに話さないでほしい。」という意味です。"
          },
          {
            "en": "Can I use the kitchen?",
            "ja": "台所を使ってもいいですか。",
            "correct": true,
            "id": "choice-3",
            "feedback": "「Can I use the kitchen?」は「台所を使ってもいいですか。」という意味です。"
          }
        ]
      },
      "goalIds": [],
      "category": "travel",
      "fictionNote": "実在する地名を舞台にしています。登場人物・施設の描写・川辺で起きる事件は創作です。",
      "storyEvidence": {
        "status": "fiction",
        "sourceIds": [],
        "confirmedFacts": [],
        "dramatization": [
          "登場人物・施設の描写・川辺で起きる事件は創作。"
        ]
      }
    },
    "dialogue": [
      {
        "id": "th-04-ren-01",
        "episodeId": "th-04",
        "panel": 2,
        "speaker": "レン",
        "en": "Can I use the kitchen?",
        "ja": "台所を使ってもいいですか。",
        "phraseId": "th-04-phrase-01"
      },
      {
        "id": "th-04-mai-02",
        "episodeId": "th-04",
        "panel": 2,
        "speaker": "マイ",
        "en": "Could you wash this when you're done?",
        "ja": "使い終わったら、これを洗ってもらえますか。",
        "phraseId": "th-04-phrase-02"
      },
      {
        "id": "th-04-ren-03",
        "episodeId": "th-04",
        "panel": 3,
        "speaker": "レン",
        "en": "Is anyone using this pot?",
        "ja": "この鍋、誰か使っていますか。",
        "phraseId": "th-04-phrase-03"
      },
      {
        "id": "th-04-mai-04",
        "episodeId": "th-04",
        "panel": 3,
        "speaker": "マイ",
        "en": "Yes. The other one is mine.",
        "ja": "ええ。もうひとつは私のよ。"
      },
      {
        "id": "th-04-ren-05",
        "episodeId": "th-04",
        "panel": 4,
        "speaker": "レン",
        "en": "Do you want to sit down?",
        "ja": "座っていく？",
        "phraseId": "th-04-phrase-04"
      },
      {
        "id": "th-04-nok-06",
        "episodeId": "th-04",
        "panel": 4,
        "speaker": "ノック",
        "en": "Only for a minute.",
        "ja": "少しだけ。"
      },
      {
        "id": "th-04-nok-07",
        "episodeId": "th-04",
        "panel": 5,
        "speaker": "ノック",
        "en": "Please don't speak for me.",
        "ja": "俺の代わりに話さないでほしい。",
        "phraseId": "th-04-phrase-05"
      },
      {
        "id": "th-04-ren-08",
        "episodeId": "th-04",
        "panel": 5,
        "speaker": "レン",
        "en": "Okay. Tell me when you want me there.",
        "ja": "わかった。ついてきてほしいときに言って。"
      },
      {
        "id": "th-04-mai-09",
        "episodeId": "th-04",
        "panel": 6,
        "speaker": "マイ",
        "en": "Save some for later.",
        "ja": "あとでも食べられるよう、少し残して。",
        "phraseId": "th-04-phrase-06"
      }
    ],
    "phrases": [
      {
        "id": "th-04-phrase-01",
        "en": "Can I use the kitchen?",
        "ja": "台所を使ってもいいですか。",
        "episodeIds": [
          "th-04"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "stay",
          "food",
          "boundaries"
        ]
      },
      {
        "id": "th-04-phrase-02",
        "en": "Could you wash this when you're done?",
        "ja": "使い終わったら、これを洗ってもらえますか。",
        "episodeIds": [
          "th-04"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "stay",
          "food",
          "boundaries"
        ]
      },
      {
        "id": "th-04-phrase-03",
        "en": "Is anyone using this pot?",
        "ja": "この鍋、誰か使っていますか。",
        "episodeIds": [
          "th-04"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "stay",
          "food",
          "boundaries"
        ]
      },
      {
        "id": "th-04-phrase-04",
        "en": "Do you want to sit down?",
        "ja": "座っていく？",
        "episodeIds": [
          "th-04"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "stay",
          "food",
          "boundaries"
        ]
      },
      {
        "id": "th-04-phrase-05",
        "en": "Please don't speak for me.",
        "ja": "俺の代わりに話さないでほしい。",
        "episodeIds": [
          "th-04"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "stay",
          "food",
          "boundaries"
        ]
      },
      {
        "id": "th-04-phrase-06",
        "en": "Save some for later.",
        "ja": "あとでも食べられるよう、少し残して。",
        "episodeIds": [
          "th-04"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "stay",
          "food",
          "boundaries"
        ]
      }
    ]
  },
  "th-05": {
    "episode": {
      "title": "箱を探す前に。",
      "summary": "元受け渡し係パット。荷物の中身と二つの原記録が分かる。",
      "place": "バンコク／ラットの店",
      "travelerMoment": "青い箱の中身を知ったレンは、なくなった物だけでなく、残った二枚の控えを見る。",
      "status": "published",
      "scriptedComic": true,
      "personIds": [
        "local",
        "friend"
      ],
      "situationIds": [
        "trouble",
        "boundaries"
      ],
      "panels": [
        {
          "src": "./assets/noir-thailand/th-05-01.webp",
          "alt": "ラットが青い箱を結ぶのと同じ白い紐を広げる。",
          "caption": "受取人がはっきりしない荷物は、共同窓口の保留棚に預ける決まりだ。棚の確認は、受け付けの控えが必要になる。",
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-05-02.webp",
          "alt": "店の量りの向こうにパットが来る。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-05-03.webp",
          "alt": "ラットが小さな引き出しの鍵を持つ。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-05-04.webp",
          "alt": "水差しを挟んで二種類の控えが置かれる。",
          "caption": "〔発送控え・計上票〕どちらにも記されていた受取人は、川沿いの船員協同組合。",
          "layout": "wide",
          "width": 1120,
          "height": 738
        },
        {
          "src": "./assets/noir-thailand/th-05-05.webp",
          "alt": "レンは許可を得るまでページに触れない。",
          "caption": null,
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-05-06.webp",
          "alt": "パットが二つの用紙を並べ直す。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-05-07.webp",
          "alt": "黄昏の店先。外はまだ明るい。",
          "caption": "ラット「元の名義は一つ。差し替えの順番は、見た人に聞かないと。」",
          "layout": "wide",
          "width": 1120,
          "height": 630
        }
      ],
      "phraseIds": [
        "th-05-phrase-01",
        "th-05-phrase-02",
        "th-05-phrase-03",
        "th-05-phrase-04",
        "th-05-phrase-05",
        "th-05-phrase-06"
      ],
      "practice": {
        "speaker": "場面を思い出す",
        "prompt": "相手の手元にある資料を見てもいいか尋ねるには？",
        "instruction": "場面に合う英語を一つ選んでください。",
        "options": [
          {
            "en": "It belongs to the boat workers.",
            "ja": "船の仕事をする人たちのものよ。",
            "correct": false,
            "id": "choice-1",
            "feedback": "この表現は「船の仕事をする人たちのものよ。」という意味です。"
          },
          {
            "en": "May I see that page?",
            "ja": "そのページを見てもいいですか。",
            "correct": true,
            "id": "choice-2",
            "feedback": "「May I see that page?」は「そのページを見てもいいですか。」という意味です。"
          },
          {
            "en": "Can we check the receipt?",
            "ja": "受取控えを確認できる？",
            "correct": false,
            "id": "choice-3",
            "feedback": "この表現は「受取控えを確認できる？」という意味です。"
          }
        ]
      },
      "goalIds": [],
      "category": "travel",
      "fictionNote": "実在する地名を舞台にしています。登場人物・施設の描写・川辺で起きる事件は創作です。",
      "storyEvidence": {
        "status": "fiction",
        "sourceIds": [],
        "confirmedFacts": [],
        "dramatization": [
          "登場人物・施設の描写・川辺で起きる事件は創作。"
        ]
      }
    },
    "dialogue": [
      {
        "id": "th-05-rat-01",
        "episodeId": "th-05",
        "panel": 2,
        "speaker": "ラット",
        "en": "Can we check the receipt?",
        "ja": "受取控えを確認できる？",
        "phraseId": "th-05-phrase-01"
      },
      {
        "id": "th-05-pat-02",
        "episodeId": "th-05",
        "panel": 2,
        "speaker": "パット",
        "en": "What was in the box?",
        "ja": "箱には何が入っていたの？",
        "phraseId": "th-05-phrase-02"
      },
      {
        "id": "th-05-rat-03",
        "episodeId": "th-05",
        "panel": 3,
        "speaker": "ラット",
        "en": "It belongs to the boat workers.",
        "ja": "船の仕事をする人たちのものよ。",
        "phraseId": "th-05-phrase-03"
      },
      {
        "id": "th-05-rat-04",
        "episodeId": "th-05",
        "panel": 3,
        "speaker": "ラット",
        "en": "It held their signed delivery receipts.",
        "ja": "皆が署名した配達の控えが入っていたの。"
      },
      {
        "id": "th-05-pat-05",
        "episodeId": "th-05",
        "panel": 4,
        "speaker": "パット",
        "en": "This is a separate record.",
        "ja": "こっちは別に取ってある記録よ。",
        "phraseId": "th-05-phrase-04"
      },
      {
        "id": "th-05-ren-06",
        "episodeId": "th-05",
        "panel": 5,
        "speaker": "レン",
        "en": "May I see that page?",
        "ja": "そのページを見てもいいですか。",
        "phraseId": "th-05-phrase-05"
      },
      {
        "id": "th-05-pat-07",
        "episodeId": "th-05",
        "panel": 5,
        "speaker": "パット",
        "en": "You can read it here.",
        "ja": "ここで読むだけならね。"
      },
      {
        "id": "th-05-pat-08",
        "episodeId": "th-05",
        "panel": 6,
        "speaker": "パット",
        "en": "The names should match.",
        "ja": "ふたつの名義は一致するはずよ。",
        "phraseId": "th-05-phrase-06"
      }
    ],
    "phrases": [
      {
        "id": "th-05-phrase-01",
        "en": "Can we check the receipt?",
        "ja": "受取控えを確認できる？",
        "episodeIds": [
          "th-05"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-05-phrase-02",
        "en": "What was in the box?",
        "ja": "箱には何が入っていたの？",
        "episodeIds": [
          "th-05"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-05-phrase-03",
        "en": "It belongs to the boat workers.",
        "ja": "船の仕事をする人たちのものよ。",
        "episodeIds": [
          "th-05"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-05-phrase-04",
        "en": "This is a separate record.",
        "ja": "こっちは別に取ってある記録よ。",
        "episodeIds": [
          "th-05"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-05-phrase-05",
        "en": "May I see that page?",
        "ja": "そのページを見てもいいですか。",
        "episodeIds": [
          "th-05"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-05-phrase-06",
        "en": "The names should match.",
        "ja": "ふたつの名義は一致するはずよ。",
        "episodeIds": [
          "th-05"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      }
    ]
  },
  "th-06": {
    "episode": {
      "title": "隣、座ってもいいですか。",
      "summary": "船員たちの夕食。噂と目撃を分ける。",
      "place": "バンコク／川沿いの食堂",
      "travelerMoment": "食堂で広まった話には、見た人の言葉と、人づての言葉が混ざっていた。",
      "status": "published",
      "scriptedComic": true,
      "personIds": [
        "local",
        "friend"
      ],
      "situationIds": [
        "food",
        "boundaries",
        "trouble"
      ],
      "panels": [
        {
          "src": "./assets/noir-thailand/th-06-01.webp",
          "alt": "食器棚越しの席。椅子が一脚だけ空いている。",
          "caption": null,
          "layout": "wide",
          "width": 1120,
          "height": 630
        },
        {
          "src": "./assets/noir-thailand/th-06-02.webp",
          "alt": "レンは椅子を引く前に、ノックに声をかける。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 630
        },
        {
          "src": "./assets/noir-thailand/th-06-03.webp",
          "alt": "箸に手を伸ばしたまま、レンが止まる。",
          "caption": null,
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-06-04.webp",
          "alt": "食堂の騒がしさの手前で、ノックが声を落とす。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-06-05.webp",
          "alt": "ラットが身を乗り出して伝聞だと説明する。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-06-06.webp",
          "alt": "届く時刻の違う三枚の皿。",
          "caption": null,
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-06-07.webp",
          "alt": "手すりが雨に濡れる。軒下ではノックが語り始める。",
          "caption": "先に口を開かなかった。ノックは差し替えられた票を見たときのことを、自分から話し始めた。",
          "layout": "wide",
          "width": 1120,
          "height": 630
        }
      ],
      "phraseIds": [
        "th-06-phrase-01",
        "th-06-phrase-02",
        "th-06-phrase-03",
        "th-06-phrase-04",
        "th-06-phrase-05",
        "th-06-phrase-06"
      ],
      "practice": {
        "speaker": "場面を思い出す",
        "prompt": "隣の席が空いているか、座る前に聞くには？",
        "instruction": "場面に合う英語を一つ選んでください。",
        "options": [
          {
            "en": "Is this seat free?",
            "ja": "ここ、空いていますか。",
            "correct": true,
            "id": "choice-1",
            "feedback": "「Is this seat free?」は「ここ、空いていますか。」という意味です。"
          },
          {
            "en": "Were you there that morning?",
            "ja": "あの朝、そこにいた？",
            "correct": false,
            "id": "choice-2",
            "feedback": "この表現は「あの朝、そこにいた？」という意味です。"
          },
          {
            "en": "I heard it from someone else.",
            "ja": "それは人づてに聞いた話だよ。",
            "correct": false,
            "id": "choice-3",
            "feedback": "この表現は「それは人づてに聞いた話だよ。」という意味です。"
          }
        ]
      },
      "goalIds": [],
      "category": "relationships",
      "fictionNote": "実在する地名を舞台にしています。登場人物・施設の描写・川辺で起きる事件は創作です。",
      "storyEvidence": {
        "status": "fiction",
        "sourceIds": [],
        "confirmedFacts": [],
        "dramatization": [
          "登場人物・施設の描写・川辺で起きる事件は創作。"
        ]
      }
    },
    "dialogue": [
      {
        "id": "th-06-ren-01",
        "episodeId": "th-06",
        "panel": 2,
        "speaker": "レン",
        "en": "Is this seat free?",
        "ja": "ここ、空いていますか。",
        "phraseId": "th-06-phrase-01"
      },
      {
        "id": "th-06-nok-02",
        "episodeId": "th-06",
        "panel": 2,
        "speaker": "ノック",
        "en": "Go ahead.",
        "ja": "どうぞ。",
        "phraseId": "th-06-phrase-02"
      },
      {
        "id": "th-06-ren-03",
        "episodeId": "th-06",
        "panel": 3,
        "speaker": "レン",
        "en": "Were you there that morning?",
        "ja": "あの朝、そこにいた？",
        "phraseId": "th-06-phrase-03"
      },
      {
        "id": "th-06-nok-04",
        "episodeId": "th-06",
        "panel": 4,
        "speaker": "ノック",
        "en": "I only saw the new name.",
        "ja": "俺が見たのは、差し替え後の名前だけだよ。",
        "phraseId": "th-06-phrase-04"
      },
      {
        "id": "th-06-rat-05",
        "episodeId": "th-06",
        "panel": 5,
        "speaker": "ラット",
        "en": "I heard it from someone else.",
        "ja": "それは人づてに聞いた話だよ。",
        "phraseId": "th-06-phrase-05"
      },
      {
        "id": "th-06-ren-06",
        "episodeId": "th-06",
        "panel": 5,
        "speaker": "レン",
        "en": "Then let's leave it out for now.",
        "ja": "なら、その話はいったん外しておこう。"
      },
      {
        "id": "th-06-nok-07",
        "episodeId": "th-06",
        "panel": 6,
        "speaker": "ノック",
        "en": "Can we talk after we eat?",
        "ja": "食べてから話してもいい？",
        "phraseId": "th-06-phrase-06"
      }
    ],
    "phrases": [
      {
        "id": "th-06-phrase-01",
        "en": "Is this seat free?",
        "ja": "ここ、空いていますか。",
        "episodeIds": [
          "th-06"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "food",
          "boundaries",
          "trouble"
        ]
      },
      {
        "id": "th-06-phrase-02",
        "en": "Go ahead.",
        "ja": "どうぞ。",
        "episodeIds": [
          "th-06"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "food",
          "boundaries",
          "trouble"
        ]
      },
      {
        "id": "th-06-phrase-03",
        "en": "Were you there that morning?",
        "ja": "あの朝、そこにいた？",
        "episodeIds": [
          "th-06"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "food",
          "boundaries",
          "trouble"
        ]
      },
      {
        "id": "th-06-phrase-04",
        "en": "I only saw the new name.",
        "ja": "俺が見たのは、差し替え後の名前だけだよ。",
        "episodeIds": [
          "th-06"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "food",
          "boundaries",
          "trouble"
        ]
      },
      {
        "id": "th-06-phrase-05",
        "en": "I heard it from someone else.",
        "ja": "それは人づてに聞いた話だよ。",
        "episodeIds": [
          "th-06"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "food",
          "boundaries",
          "trouble"
        ]
      },
      {
        "id": "th-06-phrase-06",
        "en": "Can we talk after we eat?",
        "ja": "食べてから話してもいい？",
        "episodeIds": [
          "th-06"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "food",
          "boundaries",
          "trouble"
        ]
      }
    ]
  },
  "th-07": {
    "episode": {
      "title": "そういえば、名前は？",
      "summary": "船着き場の立ち話。レンも、自分の呼ばれ方を選ぶ。",
      "place": "バンコク／朝の船着き場",
      "travelerMoment": "「レンでいいよ」。川辺で名乗った名前と、絵葉書に書かれた名前は違う。",
      "status": "published",
      "scriptedComic": true,
      "personIds": [
        "local",
        "friend"
      ],
      "situationIds": [
        "first-meeting",
        "boundaries"
      ],
      "panels": [
        {
          "src": "./assets/noir-thailand/th-07-01.webp",
          "alt": "屋根の斜線と、荷を運ぶ人の足どり。",
          "caption": null,
          "layout": "wide",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-07-02.webp",
          "alt": "結び紐を手にしたノックがレンを振り返る。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-07-03.webp",
          "alt": "時計のそばに伏せた絵葉書。川の写真を表にしている。",
          "caption": null,
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-07-04.webp",
          "alt": "結び終わった紐からノックが手を離す。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-07-05-wake-v1.webp",
          "alt": "人通りのある川沿い。ウェイクが白い右袖をのぞかせ、レンに封筒を差し出す。",
          "caption": "ノックと話していた僕のほうへ、ウェイクが封筒を差し出した。",
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-07-06.webp",
          "alt": "青い布を手首に巻いたノックが、閉じた封筒をウェイクへ押し戻す。",
          "caption": null,
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-07-07.webp",
          "alt": "川沿いをノックとレンが並んで歩く。",
          "caption": "ノック「パットさん、昼に宿で話せるって。」",
          "layout": "wide",
          "width": 1120,
          "height": 747
        }
      ],
      "phraseIds": [
        "th-07-phrase-01",
        "th-07-phrase-02",
        "th-07-phrase-03",
        "th-07-phrase-04",
        "th-07-phrase-05",
        "th-07-phrase-06"
      ],
      "practice": {
        "speaker": "場面を思い出す",
        "prompt": "相手をどんな名前で呼べばよいか聞くには？",
        "instruction": "場面に合う英語を一つ選んでください。",
        "options": [
          {
            "en": "What should I call you?",
            "ja": "何て呼べばいい？",
            "correct": true,
            "id": "choice-1",
            "feedback": "「What should I call you?」は「何て呼べばいい？」という意味です。"
          },
          {
            "en": "I'd like to keep this to myself.",
            "ja": "これは、自分だけにしまっておきたい。",
            "correct": false,
            "id": "choice-2",
            "feedback": "この表現は「これは、自分だけにしまっておきたい。」という意味です。"
          },
          {
            "en": "I can save you some trouble.",
            "ja": "面倒を減らしてあげられますよ。",
            "correct": false,
            "id": "choice-3",
            "feedback": "この表現は「面倒を減らしてあげられますよ。」という意味です。"
          }
        ]
      },
      "goalIds": [],
      "category": "relationships",
      "fictionNote": "実在する地名を舞台にしています。登場人物・施設の描写・川辺で起きる事件は創作です。",
      "storyEvidence": {
        "status": "fiction",
        "sourceIds": [],
        "confirmedFacts": [],
        "dramatization": [
          "登場人物・施設の描写・川辺で起きる事件は創作。"
        ]
      }
    },
    "dialogue": [
      {
        "id": "th-07-nok-01",
        "episodeId": "th-07",
        "panel": 2,
        "speaker": "ノック",
        "en": "What should I call you?",
        "ja": "何て呼べばいい？",
        "phraseId": "th-07-phrase-01"
      },
      {
        "id": "th-07-ren-02",
        "episodeId": "th-07",
        "panel": 2,
        "speaker": "レン",
        "en": "Just call me Ren.",
        "ja": "レンでいいよ。",
        "phraseId": "th-07-phrase-02"
      },
      {
        "id": "th-07-ren-03",
        "episodeId": "th-07",
        "panel": 3,
        "speaker": "レン",
        "en": "I'd like to keep this to myself.",
        "ja": "これは、自分だけにしまっておきたい。",
        "phraseId": "th-07-phrase-03"
      },
      {
        "id": "th-07-nok-04",
        "episodeId": "th-07",
        "panel": 4,
        "speaker": "ノック",
        "en": "That's up to you.",
        "ja": "それはレンが決めることだよ。",
        "phraseId": "th-07-phrase-04"
      },
      {
        "id": "th-07-wake-05",
        "episodeId": "th-07",
        "panel": 5,
        "speaker": "ウェイク",
        "en": "I can save you some trouble.",
        "ja": "面倒を減らしてあげられますよ。",
        "phraseId": "th-07-phrase-05"
      },
      {
        "id": "th-07-ren-06",
        "episodeId": "th-07",
        "panel": 5,
        "speaker": "レン",
        "en": "What would I be agreeing to?",
        "ja": "何に同意することになるんですか。"
      },
      {
        "id": "th-07-nok-07",
        "episodeId": "th-07",
        "panel": 6,
        "speaker": "ノック",
        "en": "I'd rather read it first.",
        "ja": "まず読んでからにしたいです。",
        "phraseId": "th-07-phrase-06"
      }
    ],
    "phrases": [
      {
        "id": "th-07-phrase-01",
        "en": "What should I call you?",
        "ja": "何て呼べばいい？",
        "episodeIds": [
          "th-07"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "first-meeting",
          "boundaries"
        ]
      },
      {
        "id": "th-07-phrase-02",
        "en": "Just call me Ren.",
        "ja": "レンでいいよ。",
        "episodeIds": [
          "th-07"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "first-meeting",
          "boundaries"
        ]
      },
      {
        "id": "th-07-phrase-03",
        "en": "I'd like to keep this to myself.",
        "ja": "これは、自分だけにしまっておきたい。",
        "episodeIds": [
          "th-07"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "first-meeting",
          "boundaries"
        ]
      },
      {
        "id": "th-07-phrase-04",
        "en": "That's up to you.",
        "ja": "それはレンが決めることだよ。",
        "episodeIds": [
          "th-07"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "first-meeting",
          "boundaries"
        ]
      },
      {
        "id": "th-07-phrase-05",
        "en": "I can save you some trouble.",
        "ja": "面倒を減らしてあげられますよ。",
        "episodeIds": [
          "th-07"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "first-meeting",
          "boundaries"
        ]
      },
      {
        "id": "th-07-phrase-06",
        "en": "I'd rather read it first.",
        "ja": "まず読んでからにしたいです。",
        "episodeIds": [
          "th-07"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "first-meeting",
          "boundaries"
        ]
      }
    ]
  },
  "th-08": {
    "episode": {
      "title": "また同じ宿ですね。",
      "summary": "再会。パット自身が見た順番を取り戻す。",
      "place": "バンコク／宿の共用玄関",
      "travelerMoment": "パットが書き残したのは二つの時刻。どちらが先かを覚えていた。",
      "status": "published",
      "scriptedComic": true,
      "personIds": [
        "local",
        "friend"
      ],
      "situationIds": [
        "first-meeting",
        "boundaries",
        "trouble"
      ],
      "panels": [
        {
          "src": "./assets/noir-thailand/th-08-01.webp",
          "alt": "宿の鍵箱。見覚えのない鍵が増えている。",
          "caption": null,
          "layout": "quiet",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-08-02.webp",
          "alt": "パットとレンが玄関で椅子を引く。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-08-03.webp",
          "alt": "マイが庭を横切って布巾を取り込む。",
          "caption": null,
          "layout": "wide",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-08-04.webp",
          "alt": "パットは自分の作業記録を開いて見せる。",
          "caption": "パットは受付を辞めたあとも、ときどき朝の締めに立ち会っていた。",
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-08-05.webp",
          "alt": "二つの時刻を、パットの指が一行ずつたどる。",
          "caption": "〔パットの記録〕09:00 差し替わった票を確認。09:30 船が出発。",
          "layout": "quiet",
          "width": 1120,
          "height": 1120
        },
        {
          "src": "./assets/noir-thailand/th-08-06.webp",
          "alt": "ラットが来ても、パットは記録を手放さない。",
          "caption": null,
          "layout": "standard",
          "width": 1120,
          "height": 747
        },
        {
          "src": "./assets/noir-thailand/th-08-07.webp",
          "alt": "門の外を、誰かの影が通り過ぎる。",
          "caption": "パットが見たのは、票が先、船があと。誰が箱を持ち去ったかを語ったわけではない。",
          "layout": "wide",
          "width": 1120,
          "height": 747
        }
      ],
      "phraseIds": [
        "th-08-phrase-01",
        "th-08-phrase-02",
        "th-08-phrase-03",
        "th-08-phrase-04",
        "th-08-phrase-05",
        "th-08-phrase-06"
      ],
      "practice": {
        "speaker": "場面を思い出す",
        "prompt": "うわさではなく、自分の目で見たのか確認するには？",
        "instruction": "場面に合う英語を一つ選んでください。",
        "options": [
          {
            "en": "Please leave my address out.",
            "ja": "私の住所は伏せてね。",
            "correct": false,
            "id": "choice-1",
            "feedback": "この表現は「私の住所は伏せてね。」という意味です。"
          },
          {
            "en": "I was hoping you'd be here.",
            "ja": "ここにいてくれるといいと思ってたの。",
            "correct": false,
            "id": "choice-2",
            "feedback": "この表現は「ここにいてくれるといいと思ってたの。」という意味です。"
          },
          {
            "en": "Did you see it yourself?",
            "ja": "ご自分で見たんですか。",
            "correct": true,
            "id": "choice-3",
            "feedback": "「Did you see it yourself?」は「ご自分で見たんですか。」という意味です。"
          }
        ]
      },
      "goalIds": [],
      "category": "relationships",
      "fictionNote": "実在する地名を舞台にしています。登場人物・施設の描写・川辺で起きる事件は創作です。",
      "storyEvidence": {
        "status": "fiction",
        "sourceIds": [],
        "confirmedFacts": [],
        "dramatization": [
          "登場人物・施設の描写・川辺で起きる事件は創作。"
        ]
      }
    },
    "dialogue": [
      {
        "id": "th-08-ren-01",
        "episodeId": "th-08",
        "panel": 2,
        "speaker": "レン",
        "en": "Good to see you again.",
        "ja": "また会えてよかったです。",
        "phraseId": "th-08-phrase-01"
      },
      {
        "id": "th-08-pat-02",
        "episodeId": "th-08",
        "panel": 2,
        "speaker": "パット",
        "en": "I was hoping you'd be here.",
        "ja": "ここにいてくれるといいと思ってたの。",
        "phraseId": "th-08-phrase-02"
      },
      {
        "id": "th-08-pat-03",
        "episodeId": "th-08",
        "panel": 4,
        "speaker": "パット",
        "en": "I wrote down the time.",
        "ja": "時刻を書き留めておいたの。",
        "phraseId": "th-08-phrase-03"
      },
      {
        "id": "th-08-ren-04",
        "episodeId": "th-08",
        "panel": 4,
        "speaker": "レン",
        "en": "Did you see it yourself?",
        "ja": "ご自分で見たんですか。",
        "phraseId": "th-08-phrase-04"
      },
      {
        "id": "th-08-pat-05",
        "episodeId": "th-08",
        "panel": 5,
        "speaker": "パット",
        "en": "I saw the new slip at nine.",
        "ja": "九時に新しい票を見たわ。"
      },
      {
        "id": "th-08-pat-06",
        "episodeId": "th-08",
        "panel": 5,
        "speaker": "パット",
        "en": "The boat left half an hour later.",
        "ja": "船が出たのは、その三十分後。"
      },
      {
        "id": "th-08-ren-07",
        "episodeId": "th-08",
        "panel": 6,
        "speaker": "レン",
        "en": "Can we use this part?",
        "ja": "この箇所を使ってもいいですか。",
        "phraseId": "th-08-phrase-05"
      },
      {
        "id": "th-08-pat-08",
        "episodeId": "th-08",
        "panel": 6,
        "speaker": "パット",
        "en": "Please leave my address out.",
        "ja": "私の住所は伏せてね。",
        "phraseId": "th-08-phrase-06"
      }
    ],
    "phrases": [
      {
        "id": "th-08-phrase-01",
        "en": "Good to see you again.",
        "ja": "また会えてよかったです。",
        "episodeIds": [
          "th-08"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "first-meeting",
          "boundaries",
          "trouble"
        ]
      },
      {
        "id": "th-08-phrase-02",
        "en": "I was hoping you'd be here.",
        "ja": "ここにいてくれるといいと思ってたの。",
        "episodeIds": [
          "th-08"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "first-meeting",
          "boundaries",
          "trouble"
        ]
      },
      {
        "id": "th-08-phrase-03",
        "en": "I wrote down the time.",
        "ja": "時刻を書き留めておいたの。",
        "episodeIds": [
          "th-08"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "first-meeting",
          "boundaries",
          "trouble"
        ]
      },
      {
        "id": "th-08-phrase-04",
        "en": "Did you see it yourself?",
        "ja": "ご自分で見たんですか。",
        "episodeIds": [
          "th-08"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "first-meeting",
          "boundaries",
          "trouble"
        ]
      },
      {
        "id": "th-08-phrase-05",
        "en": "Can we use this part?",
        "ja": "この箇所を使ってもいいですか。",
        "episodeIds": [
          "th-08"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "first-meeting",
          "boundaries",
          "trouble"
        ]
      },
      {
        "id": "th-08-phrase-06",
        "en": "Please leave my address out.",
        "ja": "私の住所は伏せてね。",
        "episodeIds": [
          "th-08"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "first-meeting",
          "boundaries",
          "trouble"
        ]
      }
    ]
  },
  "th-09": {
    "episode": {
      "title": "あと一泊、空いていますか。",
      "summary": "レンが移動を遅らせ、地元の三人に判断を返す。",
      "place": "バンコク／宿から共同窓口へ",
      "travelerMoment": "同じベッドにもう一泊。次に何をするかは、ノックたちが決める。",
      "status": "published",
      "scriptedComic": true,
      "personIds": [
        "staff",
        "local"
      ],
      "situationIds": [
        "stay",
        "boundaries"
      ],
      "panels": [
        {
          "src": "./assets/noir-thailand/th-09-01.webp",
          "alt": "宿の屋上の階段。レンの足が止まり、濡れた屋根が見える。",
          "caption": "一泊のつもりが、宿を何度か延ばした。北行きの切符は、まだ買っていない。",
          "layout": "wide",
          "width": 960,
          "height": 640
        },
        {
          "src": "./assets/noir-thailand/th-09-02.webp",
          "alt": "レンが受付のマイに延泊を尋ねる。",
          "caption": null,
          "layout": "standard",
          "width": 960,
          "height": 640
        },
        {
          "src": "./assets/noir-thailand/th-09-03.webp",
          "alt": "宿帳のそばの鍵をレンが受け取る。",
          "caption": null,
          "layout": "quiet",
          "width": 960,
          "height": 960
        },
        {
          "src": "./assets/noir-thailand/th-09-04.webp",
          "alt": "ラットが店の戸を半分開ける。中にはノックが待っている。",
          "caption": null,
          "layout": "standard",
          "width": 960,
          "height": 640
        },
        {
          "src": "./assets/noir-thailand/th-09-05.webp",
          "alt": "共同窓口に向かうラット、ノック、最後尾のレン。",
          "caption": null,
          "layout": "wide",
          "width": 960,
          "height": 640
        },
        {
          "src": "./assets/noir-thailand/th-09-06.webp",
          "alt": "レンの指がポケットのはがきの角に触れる。",
          "caption": null,
          "layout": "quiet",
          "width": 960,
          "height": 960
        },
        {
          "src": "./assets/noir-thailand/th-09-07.webp",
          "alt": "閉まる前の共同窓口を三人が見ている。",
          "caption": "ラット「明日の朝。正面から行こう。」",
          "layout": "standard",
          "width": 960,
          "height": 640
        }
      ],
      "phraseIds": [
        "th-09-phrase-01",
        "th-09-phrase-02",
        "th-09-phrase-03",
        "th-09-phrase-04",
        "th-09-phrase-05",
        "th-09-phrase-06"
      ],
      "practice": {
        "speaker": "場面を思い出す",
        "prompt": "宿に翌晩もベッドの空きがあるか確認するには？",
        "instruction": "場面に合う英語を一つ選んでください。",
        "options": [
          {
            "en": "I'd like to tell them myself.",
            "ja": "自分で話したい。",
            "correct": false,
            "id": "choice-1",
            "feedback": "この表現は「自分で話したい。」という意味です。"
          },
          {
            "en": "Do you have a bed for one more night?",
            "ja": "あと一泊、空いているベッドはありますか。",
            "correct": true,
            "id": "choice-2",
            "feedback": "「Do you have a bed for one more night?」は「あと一泊、空いているベッドはありますか。」という意味です。"
          },
          {
            "en": "I'll stay one more night.",
            "ja": "もう一泊します。",
            "correct": false,
            "id": "choice-3",
            "feedback": "この表現は「もう一泊します。」という意味です。"
          }
        ]
      },
      "goalIds": [],
      "category": "travel",
      "fictionNote": "実在する地名を舞台にしています。登場人物・施設の描写・川辺で起きる事件は創作です。",
      "storyEvidence": {
        "status": "fiction",
        "sourceIds": [],
        "confirmedFacts": [],
        "dramatization": [
          "登場人物・施設の描写・川辺で起きる事件は創作。"
        ]
      }
    },
    "dialogue": [
      {
        "id": "th-09-ren-01",
        "episodeId": "th-09",
        "panel": 2,
        "speaker": "レン",
        "en": "Do you have a bed for one more night?",
        "ja": "あと一泊、空いているベッドはありますか。",
        "phraseId": "th-09-phrase-01"
      },
      {
        "id": "th-09-mai-02",
        "episodeId": "th-09",
        "panel": 2,
        "speaker": "マイ",
        "en": "The same bed is free.",
        "ja": "同じベッドが空いています。",
        "phraseId": "th-09-phrase-02"
      },
      {
        "id": "th-09-ren-03",
        "episodeId": "th-09",
        "panel": 3,
        "speaker": "レン",
        "en": "I'll stay one more night.",
        "ja": "もう一泊します。",
        "phraseId": "th-09-phrase-03"
      },
      {
        "id": "th-09-ren-04",
        "episodeId": "th-09",
        "panel": 4,
        "speaker": "レン",
        "en": "What would you like to do?",
        "ja": "どうしたいですか。",
        "phraseId": "th-09-phrase-04"
      },
      {
        "id": "th-09-rat-05",
        "episodeId": "th-09",
        "panel": 4,
        "speaker": "ラット",
        "en": "I want the workers paid.",
        "ja": "働いた人たちにお金を払ってほしい。"
      },
      {
        "id": "th-09-nok-06",
        "episodeId": "th-09",
        "panel": 5,
        "speaker": "ノック",
        "en": "I'd like to tell them myself.",
        "ja": "自分で話したい。",
        "phraseId": "th-09-phrase-05"
      },
      {
        "id": "th-09-ren-07",
        "episodeId": "th-09",
        "panel": 6,
        "speaker": "レン",
        "en": "I'll come with you if you want.",
        "ja": "よければ、一緒に行くよ。",
        "phraseId": "th-09-phrase-06"
      }
    ],
    "phrases": [
      {
        "id": "th-09-phrase-01",
        "en": "Do you have a bed for one more night?",
        "ja": "あと一泊、空いているベッドはありますか。",
        "episodeIds": [
          "th-09"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "stay",
          "boundaries"
        ]
      },
      {
        "id": "th-09-phrase-02",
        "en": "The same bed is free.",
        "ja": "同じベッドが空いています。",
        "episodeIds": [
          "th-09"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "stay",
          "boundaries"
        ]
      },
      {
        "id": "th-09-phrase-03",
        "en": "I'll stay one more night.",
        "ja": "もう一泊します。",
        "episodeIds": [
          "th-09"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "stay",
          "boundaries"
        ]
      },
      {
        "id": "th-09-phrase-04",
        "en": "What would you like to do?",
        "ja": "どうしたいですか。",
        "episodeIds": [
          "th-09"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "stay",
          "boundaries"
        ]
      },
      {
        "id": "th-09-phrase-05",
        "en": "I'd like to tell them myself.",
        "ja": "自分で話したい。",
        "episodeIds": [
          "th-09"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "stay",
          "boundaries"
        ]
      },
      {
        "id": "th-09-phrase-06",
        "en": "I'll come with you if you want.",
        "ja": "よければ、一緒に行くよ。",
        "episodeIds": [
          "th-09"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "stay",
          "boundaries"
        ]
      }
    ]
  },
  "th-10": {
    "episode": {
      "title": "その話、聞いてもいい？",
      "summary": "共同窓口。ウェイクが名前を変えた理由を読者に出す。",
      "place": "バンコク／共同窓口",
      "travelerMoment": "ウェイクが差し出した受取票には、名前を書ける余白が一つだけ残っていた。",
      "status": "published",
      "scriptedComic": true,
      "personIds": [
        "local",
        "friend"
      ],
      "situationIds": [
        "trouble",
        "boundaries"
      ],
      "panels": [
        {
          "src": "./assets/noir-thailand/th-10-01.webp",
          "alt": "ガラスに客の影が重なる。ラットは窓口へ進む。",
          "caption": null,
          "layout": "wide",
          "width": 960,
          "height": 640
        },
        {
          "src": "./assets/noir-thailand/th-10-02.webp",
          "alt": "レンが席の端で、地元の三人が話し始めるのを待つ。",
          "caption": null,
          "layout": "standard",
          "width": 960,
          "height": 640
        },
        {
          "src": "./assets/noir-thailand/th-10-03-wake-v1.webp",
          "alt": "名刺の裏を手にしたウェイクが、白い右袖をのぞかせ、空の署名欄を指す。",
          "caption": "〔受取票〕元の宛先への引き渡し完了。署名欄は空白。",
          "layout": "quiet",
          "width": 960,
          "height": 960
        },
        {
          "src": "./assets/noir-thailand/th-10-04-wake-v2.webp",
          "alt": "レンは列の端に椅子をずらし、ウェイクに尋ねる。",
          "caption": null,
          "layout": "standard",
          "width": 960,
          "height": 640
        },
        {
          "src": "./assets/noir-thailand/th-10-05-wake-v1.webp",
          "alt": "ラットの指が用紙の支払い欄へ移る。",
          "caption": "名義を一つにすれば、船員たちはウェイクを通さず精算できなくなる。",
          "layout": "standard",
          "width": 960,
          "height": 640
        },
        {
          "src": "./assets/noir-thailand/th-10-06.webp",
          "alt": "ノックが署名のない受取票を引き寄せる。",
          "caption": null,
          "layout": "quiet",
          "width": 960,
          "height": 960
        },
        {
          "src": "./assets/noir-thailand/th-10-07-wake-v2.webp",
          "alt": "ウェイクが、署名を求める受取票を卓上でレンの方へ滑らせる。",
          "caption": "「旅行者なら公平でしょう」。ここに名前を書けば、また北へ行くことだけ考えていられる。見ていない引き渡しを、済んだことにして。",
          "layout": "wide",
          "width": 960,
          "height": 640
        }
      ],
      "phraseIds": [
        "th-10-phrase-01",
        "th-10-phrase-02",
        "th-10-phrase-03",
        "th-10-phrase-04",
        "th-10-phrase-05",
        "th-10-phrase-06"
      ],
      "practice": {
        "speaker": "場面を思い出す",
        "prompt": "この欄に誰の名前を書くのか確かめるには？",
        "instruction": "場面に合う英語を一つ選んでください。",
        "options": [
          {
            "en": "Whose name goes here?",
            "ja": "ここに入るのは誰の名前ですか。",
            "correct": true,
            "id": "choice-1",
            "feedback": "「Whose name goes here?」は「ここに入るのは誰の名前ですか。」という意味です。"
          },
          {
            "en": "I haven't signed anything.",
            "ja": "俺はまだ何にも署名していません。",
            "correct": false,
            "id": "choice-2",
            "feedback": "この表現は「俺はまだ何にも署名していません。」という意味です。"
          },
          {
            "en": "Please, have a seat.",
            "ja": "どうぞ、座って。",
            "correct": false,
            "id": "choice-3",
            "feedback": "この表現は「どうぞ、座って。」という意味です。"
          }
        ]
      },
      "goalIds": [],
      "category": "relationships",
      "fictionNote": "実在する地名を舞台にしています。登場人物・施設の描写・川辺で起きる事件は創作です。",
      "storyEvidence": {
        "status": "fiction",
        "sourceIds": [],
        "confirmedFacts": [],
        "dramatization": [
          "登場人物・施設の描写・川辺で起きる事件は創作。"
        ]
      }
    },
    "dialogue": [
      {
        "id": "th-10-ren-01",
        "episodeId": "th-10",
        "panel": 2,
        "speaker": "レン",
        "en": "Mind if I join you?",
        "ja": "同席してもいいですか。",
        "phraseId": "th-10-phrase-01"
      },
      {
        "id": "th-10-rat-02",
        "episodeId": "th-10",
        "panel": 2,
        "speaker": "ラット",
        "en": "Please, have a seat.",
        "ja": "どうぞ、座って。",
        "phraseId": "th-10-phrase-02"
      },
      {
        "id": "th-10-wake-03",
        "episodeId": "th-10",
        "panel": 3,
        "speaker": "ウェイク",
        "en": "I need one name on the form.",
        "ja": "用紙に名前が一つ要るんです。",
        "phraseId": "th-10-phrase-03"
      },
      {
        "id": "th-10-ren-04",
        "episodeId": "th-10",
        "panel": 4,
        "speaker": "レン",
        "en": "Whose name goes here?",
        "ja": "ここに入るのは誰の名前ですか。",
        "phraseId": "th-10-phrase-04"
      },
      {
        "id": "th-10-wake-05",
        "episodeId": "th-10",
        "panel": 4,
        "speaker": "ウェイク",
        "en": "Mine. I asked for the change before the boat left.",
        "ja": "私です。船が出る前に、名義を変えるよう頼みました。"
      },
      {
        "id": "th-10-wake-06",
        "episodeId": "th-10",
        "panel": 4,
        "speaker": "ウェイク",
        "en": "One office can keep the boats running.",
        "ja": "窓口が一つなら、船は回せます。"
      },
      {
        "id": "th-10-rat-07",
        "episodeId": "th-10",
        "panel": 5,
        "speaker": "ラット",
        "en": "Who gets paid first?",
        "ja": "最初にお金を受け取るのは誰？",
        "phraseId": "th-10-phrase-05"
      },
      {
        "id": "th-10-wake-08",
        "episodeId": "th-10",
        "panel": 5,
        "speaker": "ウェイク",
        "en": "My office. Then I settle with the crews.",
        "ja": "まずうちの事務所です。そのあと船員に払います。"
      },
      {
        "id": "th-10-nok-09",
        "episodeId": "th-10",
        "panel": 6,
        "speaker": "ノック",
        "en": "I haven't signed anything.",
        "ja": "俺はまだ何にも署名していません。",
        "phraseId": "th-10-phrase-06"
      }
    ],
    "phrases": [
      {
        "id": "th-10-phrase-01",
        "en": "Mind if I join you?",
        "ja": "同席してもいいですか。",
        "episodeIds": [
          "th-10"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-10-phrase-02",
        "en": "Please, have a seat.",
        "ja": "どうぞ、座って。",
        "episodeIds": [
          "th-10"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-10-phrase-03",
        "en": "I need one name on the form.",
        "ja": "用紙に名前が一つ要るんです。",
        "episodeIds": [
          "th-10"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-10-phrase-04",
        "en": "Whose name goes here?",
        "ja": "ここに入るのは誰の名前ですか。",
        "episodeIds": [
          "th-10"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-10-phrase-05",
        "en": "Who gets paid first?",
        "ja": "最初にお金を受け取るのは誰？",
        "episodeIds": [
          "th-10"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-10-phrase-06",
        "en": "I haven't signed anything.",
        "ja": "俺はまだ何にも署名していません。",
        "episodeIds": [
          "th-10"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      }
    ]
  },
  "th-11": {
    "episode": {
      "title": "速さだけでは、越せない川。",
      "summary": "山場。署名を断り、ノックが事実を話し、箱と記録を別々に扱う。",
      "place": "バンコク／共同窓口と川",
      "travelerMoment": "レンはペンを取らなかった。窓口で、ノックはようやく自分の見たことを話す。",
      "status": "published",
      "scriptedComic": true,
      "personIds": [
        "staff",
        "local"
      ],
      "situationIds": [
        "trouble",
        "boundaries"
      ],
      "panels": [
        {
          "src": "./assets/noir-thailand/th-11-01.webp",
          "alt": "机の中央のペンに、レンは手を伸ばさない。",
          "caption": null,
          "layout": "quiet",
          "width": 1080,
          "height": 1080
        },
        {
          "src": "./assets/noir-thailand/th-11-02.webp",
          "alt": "ノックは他の客と同じ列に並ぶ。後ろにパットがいる。",
          "caption": null,
          "layout": "standard",
          "width": 1080,
          "height": 720
        },
        {
          "src": "./assets/noir-thailand/th-11-03.webp",
          "alt": "共同窓口の女性係員がラット、ノック、パットの控えを照合する。",
          "caption": "ラットとパットが元の名義を示し、ノックとパットが新しい票を見た順番を説明した。",
          "layout": "wide",
          "width": 1080,
          "height": 608
        },
        {
          "src": "./assets/noir-thailand/th-11-04-wake-v1.webp",
          "alt": "ノックが票と船の順を説明する。ウェイクの両手は机の自分の側にある。",
          "caption": "今度は遮られても、ノックは見たことを最後まで話した。",
          "layout": "standard",
          "width": 1080,
          "height": 720
        },
        {
          "src": "./assets/noir-thailand/th-11-05.webp",
          "alt": "女性係員が二つの控えを前に、結論を保留する。",
          "caption": "名義と支払いは保留。二者の立ち会いで原票を確認する。",
          "layout": "quiet",
          "width": 1080,
          "height": 1080
        },
        {
          "src": "./assets/noir-thailand/th-11-06.webp",
          "alt": "白い紐が残る青い木箱を係員がラットに示す。",
          "caption": "箱は船に乗っていなかった。名義が違って、保留棚に残っていた。中には、署名済みの配達控えが揃っていた。",
          "layout": "standard",
          "width": 1080,
          "height": 720
        },
        {
          "src": "./assets/noir-thailand/th-11-07-wake-v1.webp",
          "alt": "ウェイクは窓辺に立ち、対岸を背に走り去る船を見送る。",
          "caption": "船はいつもどおり出た。机の上に、ペンが一本残った。",
          "layout": "wide",
          "width": 1080,
          "height": 608
        }
      ],
      "phraseIds": [
        "th-11-phrase-01",
        "th-11-phrase-02",
        "th-11-phrase-03",
        "th-11-phrase-04",
        "th-11-phrase-05",
        "th-11-phrase-06"
      ],
      "practice": {
        "speaker": "場面を思い出す",
        "prompt": "目撃していない事実について、署名を断るには？",
        "instruction": "場面に合う英語を一つ選んでください。",
        "options": [
          {
            "en": "Could you go over that one more time?",
            "ja": "そのところを、もう一度説明してもらえますか。",
            "correct": false,
            "id": "choice-1",
            "feedback": "この表現は「そのところを、もう一度説明してもらえますか。」という意味です。"
          },
          {
            "en": "We'll check both copies first.",
            "ja": "まず二つの控えを確認します。",
            "correct": false,
            "id": "choice-2",
            "feedback": "この表現は「まず二つの控えを確認します。」という意味です。"
          },
          {
            "en": "I can't sign for something I didn't see.",
            "ja": "見ていないことに署名はできません。",
            "correct": true,
            "id": "choice-3",
            "feedback": "「I can't sign for something I didn't see.」は「見ていないことに署名はできません。」という意味です。"
          }
        ]
      },
      "goalIds": [],
      "category": "travel",
      "fictionNote": "実在する地名を舞台にしています。登場人物・施設の描写・川辺で起きる事件は創作です。",
      "storyEvidence": {
        "status": "fiction",
        "sourceIds": [],
        "confirmedFacts": [],
        "dramatization": [
          "登場人物・施設の描写・川辺で起きる事件は創作。"
        ]
      }
    },
    "dialogue": [
      {
        "id": "th-11-ren-01",
        "episodeId": "th-11",
        "panel": 1,
        "speaker": "レン",
        "en": "I can't sign for something I didn't see.",
        "ja": "見ていないことに署名はできません。",
        "phraseId": "th-11-phrase-01"
      },
      {
        "id": "th-11-nok-02",
        "episodeId": "th-11",
        "panel": 2,
        "speaker": "ノック",
        "en": "Can I tell you what I saw?",
        "ja": "俺が見たことを話してもいいですか。",
        "phraseId": "th-11-phrase-02"
      },
      {
        "id": "th-11-joint-clerk-03",
        "episodeId": "th-11",
        "panel": 3,
        "speaker": "共同窓口係",
        "en": "Could you go over that one more time?",
        "ja": "そのところを、もう一度説明してもらえますか。",
        "phraseId": "th-11-phrase-03"
      },
      {
        "id": "th-11-nok-04",
        "episodeId": "th-11",
        "panel": 4,
        "speaker": "ノック",
        "en": "The new slip was there before we left.",
        "ja": "新しい票は俺たちが出る前にありました。",
        "phraseId": "th-11-phrase-04"
      },
      {
        "id": "th-11-wake-05",
        "episodeId": "th-11",
        "panel": 4,
        "speaker": "ウェイク",
        "en": "You can't make everyone wait.",
        "ja": "全員を待たせるわけにはいかないでしょう。"
      },
      {
        "id": "th-11-joint-clerk-06",
        "episodeId": "th-11",
        "panel": 5,
        "speaker": "共同窓口係",
        "en": "We'll check both copies first.",
        "ja": "まず二つの控えを確認します。",
        "phraseId": "th-11-phrase-05"
      },
      {
        "id": "th-11-rat-07",
        "episodeId": "th-11",
        "panel": 6,
        "speaker": "ラット",
        "en": "Let's keep it here for now.",
        "ja": "ひとまずここで預かってもらいましょう。",
        "phraseId": "th-11-phrase-06"
      }
    ],
    "phrases": [
      {
        "id": "th-11-phrase-01",
        "en": "I can't sign for something I didn't see.",
        "ja": "見ていないことに署名はできません。",
        "episodeIds": [
          "th-11"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-11-phrase-02",
        "en": "Can I tell you what I saw?",
        "ja": "俺が見たことを話してもいいですか。",
        "episodeIds": [
          "th-11"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-11-phrase-03",
        "en": "Could you go over that one more time?",
        "ja": "そのところを、もう一度説明してもらえますか。",
        "episodeIds": [
          "th-11"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-11-phrase-04",
        "en": "The new slip was there before we left.",
        "ja": "新しい票は俺たちが出る前にありました。",
        "episodeIds": [
          "th-11"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-11-phrase-05",
        "en": "We'll check both copies first.",
        "ja": "まず二つの控えを確認します。",
        "episodeIds": [
          "th-11"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      },
      {
        "id": "th-11-phrase-06",
        "en": "Let's keep it here for now.",
        "ja": "ひとまずここで預かってもらいましょう。",
        "episodeIds": [
          "th-11"
        ],
        "personIds": [
          "staff",
          "local"
        ],
        "situationIds": [
          "trouble",
          "boundaries"
        ]
      }
    ]
  },
  "th-12": {
    "episode": {
      "title": "どうして旅をしているの？",
      "summary": "北行き。タイ編の事件を閉じ、絵葉書の宛名だけは残る。",
      "place": "バンコクからチェンマイへ／夜行列車",
      "travelerMoment": "北行きの車窓が明るくなったころ、バンコクから電話が鳴った。",
      "status": "published",
      "scriptedComic": true,
      "personIds": [
        "local",
        "friend"
      ],
      "situationIds": [
        "farewell",
        "transport",
        "food"
      ],
      "panels": [
        {
          "src": "./assets/noir-thailand/th-12-01.webp",
          "alt": "早朝の店先でラットが青い箱から配達控えを出す。",
          "caption": "元の受取人が確認できた。ラットと船員たちが精算を進める。",
          "layout": "wide",
          "width": 1080,
          "height": 608
        },
        {
          "src": "./assets/noir-thailand/th-12-02.webp",
          "alt": "ラットがノックとレンにそれぞれ控えと朝食を渡す。",
          "caption": null,
          "layout": "standard",
          "width": 1080,
          "height": 720
        },
        {
          "src": "./assets/noir-thailand/th-12-03.webp",
          "alt": "ノックが椅子から落ちそうなリュックのひもを押さえる。",
          "caption": null,
          "layout": "quiet",
          "width": 1080,
          "height": 1080
        },
        {
          "src": "./assets/noir-thailand/th-12-04.webp",
          "alt": "ノックはレンの絵葉書の写真の面を見る。",
          "caption": null,
          "layout": "standard",
          "width": 1080,
          "height": 720
        },
        {
          "src": "./assets/noir-thailand/th-12-05.webp",
          "alt": "日没の車窓。引き込み線がグラスに反射する。",
          "caption": "夕方、北へ向かう夜行列車に乗った。",
          "layout": "wide",
          "width": 1080,
          "height": 720
        },
        {
          "src": "./assets/noir-thailand/th-12-06.webp",
          "alt": "一晩明けた車窓に山並み。ノックは電話の向こう。",
          "caption": "一夜明けた。チェンマイの手前で、バンコクからノックの電話が入った。",
          "layout": "standard",
          "width": 1080,
          "height": 720
        },
        {
          "src": "./assets/noir-thailand/th-12-07.webp",
          "alt": "レンが絵葉書を荷物にしまう。折れた角だけが見える。",
          "caption": "北を回ったら、シェムリアップの小さな上映室へ行ってみよう。旅の映像を扱う人たちなら、この川を撮った人に心当たりがあるかもしれない。見せるのは、絵葉書の写真の面だけだ。",
          "layout": "quiet",
          "width": 1080,
          "height": 1080
        }
      ],
      "phraseIds": [
        "th-12-phrase-01",
        "th-12-phrase-02",
        "th-12-phrase-03",
        "th-12-phrase-04",
        "th-12-phrase-05",
        "th-12-phrase-06"
      ],
      "practice": {
        "speaker": "場面を思い出す",
        "prompt": "別れ際に『戻ったら話す』と伝えるには？",
        "instruction": "場面に合う英語を一つ選んでください。",
        "options": [
          {
            "en": "I'm glad you told me.",
            "ja": "話してくれて、よかった。",
            "correct": false,
            "id": "choice-1",
            "feedback": "この表現は「話してくれて、よかった。」という意味です。"
          },
          {
            "en": "Do you know who sent this?",
            "ja": "これを送った人、知ってる？",
            "correct": false,
            "id": "choice-2",
            "feedback": "この表現は「これを送った人、知ってる？」という意味です。"
          },
          {
            "en": "I'll tell you when I come back.",
            "ja": "戻ったら話すよ。",
            "correct": true,
            "id": "choice-3",
            "feedback": "「I'll tell you when I come back.」は「戻ったら話すよ。」という意味です。"
          }
        ]
      },
      "goalIds": [],
      "category": "relationships",
      "fictionNote": "実在する地名を舞台にしています。登場人物・施設の描写・川辺で起きる事件は創作です。",
      "storyEvidence": {
        "status": "fiction",
        "sourceIds": [],
        "confirmedFacts": [],
        "dramatization": [
          "登場人物・施設の描写・川辺で起きる事件は創作。"
        ]
      },
      "arcEnd": true
    },
    "dialogue": [
      {
        "id": "th-12-rat-01",
        "episodeId": "th-12",
        "panel": 2,
        "speaker": "ラット",
        "en": "We can take it from here.",
        "ja": "ここからは私たちでやれるよ。",
        "phraseId": "th-12-phrase-01"
      },
      {
        "id": "th-12-ren-02",
        "episodeId": "th-12",
        "panel": 2,
        "speaker": "レン",
        "en": "I'm glad you told me.",
        "ja": "話してくれて、よかった。",
        "phraseId": "th-12-phrase-02"
      },
      {
        "id": "th-12-nok-03",
        "episodeId": "th-12",
        "panel": 3,
        "speaker": "ノック",
        "en": "Will you come back?",
        "ja": "また戻ってくる？",
        "phraseId": "th-12-phrase-03"
      },
      {
        "id": "th-12-ren-04",
        "episodeId": "th-12",
        "panel": 4,
        "speaker": "レン",
        "en": "Do you know who sent this?",
        "ja": "これを送った人、知ってる？",
        "phraseId": "th-12-phrase-04"
      },
      {
        "id": "th-12-nok-05",
        "episodeId": "th-12",
        "panel": 4,
        "speaker": "ノック",
        "en": "No. But they knew where you'd look.",
        "ja": "知らない。でも、レンがどこを見るかは知ってたみたいだ。"
      },
      {
        "id": "th-12-nok-06",
        "episodeId": "th-12",
        "panel": 6,
        "speaker": "ノック",
        "en": "Why do you travel?",
        "ja": "どうして旅をしてるの？",
        "stage": "電話越し（バンコク）",
        "phraseId": "th-12-phrase-05"
      },
      {
        "id": "th-12-ren-07",
        "episodeId": "th-12",
        "panel": 6,
        "speaker": "レン",
        "en": "I used to have a shorter answer.",
        "ja": "前なら、もっと短く答えられたよ。"
      },
      {
        "id": "th-12-ren-08",
        "episodeId": "th-12",
        "panel": 7,
        "speaker": "レン",
        "en": "I'll tell you when I come back.",
        "ja": "戻ったら話すよ。",
        "phraseId": "th-12-phrase-06"
      }
    ],
    "phrases": [
      {
        "id": "th-12-phrase-01",
        "en": "We can take it from here.",
        "ja": "ここからは私たちでやれるよ。",
        "episodeIds": [
          "th-12"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "farewell",
          "transport",
          "food"
        ]
      },
      {
        "id": "th-12-phrase-02",
        "en": "I'm glad you told me.",
        "ja": "話してくれて、よかった。",
        "episodeIds": [
          "th-12"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "farewell",
          "transport",
          "food"
        ]
      },
      {
        "id": "th-12-phrase-03",
        "en": "Will you come back?",
        "ja": "また戻ってくる？",
        "episodeIds": [
          "th-12"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "farewell",
          "transport",
          "food"
        ]
      },
      {
        "id": "th-12-phrase-04",
        "en": "Do you know who sent this?",
        "ja": "これを送った人、知ってる？",
        "episodeIds": [
          "th-12"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "farewell",
          "transport",
          "food"
        ]
      },
      {
        "id": "th-12-phrase-05",
        "en": "Why do you travel?",
        "ja": "どうして旅をしてるの？",
        "episodeIds": [
          "th-12"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "farewell",
          "transport",
          "food"
        ]
      },
      {
        "id": "th-12-phrase-06",
        "en": "I'll tell you when I come back.",
        "ja": "戻ったら話すよ。",
        "episodeIds": [
          "th-12"
        ],
        "personIds": [
          "local",
          "friend"
        ],
        "situationIds": [
          "farewell",
          "transport",
          "food"
        ]
      }
    ]
  }
};
export const thailandPhrases = Object.values(thailand).flatMap(x => x.phrases);
export const thailandDialogue = Object.values(thailand).flatMap(x => x.dialogue);
