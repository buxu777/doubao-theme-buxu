using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Management;
using System.Net;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;

namespace DoubaoBalanceWidget
{
    /// <summary>可选调试日志：只有设置环境变量 DBW_DEBUG=1 时才写 widget_debug.log。</summary>
    internal static class Dbg
    {
        private static readonly bool Enabled = Environment.GetEnvironmentVariable("DBW_DEBUG") == "1";
        private static readonly object Lock = new object();

        public static void Log(string msg)
        {
            if (!Enabled) return;
            try
            {
                lock (Lock)
                {
                    System.IO.File.AppendAllText(
                        System.IO.Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "widget_debug.log"),
                        DateTime.Now.ToString("HH:mm:ss.fff") + " " + msg + "\r\n");
                }
            }
            catch { }
        }
    }

    /// <summary>
    /// 直接调用豆包官方额度接口读取真实积分（只读，不打开任何窗口、不改动豆包界面）：
    ///   1. 从正在运行的豆包客户端里取登录 Cookie（加密的 Cookies 数据库 → DPAPI 主密钥 + AES-GCM 解密）
    ///   2. POST /alice/commerce/sale/subscription/quota/summary/   → 可用额度、套餐名称
    ///   3. POST /alice/commerce/sale/subscription/quota_balance/detail/ → 每一笔额度的已用/总额/到期时间
    /// </summary>
    internal static class DoubaoQuotaApi
    {
        private const string SummaryUrl = "https://www.doubao.com/alice/commerce/sale/subscription/quota/summary/";
        private const string DetailUrl = "https://www.doubao.com/alice/commerce/sale/subscription/quota_balance/detail/";
        private const string RuntimeVersion = "3.39.0";
        private const string WebId = "7677868049198630415";

        private static readonly string UserDataDir = System.IO.Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Doubao", "User Data");
        private static readonly string SealedCookiePath = System.IO.Path.Combine(
            AppDomain.CurrentDomain.BaseDirectory, "cookies_cache.bin");

        // ---------------- static state (worker thread only) ----------------
        private static Dictionary<string, string> _cachedPairs;
        private static DateTime _cachedAt = DateTime.MinValue;
        private static string _lastCookieErr = "";
        private static byte[] _masterKey;
        private static string _pcVersion = "2.40.20";
        private static string _chrVersion = "147.0.7727.149";
        private static string _deviceId = "";
        private static bool _idReady;
        private static bool _tlsReady;

        // ================================================================== public
        public static QuotaData Fetch(out string error)
        {
            error = "";
            try
            {
                if (!_tlsReady)
                {
                    // TLS 1.2（.NET Framework 默认可能还是旧协议）
                    try { ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072; } catch { }
                    _tlsReady = true;
                }
                EnsureIdentity();

                var ser = new JavaScriptSerializer();
                for (int attempt = 0; attempt < 2; attempt++)
                {
                    string cookieErr;
                    Dictionary<string, string> pairs = GetCookies(attempt > 0, out cookieErr);
                    if (pairs == null)
                    {
                        error = cookieErr ?? "还没读到豆包登录信息，先打开豆包登录一下哦～";
                        return null;
                    }

                    bool retryAuth = false;
                    QuotaData q = FetchOnce(ser, pairs, out error, out retryAuth);
                    if (q != null) return q;
                    if (!retryAuth) return null;
                    Dbg.Log("auth rejected, retry with fresh cookies (attempt " + attempt + ")");
                }
                return null;
            }
            catch (Exception ex)
            {
                error = "读取出错：" + ex.Message;
                Dbg.Log("Fetch exception: " + ex);
                return null;
            }
        }

        // ================================================================== http
        private static string BuildUrl(string baseUrl, Dictionary<string, string> pairs)
        {
            StringBuilder sb = new StringBuilder(baseUrl);
            sb.Append('?');
            bool first = true;
            AppendQ(sb, ref first, "aid", "582478");
            AppendQ(sb, ref first, "real_aid", "582478");
            AppendQ(sb, ref first, "version_code", "20800");
            AppendQ(sb, ref first, "pc_version", _pcVersion);
            AppendQ(sb, ref first, "device_id", _deviceId);
            AppendQ(sb, ref first, "tea_uuid", _deviceId);
            AppendQ(sb, ref first, "web_id", WebId);
            AppendQ(sb, ref first, "fp", "verify_" + _deviceId);
            AppendQ(sb, ref first, "chromium_version", _chrVersion);
            AppendQ(sb, ref first, "runtime_version", RuntimeVersion);
            AppendQ(sb, ref first, "channel", "win");
            AppendQ(sb, ref first, "language", "zh");
            AppendQ(sb, ref first, "region", "CN");
            AppendQ(sb, ref first, "sys_region", "CN");
            AppendQ(sb, ref first, "tz_name", "Asia/Shanghai");
            AppendQ(sb, ref first, "pkg_type", "release_version");
            AppendQ(sb, ref first, "client_platform", "pc_client");
            AppendQ(sb, ref first, "device_platform", "web");
            AppendQ(sb, ref first, "doubao_device_platform", "desktop");
            AppendQ(sb, ref first, "web_platform", "desktop");
            AppendQ(sb, ref first, "samantha_web", "1");
            AppendQ(sb, ref first, "use-olympus-account", "1");
            AppendQ(sb, ref first, "web_tab_id", Guid.NewGuid().ToString());
            string ms;
            if (pairs.TryGetValue("msToken", out ms) && !string.IsNullOrEmpty(ms))
                AppendQ(sb, ref first, "msToken", ms);
            return sb.ToString();
        }

        private static void AppendQ(StringBuilder sb, ref bool first, string k, string v)
        {
            if (!first) sb.Append('&');
            first = false;
            sb.Append(Uri.EscapeDataString(k)).Append('=').Append(Uri.EscapeDataString(v ?? ""));
        }

        private static string BuildCookieHeader(Dictionary<string, string> pairs)
        {
            StringBuilder sb = new StringBuilder();
            foreach (KeyValuePair<string, string> kv in pairs)
            {
                if (sb.Length > 0) sb.Append("; ");
                sb.Append(kv.Key).Append('=').Append(kv.Value);
            }
            return sb.ToString();
        }

        private static string PostJson(string url, string cookieHeader, string body, out int status, out string err)
        {
            status = 0; err = "";
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
                req.Method = "POST";
                req.ContentType = "application/json";
                req.Accept = "*/*";
                req.UserAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36 SamanthaDoubao/" + _pcVersion;
                req.Referer = "chrome://doubao-chat/";
                req.Timeout = 15000;
                req.ReadWriteTimeout = 15000;
                req.KeepAlive = true;
                req.Headers.Add("accept-language", "zh-CN,zh;q=0.9");
                req.Headers.Add("sec-ch-ua", "\"Chromium\";v=\"147\", \"Not.A/Brand\";v=\"8\"");
                req.Headers.Add("sec-ch-ua-mobile", "?0");
                req.Headers.Add("sec-ch-ua-platform", "\"Windows\"");
                req.Headers.Add("sec-fetch-dest", "empty");
                req.Headers.Add("sec-fetch-mode", "cors");
                req.Headers.Add("sec-fetch-site", "same-origin");
                req.Headers.Add("agw-js-conv", "str");
                req.Headers.Add("x-flow-trace", Guid.NewGuid().ToString("N") + "-" + Guid.NewGuid().ToString("N") + "-01");
                req.Headers.Add("last-event-id", "undefined");
                req.Headers.Add("Cookie", cookieHeader);

                byte[] data = Encoding.UTF8.GetBytes(body);
                req.ContentLength = data.Length;
                using (System.IO.Stream s = req.GetRequestStream()) s.Write(data, 0, data.Length);

                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                using (System.IO.StreamReader sr = new System.IO.StreamReader(resp.GetResponseStream(), Encoding.UTF8))
                {
                    status = (int)resp.StatusCode;
                    return sr.ReadToEnd();
                }
            }
            catch (WebException we)
            {
                try
                {
                    HttpWebResponse resp = we.Response as HttpWebResponse;
                    if (resp != null)
                    {
                        status = (int)resp.StatusCode;
                        using (System.IO.StreamReader sr = new System.IO.StreamReader(resp.GetResponseStream(), Encoding.UTF8))
                        {
                            string t = sr.ReadToEnd();
                            Dbg.Log("http " + status + " body: " + (t.Length > 200 ? t.Substring(0, 200) : t));
                        }
                        resp.Close();
                    }
                }
                catch { }
                err = "网络出错：" + we.Message;
                return null;
            }
            catch (Exception ex)
            {
                err = "网络出错：" + ex.Message;
                return null;
            }
        }

        // ================================================================== fetch once
        private static QuotaData FetchOnce(JavaScriptSerializer ser, Dictionary<string, string> pairs, out string error, out bool retryAuth)
        {
            error = ""; retryAuth = false;
            string cookie = BuildCookieHeader(pairs);
            int status; string httpErr;

            // ---- summary
            string url1 = BuildUrl(SummaryUrl, pairs);
            string text1 = PostJson(url1, cookie, "{\"product_line\":\"membership\"}", out status, out httpErr);
            if (text1 == null)
            {
                error = httpErr;
                if (status == 401 || status == 403) retryAuth = true;
                return null;
            }
            Dictionary<string, object> root = ser.DeserializeObject(text1) as Dictionary<string, object>;
            if (root == null) { error = "额度接口返回的不是 JSON"; return null; }
            int code = ToInt(Child(root, "code"));
            if (code != 0)
            {
                string msg = Str(Child(root, "msg"));
                if (msg.Length == 0) msg = Str(Child(root, "message"));
                error = "豆包额度接口返回错误 " + code + (msg.Length > 0 ? "：" + msg : "");
                if (code == 710012001 || code == 401 || code == 403) retryAuth = true;
                Dbg.Log("summary code=" + code + " msg=" + msg);
                return null;
            }
            Dictionary<string, object> data = AsDict(Child(root, "data"));
            if (data == null) { error = "额度接口没有返回数据"; return null; }

            QuotaData q = new QuotaData();
            q.Buckets = new List<QuotaBucket>();
            q.Total = ToInt(Child(data, "quota_remaining_amount"));
            q.Tier = Str(Child(Child(Child(data, "current_subscription"), "display"), "short_name"));
            q.UpdatedAt = DateTime.Now;
            q.Valid = true;
            Dbg.Log("summary ok total=" + q.Total + " tier=" + q.Tier);

            // ---- detail（拿不到也不影响上面的总额）
            try
            {
                string url2 = BuildUrl(DetailUrl, pairs);
                string text2 = PostJson(url2, cookie, "{\"product_line\":\"membership\"}", out status, out httpErr);
                if (text2 != null)
                {
                    Dictionary<string, object> d2 = ser.DeserializeObject(text2) as Dictionary<string, object>;
                    if (d2 != null && ToInt(Child(d2, "code")) == 0)
                    {
                        Dictionary<string, object> dd = AsDict(Child(d2, "data"));
                        object[] groups = dd == null ? null : AsArr(Child(dd, "groups"));
                        if (groups != null)
                        {
                            foreach (object go in groups)
                            {
                                object[] items = AsArr(Child(go, "items"));
                                if (items == null) continue;
                                foreach (object io in items)
                                {
                                    int used = ToInt(Child(io, "used_amount"));
                                    int total = ToInt(Child(io, "total_amount"));
                                    if (total <= 0) continue;
                                    q.AllCount++;
                                    if (used >= total) continue;   // 已用完的不显示
                                    QuotaBucket b = new QuotaBucket();
                                    b.Name = Str(Child(io, "display_name"));
                                    b.Used = used;
                                    b.TotalLimit = total;
                                    b.Percent = ToInt(Child(io, "used_percent"));
                                    b.EndTimeMs = ToLong(Child(io, "end_time"));
                                    q.Buckets.Add(b);
                                }
                            }
                        }
                        Dbg.Log("detail ok buckets=" + q.Buckets.Count + " all=" + q.AllCount);
                    }
                    else
                    {
                        Dbg.Log("detail bad resp");
                    }
                }
            }
            catch (Exception ex) { Dbg.Log("detail ex: " + ex.Message); }

            return q;
        }

        // ================================================================== json helpers
        private static Dictionary<string, object> AsDict(object o) { return o as Dictionary<string, object>; }
        private static object[] AsArr(object o) { return o as object[]; }
        private static object Child(object o, string key)
        {
            Dictionary<string, object> d = o as Dictionary<string, object>;
            if (d == null) return null;
            object v;
            return d.TryGetValue(key, out v) ? v : null;
        }
        private static string Str(object o)
        {
            if (o == null) return "";
            return Convert.ToString(o, CultureInfo.InvariantCulture) ?? "";
        }
        private static int ToInt(object o)
        {
            if (o == null) return 0;
            if (o is int) return (int)o;
            if (o is long) return (int)(long)o;
            if (o is decimal) return (int)(decimal)o;
            if (o is double) return (int)(double)o;
            string s = Str(o).Replace(",", "").Trim();
            int v;
            if (int.TryParse(s, NumberStyles.Integer, CultureInfo.InvariantCulture, out v)) return v;
            return 0;
        }
        private static long ToLong(object o)
        {
            if (o == null) return 0;
            if (o is long) return (long)o;
            if (o is int) return (long)(int)o;
            if (o is decimal) return (long)(decimal)o;
            if (o is double) return (long)(double)o;
            string s = Str(o).Replace(",", "").Trim();
            long v;
            if (long.TryParse(s, NumberStyles.Integer, CultureInfo.InvariantCulture, out v)) return v;
            return 0;
        }

        // ================================================================== identity
        private static string FindAppDir()
        {
            try
            {
                Process[] ps = Process.GetProcessesByName("Doubao");
                foreach (Process p in ps)
                {
                    try
                    {
                        string f = p.MainModule.FileName;
                        if (!string.IsNullOrEmpty(f))
                        {
                            string dir = System.IO.Path.GetDirectoryName(f);
                            if (System.IO.File.Exists(System.IO.Path.Combine(dir, "manifest.json"))) return dir;
                        }
                    }
                    catch { }
                }
            }
            catch { }
            string[] rels = new string[] { @"HRSoftstore\Install\doubao\app", @"Doubao\app", @"Program Files\Doubao\app", @"Program Files (x86)\Doubao\app", @"Apps\Doubao\app" };
            try
            {
                foreach (DriveInfo d in DriveInfo.GetDrives())
                {
                    if (d.DriveType != DriveType.Fixed) continue;
                    foreach (string rel in rels)
                    {
                        try
                        {
                            string c = System.IO.Path.Combine(d.RootDirectory.FullName, rel);
                            if (System.IO.File.Exists(System.IO.Path.Combine(c, "manifest.json"))) return c;
                        }
                        catch { }
                    }
                }
            }
            catch { }
            try
            {
                string c = System.IO.Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", "Doubao", "app");
                if (System.IO.File.Exists(System.IO.Path.Combine(c, "manifest.json"))) return c;
            }
            catch { }
            return null;
        }

        private static void EnsureIdentity()
        {
            if (_idReady) return;
            _idReady = true;
            try
            {
                string appDir = FindAppDir();
                if (appDir != null)
                {
                    try
                    {
                        string mf = System.IO.Path.Combine(appDir, "manifest.json");
                        if (System.IO.File.Exists(mf))
                        {
                            Match m = Regex.Match(System.IO.File.ReadAllText(mf, Encoding.UTF8), "\"version\"\\s*:\\s*\"([0-9.]+)\"");
                            if (m.Success) _pcVersion = m.Groups[1].Value;
                        }
                    }
                    catch { }
                    try
                    {
                        foreach (string f in System.IO.Directory.GetFiles(appDir, "*.manifest"))
                        {
                            string fn = System.IO.Path.GetFileName(f);
                            if (Regex.IsMatch(fn, @"^\d+\.\d+\.\d+\.\d+\.manifest$"))
                            {
                                _chrVersion = fn.Substring(0, fn.Length - ".manifest".Length);
                                break;
                            }
                        }
                    }
                    catch { }
                }
            }
            catch { }
            try
            {
                string ls = System.IO.File.ReadAllText(System.IO.Path.Combine(UserDataDir, "Local State"), Encoding.UTF8);
                Match m = Regex.Match(ls, "\"device_id\"\\s*:\\s*\"([0-9A-Za-z_-]{8,64})\"");
                if (m.Success) _deviceId = m.Groups[1].Value;
            }
            catch { }
            if (_deviceId.Length == 0) _deviceId = "2697515174213273";
            Dbg.Log("identity pc=" + _pcVersion + " chr=" + _chrVersion + " dev=" + (_deviceId.Length > 4 ? _deviceId.Substring(0, 4) + "…" : _deviceId));
        }

        // ================================================================== cookies
        private static Dictionary<string, string> GetCookies(bool force, out string err)
        {
            err = "";
            if (!force && _cachedPairs != null && (DateTime.UtcNow - _cachedAt).TotalSeconds < 60) return _cachedPairs;

            try
            {
                Dictionary<string, string> live = ReadLiveCookiePairs();
                if (live != null && live.ContainsKey("sessionid") && live["sessionid"].Length > 0)
                {
                    _cachedPairs = live;
                    _cachedAt = DateTime.UtcNow;
                    _lastCookieErr = "";
                    Dbg.Log("cookies live ok n=" + live.Count);
                    try { SaveSealed(live); } catch { }
                    return live;
                }
                _lastCookieErr = "cookie 里没有登录态";
            }
            catch (Exception ex)
            {
                _lastCookieErr = ex.Message;
                Dbg.Log("cookies live fail: " + ex.Message);
            }

            // 回退：上次成功读取时保存的（DPAPI 加密）
            try
            {
                Dictionary<string, string> saved = LoadSealed();
                if (saved != null && saved.ContainsKey("sessionid"))
                {
                    _cachedPairs = saved;
                    _cachedAt = DateTime.UtcNow;
                    Dbg.Log("cookies sealed fallback n=" + saved.Count);
                    return saved;
                }
            }
            catch { }

            err = "还没读到豆包登录信息（" + _lastCookieErr + "），先打开豆包登录一下哦～";
            return null;
        }

        private static Dictionary<string, string> ReadLiveCookiePairs()
        {
            byte[] dbBytes = null;

            // 1) 先试最轻量的：直接只读文件（豆包没独占锁时能省掉整轮句柄扫描）
            string dbPath = System.IO.Path.Combine(UserDataDir, "Default", "Network", "Cookies");
            if (System.IO.File.Exists(dbPath))
            {
                try
                {
                    dbBytes = System.IO.File.ReadAllBytes(dbPath);
                    Dbg.Log("cookie db direct read bytes=" + (dbBytes != null ? dbBytes.Length : 0));
                }
                catch (Exception ex) { Dbg.Log("direct read fail: " + ex.Message); }
            }

            // 2) 豆包正在运行时 Cookies 数据库被独占打开 —— 从它的网络服务进程里复制一份句柄来读
            if (dbBytes == null || dbBytes.Length < 1024)
            {
                try
                {
                    int pid = FindNetworkServicePid();
                    if (pid > 0)
                    {
                        dbBytes = CopyDbFromProcess(pid);
                        if (dbBytes != null) Dbg.Log("cookie db via handle from pid " + pid + " bytes=" + dbBytes.Length);
                    }
                }
                catch (Exception ex) { Dbg.Log("handle copy fail: " + ex.Message); }
            }
            if (dbBytes == null || dbBytes.Length < 1024) throw new Exception("拿不到豆包 cookie 数据库");

            List<CookieRow> rows = ReadCookieRows(dbBytes);
            return DecryptRows(rows);
        }

        private sealed class CookieRow
        {
            public string Host;
            public string Name;
            public string Path;
            public byte[] Enc;
        }

        private static List<CookieRow> ReadCookieRows(byte[] dbBytes)
        {
            string tmp = System.IO.Path.Combine(System.IO.Path.GetTempPath(), "dbw_cookies_" + Process.GetCurrentProcess().Id + "_" + Guid.NewGuid().ToString("N") + ".db");
            try
            {
                System.IO.File.WriteAllBytes(tmp, dbBytes);
                List<CookieRow> rows = new List<CookieRow>();
                IntPtr db;
                byte[] fn = Encoding.UTF8.GetBytes(tmp + "\0");
                int rc = sqlite3_open_v2(fn, out db, 1 /* READONLY */, IntPtr.Zero);
                if (rc != 0) throw new Exception("sqlite open rc=" + rc);
                try
                {
                    const string sql = "SELECT host_key, name, path, encrypted_value FROM cookies " +
                        "WHERE host_key LIKE '%doubao.com' " +
                        "ORDER BY host_key, length(path) DESC, name";
                    IntPtr stmt;
                    rc = sqlite3_prepare_v2(db, Encoding.UTF8.GetBytes(sql + "\0"), -1, out stmt, IntPtr.Zero);
                    if (rc != 0) throw new Exception("sqlite prepare rc=" + rc);
                    try
                    {
                        while ((rc = sqlite3_step(stmt)) == 100 /* ROW */)
                        {
                            CookieRow r = new CookieRow();
                            r.Host = ColText(stmt, 0);
                            r.Name = ColText(stmt, 1);
                            r.Path = ColText(stmt, 2);
                            r.Enc = ColBlob(stmt, 3);
                            if (!string.IsNullOrEmpty(r.Name) && r.Enc != null && r.Enc.Length > 0) rows.Add(r);
                        }
                    }
                    finally { sqlite3_finalize(stmt); }
                }
                finally { sqlite3_close(db); }
                return rows;
            }
            finally
            {
                try { System.IO.File.Delete(tmp); } catch { }
            }
        }

        private static string ColText(IntPtr stmt, int col)
        {
            IntPtr p = sqlite3_column_text(stmt, col);
            int n = sqlite3_column_bytes(stmt, col);
            if (p == IntPtr.Zero || n <= 0) return "";
            byte[] buf = new byte[n];
            Marshal.Copy(p, buf, 0, n);
            return Encoding.UTF8.GetString(buf);
        }

        private static byte[] ColBlob(IntPtr stmt, int col)
        {
            IntPtr p = sqlite3_column_blob(stmt, col);
            int n = sqlite3_column_bytes(stmt, col);
            if (p == IntPtr.Zero || n <= 0) return null;
            byte[] buf = new byte[n];
            Marshal.Copy(p, buf, 0, n);
            return buf;
        }

        private static Dictionary<string, string> DecryptRows(List<CookieRow> rows)
        {
            byte[] key = GetMasterKey();
            using (SHA256 sha = SHA256.Create())
            {
                List<KeyValuePair<string, string>> dec = new List<KeyValuePair<string, string>>();
                // 每行 → 解密后的 (host, name, value)
                List<string> hosts = new List<string>();
                List<string> names = new List<string>();
                List<string> values = new List<string>();
                foreach (CookieRow row in rows)
                {
                    byte[] enc = row.Enc;
                    if (enc.Length < 3 + 12 + 16) continue;
                    if (enc[0] != (byte)'v' || enc[1] != (byte)'1' || enc[2] != (byte)'0') continue;
                    byte[] nonce = new byte[12];
                    Array.Copy(enc, 3, nonce, 0, 12);
                    int ctLen = enc.Length - 3 - 12 - 16;
                    byte[] ct = new byte[ctLen];
                    Array.Copy(enc, 15, ct, 0, ctLen);
                    byte[] tag = new byte[16];
                    Array.Copy(enc, enc.Length - 16, tag, 0, 16);
                    byte[] pt;
                    try { pt = AesGcmDecrypt(key, nonce, ct, tag); }
                    catch { continue; }
                    byte[] hh = sha.ComputeHash(Encoding.UTF8.GetBytes(row.Host));
                    int off = 0;
                    if (pt.Length >= 32)
                    {
                        bool same = true;
                        for (int i = 0; i < 32; i++) if (pt[i] != hh[i]) { same = false; break; }
                        if (same) off = 32;
                    }
                    string val = Encoding.UTF8.GetString(pt, off, pt.Length - off);
                    hosts.Add(row.Host); names.Add(row.Name); values.Add(val);
                }

                Dictionary<string, string> dict = new Dictionary<string, string>();
                for (int i = 0; i < hosts.Count; i++)
                {
                    string h = hosts[i];
                    if (h == "www.doubao.com" || h == ".doubao.com" || h == ".www.doubao.com" || h == "doubao.com")
                    {
                        if (!dict.ContainsKey(names[i])) dict[names[i]] = values[i];
                    }
                }
                Dbg.Log("decrypted cookies=" + dict.Count);
                return dict;
            }
        }

        private static byte[] GetMasterKey()
        {
            if (_masterKey != null) return _masterKey;
            string ls = System.IO.File.ReadAllText(System.IO.Path.Combine(UserDataDir, "Local State"), Encoding.UTF8);
            Match m = Regex.Match(ls, "\"encrypted_key\"\\s*:\\s*\"([^\"]+)\"");
            if (!m.Success) throw new Exception("Local State 里没有 encrypted_key");
            byte[] enc = Convert.FromBase64String(m.Groups[1].Value);
            if (enc.Length < 10 || enc[0] != 'D' || enc[1] != 'P' || enc[2] != 'A' || enc[3] != 'P' || enc[4] != 'I')
                throw new Exception("encrypted_key 不是 DPAPI 格式");
            byte[] blob = new byte[enc.Length - 5];
            Array.Copy(enc, 5, blob, 0, blob.Length);
            _masterKey = ProtectedData.Unprotect(blob, null, DataProtectionScope.CurrentUser);
            return _masterKey;
        }

        // ---------------- sealed fallback cache (DPAPI, current user) ----------------
        private static void SaveSealed(Dictionary<string, string> pairs)
        {
            StringBuilder sb = new StringBuilder();
            foreach (KeyValuePair<string, string> kv in pairs) sb.Append(kv.Key).Append('\t').Append(kv.Value).Append('\n');
            byte[] data = ProtectedData.Protect(Encoding.UTF8.GetBytes(sb.ToString()), null, DataProtectionScope.CurrentUser);
            System.IO.File.WriteAllBytes(SealedCookiePath, data);
        }

        private static Dictionary<string, string> LoadSealed()
        {
            if (!System.IO.File.Exists(SealedCookiePath)) return null;
            byte[] data = ProtectedData.Unprotect(System.IO.File.ReadAllBytes(SealedCookiePath), null, DataProtectionScope.CurrentUser);
            string text = Encoding.UTF8.GetString(data);
            Dictionary<string, string> dict = new Dictionary<string, string>();
            foreach (string line in text.Split('\n'))
            {
                if (line.Length == 0) continue;
                int t = line.IndexOf('\t');
                if (t <= 0) continue;
                dict[line.Substring(0, t)] = line.Substring(t + 1);
            }
            return dict;
        }

        // ================================================================== copy locked cookie DB via duplicated handle
        private static int FindNetworkServicePid()
        {
            try
            {
                using (ManagementObjectSearcher searcher = new ManagementObjectSearcher(
                    "SELECT ProcessId, CommandLine FROM Win32_Process WHERE Name='Doubao.exe'"))
                using (ManagementObjectCollection results = searcher.Get())
                {
                    foreach (ManagementBaseObject mo in results)
                    {
                        string cmd = mo["CommandLine"] as string;
                        if (cmd != null && cmd.IndexOf("NetworkService", StringComparison.OrdinalIgnoreCase) >= 0)
                        {
                            object pid = mo["ProcessId"];
                            if (pid != null) return Convert.ToInt32(pid);
                        }
                    }
                }
            }
            catch (Exception ex) { Dbg.Log("wmi fail: " + ex.Message); }
            return 0;
        }

        private static byte[] CopyDbFromProcess(int pid)
        {
            IntPtr hp = OpenProcess(0x0040 /* PROCESS_DUP_HANDLE */, false, pid);
            if (hp == IntPtr.Zero) { Dbg.Log("OpenProcess fail err=" + Marshal.GetLastWin32Error()); return null; }
            IntPtr cur = GetCurrentProcess();
            IntPtr found = IntPtr.Zero;
            try
            {
                // 分段扫描：先扫常见的低句柄区（4~0x10000），找不到再扩到 0x100000，减少绝大多数情况的无效 DuplicateHandle
                long hStart = 4;
                long[] hLimits = new long[] { 0x10000, 0x100000 };
                for (int stage = 0; stage < hLimits.Length && found == IntPtr.Zero; stage++)
                {
                    long hEnd = hLimits[stage];
                    for (long h = hStart; h < hEnd; h += 4)
                    {
                        IntPtr dup;
                        if (!DuplicateHandle(hp, new IntPtr(h), cur, out dup, 0, false, 0x0002 /* SAME_ACCESS */)) continue;
                        bool match = false;
                        try
                        {
                            if (GetFileType(dup) == 1 /* FILE_TYPE_DISK */)
                            {
                                StringBuilder sb = new StringBuilder(1024);
                                uint n = GetFinalPathNameByHandleW(dup, sb, 1024, 0);
                                if (n > 0 && n < 1024)
                                {
                                    string p = sb.ToString();
                                    if (p.EndsWith("\\Network\\Cookies", StringComparison.OrdinalIgnoreCase)) match = true;
                                }
                            }
                        }
                        catch { }
                        if (match) { found = dup; break; }
                        CloseHandle(dup);
                    }
                    hStart = hEnd;
                }
                if (found == IntPtr.Zero) return null;

                long size;
                if (!GetFileSizeEx(found, out size) || size <= 0 || size > 200L * 1024 * 1024) return null;
                IntPtr map = CreateFileMappingW(found, IntPtr.Zero, 0x02 /* PAGE_READONLY */, 0, 0, null);
                if (map == IntPtr.Zero) { Dbg.Log("CreateFileMapping fail err=" + Marshal.GetLastWin32Error()); return null; }
                try
                {
                    IntPtr view = MapViewOfFile(map, 0x0004 /* FILE_MAP_READ */, 0, 0, UIntPtr.Zero);
                    if (view == IntPtr.Zero) { Dbg.Log("MapViewOfFile fail err=" + Marshal.GetLastWin32Error()); return null; }
                    try
                    {
                        byte[] buf = new byte[size];
                        Marshal.Copy(view, buf, 0, (int)size);
                        return buf;
                    }
                    finally { UnmapViewOfFile(view); }
                }
                finally { CloseHandle(map); }
            }
            finally
            {
                if (found != IntPtr.Zero) CloseHandle(found);
                CloseHandle(hp);
            }
        }

        // ================================================================== AES-GCM via Windows CNG (bcrypt.dll)
        [StructLayout(LayoutKind.Sequential)]
        private struct BCRYPT_AUTH_INFO
        {
            public int cbSize;
            public int dwInfoVersion;
            public IntPtr pbNonce;
            public int cbNonce;
            public IntPtr pbAuthData;
            public int cbAuthData;
            public IntPtr pbTag;
            public int cbTag;
            public IntPtr pbMacContext;
            public int cbMacContext;
            public int cbAAD;
            public long cbData;
            public int dwFlags;
        }

        [DllImport("bcrypt.dll", CharSet = CharSet.Unicode)]
        private static extern uint BCryptOpenAlgorithmProvider(out IntPtr phAlgorithm, string pszAlgId, string pszImplementation, uint dwFlags);
        [DllImport("bcrypt.dll", CharSet = CharSet.Unicode)]
        private static extern uint BCryptSetProperty(IntPtr hObject, string pszProperty, byte[] pbInput, int cbInput, int dwFlags);
        [DllImport("bcrypt.dll")]
        private static extern uint BCryptGenerateSymmetricKey(IntPtr hAlgorithm, out IntPtr phKey, IntPtr pbKeyObject, int cbKeyObject, byte[] pbSecret, int cbSecret, int dwFlags);
        [DllImport("bcrypt.dll")]
        private static extern uint BCryptDecrypt(IntPtr hKey, byte[] pbInput, int cbInput, ref BCRYPT_AUTH_INFO pPaddingInfo, byte[] pbIV, int cbIV, byte[] pbOutput, int cbOutput, out int pcbResult, int dwFlags);
        [DllImport("bcrypt.dll")]
        private static extern uint BCryptDestroyKey(IntPtr hKey);
        [DllImport("bcrypt.dll")]
        private static extern uint BCryptCloseAlgorithmProvider(IntPtr hAlgorithm, int dwFlags);

        private static byte[] AesGcmDecrypt(byte[] key, byte[] nonce, byte[] ct, byte[] tag)
        {
            IntPtr hAlg = IntPtr.Zero, hKey = IntPtr.Zero;
            uint st = BCryptOpenAlgorithmProvider(out hAlg, "AES", null, 0);
            if (st != 0) throw new Exception("BCryptOpenAlgorithmProvider 0x" + st.ToString("X8"));
            IntPtr pNonce = IntPtr.Zero, pTag = IntPtr.Zero;
            try
            {
                byte[] mode = Encoding.Unicode.GetBytes("ChainingModeGCM\0");
                st = BCryptSetProperty(hAlg, "ChainingMode", mode, mode.Length, 0);
                if (st != 0) throw new Exception("BCryptSetProperty 0x" + st.ToString("X8"));
                st = BCryptGenerateSymmetricKey(hAlg, out hKey, IntPtr.Zero, 0, key, key.Length, 0);
                if (st != 0) throw new Exception("BCryptGenerateSymmetricKey 0x" + st.ToString("X8"));

                BCRYPT_AUTH_INFO info = new BCRYPT_AUTH_INFO();
                info.cbSize = Marshal.SizeOf(typeof(BCRYPT_AUTH_INFO));
                info.dwInfoVersion = 1;
                pNonce = Marshal.AllocHGlobal(nonce.Length);
                pTag = Marshal.AllocHGlobal(tag.Length);
                Marshal.Copy(nonce, 0, pNonce, nonce.Length);
                Marshal.Copy(tag, 0, pTag, tag.Length);
                info.pbNonce = pNonce; info.cbNonce = nonce.Length;
                info.pbTag = pTag; info.cbTag = tag.Length;

                byte[] output = new byte[ct.Length];
                int done;
                st = BCryptDecrypt(hKey, ct, ct.Length, ref info, null, 0, output, output.Length, out done, 0);
                if (st != 0) throw new Exception("BCryptDecrypt 0x" + st.ToString("X8"));
                if (done != output.Length)
                {
                    byte[] trimmed = new byte[done];
                    Array.Copy(output, trimmed, done);
                    return trimmed;
                }
                return output;
            }
            finally
            {
                if (pNonce != IntPtr.Zero) Marshal.FreeHGlobal(pNonce);
                if (pTag != IntPtr.Zero) Marshal.FreeHGlobal(pTag);
                if (hKey != IntPtr.Zero) BCryptDestroyKey(hKey);
                if (hAlg != IntPtr.Zero) BCryptCloseAlgorithmProvider(hAlg, 0);
            }
        }

        // ================================================================== Win32 (handle copy + sqlite)
        [DllImport("kernel32.dll", SetLastError = true)] private static extern IntPtr OpenProcess(uint access, bool inherit, int pid);
        [DllImport("kernel32.dll", SetLastError = true)] private static extern bool DuplicateHandle(IntPtr hSrcProc, IntPtr hSrc, IntPtr hDstProc, out IntPtr hDst, uint access, bool inherit, uint options);
        [DllImport("kernel32.dll", SetLastError = true)] private static extern bool CloseHandle(IntPtr h);
        [DllImport("kernel32.dll")] private static extern IntPtr GetCurrentProcess();
        [DllImport("kernel32.dll", SetLastError = true)] private static extern uint GetFileType(IntPtr h);
        [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)] private static extern uint GetFinalPathNameByHandleW(IntPtr h, StringBuilder sb, uint len, uint flags);
        [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)] private static extern IntPtr CreateFileMappingW(IntPtr hFile, IntPtr sec, uint protect, uint maxHi, uint maxLo, string name);
        [DllImport("kernel32.dll", SetLastError = true)] private static extern IntPtr MapViewOfFile(IntPtr hMap, uint access, uint offHi, uint offLo, UIntPtr bytes);
        [DllImport("kernel32.dll", SetLastError = true)] private static extern bool UnmapViewOfFile(IntPtr addr);
        [DllImport("kernel32.dll", SetLastError = true)] private static extern bool GetFileSizeEx(IntPtr h, out long size);

        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)] private static extern int sqlite3_open_v2(byte[] filename, out IntPtr ppDb, int flags, IntPtr zVfs);
        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)] private static extern int sqlite3_prepare_v2(IntPtr db, byte[] zSql, int nByte, out IntPtr ppStmt, IntPtr pzTail);
        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)] private static extern int sqlite3_step(IntPtr stmt);
        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)] private static extern IntPtr sqlite3_column_text(IntPtr stmt, int col);
        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)] private static extern IntPtr sqlite3_column_blob(IntPtr stmt, int col);
        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)] private static extern int sqlite3_column_bytes(IntPtr stmt, int col);
        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)] private static extern int sqlite3_finalize(IntPtr stmt);
        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)] private static extern int sqlite3_close(IntPtr db);
    }
}