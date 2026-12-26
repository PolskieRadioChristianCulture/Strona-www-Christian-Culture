// Public schedule only. Regenerated on every Pages build.
const zone='Europe/Warsaw';
const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
const iso=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
const text=s=>s.replace(/\\/g,'\\\\').replace(/[,;]/g,'\\$&').replace(/\r?\n/g,'\\n');
function fold(line){
  let out='',length=0;
  for(const char of line){
    const size=Buffer.byteLength(char);
    if(length+size>75){out+='\r\n ';length=1}
    out+=char;length+=size;
  }
  return out;
}
function utc(day,t){
  const guess=Date.parse(day+'T'+t+':00Z');
  return 2*guess-Date.parse(fmt.format(guess).replace(' ','T')+':00Z');
}
export function publicCalendar(data,now=Date.now()){
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Christian Culture//Misja//PL','X-WR-CALNAME:Kalendarz Misji Christian Culture'];
  const first=Date.parse(fmt.format(now).slice(0,10));
  for(let i=-7;i<366;i++){
    const ms=first+i*86400000,day=new Date(ms).toISOString().slice(0,10),dow=new Date(ms).getUTCDay();
    const events=[...data.recurringEvents.filter(e=>e.daysOfWeek.includes(dow)),...data.datedEvents.filter(e=>e.date===day)];
    for(const ev of events){
      const start=ev.id==='szabat-poczatek'?solar(ms):utc(day,ev.startTime);
      const end=ev.id==='szabat-poczatek'?start+3600000:ev.sabbath?solar(ms):utc(day,ev.endTime);
      lines.push('BEGIN:VEVENT','UID:'+ev.id+'-'+day+'@polskieradio.cc','DTSTAMP:'+iso(Date.parse(data.updatedAt)),
        'DTSTART:'+iso(start),'DTEND:'+iso(end),'TRANSP:TRANSPARENT','SUMMARY:'+text(ev.title),
        'DESCRIPTION:'+text(ev.timeLabel+' · '+ev.summary+' '+ev.url),'END:VEVENT');
    }
  }
  return [...lines,'END:VCALENDAR',''].map(fold).join('\r\n');
}
const dayMs=86400000,place={lat:52.23,lon:21.01};
function solar(ms, rise=false) {
  const date=new Date(ms), year=date.getUTCFullYear(), start=Date.UTC(year,0,1);
  const gamma=2*Math.PI*Math.floor((ms-start)/dayMs)/((Date.UTC(year+1,0,1)-start)/dayMs);
  const {sin:s, cos:c, acos, PI}=Math, rad=PI/180, lat=place.lat*rad;
  const eq=229.18*(.000075+.001868*c(gamma)-.032077*s(gamma)-.014615*c(2*gamma)-.040849*s(2*gamma));
  const dec=.006918-.399912*c(gamma)+.070257*s(gamma)-.006758*c(2*gamma)+.000907*s(2*gamma)-.002697*c(3*gamma)+.00148*s(3*gamma);
  const angle=acos((c(90.833*rad)-s(lat)*s(dec))/(c(lat)*c(dec)))/rad;
  return ms+Math.round(720-4*place.lon-eq+(rise?-4:4)*angle)*60000;
}
