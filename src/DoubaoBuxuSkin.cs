using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Net;
using System.Net.WebSockets;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Markup;
using System.Windows.Media;
using System.Windows.Threading;
using System.Web.Script.Serialization;
using Microsoft.Win32;
using WpfPath = System.Windows.Shapes.Path;

namespace DoubaoBuxuSkin
{
    internal static class TbNative
    {
        [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
        [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; }
        public delegate bool EnumWindowsProc(IntPtr h, IntPtr l);
        [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc cb, IntPtr l);
        [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
        [DllImport("user32.dll")] public static extern int GetSystemMetrics(int idx);
        [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
        [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr h, out RECT r);
        [DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr h, ref POINT p);
        [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
        [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr h);
        [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
        [DllImport("user32.dll")] public static extern bool IsZoomed(IntPtr h);
        [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr hwnd, int attr, out RECT val, int size);
        [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr hwnd, int attr, out int val, int size);
        [DllImport("dwmapi.dll")] public static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int val, int size);
        [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
        [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
        [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint msg, IntPtr w, IntPtr l);
        [DllImport("user32.dll")] public static extern bool ReleaseCapture();
        [DllImport("user32.dll")] public static extern bool GetCursorPos(out POINT p);
        [DllImport("user32.dll", EntryPoint = "GetWindowLongPtr")] public static extern IntPtr GetWindowLongPtr64(IntPtr h, int idx);
        [DllImport("user32.dll", EntryPoint = "SetWindowLongPtr")] public static extern IntPtr SetWindowLongPtr64(IntPtr h, int idx, IntPtr val);
        [DllImport("user32.dll", EntryPoint = "GetWindowLong")] public static extern int GetWindowLong32(IntPtr h, int idx);
        [DllImport("user32.dll", EntryPoint = "SetWindowLong")] public static extern int SetWindowLong32(IntPtr h, int idx, int val);
        public static IntPtr GetWindowLongPtr(IntPtr h, int idx) { return IntPtr.Size == 8 ? GetWindowLongPtr64(h, idx) : new IntPtr(GetWindowLong32(h, idx)); }
        public static IntPtr SetWindowLongPtr(IntPtr h, int idx, IntPtr val) { return IntPtr.Size == 8 ? SetWindowLongPtr64(h, idx, val) : new IntPtr(SetWindowLong32(h, idx, val.ToInt32())); }
    }

    public class Program
    {
        static int Port = 9223;
        static string SkinJs = "";
        static string BaseDir = "";
        static Window Win;
        static TextBlock TxtStatus;
        static readonly SolidColorBrush BrushOk = MakeBrush(0xE3, 0xB8, 0x50);
        static readonly SolidColorBrush BrushIdle = MakeBrush(0xE6, 0xE0, 0xD4);
        static bool Running = true;
        static Mutex Mtx;                    // 必须存静态字段，防止被 GC 回收后互斥失效
        static EventWaitHandle ShowEvent;

        static readonly object Sync = new object();
        static Dictionary<string, Conn> Conns = new Dictionary<string, Conn>();
        static string StatusText = "connecting";
        static string ExeCached = null;      // 找到一次就缓存，重启前先取到 exe 再杀进程
        static int QuotaBusy = 0;            // 同一时间只允许一个后台线程去拉积分

        // ---- 标题栏同色覆盖条（豆包标题栏由它自己写死 #212121，只能用宿主同色条 + 自绘窗口按钮匹配 DSH 配色） ----
        static Window TbWin = null;
        static Border TbRoot = null;
        static Button TbMinBtn = null, TbMaxBtn = null, TbCloseBtn = null;
        static TextBlock TbMaxGlyph = null;
        static IntPtr TbHwnd = IntPtr.Zero;
        static IntPtr TbOwnerHwnd = IntPtr.Zero;
        static DispatcherTimer TbTimer = null;
        static SolidColorBrush TbBgBrush = null, TbFgBrush = null;
        static SolidColorBrush TbAccentBrush = null, TbCardBrush = null, TbEdgeBrush = null;
        // 标题栏积分芯片（贴在最小化按钮左侧的空白位，与网页余笺共用真实积分和明细卡）
        static Button TbYjBtn = null;
        static Border TbYjChip = null;
        static WpfPath TbYjIcon = null;
        static TextBlock TbYjNum = null, TbYjTier = null;
        static bool TbInit = false;
        static bool TbYjOn = false, TbYjHover = false;   // 公开版默认关闭「余笺」；用户在面板开启后才读取本机登录态
        static bool TbQuotaOk = false;
        static int TbQuotaTotal = 0;
        static string TbQuotaTier = "";
        static IntPtr TbBorderHwnd = IntPtr.Zero;   // DWM 边框色（窗口最外圈原生描边）同步缓存
        static int TbBorderColor = -1;
        static readonly SolidColorBrush TbCloseHot = MakeBrush(0xC4, 0x2B, 0x1C);
        static readonly SolidColorBrush TbWhite = MakeBrush(255, 255, 255);

        static SolidColorBrush MakeBrush(byte r, byte g, byte b)
        {
            SolidColorBrush br = new SolidColorBrush(Color.FromRgb(r, g, b));
            br.Freeze();
            return br;
        }

        // 宿主自身的异常只记到安装目录的 host_error.log，不弹窗、不退出（进程一旦退出，标题栏按钮和余笺积分芯片会立刻消失）
        static void HostLog(string msg)
        {
            try
            {
                string p = Path.Combine(BaseDir ?? AppDomain.CurrentDomain.BaseDirectory, "host_error.log");
                File.AppendAllText(p, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + " " + msg + "\r\n", Encoding.UTF8);
            }
            catch { }
        }

        class Conn
        {
            public string Id;
            public ClientWebSocket Ws;
            public volatile bool Alive;
            public int NextId = 10;
            public int WaitCmdId = -1;
            public volatile string CmdResult;
            public ManualResetEventSlim CmdEvent = new ManualResetEventSlim(false);
            public DateTime LastQuotaAt = DateTime.MinValue;
        }

        [STAThread]
        public static void Main(string[] args)
        {
            bool hidden = false;
            bool launchMode = false;
            foreach (string a in args)
            {
                if (a == "--hidden") hidden = true;
                if (a == "--launch") launchMode = true;
                if (a.StartsWith("--port=")) int.TryParse(a.Substring(7), out Port);
            }

            bool created;
            Mtx = new Mutex(true, "DoubaoBuxuSkin_Host_Mutex", out created);
            if (!created)
            {
                // 已有实例在跑：通知它把窗口显示出来
                try { EventWaitHandle ev = EventWaitHandle.OpenExisting("DoubaoBuxuSkin_Show_Event"); ev.Set(); } catch { }
                return;
            }
            ShowEvent = new EventWaitHandle(false, EventResetMode.AutoReset, "DoubaoBuxuSkin_Show_Event");

            BaseDir = AppDomain.CurrentDomain.BaseDirectory;
            SkinJs = File.ReadAllText(Path.Combine(BaseDir, "skin.js"), Encoding.UTF8);
            try { FindDoubaoExe(); } catch { }   // 启动时先记住豆包 exe 路径
            // 正常启动（手动点快捷方式或看护拉起）：清掉上次「确认退出」留下的标记，让看护继续生效
            try { string oldFlag = Path.Combine(BaseDir, "host_exit.flag"); if (File.Exists(oldFlag)) File.Delete(oldFlag); } catch { }

            BuildWindow();
            if (launchMode) HandleLaunchMode();
            else if (!hidden) Win.Show();

            Thread showTh = new Thread(delegate ()
            {
                while (Running)
                {
                    if (ShowEvent.WaitOne(500))
                    {
                        Win.Dispatcher.BeginInvoke(new Action(delegate ()
                        {
                            Win.Show();
                            if (Win.WindowState == WindowState.Minimized) Win.WindowState = WindowState.Normal;
                            Win.Activate();
                        }));
                    }
                }
            });
            showTh.IsBackground = true;
            showTh.Start();

            Thread inj = new Thread(InjectorLoop);
            inj.IsBackground = true;
            inj.Start();

            // 指令快通道：高频轮询页面指令（换肤时标题栏即时变色），不再跟 1.5s 的 /json 发现轮询绑在一起
            Thread pump = new Thread(CmdPumpLoop);
            pump.IsBackground = true;
            pump.Start();

            DispatcherTimer timer = new DispatcherTimer();
            timer.Interval = TimeSpan.FromMilliseconds(400);
            timer.Tick += delegate { RefreshStatus(); };
            timer.Start();

            App app = new App();
            app.InitializeComponent();
            app.DispatcherUnhandledException += delegate (object s, DispatcherUnhandledExceptionEventArgs e)
            {
                // 界面事件里漏网的异常：只记日志并吞掉，不让注入器整个退出
                HostLog("DispatcherUnhandledException: " + e.Exception);
                e.Handled = true;
            };
            AppDomain.CurrentDomain.UnhandledException += delegate (object s, UnhandledExceptionEventArgs e)
            {
                HostLog("UnhandledException: " + e.ExceptionObject);
            };
            app.ShutdownMode = ShutdownMode.OnExplicitShutdown;
            app.Run();
            Running = false;
        }

        // ------------------------------------------------------------------
        static void BuildWindow()
        {
            string xaml = @"
<Window xmlns=""http://schemas.microsoft.com/winfx/2006/xaml/presentation""
        xmlns:x=""http://schemas.microsoft.com/winfx/2006/xaml""
        Title=""豆包 · 质肤"" Width=""460"" Height=""288""
        WindowStartupLocation=""CenterScreen"" ResizeMode=""NoResize""
        Background=""#2F2F2F"" FontFamily=""Microsoft YaHei UI"" Foreground=""#F7F2EA"">
  <Window.Resources>
    <Style x:Key=""BtnPrimary"" TargetType=""Button"">
      <Setter Property=""Background"" Value=""#D4A43A""/>
      <Setter Property=""Foreground"" Value=""#1B1812""/>
      <Setter Property=""FontSize"" Value=""13""/>
      <Setter Property=""FontWeight"" Value=""SemiBold""/>
      <Setter Property=""Padding"" Value=""14,8""/>
      <Setter Property=""Cursor"" Value=""Hand""/>
      <Setter Property=""BorderThickness"" Value=""0""/>
      <Setter Property=""Template"">
        <Setter.Value>
          <ControlTemplate TargetType=""Button"">
            <Border x:Name=""bd"" Background=""{TemplateBinding Background}"" CornerRadius=""8"" Padding=""{TemplateBinding Padding}"">
              <ContentPresenter HorizontalAlignment=""Center"" VerticalAlignment=""Center""/>
            </Border>
            <ControlTemplate.Triggers>
              <Trigger Property=""IsMouseOver"" Value=""True""><Setter TargetName=""bd"" Property=""Opacity"" Value=""0.88""/></Trigger>
              <Trigger Property=""IsPressed"" Value=""True""><Setter TargetName=""bd"" Property=""Opacity"" Value=""0.75""/></Trigger>
            </ControlTemplate.Triggers>
          </ControlTemplate>
        </Setter.Value>
      </Setter>
    </Style>
    <Style x:Key=""BtnGhost"" TargetType=""Button"">
      <Setter Property=""Background"" Value=""#3A3A3A""/>
      <Setter Property=""Foreground"" Value=""#E6E0D4""/>
      <Setter Property=""FontSize"" Value=""13""/>
      <Setter Property=""Padding"" Value=""14,8""/>
      <Setter Property=""Cursor"" Value=""Hand""/>
      <Setter Property=""BorderThickness"" Value=""1""/>
      <Setter Property=""BorderBrush"" Value=""#585858""/>
      <Setter Property=""Template"">
        <Setter.Value>
          <ControlTemplate TargetType=""Button"">
            <Border x:Name=""bd"" Background=""{TemplateBinding Background}"" BorderBrush=""{TemplateBinding BorderBrush}"" BorderThickness=""{TemplateBinding BorderThickness}"" CornerRadius=""8"" Padding=""{TemplateBinding Padding}"">
              <ContentPresenter HorizontalAlignment=""Center"" VerticalAlignment=""Center""/>
            </Border>
            <ControlTemplate.Triggers>
              <Trigger Property=""IsMouseOver"" Value=""True""><Setter TargetName=""bd"" Property=""Background"" Value=""#464646""/></Trigger>
            </ControlTemplate.Triggers>
          </ControlTemplate>
        </Setter.Value>
      </Setter>
    </Style>
  </Window.Resources>
  <Grid Margin=""22,18,22,14"">
    <Grid.RowDefinitions>
      <RowDefinition Height=""Auto""/>
      <RowDefinition Height=""Auto""/>
      <RowDefinition Height=""Auto""/>
      <RowDefinition Height=""Auto""/>
      <RowDefinition Height=""*""/>
      <RowDefinition Height=""Auto""/>
    </Grid.RowDefinitions>
    <StackPanel Grid.Row=""0"" Orientation=""Horizontal"">
      <TextBlock Text=""不虚 · 质肤"" FontSize=""19"" FontWeight=""Bold"" Foreground=""#D4A43A""/>
      <TextBlock Text=""  豆包主题皮肤"" FontSize=""11"" Foreground=""#9A958C"" VerticalAlignment=""Bottom"" Margin=""0,0,0,3""/>
    </StackPanel>
    <Border Grid.Row=""1"" Background=""#393939"" CornerRadius=""8"" Padding=""12,9"" Margin=""0,12,0,0"">
      <TextBlock x:Name=""TxtStatus"" Text=""○ 正在等待豆包…"" FontSize=""13""/>
    </Border>
    <TextBlock Grid.Row=""2"" Text=""打开豆包后，右下角会出现金色「质」按钮 —— 点它挑 18 套配色（炭金 / 石墨 / 宣纸 / 云白…）。"" FontSize=""11.5"" Foreground=""#B8B2A6"" TextWrapping=""Wrap"" Margin=""2,10,0,0""/>
    <TextBlock Grid.Row=""3"" Text=""「余额」默认关闭；在右下角面板开启「显示余额」后，右上角会只读查询本机账号余额，默认 55 秒更新一次，随时可关。"" FontSize=""11.5"" Foreground=""#B8B2A6"" TextWrapping=""Wrap"" Margin=""2,3,0,0"" />
    <StackPanel Grid.Row=""5"" Orientation=""Horizontal"">
      <Button x:Name=""BtnLaunch"" Content=""以质肤模式启动 / 重启豆包"" Style=""{StaticResource BtnPrimary}""/>
      <Button x:Name=""BtnHide"" Content=""隐藏到后台"" Style=""{StaticResource BtnGhost}"" Margin=""8,0,0,0""/>
      <TextBlock x:Name=""TxtExit"" Text=""退出"" Foreground=""#8A857C"" FontSize=""11"" VerticalAlignment=""Center"" Margin=""12,0,0,0"" Cursor=""Hand"" TextDecorations=""Underline""/>
    </StackPanel>
  </Grid>
</Window>";
            Win = (Window)XamlReader.Parse(xaml);

            TxtStatus = (TextBlock)Win.FindName("TxtStatus");
            ((Button)Win.FindName("BtnLaunch")).Click += delegate { OnLaunch(); };
            ((Button)Win.FindName("BtnHide")).Click += delegate { Win.Hide(); };
            TextBlock exit = (TextBlock)Win.FindName("TxtExit");
            exit.MouseLeftButtonUp += delegate
            {
                // 退出前必须二次确认：注入器退出后标题栏自绘按钮和「余笺」积分芯片会整条消失，很容易像“皮肤坏了”
                MessageBoxResult r = MessageBox.Show(
                    "退出后，右上角的「余额」芯片和自绘窗口按钮会立即消失，豆包标题栏回到原生样式，余额也不再自动刷新。\n\n确定要退出「不虚 · 质肤」注入器吗？\n（确认后本次开机不再自动拉起；双击桌面「豆包质肤」快捷方式可重新启动）",
                    "退出 · 不虚 · 质肤", MessageBoxButton.YesNo, MessageBoxImage.Warning, MessageBoxResult.No);
                if (r != MessageBoxResult.Yes) return;
                try { File.WriteAllText(Path.Combine(BaseDir, "host_exit.flag"), DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss")); } catch { }
                Running = false; Win.Close(); Environment.Exit(0);
            };
            Win.Closing += delegate (object s, System.ComponentModel.CancelEventArgs e)
            {
                // 点 X 不退出，只隐藏，注入器继续在后台守着
                if (Running) { e.Cancel = true; Win.Hide(); }
            };
        }

        // --launch：从「豆包 · 质肤」快捷方式进来 —— 豆包没开就直接用质肤模式拉起，其余情况显示状态窗
        static void HandleLaunchMode()
        {
            bool alive = false;
            try { HttpGet("http://127.0.0.1:" + Port + "/json"); alive = true; } catch { }
            if (alive) { Win.Show(); return; }
            Process[] procs = Process.GetProcessesByName("Doubao");
            if (procs.Length > 0) { Win.Show(); return; }   // 普通模式开着：显示窗口，让她点金色按钮重启
            string exe = FindDoubaoExe();
            if (exe == null) { Win.Show(); return; }
            try
            {
                Process.Start(BuildLaunchInfo(exe));
            }
            catch { Win.Show(); }
        }

        static void RefreshStatus()
        {
            string s; int n;
            lock (Sync) { s = StatusText; n = 0; foreach (Conn c in Conns.Values) if (c.Alive) n++; }
            if (n > 0)
            {
                TxtStatus.Text = "● 已连接豆包 · 质肤已生效";
                TxtStatus.Foreground = BrushOk;
            }
            else
            {
                TxtStatus.Text = "○ 等待豆包 · 请点下面按钮，用「质肤模式」启动豆包";
                TxtStatus.Foreground = BrushIdle;
            }
        }

        static ProcessStartInfo BuildLaunchInfo(string exe)
        {
            // 只开本地调试端口，不带 --remote-allow-origins=*：.NET ClientWebSocket 握手不发 Origin，无需放宽来源限制
            ProcessStartInfo psi = new ProcessStartInfo(exe, "--remote-debugging-port=" + Port);
            psi.WorkingDirectory = Path.GetDirectoryName(exe);
            return psi;
        }

        static string FindDoubaoExe()
        {
            if (!string.IsNullOrEmpty(ExeCached) && File.Exists(ExeCached)) return ExeCached;
            string exe = FindDoubaoExeCore();
            if (exe != null) ExeCached = exe;
            return exe;
        }

        // 把安装信息里的一条路径（安装目录 / DisplayIcon / UninstallString）还原成 Doubao.exe
        static string ExeFromInstallPath(string raw)
        {
            if (string.IsNullOrEmpty(raw)) return null;
            try
            {
                string p = raw.Trim();
                int comma = p.LastIndexOf(',');
                if (comma > 2) p = p.Substring(0, comma);       // 去掉 DisplayIcon 的 ",0"
                p = p.Trim().Trim('"');
                if (p.Length == 0) return null;
                for (int depth = 0; depth < 4 && !string.IsNullOrEmpty(p); depth++)
                {
                    if (File.Exists(p) && string.Equals(Path.GetFileName(p), "Doubao.exe", StringComparison.OrdinalIgnoreCase)) return p;
                    string dir = File.Exists(p) ? Path.GetDirectoryName(p) : p;
                    if (string.IsNullOrEmpty(dir)) break;
                    string c1 = Path.Combine(dir, "app", "Doubao.exe");
                    if (File.Exists(c1)) return c1;
                    string c2 = Path.Combine(dir, "Doubao.exe");
                    if (File.Exists(c2)) return c2;
                    p = Path.GetDirectoryName(dir);
                }
            }
            catch { }
            return null;
        }

        static string FindDoubaoExeCore()
        {
            // 1) 正在运行的豆包进程（最准确）
            try
            {
                foreach (Process p in Process.GetProcessesByName("Doubao"))
                {
                    try
                    {
                        string path = p.MainModule.FileName;
                        if (!string.IsNullOrEmpty(path) && File.Exists(path))
                        {
                            string dir = Path.GetDirectoryName(path);
                            if (string.Equals(Path.GetFileName(dir), "app", StringComparison.OrdinalIgnoreCase)) return path;
                            string sub = Path.Combine(dir, "app", "Doubao.exe");
                            if (File.Exists(sub)) return sub;
                            return path;
                        }
                    }
                    catch { }
                }
            }
            catch { }
            // 2) 注册表卸载项（安装器会写入 DisplayIcon / InstallLocation / UninstallString）
            try
            {
                RegistryKey[] roots = new RegistryKey[] { Registry.LocalMachine, Registry.CurrentUser };
                string[] subs = new string[] {
                    @"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall",
                    @"SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall"
                };
                foreach (RegistryKey root in roots)
                {
                    foreach (string sub in subs)
                    {
                        using (RegistryKey k = root.OpenSubKey(sub))
                        {
                            if (k == null) continue;
                            foreach (string name in k.GetSubKeyNames())
                            {
                                try
                                {
                                    using (RegistryKey sk = k.OpenSubKey(name))
                                    {
                                        if (sk == null) continue;
                                        string dn = Convert.ToString(sk.GetValue("DisplayName") ?? "");
                                        if (dn.IndexOf("豆包", StringComparison.OrdinalIgnoreCase) < 0 && dn.IndexOf("Doubao", StringComparison.OrdinalIgnoreCase) < 0) continue;
                                        string exe = ExeFromInstallPath(Convert.ToString(sk.GetValue("DisplayIcon") ?? ""));
                                        if (exe == null) exe = ExeFromInstallPath(Convert.ToString(sk.GetValue("InstallLocation") ?? ""));
                                        if (exe == null) exe = ExeFromInstallPath(Convert.ToString(sk.GetValue("UninstallString") ?? ""));
                                        if (exe != null) return exe;
                                    }
                                }
                                catch { }
                            }
                        }
                    }
                }
            }
            catch { }
            // 3) 所有固定盘符下的常见安装位置（不写死盘符）
            try
            {
                string[] rels = new string[] {
                    @"Program Files\Doubao\app\Doubao.exe", @"Program Files (x86)\Doubao\app\Doubao.exe",
                    @"HRSoftstore\Install\doubao\app\Doubao.exe", @"Doubao\app\Doubao.exe", @"Apps\Doubao\app\Doubao.exe"
                };
                foreach (DriveInfo d in DriveInfo.GetDrives())
                {
                    if (d.DriveType != DriveType.Fixed) continue;
                    string r = d.RootDirectory.FullName;
                    foreach (string rel in rels)
                    {
                        try { string c = Path.Combine(r, rel); if (File.Exists(c)) return c; } catch { }
                    }
                }
            }
            catch { }
            // 4) 当前用户安装目录
            try
            {
                string c = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Programs\Doubao\app\Doubao.exe");
                if (File.Exists(c)) return c;
            }
            catch { }
            return null;
        }

        static void OnLaunch()
        {
            Process[] procs = Process.GetProcessesByName("Doubao");
            if (procs.Length > 0)
            {
                MessageBoxResult r = MessageBox.Show(Win,
                    "带上「质肤」需要重启一次豆包。\n现在重启吗？（正在进行的对话会中断，历史记录不会丢）",
                    "豆包 · 质肤", MessageBoxButton.YesNo, MessageBoxImage.Question);
                if (r != MessageBoxResult.Yes) return;
                Thread t = new Thread(delegate () { RestartDoubao(); });
                t.IsBackground = true; t.Start();
                return;
            }
            string exe = FindDoubaoExe();
            if (exe == null)
            {
                MessageBox.Show(Win, "没找到豆包主程序（Doubao.exe），请确认豆包已经安装。", "豆包 · 质肤", MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }
            try
            {
                Process.Start(BuildLaunchInfo(exe));
            }
            catch (Exception ex)
            {
                MessageBox.Show(Win, "启动失败：" + ex.Message, "豆包 · 质肤", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        // 杀掉豆包并用质肤模式重新拉起（页面里的「重启豆包」按钮 & 宿主金色按钮共用）
        static void RestartDoubao()
        {
            // 先找到 exe 再杀进程：避免进程被关掉后找不到安装位置、豆包拉不起来
            string exe = null;
            try { exe = FindDoubaoExe(); } catch { }
            if (exe == null)
            {
                try
                {
                    Win.Dispatcher.BeginInvoke(new Action(delegate ()
                    {
                        MessageBox.Show(Win, "没找到豆包主程序（Doubao.exe），已取消重启，豆包保持原样。", "豆包 · 质肤", MessageBoxButton.OK, MessageBoxImage.Warning);
                    }));
                }
                catch { }
                return;
            }
            ExeCached = exe;
            foreach (Process p in Process.GetProcessesByName("Doubao")) { try { p.Kill(); } catch { } }
            Thread.Sleep(1800);
            lock (Sync)
            {
                foreach (Conn c in Conns.Values) { try { c.Ws.Abort(); } catch { } }
                Conns.Clear();
            }
            try
            {
                Process.Start(BuildLaunchInfo(exe));
            }
            catch { }
        }

        // ------------------------------------------------------------------
        // 注入器：轮询 /json → 找到豆包页面 → 连 CDP WebSocket → 注入 skin.js + 新文档自动注入
        // ------------------------------------------------------------------
        static void InjectorLoop()
        {
            while (Running)
            {
                try { PollOnce(); } catch { }
                Thread.Sleep(1500);
            }
        }

        // 独立于 /json 发现轮询的指令快通道：每 50ms 取一次页面 __bxTakeCmd() 队列，
        // 让“切换皮肤时标题栏变色”这类交互即时生效，避免最多 1.5s+ 的视觉滞后。
        static void CmdPumpLoop()
        {
            while (Running)
            {
                try
                {
                    List<Conn> alive = new List<Conn>();
                    lock (Sync) { foreach (Conn c in Conns.Values) if (c.Alive) alive.Add(c); }
                    foreach (Conn c in alive) { try { PumpConn(c); } catch { } }
                }
                catch { }
                Thread.Sleep(50);
            }
        }

        static string HttpGet(string url)
        {
            HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
            req.Timeout = 1200;
            req.ReadWriteTimeout = 1200;
            req.Proxy = null;
            using (WebResponse resp = req.GetResponse())
            using (StreamReader sr = new StreamReader(resp.GetResponseStream(), Encoding.UTF8))
                return sr.ReadToEnd();
        }

        static void PollOnce()
        {
            string json;
            try { json = HttpGet("http://127.0.0.1:" + Port + "/json"); }
            catch
            {
                lock (Sync)
                {
                    // 端口没开：清理失效连接（豆包重启或没带调试端口）
                    List<string> dead = new List<string>();
                    foreach (KeyValuePair<string, Conn> kv in Conns) if (!kv.Value.Alive || kv.Value.Ws.State != WebSocketState.Open) dead.Add(kv.Key);
                    foreach (string k in dead) Conns.Remove(k);
                }
                return;
            }

            JavaScriptSerializer js = new JavaScriptSerializer();
            object[] arr = js.DeserializeObject(json) as object[];
            if (arr == null) return;
            List<string> live = new List<string>();
            foreach (object o in arr)
            {
                Dictionary<string, object> d = o as Dictionary<string, object>;
                if (d == null) continue;
                string type = d.ContainsKey("type") ? Convert.ToString(d["type"]) : "";
                string url = d.ContainsKey("url") ? Convert.ToString(d["url"]) : "";
                string id = d.ContainsKey("id") ? Convert.ToString(d["id"]) : "";
                string wsUrl = d.ContainsKey("webSocketDebuggerUrl") ? Convert.ToString(d["webSocketDebuggerUrl"]) : "";
                if (type != "page" || id == "" || wsUrl == "") continue;
                if (url.IndexOf("doubao-chat", StringComparison.OrdinalIgnoreCase) < 0) continue;
                live.Add(id);

                bool exists = false;
                lock (Sync) { exists = Conns.ContainsKey(id); }
                if (exists) continue;

                Thread t = new Thread(delegate () { ConnectAndInject(id, wsUrl); });
                t.IsBackground = true;
                t.Start();
            }

            lock (Sync)
            {
                List<string> gone = new List<string>();
                foreach (KeyValuePair<string, Conn> kv in Conns)
                {
                    if (kv.Value.Alive && !live.Contains(kv.Key)) gone.Add(kv.Key);
                }
                foreach (string k in gone)
                {
                    try { Conns[k].Ws.Abort(); } catch { }
                    Conns.Remove(k);
                }
            }

            // 页面指令（刷新/重启/换肤标题栏色/刷积分）已由 CmdPumpLoop 每 50ms 高频处理，此处不再同步 PumpConn
        }

        // ------------------------------------------------------------------ 页面 ⇄ 宿主
        static readonly JavaScriptSerializer Ser = new JavaScriptSerializer();

        static void SendEval(Conn conn, int id, string expr)
        {
            try { Ser.MaxJsonLength = int.MaxValue; } catch { }
            string msg = "{\"id\":" + id + ",\"method\":\"Runtime.evaluate\",\"params\":{\"expression\":" + Ser.Serialize(expr) + ",\"returnByValue\":true}}";
            SendText(conn.Ws, msg);
        }

        // 标题栏积分芯片点击等 UI 事件 → 交给当前活跃页面执行（打开/关闭余笺明细卡）
        static void SendToAnyConn(string expr)
        {
            Conn pick = null;
            lock (Sync)
            {
                foreach (KeyValuePair<string, Conn> kv in Conns)
                {
                    Conn c = kv.Value;
                    if (c != null && c.Alive && c.Ws != null && c.Ws.State == WebSocketState.Open) { pick = c; break; }
                }
            }
            if (pick == null) return;
            try { SendEval(pick, NextConnId(pick), expr); } catch { }
        }

        static void HandleMsg(Conn conn, string msg)
        {
            if (conn.WaitCmdId < 0) return;
            try
            {
                JavaScriptSerializer js = new JavaScriptSerializer();
                js.MaxJsonLength = int.MaxValue;
                Dictionary<string, object> d = js.DeserializeObject(msg) as Dictionary<string, object>;
                if (d == null || !d.ContainsKey("id")) return;
                int id;
                try { id = Convert.ToInt32(d["id"]); } catch { return; }
                if (id != conn.WaitCmdId) return;
                string val = "";
                if (d.ContainsKey("result"))
                {
                    Dictionary<string, object> res = d["result"] as Dictionary<string, object>;
                    if (res != null && res.ContainsKey("result"))
                    {
                        Dictionary<string, object> rr = res["result"] as Dictionary<string, object>;
                        if (rr != null && rr.ContainsKey("value") && rr["value"] != null) val = Convert.ToString(rr["value"]);
                    }
                }
                conn.CmdResult = val;
                conn.CmdEvent.Set();
            }
            catch { }
        }

        // ------------------------------------------------------------------ 标题栏同色覆盖条
        static SolidColorBrush FrozenBrush(Color c)
        {
            SolidColorBrush b = new SolidColorBrush(c);
            b.Freeze();
            return b;
        }

        static Color ParseHexColor(string s, Color fallback)
        {
            try
            {
                if (!string.IsNullOrEmpty(s))
                {
                    s = s.Trim();
                    if (s.StartsWith("#")) s = s.Substring(1);
                    if (s.Length == 3) s = s[0].ToString() + s[0] + s[1] + s[1] + s[2] + s[2];
                    if (s.Length == 6)
                    {
                        int r = Convert.ToInt32(s.Substring(0, 2), 16);
                        int g = Convert.ToInt32(s.Substring(2, 2), 16);
                        int b = Convert.ToInt32(s.Substring(4, 2), 16);
                        return Color.FromRgb((byte)r, (byte)g, (byte)b);
                    }
                }
            }
            catch { }
            return fallback;
        }

        static void SetTitleColors(string bgHex, string fgHex, string accentHex, string cardHex, string edgeHex, string yjOn)
        {
            Color bg = ParseHexColor(bgHex, Color.FromRgb(0x39, 0x39, 0x39));
            Color fg = ParseHexColor(fgHex, Color.FromRgb(0xF7, 0xF2, 0xEA));
            Color ac = ParseHexColor(accentHex, Color.FromRgb(0xD4, 0xA4, 0x3A));
            Color cd = ParseHexColor(cardHex, Color.FromRgb(0x2F, 0x2F, 0x2F));
            Color ed = ParseHexColor(edgeHex, Color.FromRgb(0x40, 0x40, 0x40));
            if (yjOn != null) TbYjOn = (yjOn != "0");
            try
            {
                if (Win == null) return;
                Win.Dispatcher.BeginInvoke(new Action(delegate ()
                {
                    try
                    {
                        EnsureTitleBar();
                        TbBgBrush = FrozenBrush(bg);
                        TbFgBrush = FrozenBrush(fg);
                        TbAccentBrush = FrozenBrush(ac);
                        TbCardBrush = FrozenBrush(cd);
                        TbEdgeBrush = FrozenBrush(ed);
                        if (TbRoot != null) TbRoot.Background = TbBgBrush;
                        if (TbMinBtn != null) ((TextBlock)TbMinBtn.Tag).Foreground = TbFgBrush;
                        if (TbMaxBtn != null) ((TextBlock)TbMaxBtn.Tag).Foreground = TbFgBrush;
                        if (TbCloseBtn != null && !TbCloseBtn.IsMouseOver) ((TextBlock)TbCloseBtn.Tag).Foreground = TbFgBrush;
                        RefreshTbChip();
                        UpdateTitleBar();
                    }
                    catch { }
                }));
            }
            catch { }
        }

        // 标题栏积分芯片：文字/图标/颜色同步当前配色与最新积分
        static void RefreshTbChip()
        {
            if (TbYjBtn == null) return;
            TbYjBtn.Visibility = TbYjOn ? Visibility.Visible : Visibility.Collapsed;
            if (TbYjIcon != null && TbAccentBrush != null) TbYjIcon.Fill = TbAccentBrush;
            if (TbYjNum != null)
            {
                TbYjNum.Text = "积分 " + (TbQuotaOk ? TbQuotaTotal.ToString("N0", CultureInfo.InvariantCulture) : "--");
                if (TbFgBrush != null) TbYjNum.Foreground = TbFgBrush;
            }
            if (TbYjTier != null)
            {
                TbYjTier.Text = TbQuotaOk ? (TbQuotaTier ?? "") : "";
                TbYjTier.Visibility = (TbQuotaOk && !string.IsNullOrEmpty(TbQuotaTier)) ? Visibility.Visible : Visibility.Collapsed;
                if (TbAccentBrush != null) TbYjTier.Foreground = TbAccentBrush;
            }
            if (TbYjChip != null)
            {
                // 不要胶囊外框：直接以图标+文字浮在标题栏底色上，仅悬停时文字变强调色
                TbYjChip.Background = Brushes.Transparent;
                TbYjChip.BorderThickness = new Thickness(0);
            }
            if (TbYjNum != null)
            {
                TbYjNum.Foreground = (TbYjHover && TbAccentBrush != null) ? TbAccentBrush : (TbFgBrush ?? TbYjNum.Foreground);
            }
        }

        static SolidColorBrush HoverBrush()
        {
            Color c = TbFgBrush != null ? TbFgBrush.Color : Color.FromRgb(0xF7, 0xF2, 0xEA);
            return FrozenBrush(Color.FromArgb(0x0C, c.R, c.G, c.B));
        }

        static Button MakeCapBtn(string glyph, bool isClose)
        {
            Button b = new Button();
            b.Width = 46; b.Height = 37;
            b.Padding = new Thickness(0); b.BorderThickness = new Thickness(0);
            b.Background = Brushes.Transparent;
            b.Focusable = false; b.IsTabStop = false;
            b.HorizontalContentAlignment = HorizontalAlignment.Center;
            b.VerticalContentAlignment = VerticalAlignment.Center;
            b.Cursor = Cursors.Arrow;
            Style st = (Style)XamlReader.Parse(@"<Style xmlns='http://schemas.microsoft.com/winfx/2006/xaml/presentation' TargetType='Button'><Setter Property='Background' Value='Transparent'/><Setter Property='BorderThickness' Value='0'/><Setter Property='Focusable' Value='False'/><Setter Property='Template'><Setter.Value><ControlTemplate TargetType='Button'><Border Background='{TemplateBinding Background}'><ContentPresenter HorizontalAlignment='Center' VerticalAlignment='Center'/></Border></ControlTemplate></Setter.Value></Setter></Style>");
            b.Style = st;
            TextBlock t = new TextBlock();
            t.Text = glyph;
            t.FontFamily = new FontFamily("Segoe Fluent Icons, Segoe MDL2 Assets");
            t.FontSize = 10;
            t.Foreground = TbFgBrush != null ? TbFgBrush : Brushes.White;
            t.HorizontalAlignment = HorizontalAlignment.Center;
            t.VerticalAlignment = VerticalAlignment.Center;
            t.IsHitTestVisible = false;
            b.Content = t;
            b.Tag = t;
            if (isClose)
            {
                b.MouseEnter += delegate { b.Background = TbCloseHot; t.Foreground = TbWhite; };
                b.MouseLeave += delegate { b.Background = Brushes.Transparent; t.Foreground = TbFgBrush != null ? TbFgBrush : Brushes.White; };
            }
            else
            {
                b.MouseEnter += delegate { b.Background = HoverBrush(); };
                b.MouseLeave += delegate { b.Background = Brushes.Transparent; };
            }
            return b;
        }

        static void EnsureTitleBar()
        {
            if (TbInit) return;
            TbInit = true;
            if (TbBgBrush == null) TbBgBrush = FrozenBrush(Color.FromRgb(0x39, 0x39, 0x39));
            if (TbFgBrush == null) TbFgBrush = FrozenBrush(Color.FromRgb(0xF7, 0xF2, 0xEA));
            if (TbAccentBrush == null) TbAccentBrush = FrozenBrush(Color.FromRgb(0xD4, 0xA4, 0x3A));
            if (TbCardBrush == null) TbCardBrush = FrozenBrush(Color.FromRgb(0x2F, 0x2F, 0x2F));
            if (TbEdgeBrush == null) TbEdgeBrush = FrozenBrush(Color.FromRgb(0x40, 0x40, 0x40));

            TbWin = new Window();
            TbWin.WindowStyle = WindowStyle.None;
            TbWin.ResizeMode = ResizeMode.NoResize;
            TbWin.ShowInTaskbar = false;
            TbWin.ShowActivated = false;
            TbWin.AllowsTransparency = true;
            TbWin.Background = Brushes.Transparent;
            TbWin.Topmost = false;
            TbWin.WindowStartupLocation = WindowStartupLocation.Manual;
            TbWin.Left = -3200; TbWin.Top = -3200;
            TbWin.Width = 900; TbWin.Height = 37;
            TbWin.Focusable = false;

            TbRoot = new Border();
            TbRoot.Background = TbBgBrush;
            TbRoot.CornerRadius = new CornerRadius(8, 8, 0, 0);
            TbRoot.MouseLeftButtonDown += OnTitleMouseDown;
            // 覆盖条是 NOACTIVATE 的独立顶层窗口，点它时系统不会激活豆包主窗口；隧道阶段先转交激活（按钮区/空白区都覆盖）
            TbWin.PreviewMouseLeftButtonDown += delegate { ActivateDoubaoFromTitleBar(); };

            Grid g = new Grid();
            g.ColumnDefinitions.Add(new ColumnDefinition());
            for (int i = 0; i < 3; i++)
            {
                ColumnDefinition cd = new ColumnDefinition();
                cd.Width = new GridLength(46);
                g.ColumnDefinitions.Add(cd);
            }
            TbMinBtn = MakeCapBtn("\uE921", false);
            TbMaxBtn = MakeCapBtn("\uE922", false);
            TbMaxGlyph = (TextBlock)TbMaxBtn.Tag;
            TbCloseBtn = MakeCapBtn("\uE8BB", true);
            TbMinBtn.Click += delegate { SendToAnyConn("window.__bxCloseYjCard&&window.__bxCloseYjCard()"); IntPtr o = FindDoubaoWindow(); if (o != IntPtr.Zero) TbNative.PostMessage(o, 0x0112, new IntPtr(0xF020), IntPtr.Zero); };
            TbMaxBtn.Click += delegate { SendToAnyConn("window.__bxCloseYjCard&&window.__bxCloseYjCard()"); IntPtr o = FindDoubaoWindow(); if (o != IntPtr.Zero) TbNative.PostMessage(o, 0x0112, new IntPtr(TbNative.IsZoomed(o) ? 0xF120 : 0xF030), IntPtr.Zero); };
            TbCloseBtn.Click += delegate { SendToAnyConn("window.__bxCloseYjCard&&window.__bxCloseYjCard()"); IntPtr o = FindDoubaoWindow(); if (o != IntPtr.Zero) TbNative.PostMessage(o, 0x0112, new IntPtr(0xF060), IntPtr.Zero); };
            Grid.SetColumn(TbMinBtn, 1); Grid.SetColumn(TbMaxBtn, 2); Grid.SetColumn(TbCloseBtn, 3);
            g.Children.Add(TbMinBtn); g.Children.Add(TbMaxBtn); g.Children.Add(TbCloseBtn);

            // 标题栏积分芯片：列 0 右端，距最小化按钮 10px（网页内 #bx-yj 已隐藏）
            StackPanel yjSp = new StackPanel();
            yjSp.Orientation = Orientation.Horizontal;
            yjSp.VerticalAlignment = VerticalAlignment.Center;
            WpfPath yjIco = new WpfPath();
            yjIco.Data = Geometry.Parse("M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm.9 15h-1.8v-1.3H9.6v-1.5h1.5v-1H9.6v-1.5h1.5V9.6L8.7 6.2h2.2l1.1 1.7 1.1-1.7h2.2l-2.4 3.4v1.6h1.5v1.5h-1.5v1h1.5v1.5h-1.5V17z");
            yjIco.Width = 14; yjIco.Height = 14; yjIco.Stretch = Stretch.Uniform;
            yjIco.Fill = TbAccentBrush; yjIco.VerticalAlignment = VerticalAlignment.Center;
            TbYjIcon = yjIco;
            TbYjNum = new TextBlock();
            TbYjNum.Text = "积分 --";
            TbYjNum.FontFamily = new FontFamily("Microsoft YaHei");
            TbYjNum.FontSize = 12.5; TbYjNum.FontWeight = FontWeights.Bold;
            TbYjNum.Foreground = TbFgBrush; TbYjNum.VerticalAlignment = VerticalAlignment.Center;
            TbYjNum.Margin = new Thickness(6, 0, 0, 0);
            TbYjTier = new TextBlock();
            TbYjTier.FontFamily = new FontFamily("Microsoft YaHei");
            TbYjTier.FontSize = 10.5; TbYjTier.Foreground = TbAccentBrush;
            TbYjTier.VerticalAlignment = VerticalAlignment.Center;
            TbYjTier.Margin = new Thickness(6, 0, 0, 0);
            TbYjTier.Visibility = Visibility.Collapsed;
            yjSp.Children.Add(yjIco); yjSp.Children.Add(TbYjNum); yjSp.Children.Add(TbYjTier);
            TbYjChip = new Border();
            TbYjChip.Height = 26; TbYjChip.CornerRadius = new CornerRadius(0);
            TbYjChip.Background = Brushes.Transparent; TbYjChip.BorderThickness = new Thickness(0);
            TbYjChip.Padding = new Thickness(4, 0, 4, 0);
            TbYjChip.Child = yjSp; TbYjChip.Cursor = Cursors.Hand;
            TbYjBtn = new Button();
            TbYjBtn.Height = 26; TbYjBtn.Padding = new Thickness(0); TbYjBtn.BorderThickness = new Thickness(0);
            TbYjBtn.Background = Brushes.Transparent; TbYjBtn.Focusable = false; TbYjBtn.IsTabStop = false;
            TbYjBtn.Cursor = Cursors.Hand; TbYjBtn.HorizontalAlignment = HorizontalAlignment.Right;
            TbYjBtn.VerticalAlignment = VerticalAlignment.Center; TbYjBtn.Margin = new Thickness(0, 0, 6, 0);
            TbYjBtn.Content = TbYjChip;
            TbYjBtn.Style = (Style)XamlReader.Parse(@"<Style xmlns='http://schemas.microsoft.com/winfx/2006/xaml/presentation' TargetType='Button'><Setter Property='Background' Value='Transparent'/><Setter Property='BorderThickness' Value='0'/><Setter Property='Focusable' Value='False'/><Setter Property='Template'><Setter.Value><ControlTemplate TargetType='Button'><Border Background='{TemplateBinding Background}'><ContentPresenter HorizontalAlignment='Center' VerticalAlignment='Center'/></Border></ControlTemplate></Setter.Value></Setter></Style>");
            TbYjBtn.Click += delegate { SendToAnyConn("window.__bxToggleYjCard&&window.__bxToggleYjCard()"); };
            TbYjBtn.MouseEnter += delegate { TbYjHover = true; if (TbYjNum != null && TbAccentBrush != null) TbYjNum.Foreground = TbAccentBrush; };
            TbYjBtn.MouseLeave += delegate { TbYjHover = false; if (TbYjNum != null && TbFgBrush != null) TbYjNum.Foreground = TbFgBrush; };
            Grid.SetColumn(TbYjBtn, 0);
            g.Children.Add(TbYjBtn);
            RefreshTbChip();
            TbRoot.Child = g;
            TbWin.Content = TbRoot;
            TbWin.SourceInitialized += delegate
            {
                try
                {
                    IntPtr h = new WindowInteropHelper(TbWin).Handle;
                    if (h != IntPtr.Zero)
                    {
                        int ex = TbNative.GetWindowLong32(h, -20);
                        TbNative.SetWindowLong32(h, -20, ex | 0x08000000 | 0x00000080); // NOACTIVATE | TOOLWINDOW
                    }
                }
                catch { }
            };
            TbWin.Show();
            TbHwnd = new WindowInteropHelper(TbWin).Handle;
            if (TbHwnd != IntPtr.Zero)
            {
                int ex = TbNative.GetWindowLong32(TbHwnd, -20);
                TbNative.SetWindowLong32(TbHwnd, -20, ex | 0x08000000 | 0x00000080);
            }
            TbWin.Hide();
            TbTimer = new DispatcherTimer();
            TbTimer.Interval = TimeSpan.FromMilliseconds(120);
            TbTimer.Tick += delegate { try { UpdateTitleBar(); } catch { } };
            TbTimer.Start();
        }

        static bool InCapButton(object src)
        {
            DependencyObject d = src as DependencyObject;
            while (d != null && d != TbRoot)
            {
                if (d is Button) return true;
                d = VisualTreeHelper.GetParent(d);
            }
            return false;
        }

        // 点标题栏覆盖条时把豆包主窗口激活并提到最前：覆盖条自身是 WS_EX_NOACTIVATE 窗口，Windows 不会把这次点击算到主窗口头上，
        // 不主动转交激活的话，点标题栏豆包一直压在别的软件后面（只有点内容区或任务栏图标才会上来）
        static void ActivateDoubaoFromTitleBar()
        {
            IntPtr owner = FindDoubaoWindow();
            if (owner == IntPtr.Zero) return;
            if (TbNative.GetForegroundWindow() == owner) return;
            TbNative.SetForegroundWindow(owner);
            if (TbNative.GetForegroundWindow() != owner)
            {
                // 兜底：极端情况下前台锁拒绝 SetForegroundWindow 时，至少把主窗口提到同层窗口最上面
                TbNative.SetWindowPos(owner, IntPtr.Zero, 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0010); // NOSIZE | NOMOVE | NOACTIVATE（不带 NOZORDER → HWND_TOP）
            }
        }

        static void OnTitleMouseDown(object sender, MouseButtonEventArgs e)
        {
            if (!InCapButton(e.OriginalSource)) SendToAnyConn("window.__bxCloseYjCard&&window.__bxCloseYjCard()");
            if (InCapButton(e.OriginalSource)) return;
            IntPtr owner = FindDoubaoWindow();
            if (owner == IntPtr.Zero) return;
            if (e.ClickCount == 2)
            {
                TbNative.PostMessage(owner, 0x0112, new IntPtr(TbNative.IsZoomed(owner) ? 0xF120 : 0xF030), IntPtr.Zero);
                e.Handled = true;
                return;
            }
            // 交给系统的窗口移动循环（WM_SYSCOMMAND + SC_DRAGMOVE）来拖动主窗口：
            // 不再自己用 SetWindowPos 跟鼠标挪窗口，这样拖到屏幕左右边缘才能触发系统的 Aero Snap 侧边停靠（拖到顶部也会自动最大化），和原生标题栏行为一致。
            // 注意：用 SendMessage(WM_NCLBUTTONDOWN, HTCAPTION) 实测会被 Chromium 窗口的 WndProc 直接吞掉（立即返回，进不了移动循环），
            // 改投递 SC_DRAGMOVE 才会真正进入系统的模态移动循环；必须用 PostMessage，SendMessage 会一直阻塞到拖动结束。
            try { TbRoot.ReleaseMouseCapture(); } catch { }
            TbNative.ReleaseCapture();
            TbNative.PostMessage(owner, 0x0112, new IntPtr(0xF012), new IntPtr(2)); // WM_SYSCOMMAND, SC_DRAGMOVE
            e.Handled = true;
            try { UpdateTitleBar(); } catch { }
        }

        static bool IsCloaked(IntPtr h)
        {
            try
            {
                int c = 0;
                if (TbNative.DwmGetWindowAttribute(h, 14, out c, 4) == 0) return c != 0;
            }
            catch { }
            return false;
        }

        // 判断是不是“真正显示在屏幕内的豆包主窗口”。
        // 不能用 Process.MainWindowHandle：豆包/Electron 会同时存在停在屏外（如 y=-1100）的隐藏窗口，
        // 且它可能被系统当成 MainWindowHandle，导致标题栏覆盖条跟到屏外去、主窗口顶部露出旧色。
        static bool IsValidChatWindow(IntPtr h)
        {
            try
            {
                if (h == IntPtr.Zero || !TbNative.IsWindow(h) || !TbNative.IsWindowVisible(h) || TbNative.IsIconic(h) || IsCloaked(h)) return false;
                TbNative.RECT wr;
                if (!TbNative.GetWindowRect(h, out wr)) return false;
                int w = wr.R - wr.L, hh = wr.B - wr.T;
                if (w < 480 || hh < 320) return false;
                int vx = TbNative.GetSystemMetrics(76), vy = TbNative.GetSystemMetrics(77), vw = TbNative.GetSystemMetrics(78), vh = TbNative.GetSystemMetrics(79);
                int ix = Math.Min(wr.R, vx + vw) - Math.Max(wr.L, vx);
                int iy = Math.Min(wr.B, vy + vh) - Math.Max(wr.T, vy);
                return ix >= 480 && iy >= 320;
            }
            catch { return false; }
        }

        static IntPtr FindDoubaoWindow()
        {
            if (TbOwnerHwnd != IntPtr.Zero && TbNative.IsWindow(TbOwnerHwnd) && IsValidChatWindow(TbOwnerHwnd)) return TbOwnerHwnd;
            HashSet<uint> pids = new HashSet<uint>();
            foreach (Process p in Process.GetProcessesByName("Doubao"))
            {
                try { pids.Add((uint)p.Id); } catch { }
                finally { try { p.Dispose(); } catch { } }
            }
            if (pids.Count == 0) return IntPtr.Zero;
            IntPtr best = IntPtr.Zero;
            long bestArea = 0;
            TbNative.EnumWindows(delegate (IntPtr h, IntPtr l)
            {
                try
                {
                    uint pid;
                    TbNative.GetWindowThreadProcessId(h, out pid);
                    if (!pids.Contains(pid)) return true;
                    if (!IsValidChatWindow(h)) return true;
                    TbNative.RECT wr;
                    if (!TbNative.GetWindowRect(h, out wr)) return true;
                    long area = (long)(wr.R - wr.L) * (wr.B - wr.T);
                    if (area > bestArea) { bestArea = area; best = h; }
                }
                catch { }
                return true;
            }, IntPtr.Zero);
            return best;
        }

        // 窗口最外圈的原生 DWM 描边（Win11 默认亮灰，深色皮肤下就是一条突兀的白线）改成跟标题栏/侧栏同色；
        // DWMWA_BORDER_COLOR=34，Win11 22000+ 支持，旧系统返回错误码时静默忽略
        static void ApplyDwmBorder(IntPtr h, Color c)
        {
            if (h == IntPtr.Zero) return;
            int col = c.R | (c.G << 8) | (c.B << 16);
            if (h == TbBorderHwnd && col == TbBorderColor) return;
            try
            {
                int hr = TbNative.DwmSetWindowAttribute(h, 34, ref col, 4);
                if (hr == 0) { TbBorderHwnd = h; TbBorderColor = col; }
            }
            catch { }
        }

        static void UpdateTitleBar()
        {
            if (TbWin == null || TbHwnd == IntPtr.Zero) return;
            IntPtr h = FindDoubaoWindow();
            if (h == IntPtr.Zero || !TbNative.IsWindowVisible(h) || TbNative.IsIconic(h) || IsCloaked(h))
            {
                if (TbWin.IsVisible) TbWin.Hide();
                return;
            }
            if (TbBgBrush != null) ApplyDwmBorder(h, TbBgBrush.Color);
            TbNative.RECT er;
            int hr = TbNative.DwmGetWindowAttribute(h, 9, out er, 16);
            if (hr != 0 || er.R <= er.L || er.B <= er.T)
            {
                if (!TbNative.GetWindowRect(h, out er)) { if (TbWin.IsVisible) TbWin.Hide(); return; }
            }
            TbNative.POINT cp; cp.X = 0; cp.Y = 0;
            TbNative.ClientToScreen(h, ref cp);
            int bw = er.R - er.L;
            int bh = cp.Y - er.T;
            if (bh < 18 || bh > 90) bh = 37;
            if (bw < 120) { if (TbWin.IsVisible) TbWin.Hide(); return; }

            if (TbOwnerHwnd != h && TbHwnd != IntPtr.Zero)
            {
                TbOwnerHwnd = h;
                TbNative.SetWindowLongPtr(TbHwnd, -8, h); // GWLP_HWNDPARENT：跟随豆包窗口的层级
            }
            if (!TbWin.IsVisible) TbWin.Show();
            TbNative.SetWindowPos(TbHwnd, IntPtr.Zero, er.L, er.T, bw, bh, 0x0004 | 0x0010); // NOZORDER | NOACTIVATE
            bool max = TbNative.IsZoomed(h);
            TbRoot.CornerRadius = max ? new CornerRadius(0) : new CornerRadius(8, 8, 0, 0);
            if (TbMaxGlyph != null) TbMaxGlyph.Text = max ? "\uE923" : "\uE922";
        }

        static int NextConnId(Conn conn)
        {
            return Interlocked.Increment(ref conn.NextId);
        }

        static void PumpConn(Conn conn)
        {
            if (!conn.Alive || conn.Ws.State != WebSocketState.Open) return;
            // 1) 取页面指令
            try
            {
                int id = NextConnId(conn);
                conn.CmdResult = null;
                conn.WaitCmdId = id;
                conn.CmdEvent.Reset();
                SendEval(conn, id, "(window.__bxTakeCmd&&window.__bxTakeCmd())||''");
                if (conn.CmdEvent.Wait(800))
                {
                    string cmd = conn.CmdResult ?? "";
                    conn.WaitCmdId = -1;
                    if (cmd == "reload")
                    {
                        SendText(conn.Ws, "{\"id\":" + NextConnId(conn) + ",\"method\":\"Page.reload\",\"params\":{\"ignoreCache\":false}}");
                    }
                    else if (cmd == "restart")
                    {
                        Thread t = new Thread(delegate () { try { RestartDoubao(); } catch { } });
                        t.IsBackground = true;
                        t.Start();
                    }
                    else if (cmd == "quota")
                    {
                        if (TbYjOn) StartQuotaFetch(conn);   // 默认关闭余笺时不读取 cookie、不访问额度接口
                    }
                    else if (cmd.StartsWith("title|"))
                    {
                        string[] ps = cmd.Split('|');
                        if (ps.Length >= 3) SetTitleColors(
                            ps[1], ps[2],
                            ps.Length > 3 ? ps[3] : null,
                            ps.Length > 4 ? ps[4] : null,
                            ps.Length > 5 ? ps[5] : null,
                            ps.Length > 6 ? ps[6] : null);
                    }
                }
                else conn.WaitCmdId = -1;
            }
            catch { conn.WaitCmdId = -1; }
            // 2) 仅在用户开启「余笺」后，每 55 秒把真实积分推给页面余笺（后台线程，不阻塞指令轮询）
            if (TbYjOn && (DateTime.UtcNow - conn.LastQuotaAt).TotalSeconds > 55) StartQuotaFetch(conn);
        }

        // 后台线程拉积分：网络慢/超时都不会拖住 InjectorLoop，同一时间只跑一个拉取线程
        static void StartQuotaFetch(Conn conn)
        {
            if (conn == null) return;
            conn.LastQuotaAt = DateTime.UtcNow;
            if (Interlocked.CompareExchange(ref QuotaBusy, 1, 0) != 0) return;
            Thread t = new Thread(delegate ()
            {
                try
                {
                    string err = "";
                    DoubaoBalanceWidget.QuotaData q = null;
                    try { q = DoubaoBalanceWidget.DoubaoQuotaApi.Fetch(out err); }
                    catch (Exception ex) { err = ex.Message; q = null; }
                    Dictionary<string, object> d = new Dictionary<string, object>();
                    bool ok = q != null && q.Valid && q.Buckets != null;
                    d["ok"] = ok;
                    if (ok)
                    {
                        d["total"] = q.Total;
                        d["tier"] = q.Tier ?? "";
                        d["all"] = q.AllCount;
                        d["upd"] = DateTime.Now.ToString("HH:mm");
                        List<object> bs = new List<object>();
                        int n = 0;
                        foreach (DoubaoBalanceWidget.QuotaBucket b in q.Buckets)
                        {
                            if (n++ >= 60) break;
                            bs.Add(new object[] { b.Name ?? "", b.Used, b.TotalLimit, b.EndTimeMs });
                        }
                        d["b"] = bs;
                    }
                    else
                    {
                        d["err"] = string.IsNullOrEmpty(err) ? "读取积分失败" : err;
                    }
                    string expr = "window.__bxSetQuota && window.__bxSetQuota(" + Ser.Serialize(d) + ")";
                    if (conn.Alive && conn.Ws.State == WebSocketState.Open) SendEval(conn, NextConnId(conn), expr);
                    // 宿主标题栏的积分芯片同步真实读数（与网页余笺同一份数据）
                    bool okUi = ok; int totalUi = ok ? q.Total : 0; string tierUi = ok ? (q.Tier ?? "") : "";
                    try
                    {
                        if (Win != null) Win.Dispatcher.BeginInvoke(new Action(delegate ()
                        {
                            try
                            {
                                TbQuotaOk = okUi; TbQuotaTotal = totalUi; TbQuotaTier = tierUi;
                                RefreshTbChip();
                            }
                            catch { }
                        }));
                    }
                    catch { }
                }
                catch { }
                finally { Interlocked.Exchange(ref QuotaBusy, 0); }
            });
            t.IsBackground = true;
            t.Start();
        }

        static void SendText(ClientWebSocket ws, string text)
        {
            byte[] bytes = Encoding.UTF8.GetBytes(text);
            lock (ws)
            {
                ws.SendAsync(new ArraySegment<byte>(bytes), WebSocketMessageType.Text, true, CancellationToken.None).Wait(2500);
            }
        }

        static void ConnectAndInject(string id, string wsUrl)
        {
            Conn conn = new Conn();
            conn.Id = id;
            conn.Ws = new ClientWebSocket();
            lock (Sync)
            {
                if (Conns.ContainsKey(id)) return;
                Conns[id] = conn;   // 占位，防止重复连接
            }
            try
            {
                conn.Ws.Options.KeepAliveInterval = TimeSpan.FromSeconds(30);
                CancellationTokenSource cts = new CancellationTokenSource(3000);
                conn.Ws.ConnectAsync(new Uri(wsUrl), cts.Token).Wait(3500);
                JavaScriptSerializer js = new JavaScriptSerializer();
                js.MaxJsonLength = int.MaxValue;

                Dictionary<string, object> c1 = new Dictionary<string, object>();
                c1["id"] = 1; c1["method"] = "Page.enable";
                SendText(conn.Ws, js.Serialize(c1));

                Dictionary<string, object> p2 = new Dictionary<string, object>();
                p2["source"] = SkinJs;
                Dictionary<string, object> c2 = new Dictionary<string, object>();
                c2["id"] = 2; c2["method"] = "Page.addScriptToEvaluateOnNewDocument"; c2["params"] = p2;
                SendText(conn.Ws, js.Serialize(c2));

                Dictionary<string, object> p3 = new Dictionary<string, object>();
                p3["expression"] = SkinJs;
                Dictionary<string, object> c3 = new Dictionary<string, object>();
                c3["id"] = 3; c3["method"] = "Runtime.evaluate"; c3["params"] = p3;
                SendText(conn.Ws, js.Serialize(c3));

                conn.Alive = true;

                // 读取循环（读走响应；响应里带指令结果时交给 HandleMsg）
                byte[] buf = new byte[16384];
                StringBuilder sb = new StringBuilder();
                while (conn.Ws.State == WebSocketState.Open)
                {
                    WebSocketReceiveResult r = conn.Ws.ReceiveAsync(new ArraySegment<byte>(buf), CancellationToken.None).GetAwaiter().GetResult();
                    if (r.MessageType == WebSocketMessageType.Close) break;
                    sb.Append(Encoding.UTF8.GetString(buf, 0, r.Count));
                    if (r.EndOfMessage)
                    {
                        string whole = sb.ToString();
                        sb.Length = 0;
                        HandleMsg(conn, whole);
                    }
                }
            }
            catch { }
            finally
            {
                conn.Alive = false;
                lock (Sync)
                {
                    Conn cur;
                    if (Conns.TryGetValue(id, out cur) && cur == conn) Conns.Remove(id);
                }
                try { conn.Ws.Dispose(); } catch { }
            }
        }
    }

    public class App : Application
    {
        public void InitializeComponent() { }
    }
}