/* Pure additions around the existing 6tail calculator. No DOM or network. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.BaziCore=api;})(globalThis,function(){
'use strict';
const STEMS='甲乙丙丁戊己庚辛壬癸', BRANCHES='子丑寅卯辰巳午未申酉戌亥';
function forecastYear(now=new Date()){return now.getUTCFullYear()+(now.getUTCMonth()>=10?1:0);}
function zoneAtInstant(data,zone,ms){const rows=data.series[data.zones[zone]];const sec=ms/1000;if(!rows||sec<data.start||sec>=data.end)throw Error('Historical time-zone data unavailable for this date or city.');let lo=0,hi=rows.length;while(lo+1<hi){const mid=Math.floor((lo+hi)/2);if(rows[mid][0]<=sec)lo=mid;else hi=mid;}return {offsetSec:rows[lo][1],dst:rows[lo][2],name:rows[lo][3],iana:data.iana};}
function wallNumber(p){return Date.UTC(p.year,p.month-1,p.day,p.hour||0,p.minute||0,p.second||0);}
function formatter(zone){if(!zone)throw Error('Please select a birth city with a valid historical time zone.');try{return new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});}catch{throw Error('The birth city time zone is invalid. Please select the city again.');}}
function atInstant(fmt,ms){const p={};for(const x of fmt.formatToParts(new Date(ms)))if(x.type!=='literal')p[x.type]=Number(x.value);return wallNumber(p);}
function resolveWallTime(p,zone,disambiguation='reject',history=null){
 const f=formatter(zone),wall=wallNumber(p),date=new Date(wall);
 if(history&&history.zones[zone]===undefined)throw Error("Historical time-zone data unavailable. Please select another matching city.");
 if(date.getUTCFullYear()!==p.year||date.getUTCMonth()+1!==p.month||date.getUTCDate()!==p.day||p.hour<0||p.hour>23||p.minute<0||p.minute>59)throw Error('Please enter a valid birth date and time.');
 const offsets=new Set();if(history&&history.zones[zone]!==undefined){for(const row of history.series[history.zones[zone]])offsets.add(row[1]*1000);}else for(let h=-48;h<=48;h+=6){const t=wall+h*3600000;offsets.add(atInstant(f,t)-t);}
 const candidates=[...offsets].map(o=>wall-o).filter(t=>history&&history.zones[zone]!==undefined?t+zoneAtInstant(history,zone,t).offsetSec*1000===wall:atInstant(f,t)===wall).sort((a,b)=>a-b);
 if(!candidates.length)throw Error('This local time did not exist because the clocks moved forward. Check the recorded birth time.');
 if(candidates.length>1&&!['earlier','later'].includes(disambiguation))throw Error('This local time occurred twice. Select the earlier or later occurrence below the birth time.');
 const utcMs=candidates[disambiguation==='later'?candidates.length-1:0];
 return {utcMs,offsetSec:(wall-utcMs)/1000,ambiguous:candidates.length>1,timeZone:zone};
}
function equationOfTime(date){const n=Math.floor((Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate())-Date.UTC(date.getUTCFullYear(),0,0))/86400000);const b=2*Math.PI/365*(n-81);return 9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b);}
function correctedTimes(p,zone,longitude,choice,history=null){if(!Number.isFinite(longitude)||Math.abs(longitude)>180)throw Error('Please select a city with a valid longitude.');const r=resolveWallTime(p,zone,choice,history);const eotMinutes=equationOfTime(new Date(wallNumber(p)));const longitudeMinutes=4*(longitude-r.offsetSec/3600*15);return {...r,eotMinutes,longitudeMinutes,trueSolarTime:new Date(wallNumber(p)+(longitudeMinutes+eotMinutes)*60000),beijingTime:new Date(r.utcMs+28800000)};}
function lifeStage(dayGan,branch,LunarUtil){const sign=STEMS.indexOf(dayGan)%2===0?1:-1;return LunarUtil.CHANG_SHENG[(LunarUtil.CHANG_SHENG_OFFSET[dayGan]+sign*BRANCHES.indexOf(branch)+12)%12];}
function zodiacFromYearPillar(pillar){return ['rat','ox','tiger','rabbit','dragon','snake','horse','goat','monkey','rooster','dog','pig'][BRANCHES.indexOf(pillar[1])];}
function refineReport(report,tst,bj,gender,lib,now=new Date()){
 const {Solar,LunarUtil}=lib;
 for(const p of Object.values(report.pillars))p.diShi=lifeStage(report.dayMaster,p.zhi,LunarUtil);
 report.dayVoid=LunarUtil.getXunKong(report.pillars.day.ganZhi);
 report.zodiac.year=zodiacFromYearPillar(report.pillars.year.ganZhi);
 const birth=Solar.fromYmdHms(bj.getUTCFullYear(),bj.getUTCMonth()+1,bj.getUTCDate(),bj.getUTCHours(),bj.getUTCMinutes(),bj.getUTCSeconds());
 const yun=birth.getLunar().getEightChar().getYun(gender==='male'?1:0,2);
 const age=yun.getStartYear()+yun.getStartMonth()/12+yun.getStartDay()/360+yun.getStartHour()/8640;
 const start=yun.getStartSolar();
 const instant=s=>Date.UTC(s.getYear(),s.getMonth()-1,s.getDay(),s.getHour(),s.getMinute(),s.getSecond())-28800000;
 const old=new Map(report.luckCycles.map(c=>[c.ganZhi,c]));
 report.luckCycles=yun.getDaYun(11).slice(1).map((c,i)=>{const gz=c.getGanZhi();const startUtc=instant(start.nextYear(i*10)),endUtc=instant(start.nextYear((i+1)*10));return {...old.get(gz),ganZhi:gz,gan:gz[0],zhi:gz[1],startAge:age+i*10,endAge:age+(i+1)*10,startYear:start.nextYear(i*10).getYear(),endYear:start.nextYear((i+1)*10).getYear(),startDate:start.nextYear(i*10).toYmd(),endDate:start.nextYear((i+1)*10).toYmd(),nominalStartYear:c.getStartYear(),nominalEndYear:c.getEndYear(),nominalStartAge:c.getStartAge(),nominalEndAge:c.getEndAge(),startUtc,endUtc,isCurrent:now.getTime()>=startUtc&&now.getTime()<endUtc};});
 report.yunInfo={...report.yunInfo,startAge:age,startYear:start.getYear(),startMonth:start.getMonth(),startDay:start.getDay(),startSolar:start.toYmdHms(),isForward:yun.isForward(),description:yun.isForward()?'顺行 Forward':'逆行 Backward',ageConvention:'Traditional onset: years + months/12 + days/360 + hours/8640; end age exclusive'};
 report.currentDayun=report.luckCycles.find(c=>c.isCurrent)||null;
 return report;
}
  const ELEMENT_GENERATES = { Wood:'Fire', Fire:'Earth', Earth:'Metal', Metal:'Water', Water:'Wood' }; // 我生者

  const ELEMENT_GENERATED_BY = { Wood:'Water', Fire:'Wood', Earth:'Fire', Metal:'Earth', Water:'Metal' }; // 生我者

  const ELEMENT_CONTROLS = { Wood:'Earth', Earth:'Water', Water:'Fire', Fire:'Metal', Metal:'Wood' }; // 我克者

  const ELEMENT_CONTROLLED_BY = { Wood:'Metal', Metal:'Fire', Fire:'Water', Water:'Earth', Earth:'Wood' }; // 克我者

  const ELEMENT_COLOURS = { Wood:'green', Fire:'red', Earth:'yellow / earth tones', Metal:'white / metallic', Water:'black / deep blue' };

  const ELEMENT_DIRECTIONS = { Wood:'east', Fire:'south', Earth:'centre', Metal:'west', Water:'north' };



  // 返回某日主五行的五种角色对应元素

  function getElementRoles(dmElement) {

    return {

      resource:  ELEMENT_GENERATED_BY[dmElement],   // 印

      companion: dmElement,                          // 比劫

      output:    ELEMENT_GENERATES[dmElement],       // 食伤

      wealth:    ELEMENT_CONTROLS[dmElement],        // 财

      officer:   ELEMENT_CONTROLLED_BY[dmElement]    // 官杀

    };

  }



  // 主入口：把喜忌/颜色/方位/流年极性写进 baziDataForKlaviyo

  function usefulGodProperties(dmElementInput, strength, yearElementInput) {

    const baziDataForKlaviyo = {day_master_element: dmElementInput};

    baziDataForKlaviyo.day_master_strength = strength; // 'strong' | 'weak' | 'unknown'



    const dmElement = baziDataForKlaviyo.day_master_element; // 'Wood'/'Fire'/...

    if (!dmElement || !ELEMENT_GENERATES[dmElement] || (strength !== 'strong' && strength !== 'weak')) {

      // 无法确定性推断（未知强弱或异常日主）：留空，邮件端走降级

      baziDataForKlaviyo.favourable_elements = '';

      baziDataForKlaviyo.unfavourable_elements = '';

      baziDataForKlaviyo.favourable_colours = '';

      baziDataForKlaviyo.favourable_directions = '';

      baziDataForKlaviyo.useful_god_resolved = false;



      return baziDataForKlaviyo;

    }



    const roles = getElementRoles(dmElement);

    let favourable, unfavourable;

    if (strength === 'weak') {

      // 弱：喜 资源(印) + 同类(比劫)；忌 输出/财/官杀

      favourable = [roles.resource, roles.companion];

      unfavourable = [roles.output, roles.wealth, roles.officer];

    } else {

      // 强：喜 输出 + 财 + 官杀；忌 资源 + 同类

      favourable = [roles.output, roles.wealth, roles.officer];

      unfavourable = [roles.resource, roles.companion];

    }

    // 去重（companion 与 dmElement 同名时不会重复，这里保险）

    favourable = [...new Set(favourable)];

    unfavourable = [...new Set(unfavourable)];



    const colours = favourable.map(e => ELEMENT_COLOURS[e]).filter(Boolean);

    const directions = favourable.map(e => ELEMENT_DIRECTIONS[e]).filter(Boolean);



    baziDataForKlaviyo.favourable_elements = favourable.join(', ');

    baziDataForKlaviyo.unfavourable_elements = unfavourable.join(', ');

    baziDataForKlaviyo.favourable_colours = colours.join(', ');

    baziDataForKlaviyo.favourable_directions = directions.join(', ');

    baziDataForKlaviyo.useful_god_resolved = true;



    // 流年极性：本年五行（getYearGanZhi 已给出 element），喜→顺风，忌→高机会高消耗

    const yearElement = yearElementInput; // 'Wood'/'Fire'/...

    baziDataForKlaviyo.year_element = yearElement;

    if (favourable.includes(yearElement)) {

      baziDataForKlaviyo.year_polarity =

        `This year's element (${yearElement}) is one of your FAVOURABLE elements — a year that genuinely supports you; lean in.`;

    } else if (unfavourable.includes(yearElement)) {

      baziDataForKlaviyo.year_polarity =

        `This year's element (${yearElement}) is one of your UNFAVOURABLE elements — a high-opportunity but high-drain / testing year, not a pure tailwind. Visibility rises, but it costs energy; the work is to capitalise without burning out.`;

    } else {

      baziDataForKlaviyo.year_polarity =

        `This year's element (${yearElement}) is neutral for your chart — neither a strong tailwind nor a major drain; outcomes depend mostly on your own moves.`;

    }



    return baziDataForKlaviyo;

  }
function parseStrength(text){const m=text.match(/\[\[META:\s*strength\s*=\s*(strong|weak)\s*\]\]/i);return m?m[1].toLowerCase():'unknown';}
// Phase 2 pure chart enrichment. Rules are documented in docs/calculator-phase2.md.
function kuaNumber(solarYear,gender){const mod=n=>((n-1)%9+9)%9+1;const n=mod(gender==='male'?11-mod(solarYear):mod(solarYear)+4);return n===5?(gender==='male'?2:8):n;}
const KUA_DIRECTIONS={1:['SE','E','S','N'],2:['NE','W','NW','SW'],3:['S','N','SE','E'],4:['N','S','E','SE'],6:['W','NE','SW','NW'],7:['NW','SW','NE','W'],8:['SW','NW','W','NE'],9:['E','SE','N','S']};
const RELATIONS={
 '六合 Combinations':['子丑','寅亥','卯戌','辰酉','巳申','午未'],
 '冲 Clashes':['子午','丑未','寅申','卯酉','辰戌','巳亥'],
 '害 Harms':['子未','丑午','寅巳','卯辰','申亥','酉戌'],
 '破 Breaks':['子酉','丑辰','寅亥','卯午','巳申','未戌'],
 '子卯 Uncivil/无礼':['子卯'],
 '寅巳申 Ungrateful/无恩':['寅巳','巳申','申寅'],
 '丑戌未 Bullying/恃势':['丑戌','戌未','未丑']
};
function branchRelations(a,b){const hits=[];for(const [label,pairs]of Object.entries(RELATIONS))if(pairs.some(p=>p===a+b||p===b+a))hits.push(label);if(a===b&&'辰午酉亥'.includes(a))hits.push('Self-punishment/自刑');return hits;}
function annualRelations(a,b){const r=branchRelations(a,b);for(const g of ['申子辰','寅午戌','巳酉丑','亥卯未'])if(a!==b&&g.includes(a)&&g.includes(b))r.push(a===g[1]||b===g[1]?'半合 Half-combination':'三合 affinity / 拱合 (incomplete group)');return r;}
function interactions(pillars){const entries=Object.entries(pillars),out=[];for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){const [a,p]=entries[i],[b,q]=entries[j];for(const label of branchRelations(p.zhi,q.zhi))out.push({label,pillars:[a,b],characters:p.zhi+q.zhi});for(const [label,pairs]of Object.entries({'Stem combinations/天干合':['甲己','乙庚','丙辛','丁壬','戊癸'],'Stem clashes/天干冲':['甲庚','乙辛','丙壬','丁癸']}))if(pairs.some(x=>x===p.gan+q.gan||x===q.gan+p.gan))out.push({label,pillars:[a,b],characters:p.gan+q.gan});}
 for(const [label,groups]of Object.entries({'三合 Three Harmonies':['申子辰','寅午戌','巳酉丑','亥卯未'],'三会 Seasonal Meetings':['亥子丑','寅卯辰','巳午未','申酉戌']}))for(const group of groups){const matches=entries.filter(([,p])=>group.includes(p.zhi));const unique=new Set(matches.map(([,p])=>p.zhi));if(unique.size===3)out.push({label,pillars:matches.map(([k])=>k),characters:group});else if(label.startsWith('三合')&&unique.size===2&&unique.has(group[1]))out.push({label:'半合 Half-combination',pillars:matches.map(([k])=>k),characters:[...unique].join('')});}
 return out;
}
function symbolicStars(pillars){const dm=pillars.day.gan,idx=STEMS.indexOf(dm),out=[];const emit=(name,targets,basis)=>out.push({name,targets,basis,matches:Object.entries(pillars).filter(([,p])=>targets.includes(p.zhi)).map(([k])=>k)});
 emit('Heavenly Nobleman (天乙贵人)',['丑未','子申','亥酉','亥酉','丑未','子申','丑未','寅午','卯巳','卯巳'][idx],'Day stem');
 emit('Academic Star (文昌)',['巳','午','申','酉','申','酉','亥','子','寅','卯'][idx],'Day stem');
 emit('Yang Blade (羊刃)',{甲:'卯',丙:'午',戊:'午',庚:'酉',壬:'子'}[dm]||'','Day stem; Yang-stem convention');
 emit('Lu (禄)',['寅','卯','巳','午','巳','午','申','酉','亥','子'][idx],'Day stem');
 const groups=['申子辰','寅午戌','巳酉丑','亥卯未'];for(const [name,targets]of [['Peach Blossom (桃花)',['酉','卯','午','子']],['Travelling Horse (驿马)',['寅','申','亥','巳']],['Canopy (华盖)',['辰','戌','丑','未']]])for(const basis of ['year','day'])emit(name,targets[groups.findIndex(g=>g.includes(pillars[basis].zhi))],basis+' branch');return out;
}
function elementDistribution(pillars){const names=['Wood','Fire','Earth','Metal','Water'],empty=()=>Object.fromEntries(names.map(n=>[n,0]));const visible=empty(),hidden=empty();for(const p of Object.values(pillars)){visible[names[Math.floor(STEMS.indexOf(p.gan)/2)]]++;p.hideGan.forEach((g,i)=>hidden[names[Math.floor(STEMS.indexOf(g)/2)]]+=[1,.5,.3][i]);}
 const season={寅:'Wood',卯:'Wood',巳:'Fire',午:'Fire',申:'Metal',酉:'Metal',亥:'Water',子:'Water',辰:'Earth',戌:'Earth',丑:'Earth',未:'Earth'}[pillars.month.zhi],s=names.indexOf(season);
 const factors=Object.fromEntries(names.map((n,i)=>[n,[1.5,1.2,.6,.8,1][(i-s+5)%5]]));
 return {visible,hidden,weighted:Object.fromEntries(names.map(n=>[n,visible[n]+hidden[n]])),season,factors,seasonal:Object.fromEntries(names.map(n=>[n,(visible[n]+hidden[n])*factors[n]]))};
}
function solarBoundaryInfo(utcMs,bj,Solar){const t=Solar.fromYmd(bj.getUTCFullYear(),bj.getUTCMonth()+1,bj.getUTCDate()).getLunar().getJieQiTable();const terms=Object.entries(t).map(([name,s])=>({name,utcMs:Date.UTC(s.getYear(),s.getMonth()-1,s.getDay(),s.getHour(),s.getMinute(),s.getSecond())-28800000}));terms.sort((a,b)=>Math.abs(a.utcMs-utcMs)-Math.abs(b.utcMs-utcMs));return {...terms[0],distanceMinutes:(utcMs-terms[0].utcMs)/60000};}
function enrichReport(report,input,lib,now=new Date()){
 const pillars=Object.fromEntries(Object.entries(report.pillars).filter(([key])=>!input.isThreePillar||key!=='hour'));
 const c=input.correction,year=input.year,stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';const pillarForYear=y=>stems[((y-4)%10+10)%10]+branches[((y-4)%12+12)%12];
 const solarYear=report.pillars.year.ganZhi===pillarForYear(year)?year:year-1;
 const calendar=lib.Solar.fromYmd(year,input.month,input.day).getLunar();const lnyZodiac=zodiacFromYearPillar(calendar.getYearInGanZhi());
 const annual=[...new Set([now.getUTCFullYear(),now.getUTCFullYear()+1,now.getUTCFullYear()+2,2027])].sort().map(year=>{const ganZhi=pillarForYear(year);return {year,ganZhi,interactions:Object.entries(pillars).map(([pillar,p])=>({pillar,branch:p.zhi,relations:annualRelations(p.zhi,ganZhi[1])}))};});
 const r2027=annual.find(a=>a.year===2027),rel=branchRelations(pillars.year.zhi,'未');const taiSui2027=pillars.year.zhi==='未'?'zhi':rel.some(r=>r.startsWith('冲'))?'chong':rel.some(r=>/Ungrateful|Bullying|Uncivil|Self-punishment/.test(r))?'xing':rel.some(r=>r.startsWith('破'))?'po':rel.some(r=>r.startsWith('害'))?'hai':(rel.some(r=>r.startsWith('六合'))||'亥卯'.includes(pillars.year.zhi))?'he':'none';
 const boundary=solarBoundaryInfo(c.utcMs,c.beijingTime,lib.Solar);const minutes=c.trueSolarTime.getUTCHours()*60+c.trueSolarTime.getUTCMinutes()+c.trueSolarTime.getUTCSeconds()/60;const hourBoundaryDistance=Math.min(...Array.from({length:12},(_,i)=>{const d=Math.abs(minutes-(60+i*120));return Math.min(d,1440-d);}));
 const kua=kuaNumber(solarYear,input.genderCode);return {pillars,correction:c,solarYear,zodiac:zodiacFromYearPillar(pillars.year.ganZhi),lnyZodiac,zodiacDiffers:lnyZodiac!==zodiacFromYearPillar(pillars.year.ganZhi),dayVoid:report.dayVoid,stars:symbolicStars(pillars),interactions:interactions(pillars),elements:elementDistribution(pillars),annual,taiSui2027,kua,directions:KUA_DIRECTIONS[kua],boundary,hourBoundaryDistance,unknownTime:input.isThreePillar};
}

return {forecastYear,zoneAtInstant,kuaNumber,KUA_DIRECTIONS,branchRelations,annualRelations,interactions,symbolicStars,elementDistribution,enrichReport,usefulGodProperties,parseStrength,resolveWallTime,equationOfTime,correctedTimes,lifeStage,zodiacFromYearPillar,refineReport};
});
