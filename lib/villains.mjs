import {roadImage} from './image-origin.mjs?v=1';
const dossiers = [
  {
    id: 'wake', country: 'タイ編', name: 'ウェイク', roman: 'WAKE', type: '川辺の配送を取り仕切る調整役',
    episode: 'th-02', debut: 'タイ編 第2話「まだ、渡していない。」',
    picture: 'https://djnaoyaman.github.io/bpc-images/assets/villains/wake-v1.webp', alt: '暗い朱を左身頃に入れた黒い上着と、白い右袖口のウェイク',
    line: 'Let me handle this.', translation: '「ここは私に任せて。」',
    outfit: '黒い上着の左に、暗い朱の大きな一面。白いのは右の袖口だけ。受取票へ手を伸ばすたび、その白が先に目に入る。',
    belief: '窓口は一つでいい。船も仕事も止めないためなら、名前を一つにまとめるのがいちばん早いと考えている。',
    act: 'まず椅子と水を出す。人が腰を下ろした頃には、本人に向けられた質問にもう答えている。',
    colors: ['#252421', '#923e32', '#dfd4b3']
  },
  {
    id: 'half-ticket', country: '南部アフリカ編', name: '半券屋', roman: 'HALF-TICKET', type: 'ヴィクトリアの滝を売り込む広告屋',
    episode: 'zf-01', debut: '南部アフリカ編 第1話「一枚で全部」',
    picture: 'https://djnaoyaman.github.io/bpc-images/assets/villains/half-ticket-v1.webp', alt: '黒い雨具と白い手袋で、四角い窓を開けた印刷見本を手にする半券屋',
    line: 'See both sides in one day.', translation: '「両岸を一日で見られます。」',
    outfit: '折り目が鋭い黒い雨具に、白手袋。手にした印刷見本には四角い窓が開いている。そこからのぞく片目と、隠れない口元が目印。',
    belief: '旅の魅力は、ひと目で伝わる約束にしてこそ人を呼べる。複雑な話は、表紙から外して構わないと思っている。',
    act: '誰が歩き、誰が聞いた話なのか。入り組んだ二つの岸を、一枚の広告の中へ収めようとする。',
    colors: ['#282927', '#767871', '#e9e2ce']
  },
  {
    id: 'spool', country: 'シンガポール編', name: 'スプール', roman: 'SPOOL', type: '空港のカフェにいた、青い襟の男',
    episode: 'sg-01', debut: 'シンガポール編 第1話「世界を救う前に、朝ごはん。」',
    picture: 'https://djnaoyaman.github.io/bpc-images/assets/villains/spool-v1.webp', alt: '黒に近い葡萄色のコートで、片肩に青い欠け輪の襟を立て、琥珀色の駒を指に持つスプール',
    outfit: '黒に近い葡萄色のコート。片肩から大きくせり上がる青い襟は、輪の一部を切り取ったような形。駒にも、同じような欠けがある。',
    act: '卓上の琥珀色の駒を指一本で止める。銀色のケースを手に奥へ歩く灰色の客は、別人だ。',
    colors: ['#291f2c', '#284eb9', '#d69747']
  },
  {
    "id": "two-needles",
    "country": "オーストラリア編",
    "name": "二針",
    "roman": "TWO NEEDLES",
    "type": "ブロークンヒルの架空の展示ホールを取り仕切る男",
    "episode": "au-02",
    "debut": "オーストラリア編 第2話「表の入口は一つ？」",
    "picture": "https://djnaoyaman.github.io/bpc-images/assets/villains/two-needles-v1.webp",
    "alt": "赤茶の上着を着て紙を折る二針。白い両袖口に針の印がある。",
    "line": "One door is easier to explain.",
    "translation": "「入口が一つなら案内が簡単でしょう。」",
    "outfit": "肩に角のついた赤茶の上着。白い両袖口には、向きの違う針の印が一本ずつ入っている。",
    "belief": "入口が一つなら、客を迷わせずに済む。旅の話を伝えるときも、見せるところを先に選ぶ。",
    "act": "配置図を折って、もう一つの入口を隠す。そのあと、レンに撮影の札を渡す。",
    "colors": [
      "#753d29",
      "#d9bf91",
      "#2b2522"
    ]
  },
  {
    "id": "white-sail",
    "country": "オマーン編",
    "name": "白帆侯",
    "roman": "WHITE SAIL",
    "type": "舟の模型を展示に借りたい男",
    "episode": "oman-03",
    "debut": "オマーン編 第3話「完成の姿」",
    "picture": "https://djnaoyaman.github.io/bpc-images/assets/villains/white-sail-v1.webp",
    "alt": "片袖の張り出した生成りの上着を着た白帆侯。台の上の折りたたんだ紙に手を添える。",
    "line": "I’d like to show it closed.",
    "translation": "「閉じた姿で見せたいんです。」",
    "outfit": "帆布のような生成りの上着。片側だけに大きな袖が張り出す。胸元を留めるのは、小さな真鍮色の金具。",
    "belief": "骨組みの見える今の姿ではなく、完成した舟の輪郭を見せたい。",
    "act": "模型を借りたいと切り出す前に、折った紙の端をそろえる。その一枚に『持ち出しが決まれば、次の旅費は負担します。』と書いてある。",
    "colors": [
      "#e8d6b0",
      "#a4773f",
      "#272323"
    ]
  },
  {
    "id": "mujiya",
    "country": "ウズベキスタン編",
    "name": "無地屋",
    "roman": "MUJIYA",
    "type": "展示用の額を工房に持ってきた男",
    "episode": "uz-03",
    "debut": "ウズベキスタン編 第3話「空の額」",
    "picture": "https://djnaoyaman.github.io/bpc-images/assets/villains/mujiya-v1.webp",
    "alt": "繭のように肩が丸い象牙色の上着を着た無地屋が、黒い手袋で空の木枠に触れる。",
    "line": "Which piece will you show?",
    "translation": "「どれを展示するつもりですか？」",
    "outfit": "繭のように丸く張り出した象牙色の肩。黒い手袋は袖の奥まで伸び、布をそろえる指が灯りに浮かぶ。",
    "belief": "紙切れ一枚では、誰も足を止めない。展示するのは完成品一つでいい。作者名は一人だけ。",
    "act": "椅子の布の端をそろえてから、卓上に空の額を立てる。まだ何も入っていない額のそばで、ナヴォに展示品を尋ねる。",
    "colors": [
      "#d1b183",
      "#4f3424",
      "#1f1c1a"
    ]
  },
  {
    "id": "cover-maker",
    "country": "台湾・鹿港編",
    "name": "表紙屋",
    "roman": "COVER MAKER",
    "type": "案内図を一枚だけにすることを、展示資金の条件にした男",
    "episode": "tw-03",
    "debut": "台湾・鹿港編 第3話「表紙の下」",
    "picture": "https://djnaoyaman.github.io/bpc-images/assets/villains/cover-maker-v1.webp",
    "alt": "真珠色の上着から濃い藍の袖口をのぞかせ、古い図の上に重ねた光沢紙を手のひらで押さえる表紙屋。",
    "line": "We'll only fund the exhibit if you show just one map.",
    "translation": "「案内図を一枚だけ展示するなら、展示の資金を出します。」",
    "outfit": "折った紙のように、肩から腰へ斜めの線が走る真珠色の上着。袖を返すと、濃い藍がのぞく。",
    "belief": "来訪者の目に入る案内図は、一枚でいい。それが展示に資金を出す条件だ。",
    "act": "古い図に光沢紙を重ね、その角を押さえる。リンが指し、レンが持ち上げた紙は、来訪者に見えないように押し戻す。",
    "colors": [
      "#d2b18d",
      "#322e4f",
      "#543019"
    ]
  }
  ,{"id":"lumiere","country":"フェルメール 光の旅","name":"マルジュ","roman":"MARGE","type":"レンの「分かったつもり」に付けこむ声","episode":"vermeer-01","debut":"第1話「ミルクの落ちる音」","picture":"https://raw.githubusercontent.com/djnaoyaman/bpc-images/b4953b6d303e213f79fa253f0885636d20004880/assets/noir-vermeer/marge-costume-study-v1.webp","width":800,"height":1200,"alt":"黒いシルクハット、非対称な白い肩と腰、黒い筆跡のあるマルジュの衣装設定画。","line":"Turn the page. He'll be quiet again.","translation":"「めくってしまえば。また静かになるわよ」","outfit":"黒いシルクハット。白い肩と腰が左右で違う形に張り出し、布には黒い筆跡が走る。街でも美術館でもこの装い。掲載画は衣装の設定画で、劇中の姿を客観的に記録したものではない。","belief":"人は見にくいものを前にすると、見慣れた答えへ帰りたくなる。彼女は、その逃げ道を先に差し出す。","act":"レンが図録を閉じかけた瞬間に声をかける。見続けるか、自分で決めるところまで揺さぶってくる。","colors":["#18171a","#f5efe4","#665a56"]}
];

