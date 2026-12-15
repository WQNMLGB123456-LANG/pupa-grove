using System;
using System.Windows.Forms;
using System.Net;
using System.IO;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Threading;

sealed class Window : Form {
 readonly Color pine=Color.FromArgb(16,47,39),cream=Color.FromArgb(251,244,219),pale=Color.FromArgb(196,217,198),gold=Color.FromArgb(249,202,119);
 readonly ComboBox devices;
 readonly PictureBox qr;
 readonly TextBox address;
 readonly Label status;
 readonly Button copy;
 Share host;
 string key;
 readonly float scale;
 bool duringLoad;
 readonly bool preview;
 int Px(int n){return (int)Math.Round(scale*n);}
 T Place<T>(T c,int x,int y,int width,int height) where T:Control {
  c.SetBounds(Px(x),Px(y),Px(width),Px(height));Controls.Add(c);return c;
 }
 Label TextAt(string txt,Color color,int size,int x,int y,int w,int h,bool bold=false) {
  return Place(new Label{AutoSize=false,Text=txt,ForeColor=color,Font=new Font("Microsoft YaHei UI",Px(size),bold?FontStyle.Bold:FontStyle.Regular,GraphicsUnit.Pixel),TextAlign=ContentAlignment.MiddleLeft},x,y,w,h);
 }
 Button ActionAt(string text,int x,int y,int w,bool primary,EventHandler handler){
  var b=Place(new Button{Text=text,BackColor=primary?gold:Color.FromArgb(48,85,68),ForeColor=primary?pine:cream,FlatStyle=FlatStyle.Flat,Cursor=Cursors.Hand,UseVisualStyleBackColor=false},x,y,w,37);
  b.FlatAppearance.BorderSize=0;b.Click+=handler;return b;
 }
 public Window(bool sample=false){
  preview=sample;
  AutoScaleMode=AutoScaleMode.None;
  using(var g=CreateGraphics())scale=Math.Max(0.82f,Math.Min(g.DpiX/96f,Math.Min((Screen.PrimaryScreen.WorkingArea.Height-56)/478f,(Screen.PrimaryScreen.WorkingArea.Width-24)/686f)));
  Text="蛹 · 林间杯 v16 RC1 角力本能   |   手机扫码试玩";
  StartPosition=FormStartPosition.CenterScreen; FormBorderStyle=FormBorderStyle.FixedSingle;MaximizeBox=false;
  BackColor=pine;Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
  ClientSize=new Size(Px(686),Px(478));
  Font=new Font("Microsoft YaHei UI",Px(14),FontStyle.Regular,GraphicsUnit.Pixel);
  var mark=Place(new PictureBox{SizeMode=PictureBoxSizeMode.Zoom},23,20,50,50);
  using(var ms=new MemoryStream(Share.Icon))using(var src=Image.FromStream(ms))mark.Image=new Bitmap(src);
  TextAt("蛹 · 林间杯",gold,23,86,15,265,35,true);
  TextAt("v16 RC1 角力本能    /    鸿蒙手机浏览器版",pale,13,87,49,370,22);
  TextAt("同一局域网内试玩",gold,14,527,29,166,29,true);
  qr=Place(new PictureBox{BackColor=Color.White,SizeMode=PictureBoxSizeMode.CenterImage},24,91,262,262);
  TextAt("01    连接同一个 Wi-Fi",gold,17,311,85,350,34,true);
  TextAt("手机与电脑需能互相访问。选中连接路由器的网卡。",pale,13,311,118,365,24);
  devices=Place(new ComboBox{DropDownStyle=ComboBoxStyle.DropDownList,FlatStyle=FlatStyle.Flat,BackColor=cream,ForeColor=pine,IntegralHeight=true},312,150,346,34);
  devices.SelectedIndexChanged+=(s,e)=>{if(!duringLoad)Start();};
  TextAt("02    用手机扫一扫左侧二维码",gold,17,311,190,355,35,true);
  TextAt("选择用华为浏览器打开，首次加载约 "+Math.Round(Share.Html.Length/1000000d)+" MB。\n进入游戏后可在浏览器菜单中添加至桌面。",pale,14,311,221,352,53);
  TextAt("03    重新打开时保留这个窗口",gold,17,311,280,348,30,true);
  TextAt("手机进度保存在浏览器里，和电脑版分开。\n换地址前，在游戏设置中先导出存档。",pale,14,311,308,354,48);
  status=TextAt("正在读取本机网络…",gold,13,24,357,650,31,true);
  address=Place(new TextBox{ReadOnly=true,BorderStyle=BorderStyle.None,BackColor=Color.FromArgb(29,64,52),ForeColor=cream,Font=new Font("Consolas",Px(14),FontStyle.Regular,GraphicsUnit.Pixel),Multiline=true,WordWrap=false},24,394,411,34);
  copy=ActionAt("复制网址",443,391,97,false,delegate{
   try{Clipboard.SetText(address.Text.Trim());status.Text="已复制。若扫码器无法打开，请把完整网址粘贴到华为浏览器。";}catch{address.Focus();address.SelectAll();}
  });
  ActionAt("刷新网络",549,391,110,true,delegate{RefreshLinks();});
  TextAt("只提供游戏网页，不读取电脑存档。关闭窗口即停止分享。请仅在可信网络中使用。",pale,12,24,434,655,28);
  FormClosed+=delegate {Stop();};
  if(sample){key=new string('d',24);var item=new Link{Name="Wi-Fi",Ip=IPAddress.Parse("192.168.1.36")};devices.Items.Add(item);devices.SelectedIndex=0;}
  else {key=Share.Token();Shown+=delegate{RefreshLinks();};}
 }
 void Stop(){
  if(host!=null){host.Dispose();host=null;}
  copy.Enabled=false;address.Text="";
  if(qr.Image!=null){var prior=qr.Image;qr.Image=null;prior.Dispose();}
 }
 void RefreshLinks(){
  Stop();duringLoad=true;devices.Items.Clear();
  try{
   foreach(var n in Link.List())devices.Items.Add(n);
   if(devices.Items.Count>0)devices.SelectedIndex=0;
  }catch(Exception){status.Text="无法获取网络信息。请连接可信 Wi-Fi 后刷新。";}
  finally{duringLoad=false;}
  Start();
 }
 void Start(){
  Stop();
  var link=devices.SelectedItem as Link;
  if(link==null){status.Text="未找到可用的局域网。请先连接 Wi-Fi，再点刷新网络。";return;}
  try{
   string url;
   if(preview)url="http://"+link.Ip+":"+Share.Port+"/"+key+"/";
   else{
    Share current=null;
    current=new Share(link,key,Share.Port,delegate{
     if(!IsDisposed&&IsHandleCreated)BeginInvoke((Action)delegate{
      if(host==current)status.Text="已发送游戏文件   "+DateTime.Now.ToString("HH:mm:ss")+"    ·    进度仅保存在打开游戏的设备中。";
     });
    });
    host=current;url=current.Address;
   }
   qr.Image=LocalQr.Render(url,qr.Width);
   address.Text=url;copy.Enabled=true;
   status.Text="二维码已就绪    ·    若连接失败，检查是否选对网卡，以及是否允许专用网络访问。";
  }catch(System.Net.Sockets.SocketException){
   Stop();status.Text="无法启动分享。请检查是否已打开另一个扫码窗口，或选择另一张网卡。";
  }catch(Exception){Stop();status.Text="暂时无法生成二维码，请刷新网络。";}
 }
 [STAThread] static void Main(){
   Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
   Application.Run(new Window());
 }
}