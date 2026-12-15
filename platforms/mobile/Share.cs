using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Linq;
using System.Reflection;
using System.Threading;
using System.Collections.Generic;
using System.Windows.Forms;

sealed class Link {
 public IPAddress Ip,Mask;
 public string Name;
 public int Priority;
 public override string ToString() { return Name + "   /   " + Ip; }
 public bool Contains(IPAddress address) {
  byte[] a=address.GetAddressBytes(),b=Ip.GetAddressBytes(),mask=Mask.GetAddressBytes();
  if(a.Length!=4 || b.Length!=4 || mask.Length!=4 || mask[0]!=255) return false;
  for(int i=0;i<4;i++)if((a[i]&mask[i])!=(b[i]&mask[i]))return false;
  return true;
 }
 static bool Local(IPAddress ip) {
  if(ip.AddressFamily!=AddressFamily.InterNetwork)return false;
  var b=ip.GetAddressBytes();
  return b[0]==10 || b[0]==192 && b[1]==168 || b[0]==172 && b[1]>=16 && b[1]<=31;
 }
 public static List<Link> List(){
  var all=new List<Link>();
  foreach(var nic in NetworkInterface.GetAllNetworkInterfaces()){
   if(nic.OperationalStatus!=OperationalStatus.Up || nic.NetworkInterfaceType==NetworkInterfaceType.Loopback) continue;
   try{
    var properties=nic.GetIPProperties();
    foreach(var record in properties.UnicastAddresses){
     if(!Local(record.Address)||record.IPv4Mask==null||!LocalMask(record.IPv4Mask)) continue;
     int rank=(nic.NetworkInterfaceType==NetworkInterfaceType.Wireless80211?10:0)+(properties.GatewayAddresses.Any(g=>g.Address.AddressFamily==AddressFamily.InterNetwork)?15:0);
     all.Add(new Link {Ip=record.Address,Mask=record.IPv4Mask,Name=nic.Name,Priority=rank});
    }
   }catch(NetworkInformationException){}catch(NotSupportedException){}
  }
  return all.OrderByDescending(l=>l.Priority).ToList();
 }
 static bool LocalMask(IPAddress mask){return mask.GetAddressBytes()[0]==255;}
}

sealed class Share : IDisposable {
 public const int Port=19119;
 public static readonly byte[] Html=Asset("Mobile");
 public static readonly byte[] Icon=Asset("Icon");
 static byte[] Asset(string id){
  using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream(id))
  using(var m=new MemoryStream()){s.CopyTo(m);return m.ToArray();}
 }
 readonly TcpListener server;
 volatile bool stopped;
 readonly Link link;
 readonly string route,authority;
 readonly Action notify;
 public readonly string Address;
 int jobs;
 public Share(Link selected,string key,int port,Action sent){
  link=selected;route="/"+key+"/";notify=sent;
  server=new TcpListener(link.Ip,port);
  server.ExclusiveAddressUse=true;
  try {server.Start(6);}catch{server.Stop();throw;}
  authority=server.LocalEndpoint.ToString();Address="http://"+authority+route;
  new Thread(Listen){IsBackground=true,Name="Local game"}.Start();
 }
 public static string Token(){
  string home=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"PupaForestPhone");
  string file=Path.Combine(home,"link.txt");
  try{
   if(File.Exists(file)){
    string value=File.ReadAllText(file).Trim();
    if(value.Length==24&&value.All(c=>"0123456789abcdef".Contains(c)))return value;
   }
  }catch(IOException){}catch(UnauthorizedAccessException){}
  byte[] id=new byte[12];
  using(var rng=RandomNumberGenerator.Create())rng.GetBytes(id);
  var key=BitConverter.ToString(id).Replace("-","").ToLowerInvariant();
  try{Directory.CreateDirectory(home);File.WriteAllText(file,key);}catch(IOException){}catch(UnauthorizedAccessException){}
  return key;
 }
 void Listen(){
  while(!stopped) {
   TcpClient client=null;
   try{
    client=server.AcceptTcpClient();
    if(!link.Contains(((IPEndPoint)client.Client.RemoteEndPoint).Address)||stopped||Interlocked.CompareExchange(ref jobs,0,0)>=6){client.Close();continue;}
    Interlocked.Increment(ref jobs);
    ThreadPool.QueueUserWorkItem(Handle,client);
   }catch(SocketException){if(client!=null)client.Close();if(!stopped)Thread.Sleep(250);}
   catch(ObjectDisposedException){break;}
   catch(InvalidOperationException){break;}
  }
 }
 void Handle(object state){
  try{
   using(TcpClient client=(TcpClient)state){
    client.ReceiveTimeout=5000;client.SendTimeout=15000;
    using(var io=client.GetStream()){
     byte[] buf=new byte[12288];int used=0;
     string request="";
     while(used<buf.Length){
      int n=io.Read(buf,used,buf.Length-used);if(n==0)return;
      used+=n;request=Encoding.ASCII.GetString(buf,0,used);
      if(request.Contains("\r\n\r\n"))break;
     }
     var lines=request.Split(new[]{"\r\n"},StringSplitOptions.None);string[] first=lines[0].Split(' ');
     if(first.Length!=3 || (first[0]!="GET"&&first[0]!="HEAD") || !request.Contains("\r\n\r\n") || !lines.Any(s=>s.StartsWith("Host:",StringComparison.OrdinalIgnoreCase)&&s.Substring(5).Trim()==authority)){Reject(io);return;}
     string target=first[1].Split('?')[0];
     bool file=target==route+"file";
     bool icon=target=="/favicon.ico"||target==route+"icon.png";
     if(target!=route&&!file&&!icon){Reject(io);return;}
     byte[] bytes=icon?Icon:Html;
     string header="HTTP/1.1 200 OK\r\nContent-Type: "+(icon?"image/png":file?"application/octet-stream":"text/html; charset=utf-8")+"\r\nContent-Length: "+bytes.Length+"\r\nConnection: close\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nX-Frame-Options: DENY\r\nReferrer-Policy: no-referrer\r\n"+
      (file?"Content-Disposition: attachment; filename=\"Beetle-Story-v19-Mobile.html\"; filename*=UTF-8''"+Uri.EscapeDataString("甲虫物语·林间杯-v19-手机离线网页.html")+"\r\n":"")+"\r\n";
     Send(io,header);
     if(first[0]=="HEAD")return;
     for(int i=0;i<bytes.Length;i+=65536){if(stopped)return;io.Write(bytes,i,Math.Min(65536,bytes.Length-i));}
     if(!icon&&!stopped&&notify!=null)notify();
    }
   }
  }catch(IOException){}catch(SocketException){}catch(ObjectDisposedException){}catch(InvalidOperationException){}
  finally{Interlocked.Decrement(ref jobs);}
 }
 static void Send(Stream s,string str){var data=Encoding.ASCII.GetBytes(str);s.Write(data,0,data.Length);}
 static void Reject(Stream s){Send(s,"HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");}
 public void Dispose(){stopped=true;server.Stop();}
}