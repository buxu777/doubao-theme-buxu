// 不虚 · 质肤（豆包版）注入器看护
// 开机自启（启动文件夹「豆包质肤看护.lnk」→ DoubaoBuxuWatchdog.exe --loop），每 3 秒检查一次：
//   豆包在跑、但 DoubaoBuxuSkin.exe 不在了（崩溃/被误杀/被误关）→ 以 --hidden 把它拉起来，并把这次拉起写进 watchdog.log；
//   用户在宿主窗口里点「退出」并确认后，宿主会留下 host_exit.flag，此时尊重用户选择，不再自动拉起（下次手动启动宿主会自动清掉该标记）。
// 不带 --loop 时只检查一次（给计划任务/手动排查用）。
using System;
using System.Diagnostics;
using System.IO;
using System.Threading;

namespace DoubaoBuxuWatchdog
{
    internal static class Program
    {
        static void Tick()
        {
            try
            {
                string dir = AppDomain.CurrentDomain.BaseDirectory;
                if (File.Exists(Path.Combine(dir, "host_exit.flag"))) return;

                bool doubaoAlive = false;
                foreach (Process p in Process.GetProcessesByName("Doubao"))
                {
                    try { if (!p.HasExited) { doubaoAlive = true; break; } }
                    catch { }
                }
                if (!doubaoAlive) return;   // 豆包本身没开：无需注入

                foreach (Process p in Process.GetProcessesByName("DoubaoBuxuSkin"))
                {
                    try { if (!p.HasExited) return; }   // 注入器活着：一切正常
                    catch { }
                }

                string exe = Path.Combine(dir, "DoubaoBuxuSkin.exe");
                if (!File.Exists(exe)) return;
                ProcessStartInfo psi = new ProcessStartInfo(exe, "--hidden");
                psi.WorkingDirectory = dir;
                psi.UseShellExecute = false;
                psi.CreateNoWindow = true;
                Process np = Process.Start(psi);
                try
                {
                    File.AppendAllText(Path.Combine(dir, "watchdog.log"),
                        DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + " 发现注入器未运行，已自动拉起" + (np != null ? " PID " + np.Id : "") + "\r\n");
                }
                catch { }
            }
            catch { }
        }

        static void Main(string[] args)
        {
            bool loop = false;
            foreach (string a in args) if (a == "--loop") loop = true;
            if (!loop) { Tick(); return; }

            bool created;
            using (Mutex mtx = new Mutex(true, "DoubaoBuxuWatchdog_Loop_Mutex", out created))
            {
                if (!created) return;   // 已有一个看护在后台守着
                try
                {
                    File.AppendAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "watchdog.log"),
                        DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + " 看护已启动（--loop，每 3 秒检查一次）\r\n");
                }
                catch { }
                while (true)
                {
                    Tick();
                    Thread.Sleep(3000);
                }
            }
        }
    }
}