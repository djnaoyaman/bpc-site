const id = 'sg-03';
export const sg03Phrases = [
  ['check-in','I’d like to check in, please.','チェックインをお願いします。','フロントで、チェックインしたいと伝える。','staff'],
  ['reservation-under-name','I have a reservation under Watase.','ワタセの名前で予約しています。','Watase の部分を予約に登録した名字に。','staff'],
  ['leave-bag-here','Could I leave my bag here?','ここに荷物を預けてもいいですか。','チェックイン前など、荷物をここに置いてもいいか尋ねる。','staff'],
  ['seat-taken','Is this seat taken?','この席、空いていますか。','椅子を指し、誰かが使っていないか訊く。','local'],
  ['which-bed','Which bed is mine?','私のベッドはどれですか。','相部屋で自分のベッドがどれか確かめる。','staff']
].map(([phraseId,en,ja,note,personId])=>({id:phraseId,en,ja,note,personIds:[personId],situationIds:phraseId === 'seat-taken' ? ['stay','first-meeting'] : ['stay'],episodeIds:[id]}));
const p = (panel, n) => [panel,'ren',sg03Phrases[n].en,sg03Phrases[n].ja,sg03Phrases[n].id];
const cast = {ren:'レン',amir:'アミル',rina:'リナ'};
const lines = [
  p(3,0), [3,'amir','Sure. What’s the name on the booking?','はい。ご予約のお名前は？'], p(3,1),
  [3,'amir','Thanks. Your bed isn’t ready yet.','ありがとうございます。ベッドの用意がまだなんです。'], p(5,2),
  [5,'amir','Of course. I’ll keep it behind the desk.','ええ。受付の奥でお預かりします。'],
  p(4,3), [4,'rina','No, go ahead.','空いてるよ。どうぞ。'],
  [6,'rina','Long journey?','長旅だった？'], [6,'ren','Yeah. I flew in this morning.','うん、今朝着いたところ。'],
  [7,'amir','Ren? Your bed’s ready.','レンさん？ ベッドの用意ができました。'], p(7,4),
  [7,'amir','B four, the top bunk.','B4の上段です。'],
  [8,'ren','Could you say that again, please?','もう一度言ってもらえますか。','ask-repeat'],
  [8,'amir','B four. This one.','B4。ここです。'],
  [9,'ren','Thank you.','ありがとうございます。']
];
export const sg03Dialogue = lines.map(([panel,who,en,ja,phraseId],i)=>({
  id:`sg03-${who}-${String(i+1).padStart(2,'0')}`,episodeId:id,panel,speaker:cast[who],en,ja,...(phraseId?{phraseId}:{})
})).sort((a,b)=>a.panel-b.panel);
const beats = [
  ['濡れたジャラン・ベサールの通りから、レンが小さな宿へ向かう。','やっと着いた。','wide'],
  ['宿の木のカウンター。時計の下に、受付が戻る時刻を知らせる札。','フロントには「あとで戻ります」の札。カバンを下ろしかけて、思い直した。','quiet'],
  ['戻ってきたアミルに、レンがスマホの予約画面を見せる。',null,''],
  ['共用室で写真を選ぶリナの横に、椅子がひとつ空いている。',null,''],
  ['カウンターに戻ったレンが、使い込んだバックパックを差し出す。','ひと息ついた。ベッドができるまで、街を歩いてみよう。',''],
  ['夕方、宿に戻ったレン。共用室で向かいに座ったリナと言葉を交わす。','街をひと回りして戻ると、同じテーブルに、さっきの人がいた。','wide'],
  ['アミルに案内された相部屋で、レンが二段ベッドを見上げる。','受付で荷物を受け取り、相部屋へ。',''],
  ['レンが振り返る。アミルの指が上の段を指している。',null,''],
  ['上段のベッドでレンが手帳を開く。バックパックは手の届く場所に。',null,'quiet'],
  ['夕方の光が窓を通り、まぶたを閉じるレンの枕を照らす。','今日だけの住所が、できた。','full']
];
const sizes = [[960,470],[720,720],[720,720],[720,720],[720,720],[960,470],[720,720],[720,720],[720,720],[720,720]];
export const sg03Episode = {
  status:'published',scriptedComic:true,personIds:['staff','local','someone-you-like'],situationIds:['stay','first-meeting'],
  phraseIds:[...sg03Phrases.map(p=>p.id),'ask-repeat'],
  panels:beats.map(([alt,caption,layout],i)=>({src:`./assets/panels/sg03-${String(i+1).padStart(2,'0')}.jpg`,alt,caption,layout,width:sizes[i][0],height:sizes[i][1]})),
  storyEvidence:{status:'adapted',sourceIds:['web-sg-03'],confirmedFacts:['本人の記録では、ジャラン・ベサールの宿に早く着くと受付に戻り時刻の案内があり、荷物を置いて後で戻った。'],dramatization:['実在の個室ホテルを架空のホステルに置き換えた。登場人物・会話・相部屋の上段・共用室での出会いは創作。']},
  source:{url:'https://www.nomadicnotes.com/haising-hotel-singapore/',label:'James Clark の宿泊記（Nomadic Notes、2024年）'},
  fictionNote:'ジャラン・ベサールの宿に早く着き、荷物を置いて出直したという旅行者の記録を手がかりにしました。宿と登場人物、リナとの出会い、会話は創作です。実在の宿の案内ではありません。',
  practice:{speaker:'共用室で',prompt:'You see an empty chair.',instruction:'座る前に、この椅子を誰かが使っていないか確かめたい。何と言いますか？',options:[
    {id:'seat',en:sg03Phrases[3].en,ja:sg03Phrases[3].ja,correct:true,feedback:'そうです。「Is this seat taken?」で、この席を使っている人がいないか聞けます。「Sorry, my friend’s sitting here.」と返ってきたら、「No problem.」で大丈夫。'},
    {id:'bag',en:sg03Phrases[2].en,ja:sg03Phrases[2].ja,correct:false,feedback:'これは荷物を預けてもよいか尋ねる言葉です。'},
    {id:'bed',en:sg03Phrases[4].en,ja:sg03Phrases[4].ja,correct:false,feedback:'これは自分のベッドを確かめる言葉です。'}
  ]},
  afterword:'知らない街で、椅子を一つ借りた。やっと自分のベッドに着いたのに、明日もまた、あのテーブルに座る気がする。'
};
