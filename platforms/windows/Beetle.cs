using System;
using System.IO;
using System.Drawing;
using System.Drawing.Imaging;
using System.Drawing.Drawing2D;
using System.Collections.Generic;

static class Beetle {
    private static Color Gold = Color.FromArgb(252,212,136);
    static GraphicsPath Round(RectangleF r,float rad) {
        GraphicsPath p=new GraphicsPath();
        p.AddArc(r.X,r.Y,rad*2,rad*2,180,90);p.AddArc(r.Right-rad*2,r.Y,rad*2,rad*2,270,90);
        p.AddArc(r.Right-rad*2,r.Bottom-rad*2,rad*2,rad*2,0,90);p.AddArc(r.X,r.Bottom-rad*2,rad*2,rad*2,90,90);p.CloseFigure();
        return p;
    }
    public static Bitmap Draw(int size, bool tile) {
        var bmp=new Bitmap(size,size,PixelFormat.Format32bppArgb);
        using(Graphics g=Graphics.FromImage(bmp)) {
            g.SmoothingMode=SmoothingMode.AntiAlias;g.ScaleTransform(size/256f,size/256f);
            if(tile) {
                using(var bg=new LinearGradientBrush(new Rectangle(0,0,257,257),Color.FromArgb(42,96,78),Color.FromArgb(8,34,31),60f))
                using(var shell=Round(new RectangleF(1,1,253,253),49))g.FillPath(bg,shell);
                using(Pen a=new Pen(Color.FromArgb(185,157,98),3))
                using(var border=Round(new RectangleF(6,6,243,243),45))g.DrawPath(a,border);
            }
            using(var gold=new SolidBrush(Gold))
            using(var border=new Pen(Gold,4.5f))
            using(var small=new Pen(Color.FromArgb(177,232,226,163),2.8f))
            using(var leg=new Pen(Gold,8f)) {
                leg.LineJoin=LineJoin.Round; leg.StartCap=leg.EndCap=LineCap.Round;
                for(int k=0;k<2;k++) {
                    GraphicsState saved=g.Save();
                    if(k==1){g.TranslateTransform(256,0);g.ScaleTransform(-1,1);}
                    g.DrawLines(leg,new Point[] {new Point(90,119),new Point(58,97),new Point(47,63)});
                    g.DrawLines(leg,new Point[] {new Point(88,146),new Point(51,139),new Point(30,157)});
                    g.DrawLines(leg,new Point[] {new Point(92,169),new Point(58,188),new Point(52,218)});
                    using(GraphicsPath antler=new GraphicsPath()){
                        antler.AddBezier(99,86,74,77,81,37,120,18);
                        antler.AddBezier(120,18,110,32,102,40,103,51);
                        antler.AddLine(103,51,114,48);antler.AddLine(114,48,104,64);
                        antler.AddLine(104,64,111,76);antler.CloseFigure();g.FillPath(gold,antler);
                    }
                    using(var pane=new GraphicsPath()){
                        pane.AddBezier(123,130,108,129,81,123,78,134);
                        pane.AddBezier(78,134,70,183,84,219,123,229);
                        pane.CloseFigure();
                        using(var coat=new LinearGradientBrush(new Rectangle(75,126,54,113),Color.FromArgb(159,214,142),Color.FromArgb(30,120,104),61f))g.FillPath(coat,pane);
                        g.DrawPath(border,pane);g.DrawBezier(small,91,143,89,159,91,183,101,194);
                    }
                    g.Restore(saved);
                }
                using(var t=new SolidBrush(Color.FromArgb(232,177,94)))g.FillEllipse(t,95,69,66,39);
                g.FillEllipse(Brushes.DarkSlateGray,101,78,8,9);g.FillEllipse(Brushes.DarkSlateGray,147,78,8,9);
                using(var pron=new GraphicsPath()){
                    pron.AddBezier(80,116,84,82,172,82,176,116);pron.AddBezier(176,116,168,126,88,126,80,116);pron.CloseFigure();
                    using(var b=new LinearGradientBrush(new Rectangle(80,87,96,38),Color.FromArgb(248,243,178),Color.FromArgb(216,147,62),80f))g.FillPath(b,pron);
                }
            }
        }
        return bmp;
    }
#if ICO
    public static void Main() {
        int[] sizes={16,24,32,48,64,128,256};
        var items=new List<byte[]>();
        foreach(int size in sizes) using(Bitmap bmp=Draw(size,true))using(MemoryStream mem=new MemoryStream()){bmp.Save(mem,ImageFormat.Png);items.Add(mem.ToArray());}
        using(BinaryWriter w=new BinaryWriter(File.Create("Pupa.ico"))) {
            w.Write((ushort)0);w.Write((ushort)1);w.Write((ushort)sizes.Length);
            int off=6+sizes.Length*16;
            for(int i=0;i<sizes.Length;i++){
                w.Write((byte)sizes[i]);w.Write((byte)sizes[i]);w.Write((ushort)0);w.Write((ushort)1);w.Write((ushort)32);w.Write(items[i].Length);w.Write(off);off+=items[i].Length;
            }
            foreach(byte[] raw in items)w.Write(raw);
        }
        using(Bitmap bmp=Draw(256,true))bmp.Save("icon.png",ImageFormat.Png);
    }
#endif
}