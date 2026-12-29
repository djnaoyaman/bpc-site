// Stable character identities for future production. The earlier timing-proof
// resolver remains unchanged so historical QA can still be reproduced.
import {recordingRole} from './backpackers-recording-role.mjs';

const aliases = {
  '夜渡り': 'レン',
};
const regionalNames = {
  'マヤ': {sg:'シンガポールのマヤ',mg:'マダガスカルのマヤ'},
  'ユスフ': {in:'ジョードプルのユスフ',za:'南アフリカのユスフ'},
  'リン': {vn:'ホイアンのリン',tw:'鹿港のリン'},
  'トマス': {pe:'アンデスのトマス',bo:'アンデスのトマス',cl:'バルパライソのトマス'},
  'ルシア': {bo:'ボリビアのルシア',br:'ブラジルのルシア'},
};
const participants = {
  'cl-06:4':'青い旗を撮った十四番の参加者',
  'cl-06:5':'青い旗を撮った十四番の参加者',
  'cl-09:2':'水筒を忘れた参加者',
  'cl-10:10':'靴に石が入った組の参加者',
  // CL11 explicitly identifies the pair: they let Ren and Camila pass in CL10.
  // The individual is not identified at every utterance; review the pair when casting.
  'cl-11:6':'靴に石が入った組の参加者',
  'cl-11:7':'靴に石が入った組の参加者',
};
const channels={メッセージ:'message',通話:'call',電話:'call',音声:'recorded',録音:'recorded',小声:'whisper'};
export function productionRole(id,sceneIndex,speaker){
  const castRole=recordingRole(id,sceneIndex,speaker);
  const suffix=castRole.match(/（(メッセージ|通話|電話|音声|録音|小声)）$/u);
  const root=suffix?castRole.slice(0,-suffix[0].length):castRole;
  const region=id.split('-')[0];
  let voiceIdentity=aliases[root]??root;
  let delivery=suffix?channels[suffix[1]]:'direct';
  let sourceIdentity=voiceIdentity;
  if(regionalNames[root]){
    voiceIdentity=regionalNames[root][region];
    if(!voiceIdentity)throw Error('Review identity: '+id+' '+root);
    sourceIdentity=voiceIdentity;
  }
  if(id==='vn-07'&&root==='ホイアンの宿の母'){
    // The host speaks about their mother in the third person; she speaks in VN11.
    voiceIdentity='ホイアンの宿主';
    sourceIdentity=voiceIdentity;
  }
  if(id==='vn-11'&&sceneIndex===7&&(root==='ハル'||root==='レン')){
    // The narrative explicitly identifies this exchange as a call to Tokyo.
    delivery='call';
  }
  if(id==='eg-01'&&root==='ギザの宿の主人'){
    // EG01 takes place at a restaurant, not at the accommodation. Keep the historical proof role.
    voiceIdentity='ギザの食堂の主人';
    sourceIdentity=voiceIdentity;
  }
  if(root==='参加者'){
    voiceIdentity=region==='nz'?'テカポの孫を連れた参加者':participants[id+':'+(sceneIndex+1)];
    if(!voiceIdentity)throw Error('Review event participant: '+id+' '+(sceneIndex+1));
    sourceIdentity=voiceIdentity;
  }
  if(id==='cl-06'&&sceneIndex===11&&root==='親友'){
    // The narrator explicitly says Camila reads the reply out loud.
    sourceIdentity='カミラの親友';
    voiceIdentity='カミラ';
    delivery='read-aloud';
  }
  return {castRole,voiceIdentity,sourceIdentity,delivery};
}
