export const sg02Phrases = [
 ['airport-how-get-to','How do I get to Jalan Besar from here?','ここからジャラン・ベサールへはどう行けばいいですか。','地名を替えて、今いる場所からの行き方を聞く。','staff'],
 ['airport-can-take-train','Can I take the train?','電車で行けますか。','目的地に行く交通手段を尋ねる。','staff'],
 ['transit-where-change-trains','Where do I change trains?','どこで乗り換えればいいですか。','乗り換える駅が知りたいときに。','staff'],
 ['transit-which-platform','Which platform do I need?','どのホームから乗ればいいですか。','行き先の表示を見てもホームが分からないときに。','fellow-traveler'],
 ['transit-does-train-stop-at','Does this train stop at Jalan Besar?','この電車はジャラン・ベサールに停まりますか。','同じホームに複数の電車が来るときにも使える。','fellow-traveler']
].map(([id,en,ja,note,person])=>({id,en,ja,note,personIds:[person],situationIds:['arrival','transport'],episodeIds:['sg-02']}));
const lines = [
 [2,'ren','Excuse me.','すみません。'],
 [2,'ren',sg02Phrases[0].en,sg02Phrases[0].ja,sg02Phrases[0].id],
 [2,'guide','Jalan Besar? That’s in town.','ジャラン・ベサールですか？ 市内ですね。'],
 [3,'ren',sg02Phrases[1].en,sg02Phrases[1].ja,sg02Phrases[1].id],
 [3,'guide','Yes, but you’ll need to change trains.','はい、ただし乗り換えが必要です。'],
 [4,'ren',sg02Phrases[2].en,sg02Phrases[2].ja,sg02Phrases[2].id],
 [4,'guide','At Expo. Change to the Downtown Line.','エキスポです。ダウンタウン線に乗り換えてください。'],
 [5,'ren','Could you say that again, please?','もう一度言ってもらえますか。','ask-repeat'],
 [5,'guide','Expo. Right here.','エキスポ。ここです。'],
 [5,'ren','Got it. Thanks.','分かりました。ありがとうございます。'],
 [7,'ren','Excuse me.','すみません。'],
 [7,'ren',sg02Phrases[3].en,sg02Phrases[3].ja,sg02Phrases[3].id],
 [7,'noa','For Jalan Besar? This way. I’m heading that way too.','ジャラン・ベサール？ こっち。僕も同じ方向なんだ。'],
 [8,'ren',sg02Phrases[4].en,sg02Phrases[4].ja,sg02Phrases[4].id],
 [8,'noa','Yeah. I’m getting off at Bendemeer. Yours is the next stop after that.','うん。僕はベンデミアで降りる。君はその次だよ。'],
 [9,'noa','Have a good trip!','いい旅を！'],
 [9,'ren','Thanks. You too!','ありがとう。そっちも！']
];
const cast = {ren:'レン',guide:'案内係',noa:'ノア'};
export const sg02Dialogue = lines.map(([panel,who,en,ja,phraseId],i)=>({
  id:`sg02-${who}-${String(i+1).padStart(2,'0')}`,episodeId:'sg-02',panel,speaker:cast[who],en,ja,...(phraseId?{phraseId}:{})
}));
const heights = [274,274,292,275,258,274,276,277,257,300];
const beats = [
 ['チャンギ空港の通路。レンはスマホで宿の地図を開く。','さて、出口はどこだ。'],
 ['レンが空港の案内係に行き先を尋ねる。'],
 ['レンと案内係が路線図を見ながら話す。'],
 ['案内係が路線図で乗り換え駅を指す。'],
 ['レンは駅名をもう一度聞く。'],
 ['エキスポ駅の乗換通路。レンは表示を見上げ、隣の旅人はスマホを見る。','エキスポで、青い線に乗り換える。'],
 ['レンが旅人のノアに乗るホームを聞く。'],
 ['車内で、二人が停車駅を確かめる。'],
 ['ベンデミア駅でノアが電車を降り、レンに手を振る。'],
 ['地上に出たレンが、雨上がりのジャラン・ベサールを歩く。','地図には、この匂いは載っていない。']
];
export const sg02Episode = {
  status:'published', personIds:['staff','fellow-traveler'], situationIds:['arrival','transport','first-meeting'],
  phraseIds:[...sg02Phrases.slice(0,3).map(p=>p.id),'ask-repeat',...sg02Phrases.slice(3).map(p=>p.id)],
  panels:beats.map(([alt,caption],i)=>({src:`./assets/panels/sg02-${String(i+1).padStart(2,'0')}.jpg`,alt,caption,width:960,height:heights[i]})),
  fictionNote:'実在するシンガポールの鉄道路線を舞台にした創作です。',
  practice:{speaker:'案内係',prompt:'Yes, but you’ll need to change trains.',instruction:'乗り換える駅を知りたいとき、どのひと言を使いますか？',options:[
    {id:'platform',en:sg02Phrases[3].en,ja:sg02Phrases[3].ja,correct:false,feedback:'これは乗るホームを尋ねる言葉です。'},
    {id:'change',en:sg02Phrases[2].en,ja:sg02Phrases[2].ja,correct:true,feedback:'そうです。「Where do I change trains?」で、乗り換える駅を聞けます。'},
    {id:'stop',en:sg02Phrases[4].en,ja:sg02Phrases[4].ja,correct:false,feedback:'これはその電車が目的地に停まるかを確かめる言葉です。'}
  ]},
  afterword:'まだ宿にも着いていない。なのに、空港で見た路線図をもう一度開くと、あの人が先に降りた駅だけ、少し大きく見えた。'
};
