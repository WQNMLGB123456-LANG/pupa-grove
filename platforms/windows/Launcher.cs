using System;
using System.IO;
using System.Windows.Forms;
using System.Diagnostics;

class Launcher {
    [STAThread]
    public static int Main(string[] args){
        Application.EnableVisualStyles();
        try{
            Home h=new Home();
            if(args.Length==0){h.Play();return 0;}
            // A temporary maintenance copy allows Windows to release the installed executable.
            if(args.Length==1&&args[0]=="/uninstall"){
                if(!h.Valid||!Home.Same(h.Local(Home.App),Application.ExecutablePath))throw new IOException("未找到已安装的游戏。");
                if(MessageBox.Show("卸载《"+Home.Title+"》？\n\n将移除游戏文件和快捷方式。浏览器存档及已导出的记录会保留。建议先导出存档并关闭游戏窗口。",Home.Title,
                  MessageBoxButtons.YesNo,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)!=DialogResult.Yes)return 0;
                string dir=Path.Combine(Path.GetTempPath(),"PupaGrove-"+Guid.NewGuid().ToString("N"));
                Directory.CreateDirectory(dir);
                string copy=Path.Combine(dir,"Remove.exe");
                File.Copy(Application.ExecutablePath,copy,false);
                using(var child=Process.Start(new ProcessStartInfo(copy,"/finish "+Process.GetCurrentProcess().Id){WorkingDirectory=dir,UseShellExecute=false})){}
                return 0;
            }
            int pid;
            if(args.Length==2&&args[0]=="/finish"&&Int32.TryParse(args[1],out pid)){
                string own=Application.ExecutablePath,dir=Path.GetDirectoryName(own);
                if(!Home.Same(Path.GetDirectoryName(dir),Path.GetTempPath().TrimEnd('\\'))||
                    !Path.GetFileName(dir).StartsWith("PupaGrove-",StringComparison.Ordinal)||!Path.GetFileName(own).Equals("Remove.exe"))return 1;
                try{
                    using(var parent=Process.GetProcessById(pid))if(!parent.WaitForExit(10000))throw new IOException("请先关闭游戏，再尝试卸载。");
                }catch(ArgumentException){}
                h.Remove();
                MessageBox.Show("已卸载《"+Home.Title+"》。浏览器存档与已导出的文件均已保留。",Home.Title,MessageBoxButtons.OK,MessageBoxIcon.Information);
                return 0;
            }
            return 1;
        }catch(Exception e){MessageBox.Show(e.Message,Home.Title,MessageBoxButtons.OK,MessageBoxIcon.Error);return 1;}
    }
}