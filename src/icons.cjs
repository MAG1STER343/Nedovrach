const icons=require('lucide'),fs=require('fs');
const names='HeartPulse House CalendarDays LibraryBig NotebookPen UserRound ChevronDown ChevronLeft ChevronRight Snowflake ArrowRight BookOpen GraduationCap Dna FlaskConical Brain Languages Landmark Stethoscope Plus Trash2 Check Search ExternalLink Clock3 CalendarRange ClipboardList CircleHelp CalendarCheck Settings2 Heart MessageCircle'.split(' ');
fs.writeFileSync('icons.js','export default '+JSON.stringify(Object.fromEntries(names.map(n=>[n,icons[n].map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([a,v])=>a+'="'+v+'"').join(' ')+'/>').join('')]))))

