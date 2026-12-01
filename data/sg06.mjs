const id='sg-06';
export const sg06Phrases=[
 ['repair-take-a-look','Could you take a look at this?','これ、ちょっと見てもらえますか。','直せるか分からないとき、まず見てもらうためのひと言。'],
 ['repair-did-you-fix','Did you fix this yourself?','これ、ご自分で直したんですか。','yourself を添えると「あなた自身が」と、手を動かした人に目を向けられます。'],
 ['repair-what-wrong','What was wrong with it?','どこが悪かったんですか。','was なので、直る前に何が悪かったかを聞いています。'],
 ['repair-how-learn','How did you learn to do that?','どうやってその技を覚えたんですか。','how と learn を組み合わせて、技を身につけた経緯を聞きます。'],
 ['repair-how-long','How long have you been doing this?','この仕事、どれくらいやっているんですか。','過去に始めて、いまも続いている仕事について聞く言い方。'],
 ['repair-favorite-part','What do you like most about your work?','この仕事のどんなところがいちばん好きですか。','work を別の活動に替えると、その人が好きで続けている理由を聞けます。'],
].map(([id,en,ja,note])=>({id,en,ja,note,personIds:['staff','local'],situationIds:['daily','first-meeting'],episodeIds:['sg-06']}));
const p=(panel,n)=>[panel,'ren',sg06Phrases[n].en,sg06Phrases[n].ja,sg06Phrases[n].id];
const lines=[
 p(3,0),[3,'ren','The zipper keeps opening.','ファスナーが閉めても開くんです。'],
 [3,'sam','Let me see.','ちょっと見せて。'],
 [4,'sam','The bag is fine. Leave it with me for an hour.','かばんは大丈夫。1時間、預かっていいかな。'],
 [5,'sam','Go on. Try it.','ほら。閉めてみて。'],
 p(5,1),[5,'sam','I did. It still has a few trips left in it.','ああ。まだ何度か旅に行けるよ。'],
 p(6,2),[6,'sam','The slider was worn. I kept the old zipper.','ファスナーを開け閉めする金具がすり減ってた。ファスナー自体はそのままだよ。'],
 p(7,3),[7,'sam','My aunt taught me. She made school bags.','おばに教わった。通学かばんを作っていた人でね。'],
 p(7,4),[7,'sam','Since I was sixteen.','16歳のころから。'],
 p(8,5),[8,'sam','When someone reaches for the bag they almost threw away.','捨てかけたかばんに、お客さんがもう一度手を伸ばすときかな。'],
];
const cast={ren:'レン',sam:'サム'};
export const sg06Dialogue=lines.map(([panel,who,en,ja,phraseId],i)=>({id:`sg06-${who}-${String(i+1).padStart(2,'0')}`,episodeId:id,panel,speaker:cast[who],en,ja,...(phraseId?{phraseId}:{})}));
const beats=[
 ['ジャラン・ベサールの軒下を、使い込んだリュックを背負ったレンが歩く。','口の閉まらないリュックを、今日は胸の前に回したり、背負い直したりしてばかりだ。','wide'],
 ['木の台に置いたリュック。ファスナーのそばにレンの手がある。','閉めたはずのところから、また開く。','quiet'],
 ['レンが修理台でリュックを見せる。職人のサムが差し出されたリュックを受け取る。',null,''],
 ['卓上灯の下で、サムがリュックのファスナーを調べる。',null,''],
 ['一時間後、サムがリュックを返し、レンがファスナーを試す。','引っかかると思った指が、そのまま端まで滑った。',''],
 ['作業台に外した金具があり、リュックにはファスナーが残っている。',null,'quiet'],
 ['仕事台の向こうのサムが、レンに修理を覚えたころの話をする。',null,''],
 ['店の戸口。レンがリュックに手を伸ばし、サムは仕事台の向こうから見送る。',null,'wide'],
];
const source={url:'https://plingthinks.com/2012/04/23/bag-repair-handbag-luggage-singapore/',label:'plingthinks「Bag Magic Workers」（2012年4月23日）'};
export const sg06Episode={
 status:'published',scriptedComic:true,personIds:['staff','local'],situationIds:['daily','first-meeting'],
 place:'ジャラン・ベサールの架空の修理店',
 summary:'閉まらなくなったリュックを、職人のサムが預かる。レンは受け取るとき、何を直したのかだけでなく、その仕事をどう覚えたのかも聞いてみる。',
 phraseIds:sg06Phrases.map(p=>p.id),
 panels:beats.map(([alt,caption,layout],i)=>({src:`./assets/panels/sg06-${String(i+1).padStart(2,'0')}.jpg`,alt,caption,layout,width:layout==='wide'?960:720,height:layout==='wide'?470:720})),
 storyEvidence:{status:'adapted',sourceIds:['web-sg-06'],confirmedFacts:['旅行前に愛用のかばんを使いたかった筆者は、複数の店に相談した末、シンガポールの別の店でファスナーを直してもらったと記している。'],dramatization:['ジャラン・ベサールの店、サムとレン、破損の具体的な原因、修理にかかる時間、職人の来歴とすべての会話は創作。']},
 source,fictionNote:'旅行に持っていきたい愛用のかばんを、シンガポールで修理してもらった本人の記録が手がかりです。この店、サム、修理の細部と会話は創作で、実在店の営業案内ではありません。',
 practice:{speaker:'修理店で',prompt:'I fixed it myself.',instruction:'直してくれた人に、その技をどう覚えたのか聞いてみましょう。',options:[
  {id:'fault',en:sg06Phrases[2].en,ja:sg06Phrases[2].ja,correct:false,feedback:'これは、何が壊れていたかを尋ねる表現です。'},
  {id:'learn',en:sg06Phrases[3].en,ja:sg06Phrases[3].ja,correct:true,feedback:'そうです。How did you learn …? なら、技を覚えた経緯を聞けます。'},
  {id:'years',en:sg06Phrases[4].en,ja:sg06Phrases[4].ja,correct:false,feedback:'これは、仕事を続けてきた期間を尋ねる表現です。'}
 ]},
 afterword:'店を出るとき、いつもの重さが、ちゃんと背中にあった。'
};
