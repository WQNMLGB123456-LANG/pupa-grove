// All dates and encounters follow the in-game clock.
const fantasyHues='RTFIBUXZ';
const isFancy=b=>fantasyHues.includes(hueKey(b));
const shapeOf=b=>spec(b)?.familyArt||b.sp;
const naturalHues={atlas:'墨绿铜光',elephant:'金褐',granti:'灰白',trident:'黄褐',giraffe:'墨黑',elk:'栗红',metal:'铜金',miyama:'棕褐',gold:'绿金',rose:'翠金',sun:'栗黄',fork:'青铜',bright:'镜金',lady:'朱红',tiger:'草绿',rosalia:'灰蓝',diver:'黄缘墨绿',frog:'蓝绿'};
function fieldBody(b){
 const short={lady:'圆拱型',tiger:'长足型',rosalia:'长须型',diver:'流线型',frog:'粗腿型',fork:b.sex==='M'?'叉角型':'宽背型',bright:'卵圆型',sun:'宽背型',rose:'宽肩型',atlas:'三角型',trident:'五角型',elephant:'长角型',granti:'长戟型'};
 if(['atlas','elephant','granti','trident'].includes(b.sp)&&b.sex==='F')return '无长角';
 return short[b.sp]||(b.sex==='F'?'短颚':(b.jaw>=7?'长':b.jaw<4?'短':'中')+'颚')
}