export const villainIds = new Set(dossiers.map(dossier => dossier.id));

export function renderVillainFile() {
  return `<section class="villain-file" aria-labelledby="villain-file-title">
    <header class="villain-file__intro"><p lang="en">ROAD TALK / VILLAIN FILE</p><h2 id="villain-file-title">ヴィラン名鑑</h2><span>彼らは何を着て、何を信じ、どう動くのか。</span></header>
    <div class="villain-file__grid">${dossiers.map((d, i) => `<article class="villain-card villain-card--${d.id}" aria-labelledby="villain-${d.id}">
      <div class="villain-card__art"><img width="${d.width||768}" height="${d.height||960}" src="${roadImage(d.picture)}" alt="${d.alt}" loading="lazy" decoding="async"><div class="villain-card__id"><span lang="en">FILE ${String(i + 1).padStart(2,'0')}</span><span>${d.country}</span></div><div class="villain-card__identity"><p lang="en">${d.roman}</p><h3 id="villain-${d.id}">${d.name}</h3></div></div>
      <div class="villain-card__body"><p class="villain-card__type">${d.type}</p>${d.line ? `<blockquote><p lang="en">${d.line}</p><span>${d.translation}</span></blockquote>` : ''}
        <dl><div><dt>装い</dt><dd>${d.outfit}</dd></div>${d.belief ? `<div><dt>信条</dt><dd>${d.belief}</dd></div>` : ''}<div><dt>行動</dt><dd>${d.act}</dd></div></dl>
        <div class="villain-card__footer"><span class="villain-card__swatches" aria-hidden="true">${d.colors.map(color => `<i style="--swatch:${color}"></i>`).join('')}</span><a href="#/read/${d.episode}"><span>初登場を読む</span> ${d.debut}</a></div>
      </div>
    </article>`).join('')}</div>
  </section>`;
}
