const episodeId = 'in-01';
const art = [
 ['ハワー・マハルの格子窓に朝日が当たり、茶屋から湯気が上がる。','川辺で聞いた「音から始めたい」という言葉を思い出した。シャッターが一枚ずつ上がる。その前に、向かいの茶屋で湯が鳴っていた。'],
 ['木の卓でナイナがケーブルを押さえ、レンは機材に触れる手前で止まる。',''],
 ['ナイナが録音機を見下ろす。表示では右のチャンネルだけが反応している。',''],
 ['荷車の車輪越しに、ナイナとレンが機材ケースを挟んで話す。',''],
 ['金色の中庭で女が試聴機を手に持つ。足元に白い縦線の入った赤いケース。','日暮れ、ジャイサルメール。赤いケースを借りるには、最初の音が鳴る前に、ある約束をする必要があった。'],
 ['冷めたチャイの傍らで、レンが切符をしまい、藍色の布を巻いた黒いケースを持ち上げる。',''],
 ['ナイナは大きいケースを引き、レンは小さいケースを提げ、桃色の通りの角を曲がる。','ジョードプルまで。そういうことにして、僕は歩き出した。']
];
const script = [
 [2,'レン','Mind if I take a look?','見てもいいですか。','物に触れる前に、ひと言断る。'],
 [2,'ナイナ','The left channel’s gone.','左の音が死んでる。','録音やイヤホンで、片側の音が出ないとき。'],
 [3,'レン','Have you got a spare cable?','予備のケーブルはありますか。','spare は「予備の」。ケーブル以外にも使える。'],
 [3,'ナイナ','In Jodhpur. In my sister’s kitchen, unless she’s finally thrown it out.','ジョードプル。姉の台所にある。さすがにもう捨ててなければね。'],
 [4,'ナイナ','Can you carry this?','これ、持てる？','荷物を運んでもらいたいときに。'],
 [4,'レン','How far are you going?','どこまで行くんですか。','同じ方向へ向かう人に、どこまで行くか尋ねる。'],
 [4,'ナイナ','Past Jaisalmer. We’re putting on a concert before sunrise.','ジャイサルメールの先。日の出前に演奏会をやるの。'],
 [6,'レン','I’ll come as far as Jodhpur.','ジョードプルまでなら、一緒に行きます。','as far as で、同行する範囲を伝える。'],
 [6,'ナイナ','Then finish your tea.','じゃ、チャイを飲み干して。']
];
export const indiaDialogue = script.map(([panel,speaker,en,ja,note],i)=>({
  id:episodeId+'-line-'+String(i+1).padStart(2,'0'),episodeId,panel,speaker,en,ja,
  ...(note?{phraseId:episodeId+'-phrase-'+String(i+1).padStart(2,'0')}:{}),
}));
export const indiaPhrases = indiaDialogue.flatMap((line,i)=>line.phraseId?[{
  id:line.phraseId,en:line.en,ja:line.ja,note:script[i][4],episodeIds:[episodeId],
  personIds:['local','creator'],situationIds:['trouble','transport'],
}]:[]);
export const indiaOpening = {
  title:'風の宮殿で、片耳が死ぬ', place:'ジャイプール旧市街・ハワー・マハル向かいの茶屋',
  summary:'録音機の左側だけが応えない。デリー行きの切符を手にしたレンは、音響技師ナイナに予備のケーブルがどこにあるか聞いた。',
  travelerMoment:'デリー行きの切符を持ったレンが、茶屋で予備のケーブルの行方を聞く。',
  status:'published', scriptedComic:true, personIds:['local','creator'], situationIds:['trouble','transport','first-meeting'],
  category:'travel', phraseIds:indiaPhrases.map(p=>p.id),
  panels:art.map(([alt,caption],i)=>({src:'./assets/noir-india/in-37-0'+(i+1)+'.jpg',alt,caption,width:1000,height:667,layout:i===0||i===6?'wide':'standard'})),
  fictionNote:'登場人物、録音の出来事、演奏会は創作です。実在する街や風景を舞台にしています。',
};
