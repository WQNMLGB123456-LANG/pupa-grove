using System;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Diagnostics;
using System.Windows.Forms;
using Microsoft.Win32;
[assembly:AssemblyTitle("蛹 · 林间杯 v17 RC1")]
[assembly:AssemblyDescription("v17-rc1 · 离线试玩版")]
[assembly:AssemblyProduct("蛹 · 林间杯")]
[assembly:AssemblyVersion("17.0.0.0")]
[assembly:AssemblyFileVersion("17.0.0.0")]
[assembly:AssemblyInformationalVersion("17.0.0-rc.1")]

sealed class Home {
    internal const string Title="蛹 · 林间杯 v17 RC1", Version="17.0.0-rc.1", LinkName="蛹·林间杯-v17-rc1.lnk";
    internal const string Key=@"Software\Microsoft\Windows\CurrentVersion\Uninstall\PupaGrove.ForestCup.RC17",
        Marker="PupaGrove.ForestCup.RC17.9E40875919AA", App="PupaGrove.exe", Game="index.html", Readme="玩法说明.txt", Stamp="pupagrove.id";
    internal static readonly string[] Files={Game,Readme,App,Stamp};
    internal readonly string Root,Start,Desktop;
    internal bool ProtectedRegistry;
    internal static string Folder(Environment.SpecialFolder f) {
        string path=Environment.GetFolderPath(f);
        if(String.IsNullOrWhiteSpace(path)||!Path.IsPathRooted(path))throw new IOException("未找到当前用户的 Windows 文件夹。");
        return path;
    }
    public Home():this(Path.Combine(Folder(Environment.SpecialFolder.LocalApplicationData),"Programs","PupaGrove-v17-rc1"), Folder(Environment.SpecialFolder.Programs),Folder(Environment.SpecialFolder.DesktopDirectory),true) {}
    internal Home(string root,string menu,string desktop,bool currentUser){
        Root=Path.GetFullPath(root);Start=Path.Combine(menu,LinkName);Desktop=Path.Combine(desktop,LinkName);ProtectedRegistry=currentUser;
    }
    public string Local(string file){return Path.Combine(Root,file);}
    internal bool Valid {
        get {return File.Exists(Local(Stamp))&&File.ReadAllText(Local(Stamp))==Marker;}
    }
    internal static bool Same(string a,string b){return String.Equals(Path.GetFullPath(a),Path.GetFullPath(b),StringComparison.OrdinalIgnoreCase);}
    internal static void CheckPath(string f){
        if((Directory.Exists(f)||File.Exists(f))&&(File.GetAttributes(f)&FileAttributes.ReparsePoint)!=0)
            throw new IOException("目标位置包含文件链接。请先检查 "+f);
    }
    internal void CheckRoot(){
        CheckPath(Root);
        foreach(string name in Files)CheckPath(Local(name));
        if(Directory.Exists(Root)&&!Valid&&Directory.GetFileSystemEntries(Root).Length>0)
            throw new IOException("该安装位置已有其他文件，请先检查 "+Root);
    }
    internal ProcessStartInfo GetStart(){
        string file=Local(Game);
        if(!File.Exists(file))throw new FileNotFoundException("缺少游戏文件。请重新运行安装程序进行修复。");
        // Convert file paths, including Unicode and spaces, to local file URIs.
        string url=new Uri(file,UriKind.Absolute).AbsoluteUri;
        foreach(string browser in new[]{@"Microsoft\Edge\Application\msedge.exe",@"Google\Chrome\Application\chrome.exe"})
            foreach(var f in new[]{Environment.SpecialFolder.ProgramFilesX86,Environment.SpecialFolder.ProgramFiles,Environment.SpecialFolder.LocalApplicationData}){
                string basePath=Environment.GetFolderPath(f);
                if(!String.IsNullOrEmpty(basePath)){
                    string exe=Path.Combine(basePath,browser);
                    if(File.Exists(exe))return new ProcessStartInfo(exe,"--app=\""+url+"\""){WorkingDirectory=Root,UseShellExecute=false};
                }
            }
        return new ProcessStartInfo(file){WorkingDirectory=Root,UseShellExecute=true};
    }
    internal void Play(){
        try{Process.Start(GetStart());}
        catch(Exception ex){ MessageBox.Show("请用新版 Edge 或 Chrome 打开游戏文件。\n\n"+Local(Game)+"\n\n"+ex.Message,Title,MessageBoxButtons.OK,MessageBoxIcon.Information); }
    }
    internal bool Link(string path,bool add){
        string directory=Path.GetDirectoryName(path);
        if(!add&&!File.Exists(path))return false;
        if(add)Directory.CreateDirectory(directory);
        CheckPath(path);
        dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell",true));
        try {
            dynamic shortcut=shell.CreateShortcut(path);
            try{
                if(File.Exists(path)){
                    string dst=shortcut.TargetPath;
                    if(String.IsNullOrWhiteSpace(dst)||!Same(dst,Local(App))){
                        if(add)throw new IOException("该位置有同名快捷方式，已保留原文件。\n"+path);
                        return false;
                    }
                }
                if(add){
                    shortcut.TargetPath=Local(App);shortcut.Arguments="";shortcut.WorkingDirectory=Root;
                    shortcut.Description=Title;shortcut.IconLocation=Local(App)+",0";
                    shortcut.Save();
                }else File.Delete(path);
                return true;
            }finally{Marshal.FinalReleaseComObject(shortcut);}
        }finally{Marshal.FinalReleaseComObject(shell);}
    }
    internal void Register() {
        if(!ProtectedRegistry)return;
        using(RegistryKey k=Registry.CurrentUser.CreateSubKey(Key)) {
            k.SetValue("DisplayName",Title);
            k.SetValue("InstallLocation",Root);
            k.SetValue("DisplayVersion",Version);
            k.SetValue("UninstallString","\""+Local(App)+"\" /uninstall");
            k.SetValue("DisplayIcon",Local(App)+",0");
            k.SetValue("NoModify",1);k.SetValue("NoRepair",1);
            long size=0;foreach(string n in Files)size+=new FileInfo(Local(n)).Length;
            k.SetValue("EstimatedSize",(int)((size+1023)/1024));
        }
    }
    internal void Remove(){
        CheckRoot();
        if(!Valid)throw new IOException("未找到可以卸载的安装记录。");
        Link(Desktop,false);Link(Start,false);
        foreach(string name in new[]{Game,Readme,App})File.Delete(Local(name));
        if(ProtectedRegistry){
            using(RegistryKey k=Registry.CurrentUser.OpenSubKey(Key)) {
                if(k!=null&&!String.Equals((string)k.GetValue("InstallLocation"),Root,StringComparison.OrdinalIgnoreCase))
                    throw new IOException("卸载登记的位置已变更，保留了该项。");
            }
            Registry.CurrentUser.DeleteSubKey(Key,false);
        }
        File.Delete(Local(Stamp));
        if(Directory.GetFileSystemEntries(Root).Length==0)Directory.Delete(Root,false);
    }
}
