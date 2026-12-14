const LINES=['月牙','星芒','山纹','双环','叶脉','日轮','赤月','黑曜','极光','白夜','金冠'], lineSign=['☾','✦','⋀','◎','❧','☀','☽','◆','≋','✧','♛'];
const colors={N:'本色',A:'琥珀',C:'青蓝',P:'紫罗兰',W:'象牙',R:'焰心',T:'薄荷霜',F:'桃花雪',I:'冰川',B:'星云',U:'极光',X:'熔岩',Z:'绮虹'},coat={N:'原纹',S:'星斑',D:'断带',L:'纵纹',V:'云纹'};
const hueKey=b=>Object.keys(colors).slice(1).find(k=>b.genes.h?.includes(k))||'N';
const patternKey=b=>Object.keys(coat).slice(1).find(k=>b.genes.p?.includes(k))||'N';
