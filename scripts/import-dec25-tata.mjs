
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
const date='2026-12-25', official='https://apps.apple.com/jp/app/id6741567125', manifest='data/wiki-tata-evidence-2026-12-25.json';
const read=(f)=>JSON.parse(fs.readFileSync('data/'+f+'.json','utf8'));
const save=(f,v)=>fs.writeFileSync('data/'+f+'.json',JSON.stringify(v,null,2)+'\n');
const hash=(p)=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const values=(pairs)=>pairs.map(([label,value])=>({label,value:String(value)}));
const configs=[
 {id:'papitsu',names:['パピツ','ワンピツ','ペンシロング','ダックスカール'],attribute:'岩',url:'https://w.atwiki.jp/monstersurvival/pages/191.html',version:'0.53.2',
   namesSkill:['鉛筆スクラッチ','鉛筆ショット','鉛筆アーク','鉛筆エッジ'],
   summary:['短射程の貫通鉛筆。距離とともに威力が落ち、4回ごとの消しゴムで敵の強化を解除する。','貫通鉛筆と消しゴムで攻撃。距離によって鉛筆の威力が減る。','貫通鉛筆で距離減衰と重複する防御低下を付与し、消しゴムで敵の強化を解除する。','貫通鉛筆と消しゴムに加え、重複する防御低下と岩のオーラを持つ。'],
   base:[['鉛筆ダメージ倍率','160%'],['クールダウン','3秒'],['距離減衰の間隔','2.4マス'],['減衰量','攻撃力40%'],['消しゴムの頻度','攻撃4回ごと'],['消しゴムダメージ倍率','180%'],['対タタ倍率','55%']],
   added:(stage)=>stage>=3?[['防御低下／スタック','6%'],['最大スタック','4'],['持続','8秒']]:[],
   zr:[
     [3,'シャープアップ','前方に鉛筆削りを置き、通る飛び道具にミニ鉛筆を追加。自身の鉛筆は射程と威力が伸びる。',[['発動間隔','7〜9秒'],['持続','5.5秒'],['ミニ鉛筆倍率','100%'],['飛距離増加','25%'],['鉛筆倍率増加','攻撃力35%']]],
     [5,'削りカスポイッ','鉛筆削りの左右に削りカスをまき、敵にダメージと減速を与える。削りがなければ召喚する。',[['発動間隔','12〜16秒'],['削り持続','8秒'],['ダメージ倍率','500%'],['減速','30%'],['減速持続','3秒']]],
     [7,'飛び出すスケッチ','正面1マスの味方をコピーしてスキルを継承するタタを召喚。時間経過・模写回数によりHPが減る。',[['クールダウン','54〜66秒'],['ATK継承','90%'],['DEF継承','90%'],['HP継承','100%'],['初期HP減少','0.5%'],['模写1回ごとの初期減少増加','2%'],['減少間隔','1秒'],['毎回の減少量増加','0.5%'],['最大持続','35秒']]]
   ]},
 {id:'sherupa',names:['シェルパ','パルーチェ','ソプラリア','オペラグーナ'],attribute:'水',url:'https://w.atwiki.jp/monstersurvival/pages/198.html',version:'0.54.1',
   namesSkill:['シェルソング','パールソング','コーラルソング','確認待ち'],
   summary:['開幕中は歌で範囲攻撃し、味方の火力を高める。閉幕中は攻撃を止め、防御が上がる。','開幕中の範囲攻撃と強化に、味方1体のスキルに連動する追加攻撃が加わる。','味方1体とつながって回復を分け合い、対象のスキルに連動した範囲攻撃を発生させる。','ソプラリア同様に味方との連動・回復共有と範囲攻撃を持ち、水のオーラを展開する。T4の日本語スキル名は照合待ち。'],
   base:[['ダメージ倍率','155%'],['ダメージ間隔','3秒'],['開幕','12秒'],['閉幕','8秒'],['味方スキル1回の閉幕短縮','0.5秒'],['最短閉幕','4秒'],['防御上昇','35%'],['開幕与ダメージ上昇','20%'],['開幕バフ持続','4秒'],['対タタ倍率','65%']],
   added:(stage)=>stage>=2?[['追加範囲攻撃倍率','155%'],['最大発動','5回'],...(stage>=3?[['回復共有','80%']]:[])]:[],
   zr:[
     [3,'君に捧ぐ波音','自身が強化を受けると確率で範囲攻撃し、仲間の攻撃力を上げる。',[['ダメージ倍率','260%'],['発動確率','50%'],['攻撃力増加','20%'],['持続','5秒']]],
     [5,'ゲスト出演','一定間隔で編成済み・未配置のタタ1体をスペシャルゲストとして呼び、アクセサリーと一部の能力を継承させる。',[['発動間隔','16〜20秒'],['持続','8秒'],['ATK継承','120%'],['DEF継承','80%'],['HP継承','100%']]],
     [7,'泡のカーテンコール','サンゴに変化して前方に泡を展開。敵が触れると攻撃・減速が発生し、元に戻った後は短時間無敵になる。',[['ダメージ倍率','450%'],['クールダウン','16〜22秒'],['泡の持続','10秒'],['減速','30%'],['減速持続','3秒'],['無敵','4秒']]]
   ]}
];
const db=read('tatari'),skills=read('tata-skills'),images=read('tata-images'),nameSources=read('tata-name-i18n-sources'),trials=read('evolution-trials'),zr=read('zombie-rush/skills');
const dir='assets/official/tata/papitsu', original=process.argv[2];
const sha='c5d98bd34a3ad356fde2f082fd9c3c844f53386448c60cbf35c9979b54f15cd1';
assert.equal(hash(original),sha);
fs.mkdirSync(dir,{recursive:true});
for(const size of [256,512]) await sharp(original).resize(size,size,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).webp({lossless:true}).toFile(dir+'/t1-'+size+'.webp');
const sourceAsset={sourceType:'official_creator_asset_update',sourceFilename:'パピツ_Sharpup.png',sourceUrl:'https://drive.google.com/file/d/1uoeVLFmf9nn1kjZz2jx-m-1U2wMA19f6/view',sourceSha256:sha,sourceWidth:400,sourceHeight:400,checkedAt:date,permissionEvidence:'docs/evidence/official-response-2026-09-05.md'};
const records=[];
for(const c of configs) {
 assert(!db.families.some(f=>f.id===c.id),'do not overwrite existing family');
 const evolutions=[],stageRows=[],forms=[];
 for(const [index,name] of c.names.entries()){
  const stage=index+1, hasArt=c.id==='papitsu' && stage===1, recordId=c.id+':T'+stage;
  const japaneseEvidence={sourceType:'public_wiki_name',sourceUrl:c.url,manifest,recordId,checkedAt:date};
  const imageEvidence=hasArt?{...sourceAsset,manifest,recordId}:undefined;
  const form=hasArt?{stage,name,src:'/'+dir+'/t1-512.webp',srcset:'/'+dir+'/t1-256.webp 256w, /'+dir+'/t1-512.webp 512w',sizes:'(max-width: 600px) 44vw, 256px',width:512,height:512,status:'verified',sha256:hash(dir+'/t1-512.webp'),sourceType:'official_creator_asset_update',sourceSha256:sha,sourceUrl:sourceAsset.sourceUrl,evidenceManifest:manifest,evidenceRecord:recordId,verifiedAt:date}:{stage,name,src:null,status:'pending',reason:'official_image_not_obtained',fallback:'none',verifiedAt:date};
  records.push({recordId,familyId:c.id,stage,name,sourceUrl:c.url,officialRelease:official,version:c.version,imageStatus:form.status, ...(hasArt?{imageEvidence}:{}),checkedAt:date});
  evolutions.push({stage,name,nameEn:null,nameZhHans:null,image:hasArt?dir+'/t1-512.webp':null,source:manifest,nameVerification:{en:'pending','zh-CN':'pending'},...(imageEvidence?{imageEvidence}:{}),nameEvidence:japaneseEvidence});
  forms.push(form);
  const skillName=c.namesSkill[index];
  stageRows.push({stage,tataName:name,skillName,description:c.summary[index],values:values([...c.base,...c.added(stage)]),sources:[],verificationStatus:'externally_confirmed',nameEn:null,nameZhHans:null,evidence:{sourceType:'public_wiki',sourceUrl:c.url,verifiedAt:date},unknownFields:skillName==='確認待ち'?['T4日本語スキル名']:[]});
  nameSources.forms.push({familyId:c.id,stage,japaneseName:name,englishName:null,simplifiedChineseName:null,confidence:'pending-official',sourceType:'supplemental-evidence',japaneseEvidence,localizedEvidence:{en:{status:'pending',reason:'official-localized-name-not-obtained'},'zh-CN':{status:'pending',reason:'official-localized-name-not-obtained'}},checkedAt:date});
 }
 db.families.push({id:c.id,familyName:c.names[0],attribute:c.attribute,attributeEvidence:{sourceType:'official_store',sourceUrl:official,checkedAt:date},verification:{names:'public-wiki-confirmed',implementation:'official-store-confirmed',checkedAt:date},evolutions,skills:stageRows.map(s=>({stage:s.stage,name:s.skillName,summary:s.description,stats:s.values,source:manifest})),searchAliases:c.names,tierMakerStages:[1,2,3,4]});
 skills.byFamily[c.id]={familyId:c.id,familyName:c.names[0],attribute:c.attribute,stages:stageRows};
 images.families.push({order:db.families.length,familyId:c.id,familyDisplay:c.names[0],attribute:c.attribute,stage1:forms[0].status==='verified'?forms[0]:{...forms[0],src:'/assets/tata-image-pending.svg',width:512,height:512},forms});
 trials.families.push({familyId:c.id,familyName:c.names[0],attribute:c.attribute,conditions:c.names.slice(1).map((name,i)=>({stage:i+2,tataName:name,condition:'進化条件のゲーム内照合待ち',status:'pending',needsHumanVerification:true,sourceType:'public_wiki',sourceUrl:c.url,checkedAt:date,confirmedParts:[],pendingFields:['進化条件'],evidence:manifest}))});
 zr.byFamily[c.id]={familyId:c.id,sourceType:'public_wiki',sourceUrl:c.url,verifiedAt:date,status:'externally_confirmed',skills:c.zr.map(([level,name,description,pairs])=>({level,name,description,verificationStatus:'externally_confirmed',values:values(pairs).map(v=>({...v,sourceUrl:c.url,verifiedAt:date})),unknownFields:['最新ゲーム内データとの独立照合'],sourceType:'public_wiki',sourceUrl:c.url,verifiedAt:date,status:'externally_confirmed'}))};
}
const n=db.families.length,m=db.families.reduce((sum,f)=>sum+f.evolutions.length,0);
db.meta.familyCount=n;db.meta.monsterCount=m;db.meta.latestWikiSupplement={checkedAt:date,evidence:manifest,scope:configs.map(c=>c.id)};
skills.totals.families=n;skills.totals.stages=skills.totals.skills=m;
images.counts.families=n;images.counts.forms=m;images.counts.verifiedForms=images.families.flatMap(f=>f.forms).filter(f=>f.status==='verified').length;images.counts.pendingForms=m-images.counts.verifiedForms;images.counts.officialCreatorAssetUpdateForms=1;
nameSources.summary.canonicalForms=m;nameSources.summary.needsReview=nameSources.forms.filter(f=>f.confidence!=='confirmed').length;
trials.familyCount=trials.families.length;
zr.count={families:Object.keys(zr.byFamily).length,skills:Object.values(zr.byFamily).reduce((sum,f)=>sum+f.skills.length,0)};
for(const [key,value] of Object.entries({'tatari':db,'tata-skills':skills,'tata-images':images,'tata-name-i18n-sources':nameSources,'evolution-trials':trials,'zombie-rush/skills':zr,'wiki-tata-evidence-2026-12-25':{version:1,checkedAt:date,sourceType:'public_wiki_name',officialRelease:official,scope:'ゲーム版で追加確認された2系統の日本語名と外部攻略資料の数値。パピツT1は公式Creator Assetsの素材。残る7形態は画像未取得。Wiki画像は転載していない。',records}}))save(key,value);
console.log('Added '+n+' / '+m+'; official image 1, missing 7; 6 Zombie Rush skills added.');
