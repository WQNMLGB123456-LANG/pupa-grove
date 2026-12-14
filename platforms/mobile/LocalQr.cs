using System;
using System.Drawing;
using System.Drawing.Imaging;

// Standalone QR Model 2 encoder for ASCII links. Versions 2-5, byte mode, ECC M.
public static class LocalQr
{
    public static Bitmap Render(string content, int pixels)
    {
        if (content == null) throw new ArgumentNullException("content");
        if (content.Length > 84) throw new ArgumentException("URL exceeds 84 bytes.", "content");
        foreach (char c in content)
            if (c > 127) throw new ArgumentException("Encode the URL as ASCII first.", "content");
        int version = content.Length <= 26 ? 2 : content.Length <= 42 ? 3 : content.Length <= 62 ? 4 : 5;
        int side = 17 + 4 * version;
        if (pixels < side + 8 || pixels > 4096) throw new ArgumentOutOfRangeException("pixels");
        byte[] words = Encode(content, version);
        bool[,] best = null;
        int minimum = int.MaxValue;
        for (int mask = 0; mask < 8; ++mask)
        {
            bool[,] modules = Matrix(side, words, mask);
            int score = Penalty(modules, side);
            if (score < minimum) { minimum = score; best = modules; }
        }
        int pitch = pixels / (side + 8);
        int start = (pixels - side * pitch) / 2;
        Bitmap picture = new Bitmap(pixels, pixels, PixelFormat.Format24bppRgb);
        using (Graphics canvas = Graphics.FromImage(picture))
        {
            canvas.Clear(Color.White);
            for (int y = 0; y < side; ++y)
                for (int x = 0; x < side; ++x)
                    if (best[x,y]) canvas.FillRectangle(Brushes.Black, start + pitch*x, start + pitch*y, pitch, pitch);
        }
        return picture;
    }

    static byte[] Encode(string text, int version)
    {
        int blocks = version < 4 ? 1 : 2;
        int count = new int[] { 0, 0, 28, 44, 32, 43 }[version];
        int parity = new int[] { 0, 0, 16, 26, 18, 24 }[version];
        byte[] data = new byte[blocks * count];
        // 4 mode bits, 8 length bits, one byte per character, 4 terminator bits.
        data[0] = (byte)(0x40 | text.Length >> 4);
        int carry = text.Length & 15;
        for (int i = 0; i < text.Length; ++i)
        {
            data[i+1] = (byte)(carry << 4 | text[i] >> 4);
            carry = text[i] & 15;
        }
        data[text.Length + 1] = (byte)(carry << 4);
        for (int i = text.Length + 2; i < data.Length; ++i)
            data[i] = (byte)(((i - text.Length) & 1) == 0 ? 0xEC : 0x11);

        // Build G(z) = product of (z + a^i), where a = 2 in GF(256).
        byte[] generator = new byte[parity + 1];
        generator[0] = 1;
        byte root = 1;
        for (int i = 1; i <= parity; ++i)
        {
            for (int j = i; j > 0; --j) generator[j] ^= Multiply(generator[j-1], root);
            root = Multiply(root, 2);
        }
        byte[] output = new byte[blocks * (count + parity)];
        for (int b = 0; b < blocks; ++b)
        {
            byte[] remainder = new byte[count + parity];
            Array.Copy(data, b * count, remainder, 0, count);
            for (int i = 0; i < count; ++i)
            {
                output[i * blocks + b] = data[b * count + i];
                byte factor = remainder[i];
                for (int j = 0; j <= parity; ++j) remainder[i + j] ^= Multiply(factor, generator[j]);
            }
            for (int i = count; i < remainder.Length; ++i) output[i * blocks + b] = remainder[i];
        }
        return output;
    }

    static byte Multiply(int a, int b)
    {
        int product = 0;
        while (b != 0)
        {
            if ((b & 1) != 0) product ^= a;
            b >>= 1;
            a <<= 1;
            if (a >= 256) a ^= 0x11D;
        }
        return (byte)product;
    }

