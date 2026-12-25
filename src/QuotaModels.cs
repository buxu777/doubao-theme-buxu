using System;
using System.Collections.Generic;

namespace DoubaoBalanceWidget
{
    // 与「豆包余额挂件」同款的额度数据模型（供 DoubaoQuotaApi.Fetch 使用）
    internal sealed class QuotaBucket
    {
        public string Name;
        public int Used;
        public int TotalLimit;
        public int Percent;
        public long EndTimeMs;
    }

    internal sealed class QuotaData
    {
        public int Total;
        public string Tier;
        public DateTime UpdatedAt;
        public List<QuotaBucket> Buckets;
        public int AllCount;
        public bool Valid;
    }
}