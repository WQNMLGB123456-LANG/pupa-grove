using System;
using System.IO;
using System.Reflection;
using System.Security.Cryptography;
using System.IO.Compression;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;
using System.Threading.Tasks;

static class Installer {
    internal static void Extract(Assembly payload,string entry,string path,string digest) {
        using(Stream data=payload.GetManifestResourceStream(entry))
        using(GZipStream gzip=new GZipStream(data,CompressionMode.Decompress))
        using(FileStream f=new FileStream(path,FileMode.CreateNew,FileAccess.Write))gzip.CopyTo(f);
        using(FileStream f=File.OpenRead(path))
        using(var sha=SHA256.Create()){
            if(BitConverter.ToString(sha.ComputeHash(f)).Replace("-","")!=digest)
                throw new IOException("安装包数据校验失败，请重新复制完整的安装包。");
        }
    }
    internal static string Run(Home h,Assembly blob,bool desktop){
        h.CheckRoot();
        Directory.CreateDirectory(h.Root);
        string stage=Path.Combine(h.Root,Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(stage);
        var moved=new List<string>();
        bool installed=false;
        try{
            Extract(blob,"game",Path.Combine(stage,Home.Game),Digests.Game);
            Extract(blob,"guide",Path.Combine(stage,Home.Readme),Digests.Guide);
            Extract(blob,"app",Path.Combine(stage,Home.App),Digests.App);
            File.WriteAllText(Path.Combine(stage,Home.Stamp),Home.Marker);
            foreach(string name in Home.Files) {
                string old=h.Local(name),next=Path.Combine(stage,name);
                if(File.Exists(old))File.Replace(next,old,next+".old");
                else File.Move(next,old);
                moved.Add(name);
            }
            h.Register();installed=true;
        } finally {
            if(!installed) {
                foreach(string name in moved) {
                    string bak=Path.Combine(stage,name+".old");
                    if(File.Exists(bak))File.Replace(bak,h.Local(name),null);
                    else File.Delete(h.Local(name));
                }
            }
            foreach(string name in Home.Files) {
                File.Delete(Path.Combine(stage,name));
                File.Delete(Path.Combine(stage,name+".old"));
            }
            Directory.Delete(stage,false);
        }
        string notice="";
        foreach(string path in new[]{h.Start,h.Desktop})try{
            h.Link(path,path==h.Start||desktop);
        }catch(Exception ex){notice+=ex.Message+"\n";}
        return notice;
    }
}

class Banner : Panel {
    protected override void OnPaint(PaintEventArgs e) {
        Graphics g=e.Graphics;
        float w=Width,h=Height;
        g.SmoothingMode=SmoothingMode.AntiAlias;
        using(var bg=new LinearGradientBrush(ClientRectangle,Color.FromArgb(16,51,42),Color.FromArgb(53,100,74),22f))
            g.FillRectangle(bg,ClientRectangle);
        var save=g.Save();
        g.ScaleTransform(w/568f,h/148f);
        using(var arc=new Pen(Color.FromArgb(68,245,217,151),1.2f)){
            for(int i=0;i<5;i++){int r=63+i*9;g.DrawEllipse(arc,465-r,74-r,2*r,2*r);}
        }
        using(Bitmap icon=Beetle.Draw(256,false))g.DrawImage(icon,new Rectangle(400,9,130,130));
        using(var gold=new SolidBrush(Color.FromArgb(248,213,143)))
        using(var ivory=new SolidBrush(Color.FromArgb(252,248,228)))
        using(var label=new Font("Microsoft YaHei UI",13,FontStyle.Bold,GraphicsUnit.Pixel))
        using(var title=new Font("Microsoft YaHei UI",33,FontStyle.Bold,GraphicsUnit.Pixel)){
            g.DrawString("九 站 巡 回 赛      /      WINDOWS",label,gold,27,21);
            g.DrawString("蛹 · 林间杯",title,ivory,24,47);
            g.DrawString("离线试玩版     v17 RC1 甲虫图鉴",label,ivory,27,105);
        }
        g.Restore(save);
    }
}

sealed class Setup : Form {
    readonly Home h;
    readonly Label top=new Label(),hint=new Label(),info=new Label();
    readonly TextBox dest=new TextBox();
    readonly CheckBox desktop=new CheckBox();
    readonly Button ok=new Button(),cancel=new Button();
    readonly ProgressBar progress=new ProgressBar();
    bool ready=false,working=false;
    public Setup(Home home) {
        h=home;
        SuspendLayout();
        AutoScaleDimensions=new SizeF(96,96);AutoScaleMode=AutoScaleMode.Dpi;
        Font=new Font("Microsoft YaHei UI",10);
        Text="安装  |  "+Home.Title;
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;FormBorderStyle=FormBorderStyle.FixedDialog;
        MaximizeBox=false;ClientSize=new Size(568,434);
        ForeColor=Color.FromArgb(26,64,50);BackColor=Color.FromArgb(248,247,235);
        Controls.Add(new Banner{Bounds=new Rectangle(0,0,568,148)});
        top.Bounds=new Rectangle(26,164,522,28);top.Text=h.Valid?"更新或修复游戏":"为当前用户安装";
        top.Font=new Font(Font.FontFamily,12,FontStyle.Bold);
        hint.Bounds=new Rectangle(27,196,518,46);
        hint.Text="使用本机 Edge 或 Chrome 运行，约需 "+Digests.InstalledMB+" MB 磁盘空间。\n全部游戏素材已内置，安装后可从开始菜单启动。";
        dest.Bounds=new Rectangle(29,245,511,30);dest.Text=h.Root;dest.ReadOnly=true;
        dest.BackColor=Color.FromArgb(242,242,223);dest.ForeColor=ForeColor;
        dest.BorderStyle=BorderStyle.FixedSingle;dest.Font=new Font("Segoe UI",10);
        dest.TabStop=false;
        desktop.Bounds=new Rectangle(28,279,509,29);desktop.Text="在桌面创建游戏快捷方式";desktop.Checked=!h.Valid||File.Exists(h.Desktop);
        info.Bounds=new Rectangle(26,318,517,48);info.ForeColor=Color.FromArgb(97,99,76);info.Font=new Font(Font.FontFamily,9);
        info.Text="本版独立安装。请在旧版设置中导出存档，再到新版导入。\n游戏会自动保存到本机浏览器，请在清理浏览器数据前导出存档。";
        progress.Bounds=new Rectangle(29,303,510,8);progress.Visible=false;progress.Style=ProgressBarStyle.Marquee;
        ok.Bounds=new Rectangle(376,375,164,41);cancel.Bounds=new Rectangle(267,375,98,41);
        ok.Text=h.Valid?"更新游戏":"安装游戏";cancel.Text="取消";
        ok.FlatStyle=cancel.FlatStyle=FlatStyle.Flat;ok.BackColor=ForeColor;
        ok.ForeColor=Color.FromArgb(252,231,183);ok.FlatAppearance.BorderSize=0;
        ok.Font=new Font(Font,FontStyle.Bold);cancel.FlatAppearance.BorderColor=Color.FromArgb(197,201,178);
        ok.Cursor=cancel.Cursor=Cursors.Hand;
        ok.Click+=Clicked;cancel.Click+=delegate{Close();};
        ok.TabIndex=0;desktop.TabIndex=1;cancel.TabIndex=2;
        Controls.AddRange(new Control[]{top,hint,dest,desktop,info,progress,ok,cancel});
        AcceptButton=ok;CancelButton=cancel;
        FormClosing+=delegate(object s,FormClosingEventArgs e){if(working)e.Cancel=true;};
        ResumeLayout(true);
    }
    internal void FinishUI(){
        ready=true;Text=Home.Title;
        top.Text="安装完成";hint.Text="游戏已经准备好。下次可从开始菜单进入，\n或者打开安装目录中的 PupaGrove.exe。";
        info.Text="在 Windows 设置的已安装应用中可卸载游戏。卸载会保留浏览器存档。";
        desktop.Visible=false;ok.Text="开始游戏";cancel.Text="完成";
    }
    async void Clicked(object sender,EventArgs e) {
        if(ready){h.Play();Close();return;}
        if(working)return;
        bool link=desktop.Checked;
        working=true;ok.Enabled=cancel.Enabled=desktop.Enabled=false;progress.Visible=true;
        top.Text="正在解包并校验游戏资源…";
        try {
            string report=await Task.Run(()=>Installer.Run(h,Assembly.GetExecutingAssembly(),link));
            FinishUI();
            if(report.Length>0)MessageBox.Show(this,"游戏安装完成。部分快捷方式未能创建，可从安装目录启动。\n\n"+report,Home.Title);
        } catch(Exception ex) {
            top.Text="未能完成安装";ok.Text="重试安装";
            MessageBox.Show(this,ex.Message,Home.Title,MessageBoxButtons.OK,MessageBoxIcon.Error);
        } finally{working=false;progress.Visible=false;ok.Enabled=cancel.Enabled=desktop.Enabled=true;}
    }
    [STAThread]
    public static int Main(){
        try {
            Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
            using(var ui=new Setup(new Home()))Application.Run(ui);
            return 0;
        }catch(Exception ex){MessageBox.Show(ex.Message,Home.Title,MessageBoxButtons.OK,MessageBoxIcon.Error);return 1;}
    }
}