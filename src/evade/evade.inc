  if(!miss&&(button<0||button>2))return false;
  const pass=button===qEvade[t.dir];t.points+=pass?6:0;t.marks.push(pass?6:0);t.step++;
  t.grades.push(pass?'闪开':miss?'超时':'被压制');t.last=now;
  if(t.step===3)return true;
  t.dir=(t.dir+1+rand(2))%3;
  t.until=now+t.period
