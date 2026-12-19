/* Phoenix Talent Radar çekirdeği — ÜRETİLMİŞ DOSYA, elle düzenlenmez.
   Kaynak: ukurambar-y/src/backend/cskTalentCore.js (yalnızca 'export' sözcükleri çıkarıldı). */
// ÇSK research pilot. Rules are descriptive, not a validated elite-talent predictor.
const TALENT_SCHEMA = 'CSK_PHOENIX_TALENT_V1';
const CHECKPOINTS = [1,2,4,8,12];
const SKILLS = [
 {id:'breath',name:'Nefes ve suya uyum',test:'Ayaklar yerde, kendi isteğiyle su yüzeyine yavaşça üfleme; süre tutma. Yüzü suya sokmaya zorlama.' ,next:'Yüzeyde oyunla nefes verme; suya giriş seçimini çocuğa bırak.'},
 {id:'line',name:'Gövde hattı ve denge',test:'Sığ alanda yakın destekle kollar ileri, gövdeyi uzatma; baş-boyun doğal. Destek azaltılmaz.',next:'Aynı güvenli destekle uzun gövde ve rahat baş oyunları.'},
 {id:'rotation',name:'Yön değiştirme ve beden farkındalığı',test:'Ayaklar yerde veya sürekli destekle sağa-sola dönüp gösterilen hedefe yönelme.',next:'Ayakta sağ-sol hedef ve destekli dönüş oyunları.'},
 {id:'rhythm',name:'Çapraz ritim',test:'Kenar tutuşunda yumuşak sağ-sol ayak ritmi; ayaklar sırayla, kalça sakin. Yorulana kadar sürdürme.',next:'Kısa sağ-sol ritim dizileri; sık dinlenme.'},
 {id:'pressure',name:'Su basıncı ve hareket hissi',test:'Ayaklar yerde, eller su yüzeyinde küçük açılarda suyu geriye/yanlara iterek sonucu fark etme.',next:'Ayakta suyu farklı yönlere itme ve hedefi hareket ettirme oyunları.'},
 {id:'adjust',name:'Kendi hareketini düzenleme',test:'Bir basit gösterimden sonra hareketi yavaşlatma veya yönünü düzeltme; başarı kadar denemeyi gözle.',next:'Tek görsel hedef, çocuğun seçtiği hız ve bir kısa ipucu.'},
 {id:'return',name:'Güvenli davranış',test:'Dur işaretinde durma, güvenli kenarı gösterme ve destekle kenara yönelme; korkutma yok.',next:'Dur, kenarı göster ve yardım iste oyunları; yakın yetişkin gözetimi.'},
 {id:'land',name:'Karada ritim ve denge',test:'Kuru, kaymaz zeminde 3 yavaş sağ-sol adım ve tek ayakla kısa denge; düşme riski yok.',next:'Karada oyunla iki taraflı koordinasyon ve denge.'}
];
const TASKS = [
 {id:'kick',name:'Sağ-sol ritim',test:'Kenar tutuşunda 4 yumuşak alternatif vuruş; sabit destek. Aktarım: aynı destekle gösterilen yavaş ritme geçiş.'},
 {id:'hands',name:'Suyu yönlendirme',test:'Ayaklar yerde ellerle suyu işaretli yöne itme. Aktarım: aynı güvenli konumda zıt yönü göster.'},
 {id:'reach',name:'Uzanma ve hizalanma',test:'Ayak tabanı yerde veya kesintisiz sabit destekle iki kolu ileri uzatıp rahat hizaya gelme. Aktarım: aynı destekle farklı hizada yakın hedef göster.'}
];
const LEVELS = [
 {value:0,label:'Denedi, hedef görülmedi'},
 {value:1,label:'Kısmen görüldü'},
 {value:2,label:'Çoğunlukla görüldü'},
 {value:3,label:'İki denemede tutarlı'}
];
const CONTEXTS = ['READY','HESITANT','STOPPED'];
const EXPOSURES = ['NONE','1_2','3_10','11_PLUS','UNKNOWN'];
const PRACTICE = ['NONE','SOME','UNKNOWN'];
function fail(code='INVALID_REQUEST'){throw Object.assign(new Error(code),{code});}
function object(v){return v && typeof v==='object' && !Array.isArray(v);}
function requireKeys(v,keys){if(!object(v)||Object.keys(v).some(k=>!keys.includes(k)))fail();}
function rating(v){if(v===null||[0,1,2,3].includes(v))return v;fail();}
function validDate(v){return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;}
function validateTalent(input, sessions, today) {
 requireKeys(input,['athleteId','revision','lesson','observedOn','ageMonths','exposure','context','comparable','betweenPractice','permissionConfirmed','skills','probes','note']);
 if(!Number.isSafeInteger(input.revision)||input.revision!==sessions.length||sessions.length>=CHECKPOINTS.length)fail('TALENT_STALE');
 if(input.lesson!==CHECKPOINTS[sessions.length]||!validDate(input.observedOn)||input.observedOn>today||sessions.length&&input.observedOn<=sessions[sessions.length-1].observedOn)fail();
 if(!Number.isSafeInteger(input.ageMonths)||input.ageMonths<60||input.ageMonths>(sessions.length?95:83)||sessions.length&&input.ageMonths<sessions[0].ageMonths)fail();
 if(!EXPOSURES.includes(input.exposure)||!CONTEXTS.includes(input.context)||!PRACTICE.includes(input.betweenPractice)||typeof input.comparable!=='boolean'||input.permissionConfirmed!==true)fail();
 requireKeys(input.skills,SKILLS.map(x=>x.id));
 requireKeys(input.probes,TASKS.map(x=>x.id));
 const skills=Object.fromEntries(SKILLS.map(x=>[x.id,rating(input.skills[x.id]??null)]));
 const phases=input.lesson===1?['before','after']:input.lesson===2?['retention','transfer']:['retention'];
 const probes=Object.fromEntries(TASKS.map(t=>{
  const p=input.probes[t.id]??{};requireKeys(p,phases);
  return [t.id,Object.fromEntries(phases.map(k=>[k,rating(p[k]??null)]))];
 }));
 if(input.context==='STOPPED'&&(Object.values(skills).some(v=>v!==null)||Object.values(probes).some(p=>Object.values(p).some(v=>v!==null))))fail();
 if(typeof input.note!=='string'||input.note.length>400)fail();
 return {lesson:input.lesson,observedOn:input.observedOn,ageMonths:input.ageMonths,exposure:input.exposure,context:input.context,comparable:input.comparable,betweenPractice:input.betweenPractice,skills,probes,note:input.note.trim(),permissionConfirmed:true};
}
function summarizeTalent(sessions) {
 const first=sessions.find(x=>x.lesson===1), second=sessions.find(x=>x.lesson===2), latest=sessions[sessions.length-1];
 const observed=latest?SKILLS.filter(x=>Number.isInteger(latest.skills[x.id])):[];
 let pairCount=0, signals=0, ceiling=0, gain=0, retained=0, transferred=0;
 const days=first&&second?(Date.parse(second.observedOn)-Date.parse(first.observedOn))/86400000:null;
 const comparable=!!(first&&second&&first.context==='READY'&&second.context==='READY'&&first.comparable&&second.comparable&&second.betweenPractice==='NONE'&&days>=1&&days<=14);
 const probeResults=TASKS.map(t=>{
  const a=first?.probes[t.id]||{},b=second?.probes[t.id]||{};
  const complete=[a.before,a.after,b.retention,b.transfer].every(Number.isInteger);
  const improved=complete&&a.after>a.before;
  const kept=improved&&b.retention>a.before&&b.retention>=a.after-1;
  const transfer=kept&&b.transfer>=2;
  if(comparable&&complete){pairCount++;if(a.before>=2)ceiling++;if(improved)gain++;if(kept)retained++;if(transfer){signals++;transferred++;}}
  return {id:t.id,name:t.name,before:a.before??null,after:a.after??null,retention:b.retention??null,transfer:b.transfer??null,comparable:comparable&&complete};
 });
 const safe=latest?.context==='READY'&&Number.isInteger(latest.skills.return)&&latest.skills.return>=2;
 let state='VERI BEKLENİYOR',detail='İlk dersi kaydet. Sonuç bir sporcu seçme veya eleme kararı değildir.';
 if(latest){
  if(latest.context!=='READY'||!safe){state='ÖNCE SUYA UYUM VE GÜVEN';detail='Çocuğun isteği ve güvenli temel davranışlar önce gelir; zorlanan veya gözlenemeyen beceriyi yetenek eksikliği sayma.';}
  else if(!second||!comparable||pairCount<2){state='TEKRAR GÖZLE';detail='İki ayrı gün, aynı güvenli koşullar ve en az iki tam görev dizisi gerekli. Değişen koşulları veya arada pratiği öğrenme sinyali sayma.';}
  else if(signals>=2){state='GÜÇLÜ ERKEN ÖĞRENME SİNYALİ';detail='En az iki görevde gösterimle ilerleme, sonraki derste korunma ve küçük aktarım görüldü. 4. derste doğrula; elit performans tahmini değildir.';}
  else if(ceiling>=2){state='BAŞLANGIÇ BECERİSİ YÜKSEK';detail='Başlangıçta görevler zaten iyi; yeni, güvenli bir beceriyle öğrenme kapasitesini gözle. Önceki deneyim avantajı olabilir.';}
  else {state='GELİŞİMİ İZLE';detail='Erken kanıt sınırlı veya değişken. Çocuğun standart eğitimini koru; 4, 8 ve 12. derslerde yeniden gözle.';}
 }
 const targets=observed.filter(s=>latest.skills[s.id]<2).sort((a,b)=>latest.skills[a.id]-latest.skills[b.id]).slice(0,2).map(s=>s.next);
 const previous=sessions[sessions.length-2];
 const matched=previous&&latest&&previous.comparable&&latest.comparable&&previous.context==='READY'&&latest.context==='READY'?SKILLS.filter(k=>Number.isInteger(previous.skills[k.id])&&Number.isInteger(latest.skills[k.id])):[];
 const trend={matched:matched.length,improved:matched.filter(k=>latest.skills[k.id]>previous.skills[k.id]).length,unchanged:matched.filter(k=>latest.skills[k.id]===previous.skills[k.id]).length,needsObservation:matched.filter(k=>latest.skills[k.id]<previous.skills[k.id]).length};
 const plan=state==='GÜÇLÜ ERKEN ÖĞRENME SİNYALİ'?['Her derste kısa, yeni bir oyun göreviyle öğrenme esnekliğini gözle.','4, 8 ve 12. derste temel becerileri yeniden ölç; yüksek yük veya erken yarış baskısı ekleme.']:state==='ÖNCE SUYA UYUM VE GÜVEN'?['Çocuğun seçtiği yüzey oyunları, kenara güvenli dönüş ve güven kurma.','Gözlenemeyen becerileri daha rahat bir derste tekrar gözle.']:state==='BAŞLANGIÇ BECERİSİ YÜKSEK'?['Aynı desteği koruyarak çocuğun daha önce yapmadığı küçük bir görev gözle.','Önceki ders deneyimi ile yeni öğrenmeyi ayrı değerlendir.']:['Standart eğitim sürecini sürdür, her derste bir basit hareket hedefine odaklan.','Eksik veya değişken gözlemleri sonraki uygun derste tamamla.'];
 const history=sessions.map(s=>({lesson:s.lesson,observedOn:s.observedOn,observed:SKILLS.filter(x=>Number.isInteger(s.skills[x.id])).length,consistent:SKILLS.filter(x=>s.skills[x.id]===3).length}));
 return {state,detail,comparable,pairCount,gain,retained,transferred,trend,plan,skillsObserved:observed.length,skillsConsistent:observed.filter(x=>latest.skills[x.id]===3).length,targets,nextLesson:CHECKPOINTS[sessions.length]??null,probeResults,history};
}