    static bool[,] Matrix(int n, byte[] words, int mask)
    {
        bool[,] dark = new bool[n,n], reserved = new bool[n,n];
        Action<int,int,bool> put = (x,y,v) => { dark[x,y] = v; reserved[x,y] = true; };
        for (int i = 0; i < n; ++i)
        {
            put(6, i, i % 2 == 0);
            put(i, 6, i % 2 == 0);
        }
        for (int corner = 0; corner < 3; ++corner)
        {
            for (int y = 0; y < 8; ++y)
                for (int x = 0; x < 8; ++x)
                {
                    int radius = Math.Max(Math.Abs(x-3), Math.Abs(y-3));
                    put(corner == 1 ? n-1-x : x, corner == 2 ? n-1-y : y, radius == 3 || radius < 2);
                }
        }
        for (int dx = -2; dx <= 2; ++dx)
            for (int dy = -2; dy <= 2; ++dy)
                put(n - 7 + dx, n - 7 + dy, Math.Max(Math.Abs(dx), Math.Abs(dy)) != 1);

        // M is format code 00. The remaining three header bits select the mask.
        int rem = mask << 10;
        for (int i = 14; i >= 10; --i)
            if ((rem & (1 << i)) != 0) rem ^= 0x537 << (i-10);
        int format = ((mask << 10) | rem) ^ 0x5412;
        for (int i = 0; i < 15; ++i)
        {
            bool on = ((format >> i) & 1) != 0;
            if (i <= 7) put(8, i < 6 ? i : i+1, on);
            else put(i == 8 ? 7 : 14-i, 8, on);
            if (i < 8) put(n-1-i, 8, on);
            else put(8, n-15+i, on);
        }
        put(8, n-8, true);
        int bit = 0;
        bool rising = true;
        for (int col = n-1; col > 0; col -= 2, rising = !rising)
        {
            if (col == 6) --col;
            for (int k = 0; k < n; ++k)
            {
                int y = rising ? n-1-k : k;
                for (int x = col; x >= col-1; --x)
                {
                    if (reserved[x,y]) continue;
                    bool value = bit < words.Length * 8 && (words[bit/8] & (128 >> (bit%8))) != 0;
                    dark[x,y] = value ^ Masked(x, y, mask);
                    ++bit;
                }
            }
        }
        return dark;
    }

    static bool Masked(int x, int y, int mask)
    {
        int p = x * y;
        switch (mask)
        {
            case 0: return (x+y) % 2 == 0;
            case 1: return y % 2 == 0;
            case 2: return x % 3 == 0;
            case 3: return (x+y) % 3 == 0;
            case 4: return (y/2 + x/3) % 2 == 0;
            case 5: return p%2 + p%3 == 0;
            case 6: return (p%2 + p%3) % 2 == 0;
            default: return ((x+y)%2 + p%3) % 2 == 0;
        }
    }

    static int Penalty(bool[,] m, int n)
    {
        int total = 0, dark = 0;
        for (int y = 0; y < n; ++y)
            for (int x = 0; x < n; ++x)
            {
                if (m[x,y]) ++dark;
                if (x > 0 && y > 0 && m[x,y] == m[x-1,y] && m[x,y] == m[x,y-1] && m[x,y] == m[x-1,y-1])
                    total += 3;
            }
        for (int i = 0; i < n * 2; ++i)
        {
            bool last = false;
            int run = 0, pattern = 0;
            for (int j = 0; j < n; ++j)
            {
                bool on = i < n ? m[i,j] : m[j,i-n];
                run = on == last ? run + 1 : 1;
                last = on;
                if (run >= 5) total += run == 5 ? 3 : 1;
                pattern = ((pattern << 1) | (on ? 1 : 0)) & 0x7FF;
                if (j >= 10 && (pattern == 0x5D0 || pattern == 0x05D)) total += 40;
            }
        }
        return total + 10 * (Math.Abs(dark * 20 - n * n * 10) / (n*n));
    }
}
