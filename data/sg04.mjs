const id = 'sg-04';
export const sg04Phrases = [
  ['food-how-order','How do I order here?','ここではどうやって注文しますか。','注文する場所や手順が分からないときに。','staff'],
  ['food-comes-with','What comes with the chicken curry?','チキンカレーには何が付きますか。','the chicken curry を料理名に替えると、付け合わせを尋ねられます。','staff'],
  ['food-is-spicy','Is it spicy?','辛いですか。','「辛さ」を確かめるときの短いひと言。','staff'],
  ['food-sauce-on-side','Could I have the curry on the side?','カレーは別に添えてもらえますか。','on the side は「別添えで」。先に量を調整したいときに。','staff'],
  ['food-how-eat','How do you eat this?','これはどうやって食べるんですか。','食べ慣れない料理を、隣の人に聞いてみる。','local'],
  ['food-spoon','Could I have a spoon, please?','スプーンをいただけますか。','必要な道具を丁寧に頼む。a fork に替えても使えます。','staff'],
].map(([phraseId,en,ja,note,personId])=>({id:phraseId,en,ja,note,personIds:[personId],situationIds:['food'],episodeIds:[id]}));
const p = (panel,n) => [panel,'ren',sg04Phrases[n].en,sg04Phrases[n].ja,sg04Phrases[n].id];
const cast={ren:'レン',priya:'プリヤ',bala:'バラ'};
const lines=[
  p(2,0), [3,'priya','Right here. I can show you.','こちらでどうぞ。お見せしますね。'],
  p(3,1), [3,'priya','Rice and a piece of prata.','ごはんと、プラタが一枚付きます。'],
  p(4,2), [4,'priya','A little.','少し辛いですよ。'], p(4,3), [4,'priya','Of course.','もちろん。'],
  [5,'priya','Here you go.','はい、どうぞ。'],
  p(6,4), [6,'bala','Tear off a piece and dip it in the curry.','ひと口分ちぎって、カレーにつけるんだ。'],
  [7,'ren','Oh, that’s good.','あ、おいしい。'],
  p(5,5), [5,'priya','Sure.','はい、どうぞ。']
];
export const sg04Dialogue=lines.map(([panel,who,en,ja,phraseId],i)=>({id:`sg04-${who}-${String(i+1).padStart(2,'0')}`,episodeId:id,panel,speaker:cast[who],en,ja,...(phraseId?{phraseId}:{})})).sort((a,b)=>a.panel-b.panel);
const beats=[
  ['朝のリトル・インディア。レンが路地の食堂の前で、カウンターに並ぶ人たちに気づく。','朝の路地に、カレーの匂いがした。','wide'],
  ['列の後ろからレンが注文口を探している。','前の人をまねるつもりが、何をまねるのかが分からない。','quiet'],
  ['食堂のプリヤが、カウンターに並ぶ料理をレンに見せる。',null,''],
  ['レンはカウンター越しにプリヤへ辛さを尋ね、カレーを別添えで頼む。',null,'wide'],
  ['白い皿に乗ったバナナの葉とプラタ、ごはん。カレーは脇の小さな器に入っている。','小皿がひとつあるだけで、食べ始めるのがちょっと楽になる。','wide'],
  ['相席したバラが、自分の皿の上でプラタをちぎって見せる。',null,''],
  ['レンがちぎったプラタをカレーの器につけ、口元をほころばせる。',null,'quiet'],
  ['相席のテーブルに朝の光が差す。プリヤはカウンター側で次の客を迎える。','帰りに店の名前を見よう。明日、地図なしで来られるように。','wide']
];
const source={url:'https://jannersdownunder.wordpress.com/2009/04/',label:'Ruth & Jo’s Travel Blog「Our First Night: A Curry in Little India」（2009年4月）'};
export const sg04Episode={
  status:'published',scriptedComic:true,personIds:['staff','local'],situationIds:['food','first-meeting'],
  place:'リトル・インディアの架空の食堂',
  summary:'注文の流れが分からないレンは、辛さを聞き、カレーを別添えに。相席の人が、プラタの食べ方を教えてくれた。',
  phraseIds:sg04Phrases.map(x=>x.id),
  panels:beats.map(([alt,caption,layout],i)=>({src:`./assets/panels/sg04-${String(i+1).padStart(2,'0')}.jpg`,alt,caption,layout,width:layout==='wide'?960:720,height:layout==='wide'?470:720})),
  storyEvidence:{status:'adapted',sourceIds:['web-sg-02'],confirmedFacts:['旅行者の記録では、リトル・インディアの裏通りで行列のある食堂を選び、注文の仕方が分からず、店員に手助けしてもらった。'],dramatization:['夜の出来事を朝に移した。店・登場人物・料理の組み合わせ・相席・食べ方の説明・会話は創作。']},
  source,fictionNote:'リトル・インディアで初めて入った食堂で、店員に注文を助けてもらったという旅行記が手がかりです。原話は夜。朝食の場面、店、人物、会話は創作です。',
  practice:{speaker:'カウンターで',prompt:'A little spicy.',instruction:'カレーは自分で量を加減したいので、別添えをお願いします。何と言いますか？',options:[
    {id:'spicy',en:sg04Phrases[2].en,ja:sg04Phrases[2].ja,correct:false,feedback:'これは辛いかどうかを確認する言葉です。'},
    {id:'side',en:sg04Phrases[3].en,ja:sg04Phrases[3].ja,correct:true,feedback:'そうです。on the side を使うと「別添えで」と頼めます。'},
    {id:'spoon',en:sg04Phrases[5].en,ja:sg04Phrases[5].ja,correct:false,feedback:'こちらはスプーンをお願いする表現です。'}
  ]},
  afterword:'最初の朝ごはんなのに、帰り際には「また来る店」の方に入っていた。'
};
