const id = 'sg-05';
export const sg05Phrases = [
  ['lost-found-item','I found this by the table.','テーブルのそばでこれを見つけました。','found のあとに見つけた物、by のあとにすぐそばの目印を置けます。','staff'],
  ['lost-look-like','What does it look like?','どんな見た目ですか。','色や形を先に言わず、相手に説明してもらうときに。','friend'],
  ['lost-where-last','Where did you last have it?','最後に手元にあったのはどこですか。','置き場所を決めつけず、相手の記憶をたどる聞き方。','friend'],
  ['lost-meet-lobby','Can we meet in the lobby at six?','6時にロビーで会えますか。','in で場所、at で時刻。どちらも一文で確認できます。','friend'],
  ['lost-by-front-desk','I’ll be by the front desk.','受付のそばにいます。','by は「すぐそば」。建物に入ってからの目印にも使えます。','friend'],
  ['lost-is-this-yours','Is this yours?','これはあなたのですか。','持ち主が分かったあと、手渡すときに確認するひと言。','friend'],
].map(([phraseId,en,ja,note,personId])=>({id:phraseId,en,ja,note,personIds:[personId],situationIds:['stay','trouble'],episodeIds:[id]}));

const p=(panel,who,n)=>[panel,who,sg05Phrases[n].en,sg05Phrases[n].ja,sg05Phrases[n].id];
const cast={ren:'レン',amir:'アミル',rina:'リナ'};
const lines=[
  p(3,'ren',0),
  [3,'amir','Rina called a minute ago. She lost a pouch.','さっきリナから電話があったよ。ポーチをなくしたって。'],
  [3,'amir','You can call her back from here.','ここから折り返していいよ。'],
  p(4,'ren',1),
  [4,'rina','It’s dark grey, with a red loop. There’s a yellow tag inside.','濃いグレーで、赤い輪っかが付いてる。内側に黄色いタグがあるよ。'],
  p(4,'ren',2),
  [4,'rina','I thought I left it at the café next door.','隣のカフェに置いてきたと思ってたんだけど。'],
  [5,'ren','I found it at the hostel. Are you at the café now?','見つけたのは宿だよ。いまカフェにいる？'],
  [5,'rina','Not anymore. I’m still out.','もう出たよ。まだ外にいるの。'],
  p(5,'rina',3),
  p(5,'ren',4),
  [6,'ren','Can we check for the yellow tag?','黄色いタグがあるか見てもいい？'],
  [6,'rina','Sure. It’s just inside the zip.','うん。ファスナーを開けてすぐのところ。'],
  p(7,'ren',5),
  [7,'rina','Yes. I was looking in the wrong place.','うん。探す場所を間違えてた。'],
  [8,'rina','Have you got time for tea?','お茶を飲む時間、ある？'],
  [8,'ren','I do now.','いまは、あるよ。']
];
export const sg05Dialogue=lines.map(([panel,who,en,ja,phraseId],i)=>({id:`sg05-${who}-${String(i+1).padStart(2,'0')}`,episodeId:id,panel,speaker:cast[who],en,ja,...(phraseId?{phraseId}:{})}));

const beats=[
  ['夕方の宿。窓から細い光が入る共用テーブルにレンが座っている。','窓の桟の影が、向かいの椅子まで伸びていた。','wide'],
  ['空いた席に、赤い輪の付いた小さな濃いグレーのポーチが残されている。','誰かが戻るかもしれない。コップ一杯ぶんだけ待って、それから受付へ。','quiet'],
  ['レンが受付にポーチを持ち込み、アミルが電話を指す。',null,''],
  ['宿の外にいるリナが電話越しにポーチの特徴を話す。',null,''],
  ['窓のそばでレンが電話をしながら、隣のカフェの方を見る。','探す場所と、会う場所。二つは別だった。',''],
  ['受付でポーチのファスナーを開けると、内側から小さな黄色いタグが見える。','赤い輪だけなら、ほかにもありそうだ。空港では、ケースの隣にいた男を持ち主だと思い込んだ。今度は、リナに聞いてから黄色いタグを確かめた。','quiet'],
  ['夕方の受付。レンが戻ってきたリナにポーチを手渡す。',null,''],
  ['日が暮れた宿の共用テーブルで、レンとリナが向かい合ってお茶を飲む。','六時を決めたのは、忘れ物のためだった。六時を過ぎて残ったのは、お茶のため。','wide']
];
const source={url:'https://note.com/banana310/n/n9fd5d64261dc',label:'ばなな｜旅と暮らし「小学生２人と夏休み旅行 in シンガポール」（2026年9月3日）'};
export const sg05Episode={
  status:'published',scriptedComic:true,personIds:['staff','friend','fellow-traveler'],situationIds:['stay','trouble'],
  place:'リトル・インディアの架空の宿',
  summary:'宿で拾ったポーチを返したいレン。リナが探していたのは隣のカフェだった。電話で持ち物の特徴を確かめ、今度は会う場所と時間を決める。',
  phraseIds:sg05Phrases.map(x=>x.id),
  panels:beats.map(([alt,caption,layout],i)=>({src:`./assets/panels/sg05-${String(i+1).padStart(2,'0')}.jpg`,alt,caption,layout,width:layout==='wide'?960:720,height:layout==='wide'?470:720})),
  storyEvidence:{status:'adapted',sourceIds:['web-sg-05'],confirmedFacts:['シンガポールで旅行者が配車サービスの車内にスマートフォンを置き忘れ、ホテルのコンシェルジュが問い合わせと運転手とのやりとりを仲介した。旅行者はスマートフォンを受け取ったと記している。'],dramatization:['宿の拾得物、ポーチの特徴、隣のカフェとの行き違い、登場人物、受け渡し場所・時刻、会話は創作。']},
  source,fictionNote:'シンガポールで車内に忘れたスマートフォンを、宿の人に連絡を助けてもらって取り戻した旅行記が手がかりです。ポーチ、宿、人物、待ち合わせと会話は創作です。',
  practice:{speaker:'電話で',prompt:'Can we meet in the lobby at six?',instruction:'6時にロビーで会うことになりました。受付のそばで待つと伝えるには？',options:[
    {id:'where',en:sg05Phrases[2].en,ja:sg05Phrases[2].ja,correct:false,feedback:'これは、最後に手元にあった場所を尋ねる表現です。'},
    {id:'desk',en:sg05Phrases[4].en,ja:sg05Phrases[4].ja,correct:true,feedback:'そうです。by the front desk なら、ロビーに着いてから探す目印まで伝わります。'},
    {id:'looks',en:sg05Phrases[1].en,ja:sg05Phrases[1].ja,correct:false,feedback:'これは、物の見た目を尋ねる表現です。'}
  ]},
  afterword:'向かいの席が、空席じゃなくなった。'
};
