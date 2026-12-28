(function () {
  // 不虚 · 质肤（豆包版 v2）—— 皮肤注入脚本
  // v2.7 新增：任务清单卡片改为 DSH 风格（头部「任务 · N 已完成 · 已完成 x/y」+ 分段进度条 + 完成绿点），触发胶囊同步为卡片式圆角
  // 加固（2026-12-26）：宿主心跳检测——宿主（DoubaoBuxuSkin.exe）不在时网页右上角回退显示积分芯片并标注「注入器未运行」，面板同步提示；配合注入器看护自动拉起与退出二次确认
  // v2.6 修订：思考强度条改为直接内嵌在模型菜单列表下方（同 DSH 布局），原生「推理强度」行与二级子菜单隐藏；档位按模型自动适配（DeepSeek 五档 / Kimi 三档）
  // 公开版：默认助手头像改为原创「质」印（不再内嵌豆包官方形象）；「余笺」积分抓取默认关闭（可在设置面板手动开启，开启后只读取本机 doubao.com 登录态并只读查询官方额度接口）
  // v2.5 修订：积分芯片改由宿主画在原生标题栏右上角空白位（最小化按钮左侧 10px），网页头部不再占用位置；点芯片从标题栏正下方弹出余笺明细卡，配色/余笺开关与当前皮肤同步
  // v2.3 修订：对照 ZCode 实测收紧内容区卡片——四边 6px 舞台边（直接用侧栏底色，不再混第三种中间色）、6px 圆角、四边 1px 细边框；侧栏滚动条滑块透明（悬停不再多竖线）/ FAB 与面板随卡片内缩 6px / 主滚动条收细
  // v2.2 新增：原生蓝色 token 收编 / 浮钮防遮挡 / 面板细滚动条 / 模型按钮迷你条归位 / 排印优化 / 17 套推理强度渐变可选
  // v2 新增：区域配色细化 / 布局 / 对话头像 / 思考强度条+星尘 / 右上角余笺积分 / 玻璃三档
  if (window.__bxSkinVer === 3) {
    // 宿主重连/重新注入时脚本会再次执行：即使皮肤已加载，也把当前标题栏配色重新告诉宿主，
    // 避免宿主重启后覆盖条不出现或颜色停在旧状态。
    try {
      var q0 = window.__bxCmdQueue || (window.__bxCmdQueue = []);
      var tc0 = window.__bxTitleCmd;
      if (tc0 && q0.indexOf(tc0) < 0) q0.push(tc0);
      if (!window.__bxPendingCmd) window.__bxPendingCmd = 'quota';
    } catch (e) { }
    return;
  }
  window.__bxSkinVer = 3;
  window.__bxSkinBootAt = Date.now();
  window.__bxDoubaoSkinLoaded = true;

  var PALETTES = {"slate2":{"id":"slate2","scheme":"dark","label":{"zh":"质肤·石墨","en":"Buxu Slate"},"accent":"#A5ADB6","effort":"ember","colors":{"bgBase":"#161616","bg1":"#161616","bg2":"#2B2B2B","bg3":"#1C1F24","sidebar":"#2B2B2B","composer":"#2B2B2B","bubble":"#282828","right":"#161616","select":"#414141","hover":"#333333","text":"#D4D4D4","text2":"#B4B4B4","text3":"#939393","project":"#A0A0A0","card":"#1E1E1E","caption":"#929292","dimmed":"#939393","accent":"#68798C","border":"rgba(255,255,255,0.07)","cardBorder":"#414141","warn":"#FF8A30","hairline":"#222222","panelEdge":"#3A3A3A"}},"cloud2":{"id":"cloud2","scheme":"light","label":{"zh":"质肤·云白","en":"Buxu Cloud"},"accent":"#465F72","effort":"ember","colors":{"bgBase":"#F2F2F4","bg1":"#F2F2F4","bg2":"#EBEBEE","bg3":"#FAFAFB","sidebar":"#E2E2E6","composer":"#FCFCFD","bubble":"#EBEBEE","right":"#F2F2F4","select":"#CFCFD4","hover":"#D8D8DC","text":"#1A1A1A","text2":"#3A3A3A","text3":"#636363","project":"#4E4E4E","card":"#FAFAFB","caption":"#5C5C5C","dimmed":"#636363","accent":"#4E6076","border":"rgba(0,0,0,0.08)","cardBorder":"#D9D9DD","warn":"#C2610F","hairline":"#E8E8EA","panelEdge":"#C8C8CE"}},"cangqing":{"id":"cangqing","scheme":"dark","label":{"zh":"质肤·藏青","en":"Buxu Indigo"},"accent":"#5D8AC6","effort":"seafire","colors":{"bgBase":"#0C1220","bg1":"#0C1220","bg2":"#151D2C","bg3":"#1D2635","sidebar":"#111828","composer":"#1B2434","bubble":"#141B29","right":"#0C1220","select":"#25303F","hover":"#1A2230","text":"#D6DAE2","text2":"#ABB2BE","text3":"#838B98","project":"#979FAE","card":"#151D2C","caption":"#838B98","dimmed":"#838B98","accent":"#5B83B8","border":"rgba(255,255,255,0.07)","cardBorder":"#222C3D","warn":"#E2A15C","hairline":"#171F2E","panelEdge":"#273244"}},"ricepaper":{"id":"ricepaper","scheme":"light","label":{"zh":"质肤·宣纸","en":"Buxu Rice Paper"},"accent":"#8D5E35","effort":"amber","colors":{"bgBase":"#F7F3EC","bg1":"#F7F3EC","bg2":"#F0EAE0","bg3":"#FDFAF5","sidebar":"#ECE5D9","composer":"#FFFDF9","bubble":"#F1EBE0","right":"#F7F3EC","select":"#DDD3C3","hover":"#E8DFD1","text":"#2E2A24","text2":"#57514A","text3":"#736C62","project":"#5E574E","card":"#FDFAF5","caption":"#736C62","dimmed":"#736C62","accent":"#96663F","border":"rgba(0,0,0,0.08)","cardBorder":"#DCD2C2","warn":"#B4562A","hairline":"#EEE8DD","panelEdge":"#D2C7B5"}},"lavender":{"id":"lavender","scheme":"light","label":{"zh":"质肤·熏衣草","en":"Buxu Lavender"},"accent":"#6454A0","effort":"violetfire","colors":{"bgBase":"#E9E4F2","bg1":"#E9E4F2","bg2":"#DED7EC","bg3":"#F4F1F9","sidebar":"#DED7EC","composer":"#F4F1F9","bubble":"#DED7EC","right":"#E9E4F2","select":"#CFC6E2","hover":"#DED7EC","text":"#17141F","text2":"#37303F","text3":"#574E61","project":"#37303F","card":"#F4F1F9","caption":"#574E61","dimmed":"#574E61","accent":"#6454A0","border":"rgba(0,0,0,0.08)","cardBorder":"#CFC6E2","warn":"#B5651D","hairline":"#DED7EC","panelEdge":"#CFC6E2"}},"rose":{"id":"rose","scheme":"light","label":{"zh":"质肤·豆沙","en":"Buxu Rose"},"accent":"#A3504E","effort":"blushfire","colors":{"bgBase":"#F2E5E2","bg1":"#F2E5E2","bg2":"#E8D8D4","bg3":"#FAF3F1","sidebar":"#E8D8D4","composer":"#FAF3F1","bubble":"#E8D8D4","right":"#F2E5E2","select":"#DCC5C1","hover":"#E8D8D4","text":"#1F1516","text2":"#43302F","text3":"#66504F","project":"#43302F","card":"#FAF3F1","caption":"#66504F","dimmed":"#66504F","accent":"#A3504E","border":"rgba(0,0,0,0.08)","cardBorder":"#DCC5C1","warn":"#B5651D","hairline":"#E8D8D4","panelEdge":"#DCC5C1"}},"sage":{"id":"sage","scheme":"light","label":{"zh":"质肤·鼠尾草","en":"Buxu Sage"},"accent":"#467A5E","effort":"mossfire","colors":{"bgBase":"#E4EDE6","bg1":"#E4EDE6","bg2":"#D8E3DA","bg3":"#F1F6F2","sidebar":"#D8E3DA","composer":"#F1F6F2","bubble":"#D8E3DA","right":"#E4EDE6","select":"#C5D6C9","hover":"#D8E3DA","text":"#131C16","text2":"#33433A","text3":"#536459","project":"#33433A","card":"#F1F6F2","caption":"#536459","dimmed":"#536459","accent":"#467A5E","border":"rgba(0,0,0,0.08)","cardBorder":"#C5D6C9","warn":"#B5651D","hairline":"#D8E3DA","panelEdge":"#C5D6C9"}},"milktea":{"id":"milktea","scheme":"light","label":{"zh":"质肤·奶茶","en":"Buxu Milk Tea"},"accent":"#8E5E3A","effort":"amber","colors":{"bgBase":"#EFE6D8","bg1":"#EFE6D8","bg2":"#E5DAC9","bg3":"#F8F3EA","sidebar":"#E5DAC9","composer":"#F8F3EA","bubble":"#E5DAC9","right":"#EFE6D8","select":"#D8C8B2","hover":"#E5DAC9","text":"#1C150E","text2":"#42362A","text3":"#65574A","project":"#42362A","card":"#F8F3EA","caption":"#65574A","dimmed":"#65574A","accent":"#8E5E3A","border":"rgba(0,0,0,0.08)","cardBorder":"#D8C8B2","warn":"#B5651D","hairline":"#E5DAC9","panelEdge":"#D8C8B2"}},"mist":{"id":"mist","scheme":"light","label":{"zh":"质肤·雾蓝","en":"Buxu Mist"},"accent":"#436A9A","effort":"seafire","colors":{"bgBase":"#E3EAF3","bg1":"#E3EAF3","bg2":"#D7E0EC","bg3":"#F0F5FA","sidebar":"#D7E0EC","composer":"#F0F5FA","bubble":"#D7E0EC","right":"#E3EAF3","select":"#C5D3E3","hover":"#D7E0EC","text":"#121A24","text2":"#323F4D","text3":"#52606F","project":"#323F4D","card":"#F0F5FA","caption":"#52606F","dimmed":"#52606F","accent":"#436A9A","border":"rgba(0,0,0,0.08)","cardBorder":"#C5D3E3","warn":"#B5651D","hairline":"#D7E0EC","panelEdge":"#C5D3E3"}},"nightviolet":{"id":"nightviolet","scheme":"dark","label":{"zh":"质肤·夜紫","en":"Buxu Night Violet"},"accent":"#9B7FD4","effort":"violetfire","colors":{"bgBase":"#17131F","bg1":"#17131F","bg2":"#221C2D","bg3":"#2B2438","sidebar":"#221C2D","composer":"#2B2438","bubble":"#221C2D","right":"#17131F","select":"#322A42","hover":"#221C2D","text":"#DDD8E8","text2":"#B3ABC4","text3":"#8A8299","project":"#B3ABC4","card":"#2B2438","caption":"#8A8299","dimmed":"#8A8299","accent":"#9B7FD4","border":"rgba(255,255,255,0.07)","cardBorder":"#322A42","warn":"#E2A15C","hairline":"#221C2D","panelEdge":"#322A42"}},"scarletnight":{"id":"scarletnight","scheme":"dark","label":{"zh":"质肤·绯夜","en":"Buxu Scarlet Night"},"accent":"#D47A80","effort":"blushfire","colors":{"bgBase":"#1E1416","bg1":"#1E1416","bg2":"#2A1D20","bg3":"#34252A","sidebar":"#2A1D20","composer":"#34252A","bubble":"#2A1D20","right":"#1E1416","select":"#3D2A2E","hover":"#2A1D20","text":"#E6DADC","text2":"#BFAEB1","text3":"#968589","project":"#BFAEB1","card":"#34252A","caption":"#968589","dimmed":"#968589","accent":"#D47A80","border":"rgba(255,255,255,0.07)","cardBorder":"#3D2A2E","warn":"#E2A15C","hairline":"#2A1D20","panelEdge":"#3D2A2E"}},"mossnight":{"id":"mossnight","scheme":"dark","label":{"zh":"质肤·墨绿","en":"Buxu Moss Night"},"accent":"#6FAE8F","effort":"mossfire","colors":{"bgBase":"#121A16","bg1":"#121A16","bg2":"#1B2621","bg3":"#23302A","sidebar":"#1B2621","composer":"#23302A","bubble":"#1B2621","right":"#121A16","select":"#2B3A32","hover":"#1B2621","text":"#D8E2DC","text2":"#AEBEB5","text3":"#86978D","project":"#AEBEB5","card":"#23302A","caption":"#86978D","dimmed":"#86978D","accent":"#6FAE8F","border":"rgba(255,255,255,0.07)","cardBorder":"#2B3A32","warn":"#E2A15C","hairline":"#1B2621","panelEdge":"#2B3A32"}},"lotus":{"id":"lotus","scheme":"light","label":{"zh":"质肤·藕荷","en":"Buxu Lotus"},"accent":"#8E5A84","effort":"orchidfire","colors":{"bgBase":"#EDE2EA","bg1":"#EDE2EA","bg2":"#E3D6E0","bg3":"#F6EEF4","sidebar":"#E3D6E0","composer":"#F6EEF4","bubble":"#E3D6E0","right":"#EDE2EA","select":"#D6C4D2","hover":"#E3D6E0","text":"#1F1620","text2":"#423243","text3":"#645266","project":"#423243","card":"#F6EEF4","caption":"#645266","dimmed":"#645266","accent":"#8E5A84","border":"rgba(0,0,0,0.08)","cardBorder":"#D6C4D2","warn":"#B5651D","hairline":"#E3D6E0","panelEdge":"#D6C4D2"}},"apricot":{"id":"apricot","scheme":"light","label":{"zh":"质肤·杏粉","en":"Buxu Apricot"},"accent":"#B5714A","effort":"amber","colors":{"bgBase":"#F5E7DC","bg1":"#F5E7DC","bg2":"#EBDBCE","bg3":"#FBF2EA","sidebar":"#EBDBCE","composer":"#FBF2EA","bubble":"#EBDBCE","right":"#F5E7DC","select":"#DFC9B8","hover":"#EBDBCE","text":"#231811","text2":"#473629","text3":"#6B5545","project":"#473629","card":"#FBF2EA","caption":"#6B5545","dimmed":"#6B5545","accent":"#B5714A","border":"rgba(0,0,0,0.08)","cardBorder":"#DFC9B8","warn":"#B5651D","hairline":"#EBDBCE","panelEdge":"#DFC9B8"}},"bamboo":{"id":"bamboo","scheme":"light","label":{"zh":"质肤·竹青","en":"Buxu Bamboo"},"accent":"#5C8055","effort":"mossfire","colors":{"bgBase":"#E6EDE4","bg1":"#E6EDE4","bg2":"#DAE4D8","bg3":"#F2F7F1","sidebar":"#DAE4D8","composer":"#F2F7F1","bubble":"#DAE4D8","right":"#E6EDE4","select":"#C9D8C6","hover":"#DAE4D8","text":"#161E15","text2":"#384638","text3":"#5A6859","project":"#384638","card":"#F2F7F1","caption":"#5A6859","dimmed":"#5A6859","accent":"#5C8055","border":"rgba(0,0,0,0.08)","cardBorder":"#C9D8C6","warn":"#B5651D","hairline":"#DAE4D8","panelEdge":"#C9D8C6"}},"smokeviolet":{"id":"smokeviolet","scheme":"light","label":{"zh":"质肤·烟紫","en":"Buxu Smoke Violet"},"accent":"#7059A6","effort":"violetfire","colors":{"bgBase":"#E6E2EC","bg1":"#E6E2EC","bg2":"#DBD6E3","bg3":"#F2EFF6","sidebar":"#DBD6E3","composer":"#F2EFF6","bubble":"#DBD6E3","right":"#E6E2EC","select":"#CBC4D9","hover":"#DBD6E3","text":"#1A1721","text2":"#3C3647","text3":"#5D566B","project":"#3C3647","card":"#F2EFF6","caption":"#5D566B","dimmed":"#5D566B","accent":"#7059A6","border":"rgba(0,0,0,0.08)","cardBorder":"#CBC4D9","warn":"#B5651D","hairline":"#DBD6E3","panelEdge":"#CBC4D9"}},"tanjin":{"id":"tanjin","scheme":"dark","label":{"zh":"质肤·炭金","en":"Buxu Charcoal Gold"},"accent":"#D4A43A","effort":"codex","colors":{"bgBase":"#2F2F2F","bg1":"#2F2F2F","bg2":"#3D3D3D","bg3":"#434343","sidebar":"#393939","composer":"#474747","bubble":"#373737","right":"#2F2F2F","select":"#4E4E4E","hover":"#424242","text":"#F7F2EA","text2":"#DCD5C9","text3":"#C6BFB4","project":"#CFC8BC","card":"#454545","caption":"#C6BFB4","dimmed":"#C6BFB4","accent":"#D4A43A","border":"rgba(255,255,255,0.08)","cardBorder":"#505050","warn":"#E08A3C","hairline":"#3A3A3A","panelEdge":"#585858"}},"olive":{"id":"olive","scheme":"dark","label":{"zh":"质肤·橄榄","en":"Buxu Olive"},"accent":"#EECEB3","effort":"mossfire","colors":{"bgBase":"#424B39","bg1":"#424B39","bg2":"#4D5843","bg3":"#535E48","sidebar":"#4A5440","composer":"#56624A","bubble":"#48513E","right":"#424B39","select":"#5C684F","hover":"#525D47","text":"#FCF6EE","text2":"#F2E8DA","text3":"#E6DACA","project":"#F0E5D6","card":"#545F49","caption":"#E6DACA","dimmed":"#E6DACA","accent":"#EECEB3","border":"rgba(255,255,255,0.09)","cardBorder":"#5E6B51","warn":"#E8A44C","hairline":"#4B5641","panelEdge":"#657357"}}};
  var GRADIENTS = {"ember":{"id":"ember","label":"余烬","cssStops":"#F6C89A 0%, #EE9A54 34%, #DE6A2E 67%, #B8431A 100%"},"codex":{"id":"codex","label":"Codex 蓝紫","cssStops":"#3D82F2 0%, #6A6FEA 34%, #9367E0 67%, #A351E6 100%"},"blushfire":{"id":"blushfire","label":"绯焰","cssStops":"#F2BFC0 0%, #E58B8F 34%, #D25A62 67%, #A8323C 100%"},"amber":{"id":"amber","label":"琥珀","cssStops":"#EBD0A8 0%, #D9A868 34%, #BE7F3E 67%, #94571F 100%"},"mossfire":{"id":"mossfire","label":"苔焰","cssStops":"#C5DDBE 0%, #8FC088 34%, #5A9E5E 67%, #2F6E3A 100%"},"seafire":{"id":"seafire","label":"海焰","cssStops":"#BFD6EC 0%, #7FAEDD 34%, #4485C8 67%, #225A96 100%"},"violetfire":{"id":"violetfire","label":"紫焰","cssStops":"#D2C6EA 0%, #A88FD9 34%, #7B5AC0 67%, #50308F 100%"},"orchidfire":{"id":"orchidfire","label":"兰焰","cssStops":"#E6C4DC 0%, #D08FC0 34%, #B45EA0 67%, #8A3274 100%"},"inferno":{"id":"inferno","label":"烈焰","cssStops":"#FFD9A0 0%, #FFA94D 34%, #FF7A1F 67%, #E04A00 100%"},"blueramp":{"id":"blueramp","label":"单色蓝阶","cssStops":"#8FB6E8 0%, #6B9BE0 34%, #4A7FD0 67%, #2E5FB8 100%"},"sunrise":{"id":"sunrise","label":"暖阳","cssStops":"#F5C451 0%, #F0A24B 34%, #E9764A 67%, #D94F4F 100%"},"ocean":{"id":"ocean","label":"青蓝绿","cssStops":"#3D7FD1 0%, #3FA9C9 34%, #43BE9B 67%, #4FB877 100%"},"indigo":{"id":"indigo","label":"靛紫粉","cssStops":"#4A6FD4 0%, #7C5FD0 34%, #A85BC4 67%, #D1569E 100%"},"graphite":{"id":"graphite","label":"石墨灰","cssStops":"#C9CDD4 0%, #9BA1AB 34%, #6E7580 67%, #464C55 100%"},"coral":{"id":"coral","label":"珊瑚朱","cssStops":"#FFB07A 0%, #FF8A5C 34%, #F2603F 67%, #C93B2E 100%"},"crimson":{"id":"crimson","label":"绯红阶","cssStops":"#DEA6A4 0%, #D47873 34%, #C24E47 67%, #99302B 100%"},"walnut":{"id":"walnut","label":"暖棕阶","cssStops":"#DDB490 0%, #CB9663 34%, #B07741 67%, #85532B 100%"}};
  var AV_USER_B64 = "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";
  var AV_ASST_B64 = "iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAABMcklEQVR4nO29CZRc11kn/rtvqb26eu9Wt9Tad8m2bMu2bMfKbk+AACEOBEIgJDMJCXMGQjgzBAb+QEhmYGDmMEmOPYQJCWGbACGEGBKTOHawZUuWJdva95Z6Ua/VXXvV2/7n++67r15VV8vdUstJgKvzVNWvqt677/6+++33uwLX38T+/fv1J5980gHg0YmHH35YP3ny5F2uKx7QhdgA4e0RwACEGPRcz3M8CNe9gTv+K2iaBugCntCEgOeNesAYPHHE8bwLmuY9tX379oNf/OIXacxbYrDcJq7nRw/jYf2LCDqBXbt27fMc8VNCE/dqwtulaZqwHaBqeXwIeBACSMQEUjEBJoLruvO/4OZJ8AsVD6WKB8+jUwJRUx6GDriu67meOOa53jNC9z537NixA4thstQmruP7dLg7duyIaJrxLs/F+zQN+wxdg2V7KJQdOK7ndKQ0rO/XxK51htiyWhe9GQ2puEBHSsD5Ny7QsukakC3QGHqYnHdxZsTxjl2yvYtXXS9bcKFrQk/FdZiGgO24NJEOCA2fcV37CydOnKgRA/E5gbfiBEDsXbGeHTt2v1MT2kc1TezShIdKzfEKZc9tS2hi71ZDe90tJm5ZbzDVzuRdXM16GJ12cHXWw8i0A4N43FJv/K+kCQC242F1t47+ToFBeu0Q6EprIG760kUbT7xk4dBp282VXC8VF1osogvXI47qHXM99+MnTrz8581YLeW+r9jUBbdu3Tpg6pHfE5r+YwS8ZTtOvuyJ3nZNe9t9Ubxpj4l0QuDwWRuHztg4ct7G2IyLUgWoWB40ASaKfwP/WkQAuB4QMwUSMWCgS8OejQb2bjFwx2YD+ZKHx49Y+Junq5icc910XHimoetECJ7r/IXl1H7x9OnTY0slgqUQgA7A2blz54MC+mc1TVvleY5TLHvCNKD9xOtiePtrIpgreHjs+Rq+9aKFy5MuA06yi1h+d0bDqg4NERNoTwpEI1IPIL3g3xpY3pP8r9Y8zBU91CxgPOtiet5lkUB6FBHEUK+G195q4i13RtCeEvirb9fwp09UYNlwk3HhCaHrruuOe3Dec/z48a8p7K6XAMTDDz+sERXt2LHr/ZqmP0KM23Vde77oGffuMPHht8W545//pyq+edTCXMGF0IDuNg2bBnSs7dWQjAlULGA271JHMTXvolIjpfDVQH+leI3AzW6e5yEWEejJaDANoDOtIWYCxYqH4UkX58YcTOdceC7QntLw+ttMvPuNUZ5Iv/83ZTxzwkImKWxN0wxSHl3X+cCJE8ce9TmBu9hgLPZkYj/260/iSXv79p2P6JrxfniOYzmeqFnQfubBGH7qTTH83YEaHn2sjNm8xwrMYLeG2zYa6EwLPnd+zMEoiwCP2Ro1EgE3Dj5dTCwD7OslBLGMz1r1aflEQCKAmuZbTYNdGjYO6MGYHj1vY3TaZUWazr3/LXG8dV8En3u8gv/7tQpxWdfUhQeh645rP3ry5PEP7Md+40m0NhVb9liZFNu37XzEMMz3e65tVy1Pj0eE+M2fSmLzgI7f+NMinj1pMxvvSGu4b4eBTFLDqSs2zow6yJU8RHQgYgp+mPAwrcBYNQ8dvjNNrNyl/DEJX5EmTc3yUHOAtoTAlkEd29YYmC+6ePqEjWzeZfFxz3YDv/4TSZwdc/BrnyuiXPO8qCkcoRmGbVuPnjx1/AOLmYkLnkB9kdm+0B+B5zD40YgQn/q5NN/ww48WmKVTu2OTgT2bTLx80cbzZy1mSfGoYNHAtuxNw+a7TZUUN+eqRBSCfABAuerxuN652cTu9QaOnLNw+JzN3yOR8fvvT/F3P/TJPOkTTAQQuuF6vjhoQQQNvVZf2LZt15sMXfs6PDcA/5MfTLEs+sRfltjejxgCb7w9gogBfO35GtuuZOdTU+z+Xz7oizU5DkLT4bHXa2X6rTipGusH74ygZgP/9EINNdtj/8Av/2iCda+f+3QhRASaYTvum0+dOvZ4MxGECYCcCLjlllu6bct7SdPQa9muFzGF9qkPpXDxqotf/eMiYlEgagj84L1RXLzq4J+PW0hGBXT2VOG7HnQhNHikSS2xaRp5ZKVnbnnNQ7WUgxlNQTPMFWWFxAUcByhWPdy/08T6fh1ffqaKqu2hUgU+9tNJcsLhQ58qkAhxTUMjF/ykYYpbXnrppWn/Mm4AOrWHH36YPXx2zfmkrmt9ruu6pPD91ruT3Hea+bGoQNwUePMdEXz7mMXgk2xSLOq7G3wC0kXNKi797h4wl68xx1ue3urRpMOtD34Qqc4BGtQVtXmVCU1jTxgQFoQJYUMYEVbUd8KOMCQsCVPCln7uY40QAUinwY4dux8Wuv4wKX3zRU9/z4MxVvh+/pECsxhi98T2D562cGXK4Q44Ds0OL/A/Lv9Q/8Lv6Z8bOn/jh+vaMM0kBvrulOeu0WdqjuvBMAT++Dfvx7b1bShVbOaXS7ofz3aB7rW3wogl4Tokp8PP1vzc13F4Ho89YUBYECZKJBNWhBlhRxgSloQpYUsYSwfRw3qIAL7obdq0Keo67m8TgyyUPW3fDhM//aYY/r8vFFnhI43+h/ZF8PwZi926iSixodAMVRrfso/giZZ4fvmHABFqFZ2ZDXj9vb8GQxBLdiE8QNDnTQf9hp3qrocXTs4gX7DID7/0e5Idbtfwjf/zAWRHT0OPxKQuEHzHvfHn8xthQFgQJoQNYURYEWaEHWFIWBKmLPwc97cJa8KcCWD//v0GTZCIHvlxw9A3W7bjmobQPvIjCXz5QBXPnrRYUXjT7RFcuOrg4oTDzp2VZ/k3zu7FIgcNuGnEMTl9DH/11XfBcausC+Aa9yQWS4P7v75wHKMTRURNMmuWoesLgWgiA01fTP6vnHgjLAgTwoYwIqyon4QdYUhYEqaELWFMWNPPCHvtySefpJ5onsAHNeF5+bKHn3hDjBWNR79a5oG4fbPJGqaS+SsbzVtW8GpBawD6Wh/6h+1UfNuqbmItRjlEI13tUZgmzZ0l3jP8ZKxs3gwH1cJGmCidgLAizOjZCEPCkjAlbAljwpowJ+xpGjhbtuy8Q9O02ymq19uu6+94TRSff7zCnifyNlEw4mvPV1nbX7mZvzLAtzypgG2Bqyb0Bb8V1zhcZdMugvpSCOFmjsMCThAVjBVhpryHhCVhStgSxoQ1YU7Ysw6gad57DF3XimXP/ZH7oxyA+MbRGrt379sZwbFLNicqkKm3Mu36HrgVBkLTIKijYuHnrYGRGn2r41qtgTBadGSpXGHxtjJEQBgRVoQZYUdDQ1gSpoQtYUxYE+b0fU0qBHhdzXaRTmoamROPHapituBhoFtjtnLwjMUyhtjMjWvky9N8m4eID9LH5HSGVS2iVpzn+ELDb64xrRe9l7iWIrFIv9Q1+VVbQAI3c2xaHYQRYUWYEXaEIWFJmBK2hDFhTZgT9pphxPfoQmwulGxv7xZDa4sLfPNojdO4iI2cvGz7bPDGtXGp/S5De2/QeusHa+sQsKslDGy9F1vueyfsKukrdLaxr/Q3wUJKvC4Ea/OUbtfq0DUhvyPk9zX/Xur+nNrWdP36fQDbLsNxKTEHrZ/hJoxRawuBorYeY0cYUp8JU8KWMCasCXPC3nBd+wHTMHTHdZzX3xrRiXKGJxz0ZGQ2ylMv1RD34/d4ldhbS9neQm57joVkxwA6BreS1zrIPZTRRsEuacel1Ck6HDbFXAaFvruwj67QoWlkFAGabkhi0TQmBrp2g0dQXcDP3XMdC53tG9jRVCpNQWh17T/01SW25pssr3E8JiJwZsTGzrUxxpIwJWxff2sE3zhSdTWh6ZZjP2BoEFst1wPl8N26wcBnv17hZI5NAybbkhTVa0veCAHcAPgtgOe/+YSLSKIN55/7K6IExJIyUGU5HmyrxoCYwobmWkhoNlIRirc73JvOhJzhXtOt5sr0e8DxNORrGiquDgcmKjDgaSZM04Spa8wlJDF4kvV7LnTdxDt+4C8wOv48/vZrP4NYtAOuysUI6ZHLGxHpU7ieRpp/rugxhpsGDIzO1CidDO95c4yxJswJe0PoYle16mHnOl2Q5+vIeYszedb16Rzho+SElmbskh9g6U28AvDhcKmvAkCLJWHZLgrFMuBUkdJr6DItdKZcdCU1tKcj6MikkU7HkGpL82/bu9p9P4BqMkEll52HbdmoVqqYny9gPl9Bdr6M2aKDmaJAziKHiglbI9OQDp3FBdlVtlPDkwd+C4XSJAyd1Cq3DngT8kwzuLlEQJgRdmdHHY4cPntKYvvvjTg2rNLF8UsuolGxy9DgDVYtYPc6U8zMu+xR6kwJViTGZhwmhusjAO8mzHofeE0qpMWKBeFUkEAZq2IWBtsF+jujWNXfh+7eTqQ7OhBPJqEzFUt3ML1aldICqvYArBpaDY3UaNIJdB2ObaNarqAwN4fZ6RmMj2dxdbqE0bkSpoo6CrUYynoc0UgEETOKk2f/GhCUtZvw3cGNzyK5xatDBHR7wo4wvGe7yZgStoQxYf3C2QriUQwagBiEcLFljS6uZl1OQVrbq3PaFkWbbo7Xbxngh/4gmUze50K5Ct0uosusYk2ng3X9MaxfuwZ9g/0MumYYcKwaasU8CtNjcGoVSpjkgy+5iM3nKZmtERFo0GmWxxLo6O5Ez+AgttzioZSfx/T4BIYvTeDSWAGXsiVMlyOYFwkk4hmYOrmdZdxAXnORB/ZuPhGQGCA8CUtKNTtx2QZhTFizHxzaoOH6kQvK2z8+bHP+Xl+njum8TDtSbvmlt4Xf5gEnuamsCXW+yWxrlpEKJwKe+pEvV6FZRfTHK9jYB2wZasPaTUPoXtUPwzBRLeaRnxxl64DAFqzE6dB1nfIiILSIf6vFPASe/4ZS2Dx4ThXVXAnluUkWGZoZQ6ytHUObN2Noy2bsnp7BlfPDOHNxGuemshgtFFHSkojH4zA1AZuetwUhBCZn87kVJgK6J2FIWBKmL5y3OS1/51qp6BL2hut6IhkDJxhQCjdpu1HDg2UpU2a5orzpy4LMtTIcuwYjGg9842F5L5p+FrB7ypbVNZSrFmqVAlbFyti6Gtg81IZN29ajs38Vu1sLU+O+L8Bj7Z2UNQKbL8OmobqufNcg/kPNc0VACBo9OokDw5BD4JJpZaE0M47i9Dj0aBzpngHcuu9ObNg6iwtnLuDshRmcmcziUq6ESiSFZDzGCqKiA0UEDYR+XSJhGc0jLAlTackQxndvIxHPXk5hKB8y5fVRWNHQKHVbw6kR+zpy+Bu/TbOGHDUDW/dh+/6fxHNf/BjKual6gkRTDpwETL7npXEAcvkCUqKAW/tc3LIhjS07NqBr1SpY1QrmRi/CqRahGyYisaj0A/A1Rf29tOHkvFeEFbjyGptKFFFAMXMkTkCckIlLg2EYzB3Iypi7chbCiCDZ2Y9b79mLDVtnsPnUebx8ZgbHrmYxnY8jnkiz5UDhZXX/MCEsXy9YuolI3yQMKRN722qDsSWMCWtaokcWHvMColCS86QrUaO8/TKnbr/iPVp0LNQ4UcRBItOHvo13wIwlUZq/CiHMBcwsfC9aOVSxHFSK89iUqeLWNSZ27VyHNVu3waqUkR25AKdWgmFGEI0nAtufD80/gnNa8JnqIwPNYIvG7ur+APhQkDOFvhvY/8QFiHuRCUUOI9I1HBfF6Ssozl5ForMPt92/DwNDl7DmpXN46VIJx6drqEYySMWjcB3KcZDPuoAI/CFcaU5A9yIsCVNqhDFhHWRph79cp/x6/tnSWusuk+MlEkvhwuGvYvjFr8O1LehmjAdULKbh6xpypQoi1jz29ju4Y2sbdty2A7FUBnPjw7CL8zAiEURjdeDJKqAO06v8W5eAE/t1KFHV5r6Qckh95TBtc5qW56FSnGPAXcfxiclg+x7CkOddyiHwF24SmPwcGnQ9zuAWp0ZQzk4h0z+Efa/vRt+xE+g8PokXRmeRzaXRlk5CY/2iBRGEx2PJnGBpIKlUBv8xG1oDAdysRoMoATB9l2q91dmyBJNYfpeRx+0bBO7YPYiNt9yCcm4es5dOMnFE4gnpmWNTTc5wBp48dpyK7MBllywRXwJtPUNI921CumsQbT1rYUaiiKU6oUeiTQTgopSbhmvVMDd1GaXsGOavXkRhZpQJg2a7oUcYPNIHPI3X5DE3oGcjQtBicbYA5q+cQTTTjW1796K96xw6XjiPw5dyGM5ZSKQy7EhiTiJWQhxcf/iJmtGs46n3CwIl1+zE4k0+CJE8edYl+GEtn40RfhWYyc5jQ6qEfZsiuP3OLegdWoe5sUuwinMwSYH0Z7vU7huB99wanGoNZiKNzrW7sWrrPegd2o5osh12pYBKcRaF6SsoVUsYmb4Mq5yX5h4/Aq+jQKZvI5t+HX1D6Ft/C6KpTli1Mmf1nD74OEpT52EI4hDSC0jrI106qB8kHkihEgb7EGqFWcyUCuhZuxn7OzrQ9txLOHi2hKMTNtKZTkQMqRdwIClMh9dlHVwbnTCmzedvkAMsp3uLs31a2FgqzmNLpoT7Nkdx5z07keoZwPT54xBCzmTm8gQ2z3qa/cR6dU69ci0Lyc5BrL319Vi1Yz/MSAT5iYsYPf4E5sfOoDA7wsqoCrSQpdBKwZk8dzCI9ZKoSrT3IdO/CR1DuyG6d0PMjUN3CxBCZ3HAIoAW4bBL2JX6hk8IkUgMtmNj5vzLaB/airv270U8ehiayOPkTBZIdHBqPWX3XosT4CZzARJuIRIJRd68pZiBrzz7W5l6Sh9TGnuxMI9t7SXcuTGOe167l287ffYoA6nrUcnydQk+EYFOAHoOrEoemf712HLv29Gz8XZYhVmMvfx1TJw5gNL8JN9ENyLQzQhiiXTgj3hFnuZKtl6eG0dhehgjL/0Tc4aoZsAThoxGMtch4CUBuKxoEhFItzIRgQEDWkzD/PApRDv6sec190Izn0f82AyOTmZhxdph+pyg2UxUJuINi4IA36Z8Qv/9DXCApYOPRWY+DRSx/S2ZMoN/7xvv44HNXjoBMxqD7rN5mu3qlcB3akVEk23Y8sCPY92eN6MwdRHHvvoHmB09AdeuwozEEUu2SROQ7yUHSN7bH6xW4+X5VgI5nujeRhymF/f9AORJJNavSSWOIotCEgCLEBYHvvNCkCig5H0yrzyYiSSqcxOsR9yx/wHAewo1dwaHRrNoa++AQfpEk2IYDNJNsAxedSWwFTEQmNm5eaxPl3HflijPfJrdsxeOIZIgli9nvB6Ar7MOYFdz6NuyD7sf+gA0z8apbzyKq6ef4c9ZT4jF/eCO4ubsFfBnf7gbrQLCanZIH4CcOH7Uj2Y8Ac6zlYDXfNbvK4L+zGcuwLdV+QOSWEQ8geL0CF9+z2v2wXWegu3m8eLVLDIdnQH4wasSmkxgSyGC6xMF10kAy2T9TeepnMxcvoi+aAn3bopg7z07+ZKzl05I8InNBzNf45kDT5py21//M9hw91tx+fBXMHzoy7BrJeYGRBwSeGLPddCD/IAA/GuIAa/uCaT3knuG8gCI1WuSCBTwxAV49rNhLWc+35stA8UJZKpONJ5EaXqU1wns3nsbLOsIKrU8Ts3l0NmegdNso5H5ygS8iOvyO80BFM1JD5rUyCXBNnr5AucH3VATKFZqiDh53L5ew+13bkaSFL6zLyISi/HMbwaf2DqBfPsPfQSZnjV48W8/gemLRxBNppnVM/CUFkhcI+QU4tmvXMELvIELB1UFg+SLBF4SgiICiqFI0BURQL3yQbOdlrT4wHOjsfHfk3IYj6M8exVmfDNuvec25ArPIXuyjKmCifZ0kmv/EAHb1Qp61t/O1ktuahi6EZX3vuY8Xz4XYDMw/PPFjsZv1RvZs6Ro8dp2i1KQVVaNP5ghuU/gUCICefj2rfZwx+4B9A5twPT5Y6zwKbbP4JPbleS9XUaqewh3vO2jEFYOB/7kI6iVc4i3dfoZQFIhCwOvPIIS6Don8E8sOkSeYrQsAlQYXIHvH64kAgKdHUOk8PFsp6HXmDj8kQmtvPMtIGYSRAQJ5MbOoWv9Tuy5cwuyhRN44lwBxYqJRNRkpVAzI5i7eg6e53D8RImn5eoD18JymWbgwtvSLKqV5/D6n/0Mxs49h9HnHoeImMjlR6QHreHntLRZQ3Y+h21dNu7ckmEnD9n5JDdJuSNZr4dmvmOV0bFqI+758Y9h6uwBHH/8/0A3Tdbo5ayXfgFi/w2u4DDoAQcIEUGIEwRNcS42zP1TyusX5gI0+/3UPXp+dgYp4En+03nKtWkgAnIBS8Jmvwdcdkhlr5xFz4aduGP3HOZKIzgwkkPUlIRNHaTnl31lrWOJs3vpsYKFZmDYVAiOMPZNvMBzYZhxHP3HT6FSzEIIhz1p0g3rU6xPssT6ycXbbpSxZ8jE9tu2s4ePnDyRWJw5ZgPbt6o88/f9xMcwceppHHv8EUTjtNJWchfmFMrPH3IDh8FXukAgjsKzv1Wgw1PzTIIsCPiAA1Bgww8T8/fke+UM0jhpgqDlDEHpIhaNnIB1AiYwylDV4Do1ngDrtm/DrVNzGJsv4CJ5QjNpKQo49cx3VAW6yVK4QOgbLRJGw+dv2BFE7t2py8egE9tnZz5l1foiIOTmpdh4rVzAXWs87NyxGrF0ht27ZlTa+cqzR0RACh/J/Dt/5KOYPHNAgp9IM3fgkC/pGiGvIBNAEPTx2X6gCCplVM16JRqan6TugWGw1UxHY/4fLaGqy39Zs4fw5dxjVgjlCa6nFAy3BJ65gKfB4yirByMSRa2QhZ1ux7bdWzAy+SLGTpdQqkYRj0hRsMA0XOF2QyJAnvZgRhLB5+HsfDXGZM/PzucxlLaxe0Maq7dsR258OJjx0rkj5T6BSk6UO3/4Iyzzjz/+KM98Cb4klADwsAhQHCDMCUIxhmYlsJkCRKAA+qnlDVZAkxjwJ5Bi/VLxkwRBDiHOXGIuIAFX5RvpLXFNJiL+w+UJkJ8cQc/GXdi97Souz4zhyGQRsUj7gqFWXkIlYtxF6xwsXRlcQADXRWyqIy3uSeNctWzobgXb+wQ2b1/PCSJWad4P7AgI371Lrl27WsCON7wHbT1r8Mznfom9eJpB0T1/FVAoDtDA9vlcSOljq6QOvhIFdQu7sbNkbtWVNd91tEAHkO8l6BJszdf6mcnzDSFFgq8WqoGh32nMKnziolUHJEI8HcKzkJ8aw9qtm7Ht4hQuzdVQLFc5hKziBWG9pFqj5BcdpplYHkwtzlHiy4IAUPgHyz24Aoc/2KzwaBrypTJWpx1sWpNG18AAClOjHNJlzd2fwaz01Uro33IP1t/9Vrz82P+GVaHQb1RKlhDoaiGHJAifg/hcIVjoQUQVcIvG3zVcSwsf8vfqN1K8yGsooqJG0TxpedR/p74T9MHvV/De526i6TzRDD1jZW6aJ8Smjf3Y0OmiWimFREh4jF08+LrfwZ23vheWVfKDbNdeZdSMZ/j9EkWAtzQvn+ehUMkiGknC9EO/NPsjbgWbewQ2bqPZX4FTKyMajwchXSn3Hc7zJw/fyPNfwdTFFwJTryECqIAJRILPCZTjJ5j19eygQBY0cEZVrjZs+/sPEizokMWu+J3hZylR3kDVlmyc5j7lTsi55MND3EA5lMhklGTD3/cJRvoThK9PaPA0WV+xODuJoc0bsPn8VVyYtRq4gFQISTHUsar3Fl9fv/Fs3aZgUGgkGqyAwOXjj1GjZiJtYQcRI4r/9O4v4m++9bu4OHoEyXga8/kiBhI2tgxl0NXfz2lcBuXs+endckmWDrtWwI7XvQsabFw49GVW+hT4jbNeEozSB4IkEOYi9b+lCAhnBvnEwaCGLAWEnUPyseRKIqoP4KJas1GtOShXbV4nYNsuhvpTfoEdEgGA64t5RUCSBKSslxREUUi5xJyTbcibyGLF7yNZSWYElflpJDu6sWVTP06OXsYLkyUmgLr2TgRj48++9HaOTbAI8DOdX9EKCN7jRq0ArknLy6zrzh4/Aua5OHvlEMqVnATVcaA5VazvAIY2DMmyJtUSognK5vFlP1XS8izEOwbRveV+nPvnz3Owx0xmgshawIYVuw1Yb8gHoAku4yKzmeoiSD0/gUmWCL3SQhLLonpBDs9m+l25QjPOQqFkoViqIV+UR8k/V6pYqFQdWJaD3/uVh7C+P8qfsflKRKCw5pnu90FTugT1j+S9BJ31AZrRdNB3mIJc2HBRyc9hcON6rDs+inOzdE9aqKP7KVxkdnI9D7KZr8GYmybsNdoSCKDxYo5Tg2HEYNsVmL4HUJIFLdaw8cVvfByJaBrRSAz5UgVtEQvr+uPoXtXH2bsk6+uzX4JJhS0rqe149h++AHP6OZhx5egJyd+QmRckhvisnh0sHvDf/vA5DI+RM4UYmzLj5Cs5bNRB2UJUmdvltYIhh4+fKKc4h7qPikrSSqBSuYp/fGYMv/RTt6BUmuF7E9uXJr/vnPLXBbHaRzmFPMvrvgk2BYPyNL7X0pVcoJSdQtfarVi/phO9I5O4WKQFHGm2jAJfQFAV/sbbkqMM5OItVfK479a349FffharujehZlUafOr0yJlUD6dOUatUK+hLelg31M0ePErdptewuaZRpCTaCS/aCTF9BEI3feXQX/oVKG6Ndj8Pb4PZBxRLFnL5GnJFeRTKNINtnuU1yw00asPQEY8aSCWiaEtGkUrQsukIMumoPFJRpBMR/g4t9CBZa1kWCoUyA/G3Xz2Ew6dmkUzSBKjnJTKRNnsmGxTWxs/CYo2VQ12H59R45dKadQNY3S7g2VXmWk02ixrwG24tU8JaHn4mzWxuHCcvHkK5RpkxMs0r1CU4tCBDUKUqF7pnYU2Hht6BPlSLBd9335i9qwkbdttmGNUJGChDaFI8SO5QZ/31BFDf7++fD1y8bEZS2jbtriHZrG07nJUjxYDvxSMnTmDbe9zndEoqpKrVahabpNGYiUTERCwWQSoZQzIRQzodZ12jpmcQSxkoladZHJL4Yx2DZQHNbuq/DOywwse5AyEnFccFfA7GokBa0zTG5VwW7T3dWNMTQ3KsgnLNQiIWkRHHcILnQpJoOuN7Mq9h4S1BBEjGQ4MXiyRw7MJTeOH0NxCPxmGQCAiletWDPgKlWg1tEQf9XXGkOztRmBxlNy5j5Stj/HUjDi/SDjP/slxS3RDUaUr3bj4XDvw0eTyJzXd2pJDOyLz8SMRANGIiGjURj0UQj5tIJmNMNF/+++dQrdb4fblcw89/6Ptx591bEHUdJBMRRCM6ExXl1esky0HKoYXsJCV5kCz2lU5fW+dn0Ii9+5ZD+BkU2ydFUekFHFeQxEAi0irl0dY7gP7eDHoTZVwq1pAkZXCF2H64LUsJpBkTMWkxZFK6QVXmQlOjh6nValid8rCqN8MPRcu1DNOoO20Cd62H2MzTMMgjQQEhNbubtfdmL1+Dx68x8UDXBfLFKj764R/BD771VnilkgSK9FYVlqNRNwSsuSK+9vXnUS6TaKAcPRd37lmPXWs1FCdmecidks3cpOa6/LnrWweszGl+QEjNZHb1y3UDlDTCuYJKB/BNVeab7BOS7mEWo0QMzAko1azKS9x7+7vQm5zAhVytXqtohVvrnMAFwaD6zaUrtFkmNTYaIMe20JMU6OrthF2rSsuBlmsplh0CkGYU2beB/d4Qxm1K7vATOhrq+/gcINwnwjceNzB26jSOvHSeZ364wAO96GR7l21Ylqx6Tp8T6z90+DyyowL5fJH/rkcK5Q8JjHWDaaTiprR02Pvn2/lMAJIgpbmnnsV/5Q8kQQS5KSw1pBggEULir1YqINPVgd6MDmPMRs22ESGFM2SyLyl3sBWmNxoMapnvF475Ow5imsMVRlLt7fwwrAT5Nrdi/3Vg64OhOENjKbfFonyh3zf1h0AiJe6bz13Gr/7O4+juSvPsbRwc8PUiEcphkHn+0aiBP3jkH+RALxKJIWXyD3/nHejuNJDPl/1++Cup/P7KJBFFwP57XywE4PvEwOsQfX2AA0qGDquYR6pvNTozUbRFSyhYNqJG01qG74acwGZOQA9s2Q4imov2dAzxVJIXU/KijfDM58I99Ys0x+8XcoEWs1/93aojfouYOmv0NFsXEADkrGk+H48Tp1pc5BIBtHX1QWjZYPY6vs9CKnq+squU3pAICIhFiQN/TUT9N9LBZdcqLDo7MkkkjCLmqnK1kopXeN9JAgh7VNX7uiIomKW2RTx0tMXZ60cPY9ASbfmFICwbgByEbUPnlJ0vv9rI7tVAsm6wSGzfP12zHcwXaohEKi0JAAKIRX3A/VYqVa8pc4kAqJKIiIXzDRTH8sFV4Psj1EC0AXH7HWh4RqlXkB5AS9TaO9Joi07ictGqJ6ouC6llmIGt3iszomnMgnPN1EhDTCZROgqkUnIdICmMghM5wvGxRtkYPtcwpUMZPUrXCxb8+kPdarYSSycfwGvvGsJnfv8nkcy0+wUifD89m7U6SqUKPvF7X0KxVGH/QLlSw4f+/UPYsXsdrFJFci4svPbaNV0oTc5xLEM5dWROqZzNip37XqHG2a9YfSDmwlOoPj6ubSOejHF1L3Y3hZ4xjFPzuXB7JXxXPi2ccgNtG0kTSLWlaKshWcFL+A4gNdPDD9+QyBkahIbUbj4TZjUNyR4sc0ONk1AcF2tWZTDYE4WeTNTzrtUImDqseRP/w/D98pR2brt4zb3bsW13EqAVPLx8LKQMux5KpRpyM5fgsAIo1/kpxixjTmrmyz4T6AHXDHGzOucI6UbKl0B9qVWQTKeRitI52pDT9YNJTWN+AzKhBQGssLlxHUpLWCTIv/2zIe2zYb7whFooBhgvTcNj3zyFE+dmEIvKtf3qipom2Jzj6J6vBJK/4At/+RRWfV2gUlaezrpbmX754P3r0NmRDN/cn/B1HSCsADZytWW4767B8q8Pc2+pS8Oao4FL6wE9J8lZAw5X6Mp0tqMWFHCsR+PqszpkCoUuGxKLi2SZqJeQntCiEaB6TMezR8fw+S8dY6WUAkIN9xMCqYQpl5jT0nHTwJcfO8S7d6kiFcHwkdlkGHjooX2IRMqsKywVCfmsymkW2EALnFtKdPAC03IBifYedGciiBkWapYts4aDRSuNpmDL1irCG3q/MiIgNKDKxarStJfKAeozvq4khc+HiaZ5Ml0TAw9IxE10ZOLIpCOy7hEnd9YVwkbl0GNPYZhIKBhEJzgJ1qCs5BQEKqG++6oerxNUaVuKmP3ehaVbE9Ev2njJmSJyf53CtcbwOrjCDRMA+cHD6Y/fkcYFqPxgDzX/Rc5qyQkIZKr/T1FAsvsTtIkD/K+HHT1hEeQ3UhS9YDUwJYK60qv4L6C1tAJaHa0aDUipMotYNAnDX7zwnSIDBtmWqdQKRNLqgwWfNJMNHdn5PD74vofw7p98AKXsPEc5IyYFkfwQrW/mkV7AsYFKDT/7i3+Mq5Pz8nrf4daMV/i1+T2ugeUNWQE0uJQBRNUyP/zOv8FfP/HfcWH0CBPCK2xVe1MaYW45LspV6ZZVTjxS+ho0f3YRu0gm48iYBdSq42hvS+DPv3Ic3zxwiUPClOSxeV0Xfu7de+HUHDi0kW+LekL/Utp1OoLkoJIcPXP5IIqVHM+kxjSxuhxficag+ra2zLVT1plMGyPgKP+QHEXSxteQlBsbLYCOxIFnyeweEv8vHBvHt54dRkd7HHPZIrRYGxId/ZgeuQDLbmFdBIkZ/t9+ylbDUvwVEYrKmmg9HivR6olqwZWXsxGTjb98/LcxNTsMU6fkCMqG87jgcrbkIjc3DyMqnUH8j/cbqK+0VStd6otWwudU/n3IGllkGCgjeD5XRbliy/o75NOPULiXCKBetbOZOHVd47SwbL6KjkyMXcbJhIH1a3qCZVzXouEl6bfBeoMwgdRXF9XTzdViVP/5XRdmLIVKgXZptVC2/I2s1Pj7r96yS8k34nztjKBrPqA0aTKpbhhaPdImU6B13rqM3KXMGZbZ6mZNXX6rGdYwqMzSaeNqgcnZItv0MjzrIh6X2T1OjUrDt55Chq5haraI4ZF5fs8uXsfF6sFOudffteyr8GfBjFeg1EG+3sYKJ9crlvmLNFdJB2lcwbyUC1374xteeM51+JvvQtUpXYFaRe7OJRM/65k4dcpVFF2fIWpgG8Y+tGYvGHN/BFg6C4Hh0Rxr+bwc33HR3p5kmU6pXEQUBDBnDAWrjxyOFh56cYyJgPL9KOZPWT/337MVwq74gSIpYui36gibWwHIDcDUR6TOxRoJRD1rw7kwkRM4holapcxjuZR0gOshtyVnBLW8Wyv2yNm+BubLNeTmixwG5sULLdl4nT0G6Uv8PWX3+vWFuSZ7o0eW7i3r9FH00cXZ4VlOBKEPSLav6u9EIqqjWiJPn4Xp2RIrqFMzlNtXgRaLYHakzAogRQwVkGbExGNfex4P3NaODavTMGsu8oUKpqZzTCSmIbOdKYar7l8nAvlfw2OGwK2LuxBBtBgSNQ6GGUUxX0S26MARtP+PJISVtLSWEAxa3g3puzTjCjWB+QIlNNq8vIuSHan2blgW+q51fzeO+kwP5KFPZXUZKR1Lcu2mTKUyTKozVMK54TkGkhrN5I3r+2FqDubKFvbdvhrd/YNIpJIolyp44xtvw3yujI996p9x8cockgmqY0jJIDK759N/9HV8IZ3AnbtX4bV3rcGP/eBtaOtexSKNNmvu7GyDNTstp4bfZxkPCOkyKv8wpBUqLhgMlO8+CUrSqtxF8jNQsUtaVZUrIlf13Uqk4PqbdS7FBFwM05sSDAoYAqeN6ahWad/dKtfbpxKx1RzlXMnqnPWCC/Xp3ACwD7rcI1dtsSo5hNT+5Xsa9GTExHMvjmFiuiiB5DoEAru2rUatUmTr4J7bBvHQm7qBWASo2Pjmsxfx0T/8Fs5enEYqKTOY6Vq5bAGRmImujhRzlSefG8ZTzw1j945VeOgNGbzh7iEMDmZQnJvFtEWiz5/9iv3LHPNGfSv0rGF2T4tJGf8Q4QTvXTcoupHNFlCyZCazuBY3vk7f4MpFA30KoIE0DQPzBdqzzubNFjq6u1CZm/QtAQFPD2m+vnUgWbo/G5gtKNOqvipXjp8/6Pxs0hx84tnLQaCGZn8mk8QtOwchnDl0tCdQq7k4fOg0Dr00im88M4yT56dhRgzWEXiWFcrobE/iZ97zIJ741kt4+dgwohENmTba8tXDsVPjOHRkGP+7LYa7b1mFh/ZvxG07+uGQosu1hFUJwkbLJchE5q67TSKgcdaHLQDST6JtHaiWS5jNVTFXoawlSdzXxHvlcgL924R59bVxb/ibNWpomCy4yE7P8mYLnCDZNPMlm5RJlHVb2i+j0MApJOhUUJJq7XK3HLDJ9txLY8wBknHKUAZ77vbdtQ1t6Sj+/qvHcP7KPF4+PYVzw1nmSFSXL51OsDy1HRfzs3msXdOD//6J9+LWW3rwtgdW4anD4/jLvzuKE6dHuJhjitYOJGOsWzxxaAxPH72KTUPt+KX33YO+rhiqVbv+TP5S8bBSq55TEUNd6W1SAJWZTGVkEinMzcxiKmejVBNoj/t6SoO+ERp0ta9CeLNLhWlYeVqJYNBi+p/6kJwx5BqeKVVwdWIemynZ0qRq2baMsPkFFjxfkapzAlWCpXHmNxZrklxAEgu5om0mDJr5sZiJWs3Gg2/YA9SK+P3/+ywmZmtIxCglXEdHW4w7Tt/J5Soc+n372+7HL/zHt6ItUsGVI4fZJfzQPb3Yf+db8M3nRpgQTp0dRSyi8/oA8hcQW+7q7cPOu+7C+KmjIYL2x1dxg/CBFlzBf8+FpkJEQZOF9laYvDqDyTwtQ9dh0PKwplhHAw14HubyZPEIpOJyj4OltBWtPxY2jSjNaqYETMyUeJuVaLqD9+BRn8tZEnrocPkVHhB/RqjP1Dlmt5LdU0bv/bcP4mMf3o9EIsqK3dDqbrz2/u0w7Hn8x3ffhWRcsnr67Xy+hJmZPGvy3/99d+OPP/Nh/NZ/fTv04giunjvJaes0JNl52oxyDv9uXy8+9ZtvwX/+0IPo7+/CfL6MXK6Enu42fOzX3ona/ASsGu2xGAa8Xl5ePYfiDA1/hw65YEX+jsaIt5x3HUxOzuFqHjBNmU19rUYezT/4L/fhgz+6E4WyzG9YwZVByzMF6YGiEQPTBYErWYf32KFtVkozY0G9/eYZwgof58rXB0U0iYiARWpSTaBnzBWquH1rJz7+4f348Me/jh99+350ZTScOzqJ192zDv/47Yt48uAwVq9qx223bsRr7tuJ/fdtw9BAGuXZCYy8fIgBoU0nFEAyD0AgO1fke/zgfrIGBvCVJy7iz7/0PH75I+9AR8LBqRMXudgTyWzeRCKY3eGZLp9NqTYNxBwiCrWjPHHJZFcH8tlZjEyVMVsGYgmzbmW0GH4eC01gz/ZuPsdb1bRYFdQKZ2NlLYC6MkdaK1UKG5u3cPnyFO+xo0cSXL+/QQyocqsahVnrCyvq4iA8u2T6Fd1HplJLk5Nk+4aBJP7Xr7wZ2/bcholL5+XOYo6L9759N37oB+7DnXu3obcjCs0pYX56EpdfPsMd5iKUvvew7nyqezXpvrPZAq8Keueb1+DB+9dj9bo1uHTiZU54lUWjQ0ogyXq/1nCdCNwWBC/3DagTi9yPgJyz0UQKF05dxJWsi5qjod1f09By7LmfgGV7eOhnH+P7pRNGww4l12rXTQDX1AN8d0g8FsVUsYbLV4uYm57mPXbmR8/KKmA842lpVH0XDi6z5k9vrr7JXEAOKKmG0iFKq23kgMtV1S4nbORLFgZ748iPnWI2Si5oWvK9bjCD3ZkMqsUrGJ0ocB4fhYW54DQaYw3BEDdo8zIziGYVE4IhMHL6xRCbl8maBGAwm9Ws92c4cwYuKBUWZZIw5GfyPo5lIdbWxfrMpctTGMuRY0paKlyKflH5L1c1cZrC8nb64NjNQmSX07zWf1JN/UQ8gqKl4fy0i5ELl7kAtKBNFzhRNDQgzUfAHmlWNOkHIZ1AziK/YCOAatVBrVrzNWHJU8kEnJqYRiGXZ5nBxSm4vp/aUrZ+HXntOihhwDgAQ5YDbT2oaEaBH3qW4JoK3OBZlBVQ73v4mdV14plOTFwexqUpCxN5DynaeMrflLqVIzXYLXkpu7y0wLoxGtjgpG4+Asd2yyOYSYEzRKYzkTI4Mu+xGZafneF9dWjdmwJJscnw4NRnDRoGMTzAC1ipErS+QybMetUWMuRFo5mk7us1sGQFXIj41CwNAJP3aQatkWjDh8v3DPrjE12YuNWz0K5qVBSDHuHcmRFcmuVgADvVSnNT9eBUg8+AdgQrBc/uXQunMKYhrK/DCgglV7wCodHDEQWTG/7shIOLZy4inm4HNNPnAo0zTQ1G/b0awDonkN9t/Xf4ULJYzsT6bA84iNN4NIOiOEvjbFWzun7NgFjpOgEx17lIcC50f1mYIkTYTAAOUl39uDo8jHNjFVyZc5GkndA0HXd8/y8g3bWai3DWM6XJLHawemAvTINC7teXtNKyStiyjzDhhQ56MDKtSFM+N+Ph/PAsa7eJjj42n5hhqBnp77RRZ81yaxY50KGBXcBqFw60nKUh8dHweXg3MDc4Gq4bkudKoVN9Cq6nZjZ9HvRT3TssSvwtZtT1fELhv+l5ucayBTOR4TE7d3YEZ6Y81Fydl6iRj6N3wx4Y8TRc8n4FYy59n8XyDBw+X6/Q+EpHGOvr9AO0prQ6R5C1f4J1dKk4ZkoeTk+4uHDqHBIdXbwLJwWK6jPeXTBAblir9pdlB+C4TWAHxBPmAooIFAj1mdfMMdzwjPTLx4S5jxI1tDijUU8IcZfm+wdEogi6TkRyW3tFTA7a+tfg6sWLODtWweU5B+kklc+lEHUN//DJn8bMlZPQI3F/XYOvhAsNs3OX4LjWEtOMFzZjpU1AThWza6hyMSiq9SM3W4xGozg+UcXQ+SwGhy4h07sa86Pn5GbNXBdXpd+4EI4MlKmmy0IyHBWWkTK5mlbV2iEzSBXjoj7QQk1VikXm4qvVOf6yLRlGaGwh0ajMwCALodlTF9ZJAseVzEpuEEk+Z2lWWjkljTeeAi+dj3X087a3x09cwUtjLmqegU4qD+fXC44kaFlbazcw7VS+9ELSC9sK70QgWJlp616L2978H2DwHoFyEDLpJPI1wQ948th57nQk3QWLagf4M1/NLCfMjimd259BTlhuBwOsPvOLNwQzLDzLJDjq1WmhA7jqfJNokdcMzWKVYt50/+bv8Gz3++OEdBDFXeig8jXCiCLZ3omzx07i5Ss2RuZddLQlG7bYYiWvRfaAHz25IcRugADq3kHVBZp1VrWE1TsfwBve99+Q6loDx6rydKOiB5lkHOenbbw8XMWF4yfR1jfIe/xSgoUCMRggf+BZRi/QnBtZan1QCZzG34dfFSG1OpzQq7NApITZtdID6rK9oe+BpRESbQGRha7p2/3tqzdiYvgSjp2bw/EJizll1HcwBWPbLLhbtusjhEXKxbfQ7hZt9Q9JltFOoWcO/DUmzh1CduyMv1MoDRCQpN0yKjU8f8VCZ3Ia7Z3n0Lt2E2YuHOO9fmTRZVoHr/tuHyYrX1GjO5EbyN+dxC/CyJyfHUikd9RLrPOKGn/Bp2L7cmVR/X24KX9+fdCbQ7VSqaWTdbYftlya2b0kJAK/zsEkYdFlrHIJqYENXDL/yNGLeP4yJa8I9HVRHCAckZX9q+cXNLyEer/wbPDDMJ5Y0aVhC7kALWS2rQomh2kXEAKfY7v8CT1XR1sKE7NZHLzsIJO8gAc6OpBZs0XuthmPSznOe+yqWniq3r7/PiT3Oa3Cr7PHMl9V3gzWIaqFmYoIwmsJF3Otegt1gebIXhDebXRmheW+5BS+qAhzIwK/UkasaxXvk3DwwDM4PGwxZ+zM0E5n9W3kGhesBftHtcDgJqSEhf/2lkgEwTsOZybqu3H7RgoHLXQdnW1pXJjO4YVhgbaDL+OuB/Yi1t6L6twkF0zm0FbzA7LZoypskxboV9z0q294YSLgV6klq5W7gc+soXJ4Ywv87Q05fM3JK35GT9j50+AzCIuLJj3GV/pEJIFEphMnDx/FCxdKeGnMQioRRzRGip/sA0cmmmZ78+tSWis8b1p9gLBFIBOemiwE3zlED5q0EnhxtIRUtMw7atKu27Q3TnlmBJF4UhIB/Y7z82mm++zfV/cZfMUN/FoMwdZtQfFofxPowBrwexS8b2zBrJcvPujyg4D9h2P9DR6+ukMobBoqts8zv1qBHk2iY+1mnHv+IJ4/MYODwzY8mEinkvxbvyct3bYL240vvFkhAmgRLm6yTKRclieJyttSSczaNv75goyna8Zh7Nn/Gv5ueWYUZjwR0n5VNWZVD1BV3farcHOhJVV7yK/D17yiuL5cd9Fh80KdDczABl0glJ8QMv8kUYTZ/EK2TzNfi6bQtXEHzr1wGM+8OIlvnbMxXwF6u9pC2b5+1lC4T4HaIvcZkDl0N6b9q7biFUKaLdLw30oUSH3AQ0cmjelsDodHbCTMWXjeU7y9KsXEK9mrUhwwyHI1rsoSkjOfiECGiGVhBllBXFboDFUk9RXAek0e/qv15PHq8l8pfsrrVhcHjRG9Bu+gzw2UmamCRSTzie13Dm3CuSOH8ezzl3DoiodsCejtzNTT5luwbGp0bQpN12yqVl5FxExAo3K810jVu8Fy8S2CQMtoQfVQH/0G0eCPvVQOBbrb2zCdncfTlxzUnDl47lPYtfdWRBKbkBs7z1uqSPQdeFwUWloFqvK2lPsUIqY6hBRKpjIqodIzwa6h9fj4K+kAnhqCpoUsMtalREFz8CrsJq47gqyyVPhI5p89fBAHjk7i0BUXl+c89HS0sU5UN/layH0PXMs4V8hh3er7cfft78E/fPPXUChOssh8RSJYEAxqPE/LZ2/KytdmD2EjEYQWVAigu4OIIIcnztVguQVY1lHccvdt6Fi3A/Mj53jjSNpVQ2MTigZeC818WX6V/AyURqU2ZAiDHyxUDcqsLebK9oLO162ARbyAobQvFdxhe9+f9ZSTQMUyydSj3c9PHj6C50/O4FtnbWTLBL6soMom3yLgc5az42LP9h48c2QeiUQfhgbuQsSUKWMalda9QZSWXCz6hnSClnLBFwi+tt7V0YbZuRyevlBDxfJ4R809d2xB9/rtmB+/jFoxCyMSg07g03I0KjxJFbp8zV8pgHLTJx/wYPMIxfUbq480tzobDtvfjbmIDZZASzPQk5q+EUHn+p0o5+Zw8MDTeOF8EQcv25grAz2dGS4KHRS0CNv5TbOfFqt869AV6HoCJ89+GWcu/CMcp+p7WV8ZmcVwvClWQOPl/YUcC876730iqHMCDZ3tbcjlCzhwqYrZkoe54kns2ZXFuu3bYafaUZy6wg4iyjDmcrXsFpAVxV1lBvqFl/ngaluqFmHd+bNY3MQLjXzdD9PEBXwiaEjo8K0E8uxRxhH59hPtnZgcvoijRy/g+Us2m3pUPamnM8Xgq5kvbxN+3/iGQeJFoWQAUcVwWXJ3KeAvpQUE4IvkYIBurDaxGuEQEagHCovfBk4g18Jn2tpglko4NVHiJeZzpXHsnprH9t1b0LVhFwrT47y1Cpl+tMGCIgSuC7Bg88hwEarw1jCvwAG84EQLH4CKUEq5Ldl9jeP5ZqIN7f1DHNg5cfB5vHx2DocuO7gwbXPdoY50Sm4uGSr422rmt9ID1BlVtWw5TW1NL5+98ddMADSYup9YSK1S85CILm1F6iu35XACqWQlEgmYpoHp+QK+ecbC2HwRo5Mv8r56Q1s2obOjG6XZKVRyM3x1WntIEUNOFw9VGK/XElY9WaII8Op1+etp3SFxQN/haqFUxdvlWH7bQD9/f+TsWRw/fhnHRi0cH3cwW6KSuUnE4zKUW5+5SwO/Lk6v7cFcrBGGhCVhSo0wJqxV+hgt4kG+7GI252BNL1W/pgUGLnraddgXlFzFyiqFPidAK8XQzyGg2d3d2Y58oYjDV6q4Mqfhyuw4tl6cwqaNfVizaQM6O3p4j53y3DTsWpmTPYm98r5Cct24ilD7OQpqTK8tA7xAaQ4VrPBBJxOV8xigcQJnLNPJPxi/NMzJHGdHK3h53MWVOUo+JZaf5pRzFhnBWDQ6epYO/vKaLJbpMZaEKb0njAlrwpywpy19vVzJFXRidZdcfVK1XMSjwRRYIZ/DK0StQyYiNbKjifgy6RRiURPZfAnfvlDDhVkXmydGsOn8BDZv6sPAhg3oHNoMq1pGJZflzRaozq7chtYnBrmbk9QJeGQWeSCv3kPF8knmBkms5OKOJZHs7EAkmYRtObjqA09pXGenXAxnHVQscBIMzXp6qCCjN3DsLC7z662hCsEyxzr0M1qsawDlqjRNCWPCulh20ZbQPN7BgdjE1VkHa/pMRCMCo9M29u2IyYUaK+ZzamEZLNAJVNJGfekXjVUkEkVXZwTlchmXsxWMzrk4O+3h1NgI1p4Yw7rVHbzHTqa7m1PPHavGJeprpTwsq8JL06X8lHfiJJRW4+U6oZxJygLWoRkRRNraEUmkOauZlLxCNosLZy7g0vA0Lk1aGJ7zMDzr8CpeyuPrpm1l2L5vrJumTMumIWgxLCtjljM5a0BPRseBExXGljAmrP1y+IL2cBl1PQyeHK56b7k7KZIxDRNzDqKmBnrv6zor1NQ26Autwvo5Oeto8BXJqI0TE8kkYvEYyuUKE8LlWRc9kxoGR6ax+tQM1nRH0dfbxjttZDo7kOpdzUAQsMS2adNKuqJVLkqAEeoDrWqOJzmDWDNNtjS43IxHm16X5UJNWqs3mcXIVAUjWRdjOQ9jOdqXSPAaiJ50DAZp+Jw65j+V74OWhaobn3dxtr8yjbAjDAlLwpTeD3TpeOy5olxdJzBqeI43Go1og0fPVbx3v7lNrOkxcHbMQqHsgt+PWIhFV0YPkM2f3UopUxdW2iknksZYs1Zb0HJolFmx3LgqmUggHovxtjTZchWTeQvHJwQ6rzjoT5fRm5pET5uBrnQE7R0JZNrTSCTjSJAWTkpRpifgMkETAuVCES4VgZjPo5gvcXEGWgySzVV5le5U3sPVvIfpoouSRcqUjkQ8gVg0KglNRQlD13QtC65rQ4/E6ublqwA+PV6l6mHzapOxnMk52Dxgojujg7CORjRB2BsucCxqirvOjloeLXrYuzWGYxdruHDVwrY1ERy/VEM8tpIEwN1TUjb0yHKW0ED98H/+azz1px/F6OnnEI2nmY13dqxHIt6JkbFDMM04P2E0FkMsRnsY0gaLNUwVLVzNO7wPYSLioDNuIWEWkYlNoS2uIUXuc3I/t9HeRI0LLWjAsnmqAOJylbM5qnJWAYoW2HNXqNLGk3J/n1gkis5EBKa/BR6NTdipQ42LR9gWoh09MKJJFK5ehPALZIQoJCQiVtYbK/dK8BhDwrJa9Rhbwpiwjpq01so7ZgiB06QJEoUcPlfBvTvj+PMn8jh9pYbd69PIpFZaDARd5P8DkcALSTROKH3yC7+C7NXznE1EZhYt48oXJlAsTUOnJMiQuUZXoTWIqSSVhZMZtrSjFxVWHslRHUBHchXNYY2XfpCKyD2C0KSHlGoebH99icU2v9y8gQpeRGMG2iIms3hVG1i5hMNNiXn6Xa6Uxfe97TewaesD+MSv70XK6GjI6m0WfivZCDPCritj4IkXy8zFCVvCeDbvoquNPZGnDc9zniInFhXPevxQEb/5nm6s7zdxfqyG6Xkb24ciOHSqglQ8tGERbgY38I1ADxg9/azcNVwzgk9cpyargFFtYn/VETUFhFLySIYn4gYScSlOZDoWyWmZkkWBpPnawuKRnm8T09JxXmNPr8KvCubbj8ovwIWmw56zwIcQpira+yeC3PljmClKnWYhy1fPv7KN6JzY/t5tMcZwMmtj40AE9+yI4dc+O03mn+Z5rkPYG/F4/Ei5VDmbimnbnj5WdueLrvbg3gQ++aUqA//g3iQOny4rv+hNbHVmGIkmZTaRLBIUUhx5/bj8dkh3UC/Kagjr0kQUVOGbFgEvdag99aoAX4QFBkuxGp5BnnA8G4lYBt84/GesA8QjKcmNWpLeCjcOg3jYtS6Krx0qsl5CmM4XXRDGqZimOY57Np6IH9HOnTtXdT08QZUx5kqO+9Xnivih+1LobNNxecpCtuDgnh0J5Ipug1l4Mw+qh0/LPaUZqwpEscwKjuD7akliveiW/321fY2Uz1wE0j/C7+0W54LUcZ7tjX1T91Fp+vXPwv2S/eVSL2YcMdr7N9Svm3kQRoQVYUbYEYaEJWFK2BLGhDVhTtgzb9N1fNZxXDcd07Q/+8Y8OtM6HrorySz3W0dL2LOZ9tLVOLP31WyBihhe1CjndWiuhfiqIgYuXrm4D2M557wmQmu8qIK+sdh8uL9qxdGr1QgjwoowI+wIQ8KSMCVsCWPCmjCn7xMB6CMjI4cd130hFtXF1Vnb+ZN/yuH939/OigIphwdPVfDWe9MsV1rsoXRTm5pN/h9NxFCHIIwM7W4enp6BQ3PBrEVLkBeA3cTmw6Av/Mhb2O9XqRE2hBFhRZgRdoQhYUmYEraEMWFNmPt7Z0ozWwh8mlYiZRIa/uixOc7J/Pm3d/AzPXeyzCbF6/YkMF8grRyvegvYav1Eo0kldFStEvr7bsFP/+jfQqc6BP5iyhYXa320bGHAm0Bv8fvvBPDUCBPChjAirAgz6hJhSFgSpoStv9rs02ohHREAVW7SEonYn5FiYBi6VrM897f+ZBrv2N+G1+wmdRr4+2cL2DwYwcYBE4WSjCh9Z5oihCDLU85yisrpMczMnsNXv/FfYDtWsLv5jf1DSKVcjGDCfXr1G2FBmBA2hBFhRY2wIwwJS8KUsCWMCWuf+9tBfIwVAk38iuN6Ih3X3CdfLOGRr2Txu/+hF91tOmqWi794Yh77dsQx1Gswq2EiaGLJN7eFeHoTE5CmoYZqJYfhywd8Le0VNCbVWn4umrQ/X9NcIEbCDqVXZCcr1/xxZ/DLLmNC2BBGhBVhRtgRhoQlYUrYEsaEdT1Hut6IsTurVg3+P03TH/Zc1ylWXP2PfmkAXW06fuxjo6xQUJTw++5J48DxEs6PW8gkKQ7/qjxy0/P7erVolEfS9JOJoyt+T3z3NH5ODWzabVxlYt/OBL76bB7lKtU8FviLXx1kHeC9vztGMQBHaJruus4Xx8dH36GwputoTc+nua79c67rTgghtGhEuL/w6avs7/jtn+lBqerxDb7yTB5vvCOJ198mbUtaz/DqKYe0rqCG9swaDPTfBttWe/vVH4Jz9W6CifXd0misacxp7AkDwoIwIWwII8KKMCPsCEPCkjAlbEPr7Lg1Cy2fC6x6kxDG18mbXbE8PR4R4vO/PIgL4zX8yh9NkTxBxBT4/ntSXEr1757JI19y2fygdpO2ug8aSWZdM3nHMosJwM/7ehXNre9EU1k8aqxJ2yeFj2S+wuS339uDDasiePcnRlGueV7MFOQ/NTzPfvP4+Pjj4dlPrZXWwl/o7x98v6bpj1C5h6rl6bGIJr7w0QEe4/f+7jimc7Lq5z3b47hrexxHzlbwzPESgx+PalxXL1zTYKWb9AT6IoBXH1tcYftfWhMyuZljFJTUQe/v3ZnAns0xHDxZxrMnyUsLDnD90S+t4u+/6+NjqNRcCvhQ/NRwXecDV6+OPtoMPl9/kfv6nGD1I5qmvZ+IoFzz9ERUE//zg33YvjaCjzwyiW+/VOIbko7wutsSaE/pOHaxihOXq2ySEEVS1CksHlaaIIgQKBiUbO9DbnrE3138e7eJUPfJA121PJ7dFNjZMRTFrvVRzBUcPHG0xDKexvM1tyTwPz7Qi5PDNfzCpydQqrpePKLAdx8dHx/5QCvw+X6L9cP/gU1EIIT2fiE8x7JdUbU87ed+qBMfeGsH/t8TOfzPv57FzDztsScw1GtyyLE7QwmdNkcUL09aKFbk+jlqhu4TxAoRAu/mGYmja2ALrl48yvkC35OiQEjAKW+PGo0RJXDQmG5dEwnG9NDpCo8pKeQU6fuFH+nEO17Xhkf+LotP/u0sTTjXNDTP84TueQH4hg/+goG51nThNZtKHAihPUIBBs/z7GzBNfbfmsCvv7uHI2ePfmUWjz1X4GRDksd9HTq2DkVYFlEUkah4ao5i7R4msw5RKMfjV6pxAQq7xokk36vNpWzoqIbeDp31qp52g7knmXike52+XMNElma8x779t9ydwvt/oJMDPb/x+Sk29TpSmk1ZXlRZzPPcMNtfdDXpUlBQiuGDnqd9VtO0VRSczZdcETGF9r7v68C735xhdvSlb+fxtUMF7nC55iFmCqbc3nYdg90y37AjpcsMoxXei1EmZnwPznxqcl0MZ/BQAKda8zA6bWFyzuFZTyul4hHBE+rBvSn88GvSLHY///V5fOarWXbypBNUdJdMPXdcCPc94+PjX1uM7YfbUiHgC3V1rRkwTff3hBA/RjPfth2HMor7O03tXW9sY/8A6QHPHCvh6eMl9kdf8UWAVZOh3evYRe5fVXOZUXswIzInk9K479oWw307E7h3V4LlP9n7X2DfvuVyZq+h6/5i1b+wLO0XZ2aujC0FfCxzDgYXXLVq9Ts9z/uopmm7SFZVq46XL7tuJqmL+3YltIfuSuGOLTGYusDknI3xGRvDkxZGpywMT1gwjZVOMfveb4K2v7U9rO0zMdhjYm2viVVdxD0NWI6Hw2cq+MeDBTx9rOTOFx0vHde0aFQXXE7XdY8JIT4+Pj7y5/7llgQ+33e5/VTBI2BHpK8v9y4hvPdpQuwjJZAeoFCmNCzPofDjltVRcdummNi5Lir6Og3KQ2f5JZdGfW9r6yvf5GZXpEflSi4mZm0cv1T1KIHzzEjVm6VcR03oqThtXSeLbLied8DzxGcmJtq+AJyg3HelXi95el0vCg0UNjAwsM9x8FOaJu7VhNglhBBEtSTLaJEJW2aUixfT2IHBFsG/4d/YfG8qOXkKFelbp3lCKd2kOxE39TzPcz3vmOt6z+g6Pjc2NnYgdIUlz/pwuxEYlKkYNi/0gYGBuzxHPABNbBDC2yOAAUAMkoSifZxVBax/kwALB5PGhOr9U4a5XNHojXrAmOeJI3C9C0L3nhobGzsYAroVBstq/z8Khz06tKUBSAAAAABJRU5ErkJggg==";
  var ORDER = ['tanjin', 'slate2', 'scarletnight', 'mossnight', 'cangqing', 'nightviolet', 'olive',
    'rose', 'apricot', 'milktea', 'ricepaper', 'bamboo', 'sage', 'mist', 'cloud2', 'lavender', 'smokeviolet', 'lotus'];
  var LS_KEY = 'bx_doubao_skin_v1';
  var AV_USER_DEFAULT = 'data:image/png;base64,' + AV_USER_B64;
  var AV_ASST_DEFAULT = 'data:image/png;base64,' + AV_ASST_B64;
  var LEVELS = ['低', '中', '高', '极高', '最高'];

  function defaultCfg() {
    return {
      palette: 'tanjin', paper: true, glass: 'soft',
      lay: { sideW: 280, rowH: 32, colMax: 0 },
      av: { on: true, size: 28, rad: 16, user: '' },
      eff: { on: true, dust: true, mat: false, grad: 'auto' },
      typo: true,
      yj: { on: false }
    };
  }
  function loadCfg() {
    var d = defaultCfg();
    try {
      var o = JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {};
      if (o && PALETTES[o.palette]) d.palette = o.palette;
      if (typeof o.paper === 'boolean') d.paper = o.paper;
      if (typeof o.glass === 'string' && /^(off|soft|full)$/.test(o.glass)) d.glass = o.glass;
      else if (o.glass === true) d.glass = 'soft';
      else if (o.glass === false) d.glass = 'off';
      if (o.lay && typeof o.lay === 'object') {
        if (typeof o.lay.sideW === 'number' && o.lay.sideW >= 220 && o.lay.sideW <= 360) d.lay.sideW = o.lay.sideW;
        if (typeof o.lay.rowH === 'number' && o.lay.rowH >= 24 && o.lay.rowH <= 40) d.lay.rowH = o.lay.rowH;
        if (typeof o.lay.colMax === 'number' && (o.lay.colMax === 0 || (o.lay.colMax >= 680 && o.lay.colMax <= 1400))) d.lay.colMax = o.lay.colMax;
      }
      if (o.av && typeof o.av === 'object') {
        if (typeof o.av.on === 'boolean') d.av.on = o.av.on;
        if (typeof o.av.size === 'number' && o.av.size >= 18 && o.av.size <= 56) d.av.size = o.av.size;
        if (typeof o.av.rad === 'number' && o.av.rad >= 0 && o.av.rad <= 50) d.av.rad = o.av.rad;
        if (typeof o.av.user === 'string' && o.av.user.indexOf('data:image/') === 0) d.av.user = o.av.user;
      }
      if (o.eff && typeof o.eff === 'object') {
        if (typeof o.eff.on === 'boolean') d.eff.on = o.eff.on;
        if (typeof o.eff.dust === 'boolean') d.eff.dust = o.eff.dust;
        if (typeof o.eff.mat === 'boolean') d.eff.mat = o.eff.mat;
        if (typeof o.eff.grad === 'string' && (o.eff.grad === 'auto' || GRADIENTS[o.eff.grad])) d.eff.grad = o.eff.grad;
      }
      if (typeof o.typo === 'boolean') d.typo = o.typo;
      if (o.yj && typeof o.yj === 'object' && typeof o.yj.on === 'boolean') d.yj.on = o.yj.on;
    } catch (e) { }
    return d;
  }
  function saveCfg() { try { localStorage.setItem(LS_KEY, JSON.stringify(cfg)); } catch (e) { } }
  function pushCmd(c) {
    try {
      if (!c) return;
      var q = window.__bxCmdQueue || (window.__bxCmdQueue = []);
      if (q.indexOf(c) < 0) q.push(c);
    } catch (e) { }
  }
  var cfg = loadCfg();

  // ------------------------------------------------------------------ 颜色工具
  function hexToRgb(hex) {
    if (!hex || hex.charAt(0) !== '#') return null;
    var h = hex.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length < 6) return null;
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function rgba(hex, a) { var c = hexToRgb(hex); return c ? 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')' : hex; }
  function lum(hex) { var c = hexToRgb(hex); if (!c) return 0; return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }
  function mix(hex, other, t) {
    var a = hexToRgb(hex), b = hexToRgb(other);
    if (!a || !b) return hex;
    var m = function (i) { return Math.round(a[i] + (b[i] - a[i]) * t); };
    return 'rgb(' + m(0) + ',' + m(1) + ',' + m(2) + ')';
  }
  function hexOf(tok) { var m = /#([0-9a-fA-F]{3,6})/.exec(tok || ''); return m ? '#' + m[1] : '#888888'; }
  function relLum(hex) {
    var c = hexToRgb(hex); if (!c) return 0;
    var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function contrast(a, b) { var x = relLum(a), y = relLum(b); if (x < y) { var t = x; x = y; y = t; } return (x + 0.05) / (y + 0.05); }
  function mixHex(a, b, t) {
    var x = hexToRgb(a), y = hexToRgb(b); if (!x || !y) return a;
    var h = function (v) { var s = Math.round(v).toString(16); return s.length < 2 ? '0' + s : s; };
    return '#' + h(x[0] + (y[0] - x[0]) * t) + h(x[1] + (y[1] - x[1]) * t) + h(x[2] + (y[2] - x[2]) * t);
  }
  // 强调色上的文字：在深色字 #141414 与白字里选对比度更高的那个（避免亮金/亮粉底上白字看不清）
  function bestOnAccent(accent) { return contrast('#141414', accent) >= contrast('#ffffff', accent) ? '#141414' : '#ffffff'; }
  // 强调色作按钮底色时：若黑白字都达不到 4.5，就把底色沿远离文字的方向微调，确保按钮文字可读
  function fillForContrast(accent, onAccent) {
    if (contrast(onAccent, accent) >= 4.5) return accent;
    var dir = onAccent === '#ffffff' ? '#000000' : '#ffffff';
    for (var t = 0.02; t <= 0.40; t += 0.02) {
      var cand = mixHex(accent, dir, t);
      if (contrast(onAccent, cand) >= 4.52) return cand;
    }
    return mixHex(accent, dir, 0.40);
  }
  // 强调色当文字用时的可读色：对底色/卡片色都尽量保证 ≥4.5，否则沿黑/白方向微调
  function accentInk(accent, dark, targets) {
    var minC = 99, i;
    for (i = 0; i < targets.length; i++) { var cc = contrast(accent, targets[i]); if (cc < minC) minC = cc; }
    if (minC >= 4.5) return accent;
    var dir = dark ? '#ffffff' : '#000000';
    for (var t = 0.04; t <= 0.96; t += 0.04) {
      var cand = mixHex(accent, dir, t), m = 99;
      for (i = 0; i < targets.length; i++) { var c2 = contrast(cand, targets[i]); if (c2 < m) m = c2; }
      if (m >= 4.5) return cand;
    }
    return dir;
  }

  // ------------------------------------------------------------------ 纸纹
  var PAPER_SVG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='180' height='180' filter='url(#n)'/></svg>");

  // ------------------------------------------------------------------ 静态 token 映射
  var TOKEN_CSS = [
    /* 背景 */
    ['--dbx-bg-base-web', 'var(--bx-bg-base)'], ['--dbx-bg-body-web', 'var(--bx-bg-base)'], ['--dbx-bg-body-web-fc', 'var(--bx-bg-base)'],
    ['--dbx-bg-base-1', 'var(--bx-bg-base)'], ['--dbx-bg-base-2', 'var(--bx-bg-base)'], ['--dbx-bg-base-3', 'var(--bx-bg2)'],
    ['--dbx-bg-base-4', 'var(--bx-bg3)'], ['--dbx-bg-base-5', 'var(--bx-bg-base)'], ['--dbx-bg-float', 'var(--bx-card)'],
    ['--dbx-bg-body-white', 'var(--bx-bg1)'], ['--dbx-bg-body-launcher', 'var(--bx-bg1)'], ['--dbx-bg-float-launcher', 'var(--bx-card)'],
    ['--dbd-bg-base-1', 'var(--bx-bg-base)'], ['--dbd-bg-base-2', 'var(--bx-bg1)'], ['--dbd-bg-base-3', 'var(--bx-bg2)'],
    ['--dbd-bg-base-4', 'var(--bx-bg3)'], ['--dbd-bg-base-5', 'var(--bx-bg3)'], ['--dbd-legacy-bg-base-9', 'var(--bx-card)'],
    ['--s-color-bg-base', 'var(--bx-bg-base)'], ['--s-color-bg-body', 'var(--bx-bg-base)'], ['--s-color-bg-float', 'var(--bx-card)'],
    ['--s-color-bg-primary', 'var(--bx-card)'],
    ['--semi-color-bg-0', 'var(--bx-bg-base)'], ['--semi-color-bg-1', 'var(--bx-bg1)'], ['--semi-color-bg-2', 'var(--bx-bg2)'],
    ['--semi-color-bg-3', 'var(--bx-bg3)'], ['--semi-color-bg-4', 'var(--bx-panel-edge)'],
    /* 中性阶 */
    ['--dbx-neutral-1000', 'var(--bx-text)'], ['--dbx-neutral-900', 'var(--bx-text)'], ['--dbx-neutral-800', 'var(--bx-text)'],
    ['--dbx-neutral-700', 'var(--bx-text2)'], ['--dbx-neutral-600', 'var(--bx-text2)'], ['--dbx-neutral-500', 'var(--bx-text3)'],
    ['--dbx-neutral-400', 'var(--bx-text3)'], ['--dbx-neutral-300', 'var(--bx-text3)'],
    /* 文字 */
    ['--dbx-text-primary', 'var(--bx-text)'], ['--dbx-text-secondary', 'var(--bx-text2)'], ['--dbx-text-tertiary', 'var(--bx-text3)'],
    ['--dbx-text-disable', 'var(--bx-text3)'], ['--dbx-text-markdown', 'var(--bx-text)'], ['--dbx-text-60', 'var(--bx-text2)'], ['--dbx-text-40', 'var(--bx-text3)'], ['--dbx-text-30', 'var(--bx-text3)'], ['--dbx-text-20', 'var(--bx-text3)'], ['--dbx-text-100', 'var(--bx-text)'],
    ['--s-color-text-primary', 'var(--bx-text)'], ['--s-color-text-secondary', 'var(--bx-text2)'], ['--s-color-text-tertiary', 'var(--bx-text3)'],
    ['--dbd-text-100', 'var(--bx-text)'], ['--dbd-text-60', 'var(--bx-text2)'], ['--dbd-text-40', 'var(--bx-text3)'], ['--dbd-text-30', 'var(--bx-text3)'], ['--dbd-text-20', 'var(--bx-text3)'],
    ['--semi-color-text-0', 'var(--bx-text)'], ['--semi-color-text-1', 'var(--bx-text2)'], ['--semi-color-text-2', 'var(--bx-text3)'], ['--semi-color-text-3', 'var(--bx-text3)'],
    /* 强调色 */
    ['--dbx-brand-default', 'var(--bx-accent)'], ['--dbx-fill-highlight', 'var(--bx-accent)'], ['--dbx-fill-highlight-trans-10', 'var(--bx-accent-soft)'],
    ['--dbx-text-highlight', 'var(--bx-accent-ink)'], ['--dbx-text-highlight-hover', 'var(--bx-accent-ink)'], ['--dbx-text-highlight-secondary', 'var(--bx-accent-ink)'],
    ['--dbx-text-highlight-disable', 'var(--bx-accent-soft)'], ['--dbx-line-highlight', 'var(--bx-accent)'], ['--dbx-tabs-accent-color', 'var(--bx-accent)'],
    ['--s-color-brand-primary-default', 'var(--bx-accent)'], ['--s-color-brand-primary-hover', 'var(--bx-accent-hover)'],
    ['--s-color-brand-primary-pressed', 'var(--bx-accent-hover)'], ['--s-color-brand-primary-disable', 'var(--bx-accent-soft)'],
    ['--s-color-brand-primary-transparent-1', 'var(--bx-accent-soft)'], ['--s-color-brand-primary-transparent-2', 'var(--bx-accent-soft)'],
    ['--s-color-brand-primary-transparent-3', 'var(--bx-accent-soft)'],
    ['--semi-color-primary', 'var(--bx-accent)'], ['--semi-color-primary-hover', 'var(--bx-accent-hover)'], ['--semi-color-primary-active', 'var(--bx-accent-hover)'],
    ['--semi-color-primary-light-default', 'var(--bx-accent-soft)'], ['--semi-color-primary-light-hover', 'var(--bx-accent-soft)'], ['--semi-color-primary-light-active', 'var(--bx-accent-soft)'],
    ['--semi-color-primary-disabled', 'var(--bx-accent-soft)'], ['--semi-color-focus-border', 'var(--bx-accent)'], ['--semi-color-link', 'var(--bx-accent-ink)'],
    ['--dbd-theme-text-default', 'var(--bx-accent-ink)'], ['--dbd-theme-text-strong', 'var(--bx-accent-ink)'], ['--dbd-theme-text-stronger', 'var(--bx-accent-ink)'],
    ['--dbd-theme-text-link', 'var(--bx-accent-ink)'], ['--dbd-theme-text-highlight-2', 'var(--bx-accent-ink)'], ['--dbd-theme-text-highlight-3', 'var(--bx-accent-soft)'],
    ['--dbd-theme-action-bg', 'var(--bx-accent)'], ['--dbd-theme-action-bg-hover', 'var(--bx-accent-hover)'], ['--dbd-theme-action-bg-active', 'var(--bx-accent-hover)'],
    ['--dbd-theme-action-text', 'var(--bx-on-accent)'], ['--g-send-msg-btn-bg', 'var(--bx-accent)'], ['--g-send-msg-btn-hover-bg', 'var(--bx-accent-hover)'],
    ['--g-send-msg-btn-active-bg', 'var(--bx-accent-hover)'], ['--g-send-msg-btn-text', 'var(--bx-on-accent)'],
    ['--g-send-msg-bubble-bg', 'var(--bx-bubble)'],
    /* 线 / 描边 */
    ['--dbx-line-7', 'var(--bx-border)'], ['--dbx-line-10', 'var(--bx-border)'], ['--dbx-line-15', 'var(--bx-border)'], ['--dbx-line-20', 'var(--bx-card-border)'],
    ['--dbx-line-20-hover', 'var(--bx-card-border)'], ['--dbx-line-divider-5', 'var(--bx-border)'], ['--dbx-line-divider-10', 'var(--bx-border)'],
    ['--dbd-line-default', 'var(--bx-border)'], ['--dbd-line-subtle', 'var(--bx-border)'], ['--dbd-line-strong', 'var(--bx-card-border)'],
    ['--semi-color-border', 'var(--bx-border)'],
    /* 填充 / 悬停 */
    ['--dbx-fill-trans-10', 'var(--bx-hover)'], ['--dbx-fill-trans-10-hover', 'var(--bx-select)'], ['--dbx-fill-trans-20', 'var(--bx-select)'],
    ['--dbx-fill-trans-20-hover', 'var(--bx-select)'], ['--dbx-fill-trans-20-disable', 'var(--bx-hover)'],
    ['--semi-color-fill-0', 'var(--bx-hover)'], ['--semi-color-fill-1', 'var(--bx-select)'], ['--semi-color-fill-2', 'var(--bx-select)'],
    ['--semi-color-white', 'var(--bx-on-accent)'],
    /* 布局 */
    ['--sidebar-width', 'var(--bx-sidebar-w)']
  ];
  var TOKEN_TEXT = 'html[data-bx-skin="1"], html[data-bx-skin="1"] body {\n' +
    TOKEN_CSS.map(function (kv) { return '  ' + kv[0] + ': ' + kv[1] + ' !important;'; }).join('\n') +
    '\n  --g-send-msg-bubble-text: var(--bx-text) !important;' +
    '\n}\n';

  // ------------------------------------------------------------------ 静态规则
  var STATIC_CSS = [
    'html[data-bx-skin="1"], html[data-bx-skin="1"] body { background-color: var(--bx-bg-base) !important; color: var(--bx-text) !important; }',
    'html[data-bx-skin="1"] #root, html[data-bx-skin="1"] #chat-route-layout { background-color: transparent !important; }',
    /* ---- 区域配色：侧栏（登录态是 nav 面板） ---- */
    'html[data-bx-skin="1"] nav[data-testid="chat_route_layout_leftside_nav"] { background-color: var(--bx-sidebar) !important; width: var(--bx-sidebar-w) !important; flex: 0 0 var(--bx-sidebar-w) !important; min-width: 0 !important; max-width: none !important; }',
    /* 侧栏实际承载颜色的是 #flow_chat_sidebar 与内部滚动容器；豆包把 --dbx-bg-base-web 写死成页面底色，会把侧栏染成主区同色。按 DSH 方案让侧栏整块用 sidebar 色。 */
    'html[data-bx-skin="1"] #flow_chat_sidebar { background-color: var(--bx-sidebar) !important; border: 0 !important; box-shadow: none !important; }',
    'html[data-bx-skin="1"] #flow_chat_sidebar [class*="bg-dbx-bg-base-web"] { background-color: transparent !important; }',
    'html[data-bx-skin="1"] #flow_chat_sidebar [data-testid="create_conversation_button"] > div { background-color: var(--bx-composer) !important; border-radius: 10px !important; }',
    'html[data-bx-skin="1"] #flow_chat_sidebar [data-testid="create_conversation_button"] > div:hover { background-color: var(--bx-select) !important; }',
    'html[data-bx-skin="1"] #flow_chat_sidebar a[class*="conversation-item"] { background-color: transparent !important; }',
    'html[data-bx-skin="1"] #flow_chat_sidebar a[class*="conversation-item"]:hover { background-color: var(--bx-hover) !important; }',
    'html[data-bx-skin="1"] #flow_chat_sidebar a.e2e-test-active { background-color: var(--bx-hover) !important; }',
    /* 侧栏最近列表用 flow-scrollbar-stable 留了 7px 滚动条槽：全局 thumb 样式会绕过豆包“仅滚动时显示”的透明规则，导致悬停/溢出时在侧栏右缘多出一条竖线。侧栏内一律隐藏滚动条滑块，保留滚动能力。 */
    'html[data-bx-skin="1"] #flow_chat_sidebar::-webkit-scrollbar-thumb, html[data-bx-skin="1"] #flow_chat_sidebar ::-webkit-scrollbar-thumb { background-color: transparent !important; border: 0 !important; border-radius: 0 !important; }',
    'html[data-bx-skin="1"] #flow_chat_sidebar::-webkit-scrollbar-track, html[data-bx-skin="1"] #flow_chat_sidebar ::-webkit-scrollbar-track { background: transparent !important; }',
    'html[data-bx-skin="1"] aside.bx-sidebar { background-color: var(--bx-sidebar) !important; border-right: 1px solid var(--bx-border) !important; }',
    /* 豆包把 --sidebar-width / --content-max-width 写在 .chat-route-layout 的内联样式里，必须在同一元素上盖掉 */
    'html[data-bx-skin="1"] #chat-route-layout { --sidebar-width: var(--bx-sidebar-w) !important; --content-max-width: var(--bx-content-max, 1000px) !important; }',
    /* 豆包把 Markdown 正文颜色写在 .md-box-root 的内联 style 里（深色写死白字），浅色配色必须盖掉 */
    'html[data-bx-skin="1"] .md-box-root { --md-box-color-fg: var(--bx-text) !important; --md-box-color-fg-muted: var(--bx-text2) !important; --md-box-color-accent: var(--bx-accent) !important; --md-box-color-accent-hover: var(--bx-accent-hover) !important; --md-box-color-border: var(--bx-border) !important; --md-box-color-border-emphasis: var(--bx-card-border) !important; --md-box-color-surface-subtle: var(--bx-hover) !important; --md-box-color-surface-muted: var(--bx-select) !important; --md-box-color-syntax-text: var(--bx-text) !important; }',
    /* ---- 布局：侧栏行高 / 内容列宽 ---- */
    'html[data-bx-skin="1"] [class*="sidebar_nav_item"], html[data-bx-skin="1"] [data-testid="conversation-list-v2-item"] { height: var(--bx-row-h) !important; }',
    'html[data-bx-skin="1"] [class*="max-w-(--content-max-width)"] { max-width: var(--bx-col-max, none) !important; }',
    /* ---- 内容区卡片（对照 ZCode 实测：四边 6px 舞台边、6px 圆角、四边 1px 细边框；舞台边直接用侧栏底色，避免出现第三种中间色） ---- */
    'html[data-bx-skin="1"] #chat-route-main { background-color: var(--bx-stage) !important; }',
    'html[data-bx-skin="1"] #chat-route-main > main { background-color: var(--bx-bg-base) !important; margin: var(--bx-stage-pad, 6px) !important; border-radius: 6px !important; border: 1px solid var(--bx-border) !important; box-sizing: border-box !important; overflow: hidden !important; }',
    /* 对话滚动条收细并加透明内边距，避免 9px 粗滑块贴着卡片右边框像多出一道竖线 */
    'html[data-bx-skin="1"] #chat-route-main [class*="v_list_scroller"]::-webkit-scrollbar { width: 9px; height: 9px; }',
    'html[data-bx-skin="1"] #chat-route-main [class*="v_list_scroller"]::-webkit-scrollbar-track { background: transparent !important; }',
    'html[data-bx-skin="1"] #chat-route-main [class*="v_list_scroller"]::-webkit-scrollbar-thumb { background: var(--bx-card-border) !important; border: 2px solid transparent !important; background-clip: padding-box !important; border-radius: 8px !important; }',
    /* ---- 输入卡 ---- */
    'html[data-bx-skin="1"] .bx-composer { background-color: var(--bx-composer) !important; border: 1px solid var(--bx-card-border) !important; box-shadow: 0 4px 18px rgba(0,0,0,.18) !important; }',
    /* 输入框聚焦时豆包原生 ::after 会画一圈品牌蓝描边，这里换成当前配色的强调色环 */
    'html[data-bx-skin="1"] [class*="input-content-container"]:focus-within::after { border-color: var(--bx-accent-ring) !important; }',
    /* 原生输入容器底下还叠了一层蓝紫光晕（rgba(95,178,255,.17)），换成中性柔和投影 */
    'html[data-bx-skin="1"] [class*="input-content-container"] { box-shadow: 0 2px 6px rgba(0,0,0,.12), 0 8px 24px rgba(0,0,0,.18) !important; }',
    /* 「本地电脑」是当前选中的输入模式按钮：用强调色文字配淡染底，其他操作按钮保持中性 */
    'html[data-bx-skin="1"] [data-testid="chat_input_action_mode"] { color: var(--bx-accent-text) !important; }',
    /* ---- 排印优化（等宽数字 + 会话正文行高） ---- */
    'html[data-bx-skin="1"].bx-typo-on .md-box-root, html[data-bx-skin="1"].bx-typo-on [data-testid="send_message"], html[data-bx-skin="1"].bx-typo-on [data-testid="receive_message"] { font-variant-numeric: tabular-nums; font-feature-settings: "tnum" 1; }',
    'html[data-bx-skin="1"].bx-typo-on .md-box-root p, html[data-bx-skin="1"].bx-typo-on .md-box-root li { line-height: 1.7 !important; }',
    /* ---- 玻璃：柔和 / 完整 ---- */
    'html[data-bx-skin="1"].bx-glass-soft nav[data-testid="chat_route_layout_leftside_nav"] { background-color: var(--bx-sidebar-glass) !important; backdrop-filter: blur(10px) saturate(1.08); -webkit-backdrop-filter: blur(10px) saturate(1.08); }',
    'html[data-bx-skin="1"].bx-glass-soft .bx-composer { background-color: var(--bx-composer-glass) !important; backdrop-filter: blur(10px) saturate(1.08); -webkit-backdrop-filter: blur(10px) saturate(1.08); }',
    'html[data-bx-skin="1"].bx-glass-full nav[data-testid="chat_route_layout_leftside_nav"] { background-color: var(--bx-sidebar-glass-full) !important; backdrop-filter: blur(20px) saturate(1.25); -webkit-backdrop-filter: blur(20px) saturate(1.25); }',
    'html[data-bx-skin="1"].bx-glass-full #flow_chat_sidebar { background-color: var(--bx-sidebar-glass-full) !important; backdrop-filter: blur(20px) saturate(1.25); -webkit-backdrop-filter: blur(20px) saturate(1.25); }',
    'html[data-bx-skin="1"].bx-glass-full .bx-composer { background-color: var(--bx-composer-glass-full) !important; backdrop-filter: blur(20px) saturate(1.25); -webkit-backdrop-filter: blur(20px) saturate(1.25); }',
    'html[data-bx-skin="1"].bx-glass-full [role="menu"] { background-color: var(--bx-menu-glass) !important; backdrop-filter: blur(18px) saturate(1.18); -webkit-backdrop-filter: blur(18px) saturate(1.18); }',
    /* ---- 对话头像（伪元素挂到消息容器上） ---- */
    'html[data-bx-skin="1"].bx-av-on [data-testid="send_message"] { position: relative; padding-right: calc(var(--bx-av) + 12px) !important; }',
    'html[data-bx-skin="1"].bx-av-on [data-testid="send_message"]::after { content: ""; position: absolute; right: 2px; top: 0; width: var(--bx-av); height: var(--bx-av); border-radius: var(--bx-av-radius); background: var(--bx-avatar-user) center/cover no-repeat #E8C33A; box-shadow: 0 0 0 1px var(--bx-border); }',
    'html[data-bx-skin="1"].bx-av-on [data-testid="receive_message"] { position: relative; padding-left: calc(var(--bx-av) + 12px) !important; }',
    'html[data-bx-skin="1"].bx-av-on [data-testid="receive_message"]::before { content: ""; position: absolute; left: 0; top: 2px; width: var(--bx-av); height: var(--bx-av); border-radius: var(--bx-av-radius); background: var(--bx-avatar-asst) center/cover no-repeat #2b3a55; box-shadow: 0 0 0 1px var(--bx-border); }',
    /* ---- 思考强度条：模型按钮里的迷你条 ---- */
    '.bx-eff-mini { display: inline-flex; align-items: center; width: 34px; height: 8px; margin: 0 6px 0 2px; border-radius: 4px; background: rgba(128,128,128,.28); overflow: hidden; flex: none; vertical-align: middle; }',
    '.bx-eff-mini > i { display: block; height: 100%; width: var(--bx-eff-fill, 100%); background: var(--bx-effort-grad); border-radius: 4px; }',
    /* ---- 思考强度条：模型列表下方的内嵌滑条 ---- */
    '.bx-effort-inline { flex: none; width: 100%; box-sizing: border-box; padding: 9px 12px 4px; margin-top: -2px; border-top: 1px solid var(--bx-border); }',
    '.bx-effort-inline .bx-effort-hd { margin-bottom: 6px; }',
    '.bx-effort-inline .bx-effort-slider { margin: 1px 0 2px; }',
    /* 被收编的原生「推理强度」行与临时子菜单：不占位、不可见，但保留在 DOM 里供触发与真实改档 */
    '.bx-effort-src-hide { position: absolute !important; left: 0 !important; top: 0 !important; width: 1px !important; height: 1px !important; opacity: 0 !important; overflow: hidden !important; pointer-events: none !important; padding: 0 !important; margin: 0 !important; border: 0 !important; }',
    '.bx-effort-source { display: none !important; }',
    'html.bx-effort-opening [data-slot="dropdown-menu-sub-content"] { display: none !important; }',
    /* 只要主菜单进入了内嵌强度条模式，React 重渲染时即使冲掉了临时 class，原生子菜单也始终不可见 */
    '[data-bx-eff-inline="1"] [data-slot="dropdown-menu-sub-trigger"] { position: absolute !important; left: 0 !important; top: 0 !important; width: 1px !important; height: 1px !important; opacity: 0 !important; overflow: hidden !important; pointer-events: none !important; padding: 0 !important; margin: 0 !important; border: 0 !important; }',
    '[data-bx-eff-inline="1"] [data-slot="dropdown-menu-sub-content"] { display: none !important; }',
    '.bx-effort-hd { display: flex; justify-content: space-between; align-items: baseline; font-size: 11px; color: var(--bx-text3); margin-bottom: 8px; }',
    '.bx-effort-hd b { font-size: 12px; color: var(--bx-accent); font-weight: 700; }',
    '.bx-effort-slider { position: relative; height: 24px; margin: 2px 0 4px; cursor: pointer; }',
    '.bx-effort-track { position: absolute; left: 0; right: 0; top: 8px; height: 8px; border-radius: 5px; background: rgba(128,128,128,.26); overflow: hidden; }',
    '.bx-effort-fill { position: absolute; left: 0; top: 0; bottom: 0; width: var(--bx-eff-fill, 100%); background: var(--bx-effort-grad); border-radius: 5px; transition: width .16s ease; overflow: hidden; }',
    '.bx-effort-sweep { position: absolute; top: 0; bottom: 0; width: 38%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.55), transparent); animation: bxEffSweep 1.7s linear infinite; display: none; }',
    '.bx-sweep-on .bx-effort-sweep { display: block; }',
    '.bx-effort-dustwrap { position: absolute; left: 0; top: 0; bottom: 0; width: var(--bx-eff-fill, 100%); overflow: hidden; pointer-events: none; border-radius: 5px; }',
    '.bx-dust { position: absolute; bottom: -1px; border-radius: 50%; background: var(--bx-fx-dot); box-shadow: 0 0 4px var(--bx-fx-glow); opacity: 0; animation: bxDustRise linear infinite; }',
    '.bx-dust-off .bx-dust { animation-play-state: paused; opacity: 0 !important; }',
    '.bx-effort-knob { position: absolute; top: 4px; width: 16px; height: 16px; margin-left: -8px; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.45); left: var(--bx-eff-fill, 100%); transition: left .16s ease; }',
    '.bx-effort-ticks { position: absolute; left: 0; right: 0; top: 20px; height: 4px; pointer-events: none; display: none; }',
    '.bx-effort-ticks i { position: absolute; top: 0; width: 2px; height: 2px; border-radius: 50%; background: rgba(255,255,255,.55); transform: translateX(-1px); }',
    '.bx-eff-mat .bx-effort-ticks { display: block; }',
    '.bx-eff-mat .bx-effort-fill::after { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 45%; background: linear-gradient(180deg, rgba(255,255,255,.35), transparent); border-radius: 5px 5px 0 0; pointer-events: none; }',
    '.bx-effort-labels { position: relative; height: 18px; font-size: 10.5px; color: var(--bx-text3); cursor: pointer; user-select: none; }',
    '.bx-effort-labels span { position: absolute; top: 0; transform: translateX(-50%); padding: 2px 4px; border-radius: 4px; white-space: nowrap; }',
    '.bx-effort-labels span:hover { color: var(--bx-text); }',
    '.bx-effort-labels span.bx-on { color: var(--bx-accent); font-weight: 700; }',
    '@keyframes bxDustRise { 0% { transform: translateY(0) translateX(0); opacity: 0; } 15% { opacity: .95; } 70% { opacity: .7; } 100% { transform: translateY(-24px) translateX(var(--dx, 0px)); opacity: 0; } }',
    '@keyframes bxEffSweep { 0% { left: -45%; } 100% { left: 105%; } }',
    /* ---- 余笺（右上角积分） ---- */
    '#bx-yj { display: none !important; }', // v2.5：积分芯片改由宿主画在原生标题栏右上角（窗口按钮左侧），网页内只保留明细卡
    // 加固（2026-12-26）：宿主心跳断了（注入器被关/崩了）→ 回退到网页右上角（豆包原生窗口按钮左侧）显示积分芯片，绝不出现“额度没了只剩空白”
    'html[data-bx-host="0"] #bx-yj:not(.bx-yj-off) { display: inline-flex !important; align-items: center; gap: 6px; position: fixed; top: 8px; right: 148px; z-index: 2147483490; height: 26px; padding: 0 8px; border-radius: 8px; box-sizing: border-box; color: var(--bx-text) !important; background: var(--bx-sidebar); border: 1px solid var(--bx-panel-edge); font: 12px/1 "Microsoft YaHei", "PingFang SC", sans-serif; cursor: pointer; white-space: nowrap; box-shadow: 0 2px 8px rgba(0,0,0,.22); }',
    'html[data-bx-host="0"] #bx-yj:not(.bx-yj-off):hover { border-color: var(--bx-accent); }',
    'html[data-bx-host="0"] #bx-yj .bx-yj-offline { color: var(--bx-warn); font-size: 10.5px; }',
    '.bx-host-tip { display: none; margin: 6px 0 2px; padding: 7px 9px; border-radius: 8px; font-size: 11px; line-height: 1.5; color: var(--bx-warn); background: rgba(224,138,60,.10); border: 1px solid rgba(224,138,60,.35); }',
    '#bx-yj:hover { border-color: var(--bx-accent); }',
    '#bx-yj.bx-yj-off { display: none; }',
    '#bx-yj svg { width: 14px; height: 14px; color: var(--bx-accent); flex: none; }',
    '#bx-yj b { font-weight: 700; font-size: 12.5px; letter-spacing: .2px; font-variant-numeric: tabular-nums; }',
    '#bx-yj .bx-yj-tier { color: var(--bx-accent); font-size: 10.5px; }',
    '#bx-yj-card { position: fixed; z-index: 2147483500; width: 306px; border-radius: 14px; padding: 14px 14px 11px; box-sizing: border-box; background-color: var(--bx-bg2); background-image: linear-gradient(180deg, var(--bx-bg3) 0%, var(--bx-bg2) 100%); color: var(--bx-text); border: 1px solid var(--bx-panel-edge); box-shadow: 0 16px 44px rgba(0,0,0,.5); font: 12px/1.55 "Microsoft YaHei", "PingFang SC", sans-serif; display: none; }',
    '#bx-yj-card.bx-show { display: block; }',
    '#bx-yj-card .bx-yjc-head { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--bx-accent); font-weight: 700; letter-spacing: .5px; }',
    '#bx-yj-card .bx-yjc-refresh { font-size: 10.5px; color: var(--bx-text3); cursor: pointer; font-weight: 400; }',
    '#bx-yj-card .bx-yjc-refresh:hover { color: var(--bx-accent); }',
    '#bx-yj-card .bx-yjc-main { display: flex; align-items: baseline; gap: 8px; margin-top: 6px; }',
    '#bx-yj-card .bx-yjc-num { font-size: 30px; font-weight: 700; letter-spacing: .5px; font-variant-numeric: tabular-nums; color: var(--bx-text); line-height: 1.15; }',
    '#bx-yj-card .bx-yjc-tier { font-size: 11px; color: var(--bx-accent); border: 1px solid var(--bx-accent); border-radius: 6px; padding: 1px 6px; }',
    '#bx-yj-card .bx-yjc-sub { font-size: 10.5px; color: var(--bx-text3); margin-top: 2px; }',
    '#bx-yj-card .bx-yjc-list { margin-top: 9px; border-top: 1px dashed var(--bx-border); padding-top: 7px; display: flex; flex-direction: column; gap: 5px; }',
    '#bx-yj-card .bx-yjc-item { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; font-size: 11px; }',
    '#bx-yj-card .bx-yjc-item .bx-n { color: var(--bx-text2); white-space: nowrap; }',
    '#bx-yj-card .bx-yjc-item .bx-v { color: var(--bx-text); font-variant-numeric: tabular-nums; margin-left: auto; white-space: nowrap; }',
    '#bx-yj-card .bx-yjc-item .bx-e { color: var(--bx-text3); font-size: 10px; white-space: nowrap; }',
    '#bx-yj-card .bx-yjc-empty { color: var(--bx-text3); font-size: 11px; }',
    '#bx-yj-card .bx-yjc-foot { margin-top: 10px; padding-top: 7px; border-top: 1px dashed var(--bx-border); display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: var(--bx-text3); }',
    '#bx-yj-card .bx-yjc-seal { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 50%; border: 1.5px solid var(--bx-accent); color: var(--bx-accent); font-size: 11px; font-weight: 700; transform: rotate(-10deg); opacity: .85; }',
    /* ---- 纸纹层 ---- */
    '#bx-paper-overlay { position: fixed; inset: 0; pointer-events: none; z-index: 2147482000; opacity: 0; mix-blend-mode: soft-light; background-image: url("' + PAPER_SVG + '"); background-size: 180px 180px; }',
    'html[data-bx-skin="1"].bx-paper-dark #bx-paper-overlay { opacity: .07; }',
    'html[data-bx-skin="1"].bx-paper-light #bx-paper-overlay { opacity: .08; }',
    'html[data-bx-skin="1"].bx-paper-off #bx-paper-overlay { opacity: 0; }',
    /* ---- 任务清单（DSH 风格：头部计数 + 分段进度条 + 绿点列表） ---- */
    'html[data-bx-skin="1"] [class*="list-AoU_2g"] { left: 0 !important; right: 0 !important; width: auto !important; min-width: 0 !important; max-width: none !important; transform: none !important; padding: 44px 0 0 !important; box-sizing: border-box !important; border-radius: 12px !important; border: 1px solid var(--bx-border) !important; background: var(--bx-card) !important; box-shadow: 0 10px 28px rgba(0,0,0,.22) !important; overflow: hidden !important; }',
    'html[data-theme="light"][data-bx-skin="1"] [class*="list-AoU_2g"] { box-shadow: 0 10px 28px rgba(0,0,0,.10) !important; }',
    'html[data-bx-skin="1"] [class*="list-AoU_2g"] [class*="scrollContainer-"] { padding: 14px 0 10px !important; }',
    'html[data-bx-skin="1"] [class*="list-AoU_2g"] [class*="item-SSZz7k"] { flex: 0 0 28px !important; height: 28px !important; padding: 0 16px !important; gap: 12px !important; }',
    'html[data-bx-skin="1"] [class*="list-AoU_2g"] [class*="title-ygG1gJ"] { font-size: 13px !important; line-height: 20px !important; color: var(--bx-text2) !important; }',
    'html[data-bx-skin="1"] [class*="list-AoU_2g"] [class*="item-SSZz7k"][data-task-status="2"] [class*="title-ygG1gJ"] { color: var(--bx-text) !important; }',
    'html[data-bx-skin="1"] [class*="list-AoU_2g"] [class*="inProgressTitle"] [class*="titleText"] > span { background: none !important; -webkit-background-clip: border-box !important; background-clip: border-box !important; color: var(--bx-text) !important; -webkit-text-fill-color: currentColor !important; animation: none !important; }',
    'html[data-bx-skin="1"] [class*="list-AoU_2g"] [class*="iconSlot-"] { flex: 0 0 22px !important; width: 22px !important; height: 22px !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; }',
    'html[data-bx-skin="1"] [class*="list-AoU_2g"] [class*="item-SSZz7k"][data-task-status="3"] [class*="iconSlot-"] > *, html[data-bx-skin="1"] [class*="list-AoU_2g"] [class*="item-SSZz7k"][data-task-status="1"] [class*="iconSlot-"] > * { display: none !important; }',
    'html[data-bx-skin="1"] [class*="list-AoU_2g"] [class*="item-SSZz7k"][data-task-status="3"] [class*="iconSlot-"]::before { content: ""; display: block; width: 6px; height: 6px; border-radius: 50%; background: #22C55E; }',
    'html[data-bx-skin="1"] [class*="list-AoU_2g"] [class*="item-SSZz7k"][data-task-status="1"] [class*="iconSlot-"]::before { content: ""; display: block; width: 6px; height: 6px; border-radius: 50%; border: 1.5px solid var(--bx-text3); opacity: .5; box-sizing: border-box; }',
    'html[data-bx-skin="1"] [class*="list-AoU_2g"] [class*="item-SSZz7k"][data-task-status="2"] [class*="progressIcon-"] { color: var(--bx-accent) !important; width: 16px !important; height: 16px !important; padding: 1px !important; }',
    'html[data-bx-skin="1"] .bx-task-head { position: absolute; top: 0; left: 0; right: 0; z-index: 3; padding: 10px 16px 0; box-sizing: border-box; pointer-events: none; }',
    'html[data-bx-skin="1"] .bx-task-head .bx-task-row { display: flex; align-items: center; gap: 8px; height: 22px; }',
    'html[data-bx-skin="1"] .bx-task-head .bx-task-ico { display: inline-flex; width: 16px; height: 16px; color: var(--bx-text2); opacity: .85; }',
    'html[data-bx-skin="1"] .bx-task-head .bx-task-ico svg { width: 16px; height: 16px; display: block; }',
    'html[data-bx-skin="1"] .bx-task-head .bx-task-title { color: var(--bx-text); font-size: 15px; font-weight: 700; line-height: 22px; }',
    'html[data-bx-skin="1"] .bx-task-head .bx-task-sub { color: var(--bx-text3); font-size: 12.5px; line-height: 22px; }',
    'html[data-bx-skin="1"] .bx-task-head .bx-task-count { color: var(--bx-text); font-size: 13.5px; font-weight: 700; line-height: 22px; }',
    'html[data-bx-skin="1"] .bx-task-head .bx-task-chev { margin-left: auto; display: inline-flex; color: var(--bx-text3); opacity: .75; }',
    'html[data-bx-skin="1"] .bx-task-head .bx-task-chev svg { width: 16px; height: 16px; display: block; }',
    'html[data-bx-skin="1"] .bx-task-head .bx-task-seg { display: flex; gap: 4px; height: 4px; margin: 8px -12px 0; }',
    'html[data-bx-skin="1"] .bx-task-head .bx-task-seg i { flex: 1 1 0; height: 4px; border-radius: 2px; background: var(--bx-card-border); }',
    'html[data-bx-skin="1"] .bx-task-head .bx-task-seg i.done { background: var(--bx-text2); }',
    'html[data-bx-skin="1"] .bx-task-head .bx-task-seg i.active { background: var(--bx-accent); }',
    'html[data-bx-skin="1"] [class*="trigger-qoRE2s"] { height: 34px !important; padding: 0 12px 0 10px !important; border-radius: 12px !important; border: 1px solid var(--bx-border) !important; background: var(--bx-card) !important; color: var(--bx-text2) !important; font-size: 13px !important; font-weight: 500 !important; box-shadow: 0 4px 14px rgba(0,0,0,.16) !important; }',
    'html[data-bx-skin="1"] [class*="trigger-qoRE2s"]:hover { background: var(--bx-hover) !important; color: var(--bx-text) !important; }',
    'html[data-bx-skin="1"] [class*="trigger-qoRE2s"] .dbd-button__content { gap: 6px !important; }',
    'html[data-bx-skin="1"] [class*="trigger-qoRE2s"] [class*="triggerIcon-"] { width: 16px !important; height: 16px !important; padding: 1px !important; }',
    /* ---- 杂项 ---- */
    'html[data-bx-skin="1"] ::-webkit-scrollbar-thumb { background: var(--bx-card-border) !important; border-radius: 8px; }',
    'html[data-bx-skin="1"] ::selection { background: var(--bx-accent-soft) !important; }'
  ].join('\n');

  // ------------------------------------------------------------------ 面板 / 浮钮
  var PANEL_CSS = [
    '#bx-fab { position: fixed; right: calc(16px + var(--bx-stage-pad, 6px)); bottom: var(--bx-fab-bottom, 132px); width: 36px; height: 36px; border-radius: 50%; z-index: 2147483600; cursor: pointer; display: flex; align-items: center; justify-content: center; font: 700 15px/1 "Microsoft YaHei", "PingFang SC", sans-serif; user-select: none; background: var(--bx-card); color: var(--bx-accent); border: 1px solid var(--bx-panel-edge); box-shadow: 0 3px 12px rgba(0,0,0,.32); opacity: .92; transition: transform .15s ease, box-shadow .15s ease, opacity .15s ease; }',
    '#bx-fab:hover { transform: scale(1.06); box-shadow: 0 6px 20px rgba(0,0,0,.45); opacity: 1; }',
    '#bx-fab.bx-open { background: var(--bx-accent); color: var(--bx-on-accent); border-color: transparent; opacity: 1; }',
    '#bx-panel { position: fixed; right: calc(16px + var(--bx-stage-pad, 6px)); bottom: var(--bx-panel-bottom, 178px); width: 312px; max-height: calc(100vh - var(--bx-panel-bottom, 178px) - 8px); overflow-y: auto; overflow-x: hidden; z-index: 2147483600; border-radius: 14px; padding: 14px 14px 10px; box-sizing: border-box; background: var(--bx-bg1); color: var(--bx-text); border: 1px solid var(--bx-panel-edge); box-shadow: 0 16px 44px rgba(0,0,0,.5); font: 12px/1.5 "Microsoft YaHei", "PingFang SC", ui-sans-serif, sans-serif; display: none; scrollbar-width: thin; scrollbar-color: var(--bx-card-border) transparent; }',
    '#bx-panel::-webkit-scrollbar { width: 6px; height: 6px; }',
    '#bx-panel::-webkit-scrollbar-track { background: transparent; }',
    '#bx-panel::-webkit-scrollbar-thumb { background: var(--bx-card-border) !important; border-radius: 6px; border: none; }',
    '#bx-panel.bx-show { display: block; }',
    '#bx-panel .bx-p-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 2px; }',
    '#bx-panel .bx-p-title { font-size: 14px; font-weight: 700; letter-spacing: .5px; color: var(--bx-accent); }',
    '#bx-panel .bx-p-sub { font-size: 10.5px; color: var(--bx-text3); }',
    '#bx-panel .bx-p-desc { font-size: 10.5px; color: var(--bx-text3); margin: 2px 0 4px; }',
    '#bx-panel .bx-sec-h { margin: 11px 2px 5px; font-size: 10.5px; color: var(--bx-text3); letter-spacing: 1.5px; display: flex; align-items: center; gap: 8px; }',
    '#bx-panel .bx-sec-h::after { content: ""; flex: 1; height: 1px; background: var(--bx-border); }',
    '#bx-panel .bx-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }',
    '#bx-panel .bx-card { position: relative; border-radius: 8px; padding: 6px 7px 7px; cursor: pointer; background: var(--bx-bg2); border: 1px solid transparent; overflow: hidden; }',
    '#bx-panel .bx-card:hover { border-color: var(--bx-card-border); background: var(--bx-hover); }',
    '#bx-panel .bx-card.bx-active { border-color: var(--bx-accent); box-shadow: 0 0 0 1px var(--bx-accent) inset; }',
    '#bx-panel .bx-card .bx-sw { height: 16px; border-radius: 4px; margin-bottom: 5px; border: 1px solid rgba(128,128,128,.25); }',
    '#bx-panel .bx-card .bx-nm { font-size: 10.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--bx-text); }',
    '#bx-panel .bx-opt-row { display: flex; gap: 6px; }',
    '#bx-panel .bx-opt { flex: 1; text-align: center; padding: 5px 0; border-radius: 8px; cursor: pointer; font-size: 11px; color: var(--bx-text2); background: var(--bx-bg2); border: 1px solid transparent; user-select: none; white-space: nowrap; }',
    '#bx-panel .bx-opt.bx-on { color: var(--bx-accent); border-color: var(--bx-accent); background: var(--bx-accent-soft); }',
    '#bx-panel .bx-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 3px 2px; font-size: 11.5px; color: var(--bx-text2); }',
    '#bx-panel .bx-row > label { flex: 0 0 74px; white-space: nowrap; }',
    '#bx-panel .bx-row input[type=range] { flex: 1; min-width: 0; accent-color: var(--bx-accent); height: 14px; cursor: pointer; }',
    '#bx-panel .bx-row .bx-val { width: 46px; text-align: right; color: var(--bx-text3); font-variant-numeric: tabular-nums; white-space: nowrap; }',
    '#bx-panel .bx-row .bx-btn { flex: none; }',
    '#bx-panel .bx-btn { padding: 4px 10px; border-radius: 7px; background: var(--bx-bg2); color: var(--bx-text2); cursor: pointer; font-size: 11px; border: 1px solid transparent; user-select: none; }',
    '#bx-panel .bx-btn:hover { border-color: var(--bx-card-border); color: var(--bx-text); }',
    '#bx-panel .bx-foot { margin-top: 10px; padding-top: 8px; border-top: 1px dashed var(--bx-border); display: flex; flex-wrap: wrap; gap: 4px 8px; justify-content: space-between; align-items: center; font-size: 10.5px; color: var(--bx-text3); }',
    '#bx-panel .bx-link { cursor: pointer; color: var(--bx-text2); white-space: nowrap; }',
    '#bx-panel .bx-link:hover { color: var(--bx-accent); }',
    '#bx-panel .bx-reset { color: var(--bx-text2); text-decoration: underline; }',
    '#bx-panel .bx-select { flex: 1; min-width: 0; background: var(--bx-bg2); color: var(--bx-text); border: 1px solid var(--bx-card-border); border-radius: 7px; padding: 3px 6px; font-size: 11px; font-family: inherit; outline: none; cursor: pointer; }',
    '#bx-panel .bx-select:focus { border-color: var(--bx-accent); }',
    '#bx-panel .bx-grad-prev { width: 42px; height: 8px; border-radius: 4px; background: var(--bx-effort-grad); border: 1px solid var(--bx-border); flex: none; }',
    '#bx-panel .bx-av-prev { width: 26px; height: 26px; border-radius: 6px; background: var(--bx-avatar-user) center/cover no-repeat; border: 1px solid var(--bx-border); flex: none; }'
  ].join('\n');

  // ------------------------------------------------------------------ 样式注入工具
  function ensureStyle(id, text) {
    var el = document.getElementById(id);
    if (!el) { el = document.createElement('style'); el.id = id; (document.head || document.documentElement).appendChild(el); }
    if (el.textContent !== text) el.textContent = text;
    return el;
  }

  // 让豆包自身的亮/暗资源跟随皮肤（侧栏图标等会随 data-theme 切换）；若被 app 改回则自动纠正
  var appThemeObs = null, appThemeWanted = '';
  function syncAppTheme(theme) {
    appThemeWanted = theme;
    var root = document.documentElement;
    if (root.getAttribute('data-theme') !== theme) root.setAttribute('data-theme', theme);
    if (!appThemeObs) {
      try {
        appThemeObs = new MutationObserver(function () {
          if (appThemeWanted && document.documentElement.getAttribute('data-theme') !== appThemeWanted) {
            document.documentElement.setAttribute('data-theme', appThemeWanted);
          }
        });
        appThemeObs.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
      } catch (e) { }
    }
  }

  // ------------------------------------------------------------------ 主题应用
  // 把标题栏 + 标题栏积分芯片所需颜色/开关告诉宿主（宿主用同色无边框条盖住豆包标题栏并在窗口按钮左侧画积分芯片）
  function pushTitleCmd() {
    try {
      var p = PALETTES[cfg.palette] || PALETTES.tanjin;
      var c = p.colors;
      var accentFill = fillForContrast(c.accent, bestOnAccent(c.accent));
      window.__bxTitleCmd = 'title|' + (c.sidebar || '#393939') + '|' + (c.text || '#F7F2EA') + '|' +
        accentFill + '|' + (c.card || '#2F2F2F') + '|' + (c.panelEdge || '#404040') + '|' + (cfg.yj.on ? '1' : '0');
      pushCmd(window.__bxTitleCmd);
    } catch (e) { }
  }
  function applyTheme() {
    var p = PALETTES[cfg.palette] || PALETTES.tanjin;
    var c = p.colors;
    var dark = p.scheme === 'dark';
    var root = document.documentElement;
    root.setAttribute('data-bx-skin', '1');
    syncAppTheme(dark ? 'dark' : 'light');
    root.classList.toggle('bx-paper-dark', !!(cfg.paper && dark));
    root.classList.toggle('bx-paper-light', !!(cfg.paper && !dark));
    root.classList.toggle('bx-paper-off', !cfg.paper);
    var glassOn = dark && cfg.glass !== 'off';
    root.classList.toggle('bx-glass-soft', !!(glassOn && cfg.glass === 'soft'));
    root.classList.toggle('bx-glass-full', !!(glassOn && cfg.glass === 'full'));
    root.classList.toggle('bx-av-on', !!cfg.av.on);
    root.classList.toggle('bx-av-off', !cfg.av.on);
    root.classList.toggle('bx-typo-on', !!cfg.typo);

    var accent = c.accent;
    var onAccent = bestOnAccent(accent);
    var accentFill = fillForContrast(accent, onAccent);
    var accentHover = dark ? mix(accentFill, '#ffffff', 0.16) : mix(accentFill, '#000000', 0.16);
    var accentSoft = rgba(accent, dark ? 0.20 : 0.14);
    var ar = hexToRgb(accentFill) || [212, 164, 58];
    var tr = hexToRgb(c.text) || [247, 242, 234];

    // 推理强度条渐变（可跟随配色推荐，也可单独指定 17 套预设之一）
    var gid = (cfg.eff.grad && GRADIENTS[cfg.eff.grad]) ? cfg.eff.grad : ((p.effort && GRADIENTS[p.effort]) ? p.effort : 'codex');
    var g = GRADIENTS[gid] || GRADIENTS.codex || { cssStops: '#3D82F2 0%, #6A6FEA 34%, #9367E0 67%, #A351E6 100%' };
    var stops = g.cssStops.split(',');
    var c1 = hexToRgb(hexOf(stops[0]));
    var c2 = hexToRgb(hexOf(stops[stops.length - 1]));
    var dot = 'rgb(' + Math.round(c1[0] + (255 - c1[0]) * 0.62) + ',' + Math.round(c1[1] + (255 - c1[1]) * 0.62) + ',' + Math.round(c1[2] + (255 - c1[2]) * 0.62) + ')';
    var glow = 'rgba(' + Math.round((c1[0] + c2[0]) / 2) + ',' + Math.round((c1[1] + c2[1]) / 2) + ',' + Math.round((c1[2] + c2[2]) / 2) + ',.62)';

    var avatarUser = cfg.av.user || AV_USER_DEFAULT;
    var base = c.composer || c.card;
    var accentText = accentInk(accent, dark, [c.bgBase, c.card, base]);

    var vars = [
      ['--bx-bg-base', c.bgBase], ['--bx-bg1', c.bg1], ['--bx-bg2', c.bg2], ['--bx-bg3', c.bg3],
      ['--bx-stage', c.sidebar], ['--bx-stage-pad', '6px'],
      ['--bx-sidebar', c.sidebar], ['--bx-composer', base], ['--bx-bubble', c.bubble || c.card],
      ['--bx-select', c.select], ['--bx-hover', c.hover], ['--bx-card', c.card],
      ['--bx-text', c.text], ['--bx-text2', c.text2], ['--bx-text3', c.text3],
      ['--bx-accent', accentFill], ['--bx-accent-hover', accentHover], ['--bx-accent-ink', accentText], ['--bx-accent-text', accentText], ['--bx-accent-soft', accentSoft], ['--bx-accent-ring', rgba(accentFill, dark ? 0.55 : 0.45)], ['--bx-on-accent', onAccent],
      ['--bx-border', c.border], ['--bx-card-border', c.cardBorder], ['--bx-panel-edge', c.panelEdge], ['--bx-hairline', c.hairline], ['--bx-warn', c.warn || '#E08A3C'],
      ['--bx-sidebar-glass', c.sidebar], ['--bx-composer-glass', base],
      ['--bx-sidebar-glass-full', rgba(c.sidebar, 0.62)], ['--bx-composer-glass-full', rgba(base, 0.66)],
      ['--bx-menu-glass', rgba(c.card, 0.72)],
      ['--bx-effort-grad', 'linear-gradient(90deg,' + g.cssStops + ')'], ['--bx-fx-dot', dot], ['--bx-fx-glow', glow],
      ['--bx-avatar-user', 'url("' + avatarUser + '")'], ['--bx-avatar-asst', 'url("' + AV_ASST_DEFAULT + '")'],
      ['--bx-av', cfg.av.size + 'px'], ['--bx-av-radius', cfg.av.rad + '%'],
      ['--bx-sidebar-w', cfg.lay.sideW + 'px'], ['--bx-row-h', cfg.lay.rowH + 'px'],
      ['--bx-col-max', cfg.lay.colMax > 0 ? cfg.lay.colMax + 'px' : 'none'],
      ['--bx-content-max', cfg.lay.colMax > 0 ? cfg.lay.colMax + 'px' : '1000px'],
      ['--s-color-brand-primary-default-raw', ar.join(', ')], ['--s-color-brand-primary-hover-raw', ar.join(', ')],
      ['--s-color-brand-primary-pressed-raw', ar.join(', ')], ['--s-color-text-primary-raw', tr.join(', ')],
      // 豆包原生蓝（#378DFF）统一收编到当前配色，避免炭金皮肤里残留蓝色焦点圈/蓝色徽章/蓝色本地电脑标签
      ['--dbd-theme-root', accentFill], ['--dbx-function-info', accentFill],
      ['--dbd-fg-highlight-1', accentSoft], ['--dbd-fg-highlight-2', accentSoft],
      ['--dbd-theme-highlight-weak-border', rgba(accentFill, dark ? 0.55 : 0.45)],
      ['--dbd-theme-highlight-weak-bg-1', accentSoft], ['--dbd-theme-highlight-weak-bg-2', accentSoft], ['--dbd-theme-highlight-weak-bg-3', accentSoft],
      ['--dbx-fill-highlight-disable', rgba(accentFill, 0.35)]
    ];
    var text = 'html[data-bx-skin="1"] {\n' + vars.map(function (kv) { return '  ' + kv[0] + ': ' + kv[1] + ' !important;'; }).join('\n') + '\n}';
    ensureStyle('bx-palette-vars', text);
    ensureStyle('bx-token-css', TOKEN_TEXT);
    ensureStyle('bx-static-css', STATIC_CSS);
    ensureStyle('bx-panel-css', PANEL_CSS);
    // 把标题栏配色与积分芯片样式告诉宿主
    pushTitleCmd();

    if (!document.getElementById('bx-paper-overlay')) {
      var ov = document.createElement('div'); ov.id = 'bx-paper-overlay';
      (document.body || document.documentElement).appendChild(ov);
    }
    if (panelBuilt) updatePanelState();
  }

  // ------------------------------------------------------------------ 页面 DOM 标记 & 动态部件
  var panelBuilt = false, fabEl = null, panelEl = null, yjEl = null, yjCardEl = null, yjOpen = false;

  function markComposer() {
    if (document.querySelector('.bx-composer')) return;
    var pm = document.querySelector('.ProseMirror');
    if (!pm) return;
    var n = pm, guard = 0;
    while (n && n !== document.body && guard++ < 12) {
      var st = getComputedStyle(n);
      var bg = st.backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' && parseFloat(st.borderRadius) >= 14) { n.classList.add('bx-composer'); break; }
      n = n.parentElement;
    }
  }

  function markMessages() {
    var sends = document.querySelectorAll('[data-testid="send_message"]');
    for (var i = 0; i < sends.length; i++) if (!sends[i].classList.contains('bx-has-av')) sends[i].classList.add('bx-has-av');
    var recvs = document.querySelectorAll('[data-testid="receive_message"]');
    for (var j = 0; j < recvs.length; j++) if (!recvs[j].classList.contains('bx-recv')) recvs[j].classList.add('bx-recv');
  }

  function markAvatarImg() {
    var el = document.querySelector('img[data-testid="chat_header_avatar_button"]');
    if (!el) return;
    if (cfg.av.on) {
      if (el.dataset.bxOrig === undefined) el.dataset.bxOrig = el.getAttribute('src') || '';
      var want = cfg.av.user || AV_USER_DEFAULT;
      if (el.getAttribute('src') !== want) { el.removeAttribute('srcset'); el.setAttribute('src', want); }
    } else if (el.dataset.bxOrig !== undefined) {
      if (el.dataset.bxOrig && el.getAttribute('src') !== el.dataset.bxOrig) el.setAttribute('src', el.dataset.bxOrig);
    }
  }

  // ---- 思考强度：从模型按钮读当前档位 ----
  function levelFromWord(w) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i] === w) return i + 1;
    return 0;
  }
  function currentLevelInfo() {
    var btn = document.querySelector('[data-testid="chat_input_action_model"]');
    if (!btn) return 0;
    var spans = btn.querySelectorAll('span');
    for (var i = 0; i < spans.length; i++) {
      var t = (spans[i].textContent || '').trim();
      var lv = levelFromWord(t);
      if (lv > 0 && spans[i].children.length === 0) return lv;
    }
    return 0;
  }
  function syncMiniEffort() {
    var btn = document.querySelector('[data-testid="chat_input_action_model"]');
    if (!btn) return;
    var host = btn.querySelector('div.flex.items-center') || btn;
    var mini = host.querySelector('.bx-eff-mini');
    var lv = currentLevelInfo();
    if (!mini) {
      mini = document.createElement('span'); mini.className = 'bx-eff-mini'; mini.innerHTML = '<i></i>';
    }
    var anchor = host.querySelector('span.ml-4') || host.querySelector('svg');
    if (anchor && anchor.parentNode === host) {
      if (mini.previousSibling !== anchor && mini.nextSibling !== anchor) host.insertBefore(mini, anchor);
    } else if (mini.parentNode !== host) {
      host.appendChild(mini);
    }
    mini.style.display = cfg.eff.on ? '' : 'none';
    mini.title = '思考强度（不虚 · 质肤）';
    mini.style.setProperty('--bx-eff-fill', (lv > 0 ? lv * 20 : 100) + '%');
  }

  // ---- 思考强度条：常驻在模型列表下方（把原生「推理强度」子菜单收编成内嵌滑条） ----
  function dispatchSelect(item) {
    try {
      var r = item.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      var seq = ['pointerover', 'pointerenter', 'pointermove', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'];
      for (var i = 0; i < seq.length; i++) {
        var isP = seq[i].indexOf('pointer') === 0;
        var ev;
        if (isP) {
          ev = new PointerEvent(seq[i], { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, button: 0, buttons: seq[i] === 'pointerdown' ? 1 : 0, pointerId: 1, pointerType: 'mouse', isPrimary: true });
        } else {
          ev = new MouseEvent(seq[i], { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, button: 0, buttons: seq[i] === 'mousedown' ? 1 : 0 });
        }
        item.dispatchEvent(ev);
      }
    } catch (e) { }
  }
  function buildDust(n) {
    var html = '';
    for (var i = 0; i < n; i++) {
      var left = (i * 4.4 + ((i * 37) % 7) * 0.4) % 100;
      var size = (1 + (i % 3) * 0.5).toFixed(1);
      var dx = (((i * 53) % 11) - 5) + 'px';
      var dur = (1.0 + ((i * 29) % 10) * 0.11).toFixed(2);
      var delay = '-' + ((i * 17) % 20) * 0.09 + 's';
      html += '<span class="bx-dust" style="left:' + left.toFixed(1) + '%;width:' + size + 'px;height:' + size + 'px;--dx:' + dx + ';animation-duration:' + dur + 's;animation-delay:' + delay + ';"></span>';
    }
    return html;
  }

  var effOptsCache = {};
  function effPct(lv) { return Math.max(1, Math.min(5, lv)) * 20; }
  function defaultEffortOpts() {
    var arr = [];
    for (var i = 0; i < LEVELS.length; i++) arr.push({ lv: i + 1, word: LEVELS[i] });
    return arr;
  }
  function effortLevelFromTrigger(trigger) {
    if (trigger) {
      var text = (trigger.textContent || '').replace(/\s+/g, '');
      for (var i = LEVELS.length - 1; i >= 0; i--) {
        if (text.length >= LEVELS[i].length && text.slice(-LEVELS[i].length) === LEVELS[i]) return i + 1;
      }
    }
    var cur = currentLevelInfo();
    return cur ? cur.lv : 0;
  }
  function effortModelKey(menu) {
    var sel = menu.querySelector('[data-model-selected="true"]');
    if (sel) {
      var t = sel.querySelector('[title]');
      var name = t ? (t.getAttribute('title') || '').trim() : '';
      if (name) return name;
      var txt = (sel.innerText || '').trim().split('\n')[0];
      if (txt) return txt;
    }
    var btn = document.querySelector('[data-testid="chat_input_action_model"]');
    if (btn) {
      var s = (btn.textContent || '').replace(/\s+/g, ' ').trim();
      for (var i = 0; i < LEVELS.length; i++) {
        if (s.slice(-LEVELS[i].length) === LEVELS[i]) { s = s.slice(0, -LEVELS[i].length).trim(); break; }
      }
      if (s) return s;
    }
    return 'default';
  }
  // 把原生推理强度子菜单的档位项整理成 [{el, lv, word}]（按档位升序）
  // 豆包/DeepSeek 模型是 5 档（低/中/高/极高/最高），Kimi 等模型只有 3 档（低/高/最高），档位数不能写死 5
  function effortOptsFromSource(src) {
    var out = [];
    if (!src) return out;
    var items = src.querySelectorAll('[role="menuitem"]');
    for (var i = 0; i < items.length; i++) {
      var word = (items[i].textContent || '').trim();
      var lv = levelFromWord(word);
      if (lv > 0 && items[i].children.length) out.push({ el: items[i], lv: lv, word: word });
    }
    out.sort(function (a, b) { return a.lv - b.lv; });
    return out;
  }
  function effortSourceFor(trigger) {
    if (!trigger) return null;
    var id = trigger.getAttribute('aria-controls');
    if (id) {
      var byId = document.getElementById(id);
      if (byId && byId.getAttribute('data-slot') === 'dropdown-menu-sub-content' && byId.querySelector('[role="menuitem"]')) return byId;
    }
    var subs = document.querySelectorAll('[data-slot="dropdown-menu-sub-content"]');
    for (var i = 0; i < subs.length; i++) {
      var items = subs[i].querySelectorAll('[role="menuitem"]');
      for (var j = 0; j < items.length; j++) {
        if (levelFromWord((items[j].textContent || '').trim()) > 0) return subs[i];
      }
    }
    return null;
  }
  // 原生二级菜单只在打开时挂载；用合成指针事件把隐藏的「推理强度」行点开拿真实档位列表，
  // 打开期间给 html 加 bx-effort-opening 把子菜单藏住，用户看不到它弹出来。
  function openEffortSource(trigger, cb) {
    var existing = effortSourceFor(trigger);
    if (existing) { try { existing.classList.add('bx-effort-source'); } catch (e) { } cb(existing); return; }
    try { document.documentElement.classList.add('bx-effort-opening'); } catch (e) { }
    try {
      var r = trigger.getBoundingClientRect();
      var x = r.left + Math.max(1, r.width / 2), y = r.top + Math.max(1, r.height / 2);
      var init = { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true };
      trigger.dispatchEvent(new PointerEvent('pointerover', init));
      var enter = {};
      for (var k in init) enter[k] = init[k];
      enter.bubbles = false;
      trigger.dispatchEvent(new PointerEvent('pointerenter', enter));
      trigger.dispatchEvent(new PointerEvent('pointermove', init));
    } catch (e) { }
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var src = effortSourceFor(trigger);
      if (src) {
        clearInterval(timer);
        try { src.classList.add('bx-effort-source'); } catch (e) { }
        try { document.documentElement.classList.remove('bx-effort-opening'); } catch (e) { }
        cb(src);
      } else if (tries >= 25 || !trigger.isConnected) {
        clearInterval(timer);
        try { document.documentElement.classList.remove('bx-effort-opening'); } catch (e) { }
        cb(null);
      }
    }, 16);
  }
  function hideNativeEffortRow(menu, trigger) {
    try { trigger.classList.add('bx-effort-src-hide'); } catch (e) { }
    var prev = trigger.previousElementSibling;
    if (prev && (prev.getAttribute('data-slot') === 'dropdown-menu-separator' || prev.getAttribute('role') === 'separator')) {
      try { prev.classList.add('bx-effort-src-hide'); } catch (e) { }
    }
  }
  // React 的 onPointerLeave 由 pointerout 合成，只发 pointerleave 不生效；发 pointerout(relatedTarget=body) 才收得掉子菜单
  function leaveEffortSource(trigger) {
    if (!trigger) return;
    try {
      trigger.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, cancelable: true, pointerType: 'mouse', relatedTarget: document.body, clientX: 1, clientY: 1 }));
      trigger.dispatchEvent(new PointerEvent('pointerleave', { bubbles: false, cancelable: true, pointerType: 'mouse', relatedTarget: document.body, clientX: 1, clientY: 1 }));
    } catch (e) { }
  }
  function updateInlineEffort(ui, trigger) {
    if (!ui) return;
    var lv = effortLevelFromTrigger(trigger) || 5;
    var slider = ui.querySelector('.bx-effort-slider');
    if (slider) {
      slider.style.setProperty('--bx-eff-fill', effPct(lv) + '%');
      slider.setAttribute('aria-valuenow', String(lv));
      slider.setAttribute('aria-valuetext', LEVELS[lv - 1] || '');
      slider.classList.toggle('bx-sweep-on', lv >= 3);
      slider.classList.toggle('bx-dust-off', !cfg.eff.dust || lv <= 1);
      slider.classList.toggle('bx-eff-mat', !!cfg.eff.mat);
    }
    var cur = ui.querySelector('.bx-effort-cur');
    if (cur) { var curTxt = LEVELS[lv - 1] || ''; if (cur.textContent !== curTxt) cur.textContent = curTxt; }
    var labels = ui.querySelectorAll('.bx-effort-labels span');
    for (var i = 0; i < labels.length; i++) labels[i].classList.toggle('bx-on', parseInt(labels[i].getAttribute('data-lv'), 10) === lv);
  }
  function renderInlineEffort(menu, trigger, key, opts, isPending) {
    var listEl = menu.querySelector('[data-model-menu-scroll-list]');
    if (!listEl || !listEl.parentNode || !opts || opts.length < 2) return null;
    var wrapper = listEl.parentNode;
    try { menu.setAttribute('data-bx-eff-inline', '1'); } catch (e) { }
    hideNativeEffortRow(menu, trigger);
    var ui = null;
    var kids = wrapper.children;
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].classList && kids[i].classList.contains('bx-effort-inline')) { ui = kids[i]; break; }
    }
    var sig = key + '|' + opts.map(function (o) { return o.lv + o.word; }).join(',') + (isPending ? '|pending' : '');
    if (ui && ui.getAttribute('data-bx-sig') === sig) { updateInlineEffort(ui, trigger); return ui; }
    if (ui && ui.parentNode) ui.parentNode.removeChild(ui);
    var labelsHtml = '', ticksHtml = '';
    for (var n = 0; n < opts.length; n++) {
      labelsHtml += '<span style="left:' + effPct(opts[n].lv) + '%" data-lv="' + opts[n].lv + '">' + opts[n].word + '</span>';
    }
    for (var t = 1; t <= 5; t++) ticksHtml += '<i style="left:' + (t * 20) + '%"></i>';
    ui = document.createElement('div');
    ui.className = 'bx-effort-inline';
    ui.setAttribute('role', 'group');
    ui.setAttribute('aria-label', '思考强度');
    ui.setAttribute('data-bx-sig', sig);
    ui.__bxOpts = opts;
    ui.__bxKey = key;
    ui.innerHTML = '<div class="bx-effort-hd"><span>思考强度</span><b class="bx-effort-cur">最高</b></div>' +
      '<div class="bx-effort-slider" role="slider" aria-label="思考强度" aria-valuemin="1" aria-valuemax="5">' +
      '<div class="bx-effort-track"><div class="bx-effort-fill"><div class="bx-effort-sweep"></div></div></div>' +
      '<div class="bx-effort-dustwrap">' + buildDust(22) + '</div>' +
      '<div class="bx-effort-knob"></div>' +
      '<div class="bx-effort-ticks">' + ticksHtml + '</div></div>' +
      '<div class="bx-effort-labels">' + labelsHtml + '</div>';
    ui.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (ui.__bxBusy) return;
      var target = ev.target;
      var lv = 0;
      var optsNow = ui.__bxOpts || [];
      while (target && target !== ui) {
        if (target.getAttribute && target.getAttribute('data-lv')) { lv = parseInt(target.getAttribute('data-lv'), 10); break; }
        if (target.classList && target.classList.contains('bx-effort-slider')) {
          var r = target.getBoundingClientRect();
          var ratio = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
          var bestD = 9;
          for (var m = 0; m < optsNow.length; m++) {
            var d = Math.abs(ratio - optsNow[m].lv / 5);
            if (d < bestD) { bestD = d; lv = optsNow[m].lv; }
          }
          break;
        }
        target = target.parentElement;
      }
      if (lv >= 1 && lv <= 5 && optsNow.length) chooseEffortLevel(menu, trigger, ui, lv);
    });
    ui.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
    ui.addEventListener('mousedown', function (ev) { ev.stopPropagation(); });
    wrapper.appendChild(ui);
    updateInlineEffort(ui, trigger);
    return ui;
  }
  function chooseEffortLevel(menu, trigger, ui, lv) {
    if (ui.__bxBusy) return;
    ui.__bxBusy = true;
    var key = ui.__bxKey || effortModelKey(menu);
    openEffortSource(trigger, function (src) {
      if (!src || !ui.isConnected || !trigger.isConnected) { try { ui.__bxBusy = false; } catch (e) { } return; }
      var opts = effortOptsFromSource(src);
      var hit = null, best = null, bestD = 9;
      for (var i = 0; i < opts.length; i++) {
        if (opts[i].lv === lv) { hit = opts[i]; break; }
        var d = Math.abs(opts[i].lv - lv);
        if (d < bestD) { bestD = d; best = opts[i]; }
      }
      if (!hit) hit = best;
      if (!hit) { try { ui.__bxBusy = false; } catch (e) { } return; }
      try { hit.el.click(); } catch (e) { try { dispatchSelect(hit.el); } catch (e2) { } }
      // 选完档把原生二级菜单真正收起（它被上面的菜单属性 CSS 藏着，不会闪出来）
      leaveEffortSource(trigger);
      setTimeout(function () {
        try {
          if (!ui.isConnected || !trigger.isConnected) return;
          if (trigger.getAttribute('aria-expanded') === 'true') leaveEffortSource(trigger);
          if (opts.length >= 2) {
            var plain = [];
            for (var j = 0; j < opts.length; j++) plain.push({ lv: opts[j].lv, word: opts[j].word });
            effOptsCache[key] = plain;
            var newUi = renderInlineEffort(menu, trigger, key, plain, false);
            if (newUi) updateInlineEffort(newUi, trigger);
          }
          syncMiniEffort();
        } catch (e) { }
        try { if (ui.isConnected) ui.__bxBusy = false; } catch (e) { }
      }, 60);
    });
  }
  function discoverEffortOpts(menu, trigger, key) {
    if (menu.__bxEffDiscoverKey === key) return;
    menu.__bxEffDiscoverKey = key;
    openEffortSource(trigger, function (src) {
      if (!menu.isConnected || !trigger.isConnected) return;
      var opts = effortOptsFromSource(src);
      if (opts.length >= 2) {
        var plain = [];
        for (var i = 0; i < opts.length; i++) plain.push({ lv: opts[i].lv, word: opts[i].word });
        effOptsCache[key] = plain;
        renderInlineEffort(menu, trigger, key, plain, false);
      }
      // 收起隐藏的源子菜单，避免抢占键盘/焦点（选区时再按需打开）
      leaveEffortSource(trigger);
      setTimeout(function () {
        try { if (trigger.isConnected && trigger.getAttribute('aria-expanded') === 'true') leaveEffortSource(trigger); } catch (e) { }
      }, 120);
    });
  }
  function cleanupEffortInline() {
    var uis = document.querySelectorAll('.bx-effort-inline');
    for (var i = 0; i < uis.length; i++) if (uis[i].parentNode) uis[i].parentNode.removeChild(uis[i]);
    var hids = document.querySelectorAll('.bx-effort-src-hide');
    for (var j = 0; j < hids.length; j++) hids[j].classList.remove('bx-effort-src-hide');
    var srcs = document.querySelectorAll('.bx-effort-source');
    for (var k = 0; k < srcs.length; k++) srcs[k].classList.remove('bx-effort-source');
    var marked = document.querySelectorAll('[data-bx-eff-inline="1"]');
    for (var m = 0; m < marked.length; m++) { try { marked[m].removeAttribute('data-bx-eff-inline'); } catch (e) { } }
    try { document.documentElement.classList.remove('bx-effort-opening'); } catch (e) { }
  }
  function decorateEffortMenu() {
    if (!cfg.eff.on) { cleanupEffortInline(); return; }
    var menus = document.querySelectorAll('[role="menu"][data-slot="dropdown-menu-content"]');
    for (var i = 0; i < menus.length; i++) {
      var menu = menus[i];
      var r = menu.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      var listEl = menu.querySelector('[data-model-menu-scroll-list]');
      if (!listEl) continue;
      var trigger = menu.querySelector('[data-slot="dropdown-menu-sub-trigger"]');
      if (!trigger) {
        try { menu.removeAttribute('data-bx-eff-inline'); } catch (e) { }
        var oldUI = listEl.parentNode && listEl.parentNode.querySelector('.bx-effort-inline');
        if (oldUI && oldUI.parentNode) oldUI.parentNode.removeChild(oldUI);
        continue;
      }
      hideNativeEffortRow(menu, trigger);
      var key = effortModelKey(menu);
      var cached = effOptsCache[key];
      var ui;
      if (cached && cached.length >= 2) {
        ui = renderInlineEffort(menu, trigger, key, cached, false);
      } else {
        // 首次遇到该模型：先按常见 5 档把滑条立起来（不闪），同时向隐藏的原生子菜单核对真实档位
        ui = renderInlineEffort(menu, trigger, key, defaultEffortOpts(), true);
        discoverEffortOpts(menu, trigger, key);
      }
      if (ui) updateInlineEffort(ui, trigger);
    }
  }

  // ---- 余笺（右上角积分） ----
  var YJ_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm.9 15h-1.8v-1.3H9.6v-1.5h1.5v-1H9.6v-1.5h1.5V9.6L8.7 6.2h2.2l1.1 1.7 1.1-1.7h2.2l-2.4 3.4v1.6h1.5v1.5h-1.5v1h1.5v1.5h-1.5V17z"/></svg>';
  var fmtTime = function (ms) { if (!ms || ms <= 0) return ''; var d = new Date(ms); return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
  var yjCardSig = '', yjRefTimer = 0;
  function ensureYj() {
    if (!document.body) return;
    if (!yjEl) {
      yjEl = document.createElement('div'); yjEl.id = 'bx-yj';
      yjEl.setAttribute('role', 'button'); yjEl.setAttribute('tabindex', '0'); yjEl.setAttribute('aria-label', '查看豆包积分明细');
      yjEl.innerHTML = YJ_SVG + '<b class="bx-yj-num">积分 --</b><span class="bx-yj-tier"></span><span class="bx-yj-offline" style="display:none">注入器未运行</span>';
      yjEl.addEventListener('click', function (ev) { ev.stopPropagation(); yjOpen = !yjOpen; renderQuotaUI(); });
      yjEl.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); yjOpen = !yjOpen; renderQuotaUI(); } });
      document.body.appendChild(yjEl);
    }
    if (!yjCardEl) {
      yjCardEl = document.createElement('div'); yjCardEl.id = 'bx-yj-card';
      yjCardEl.addEventListener('click', function (ev) { ev.stopPropagation(); });
      document.body.appendChild(yjCardEl);
    }
  }
  // ---- 宿主存活检测（2026-12-26）：宿主每 50ms 调一次 __bxTakeCmd，这里记下最后心跳；心跳断了就由网页回退显示积分 ----
  function hostMissing() {
    var now = Date.now(), beat = window.__bxHostBeat || 0;
    if (!beat) return (now - (window.__bxSkinBootAt || now)) > 6000;   // 页面加载 6 秒还没收到宿主心跳 → 视为注入器不在
    return (now - beat) > 4000;
  }
  var hostStateLast = '';
  function syncHostState() {
    var miss = hostMissing();
    var root = document.documentElement;
    var want = miss ? '0' : '1';
    if (root.getAttribute('data-bx-host') !== want) root.setAttribute('data-bx-host', want);
    if (hostStateLast !== want) {
      hostStateLast = want;
      var tip = document.getElementById('bx-host-tip');
      if (tip) tip.style.display = miss ? 'block' : 'none';
      if (yjEl) yjEl.title = miss
        ? ('注入器未运行：显示的是缓存积分' + (window.__bxQuota && window.__bxQuota.upd ? '（' + window.__bxQuota.upd + ' 更新）' : '') + '；双击桌面「豆包质肤」快捷方式可恢复标题栏和自动刷新')
        : '查看豆包积分明细';
    }
    return miss;
  }
  function renderQuotaUI() {
    ensureYj();
    if (!yjEl) return;
    var hostMiss = syncHostState();
    yjEl.classList.toggle('bx-yj-off', !cfg.yj.on);
    if (yjCardEl) yjCardEl.classList.toggle('bx-show', !!(cfg.yj.on && yjOpen));
    // 网页内芯片已隐藏，明细卡挂在宿主标题栏芯片正下方（窗口右侧窗口按钮组 138 + 芯片右边距 10 - 1px 窗口边框）
    var q = window.__bxQuota;
    var numEl = yjEl.querySelector('.bx-yj-num'), tierEl = yjEl.querySelector('.bx-yj-tier');
    if (q && q.ok && typeof q.total === 'number') {
      numEl.textContent = '积分 ' + Number(q.total).toLocaleString('en-US');
      tierEl.textContent = q.tier || '';
    } else {
      numEl.textContent = '积分 --';
      tierEl.textContent = '';
    }
    var offEl = yjEl.querySelector('.bx-yj-offline');
    if (offEl) offEl.style.display = (hostMiss && cfg.yj.on) ? 'inline' : 'none';
    yjEl.setAttribute('aria-expanded', (yjOpen && cfg.yj.on) ? 'true' : 'false');
    if (yjCardEl) {
      yjCardEl.style.top = hostMiss ? '38px' : '0px'; yjCardEl.style.right = '147px';
      if (yjOpen && cfg.yj.on) {
        // 只有数据/开关真的变化才重建卡片，避免每次 refreshDom 重写 innerHTML（选中文字、悬停、「正在刷新…」被冲掉）
        var sig = (window.__bxQuotaSeq || 0) + '|' + (window.__bxQuotaErr || '') + '|' + (q ? JSON.stringify(q) : 'none');
        if (sig !== yjCardSig || !yjCardEl.querySelector('.bx-yjc-head')) {
          yjCardSig = sig;
          var h = '<div class="bx-yjc-head"><span>豆包积分 · 余笺</span><span class="bx-yjc-refresh" id="bx-yjc-refresh">刷新</span></div>';
          if (q && q.ok && typeof q.total === 'number') {
            var b = (q.b || []).slice().sort(function (a, c2) { return (c2[2] - c2[1]) - (a[2] - a[1]); });
            var alive = 0, usedUp = 0, html = '';
            for (var k = 0; k < b.length; k++) {
              var it = b[k];
              var left = it[2] - it[1];
              if (left > 0) {
                alive++;
                if (alive <= 6) {
                  var et = fmtTime(it[3]);
                  html += '<div class="bx-yjc-item"><span class="bx-n">' + escapeHtml(it[0]) + '</span><span class="bx-v">' + it[1] + '/' + it[2] + '</span><span class="bx-e">' + (et ? et + ' 到期' : '') + '</span></div>';
                }
              }
              else usedUp++;
            }
            if (alive === 0) html = '<div class="bx-yjc-empty">暂时没有可用额度</div>';
            if (alive > 6) html += '<div class="bx-yjc-empty">…另有 ' + (alive - 6) + ' 笔</div>';
            h += '<div class="bx-yjc-main"><span class="bx-yjc-num">' + Number(q.total).toLocaleString('en-US') + '</span>' + (q.tier ? '<span class="bx-yjc-tier">' + escapeHtml(q.tier) + '</span>' : '') + '</div>' +
              '<div class="bx-yjc-sub">可用额度 · 共 ' + (q.all || b.length) + ' 笔，' + alive + ' 笔还有余额 · ' + (q.upd || '') + ' 更新</div>' +
              '<div class="bx-yjc-list">' + html + '</div>';
          } else {
            h += '<div class="bx-yjc-main"><span class="bx-yjc-num">--</span></div><div class="bx-yjc-sub">' + (window.__bxQuotaErr ? escapeHtml(window.__bxQuotaErr) : '正在等注入器把积分数据送过来…稍等一下，或点右上角「刷新」') + '</div>';
          }
          h += '<div class="bx-yjc-foot"><span>不虚 · 质肤　余额为只读查询</span><span class="bx-yjc-seal">质</span></div>';
          yjCardEl.innerHTML = h;
          var rf = yjCardEl.querySelector('#bx-yjc-refresh');
          if (rf) rf.addEventListener('click', function (ev) {
            ev.stopPropagation();
            window.__bxPendingCmd = 'quota';
            var t = yjCardEl.querySelector('.bx-yjc-sub'); if (t) t.textContent = '正在刷新…';
            if (yjRefTimer) clearTimeout(yjRefTimer);
            yjRefTimer = setTimeout(function () { yjRefTimer = 0; yjCardSig = ''; try { renderQuotaUI(); } catch (e) { } }, 8000);
          });
        }
      } else {
        yjCardSig = '';
      }
    }
  }
  function escapeHtml(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }

  // 宿主推送接口
  window.__bxSetQuota = function (q) {
    window.__bxQuota = q;
    window.__bxQuotaErr = (q && q.err) ? q.err : '';
    window.__bxQuotaSeq = (window.__bxQuotaSeq || 0) + 1;
    if (yjRefTimer) { clearTimeout(yjRefTimer); yjRefTimer = 0; }
    try { renderQuotaUI(); } catch (e) { }
  };
  // 宿主标题栏积分芯片点击 / 点标题栏空白时调用
  window.__bxToggleYjCard = function () {
    if (!cfg.yj.on) return;
    yjOpen = !yjOpen;
    try { renderQuotaUI(); } catch (e) { }
  };
  window.__bxCloseYjCard = function () {
    if (!yjOpen) return;
    yjOpen = false;
    try { renderQuotaUI(); } catch (e) { }
  };
  window.__bxTakeCmd = function () {
    try { window.__bxHostBeat = Date.now(); } catch (e) { }
    try {
      if (window.__bxCmdQueue && window.__bxCmdQueue.length) return window.__bxCmdQueue.shift();
    } catch (e) { }
    var c = window.__bxPendingCmd || '';
    window.__bxPendingCmd = null;
    return c;
  };

  // ------------------------------------------------------------------ 面板
  // 浮钮动态贴在输入框上方 14px，面板再悬在浮钮上方 10px；窗口尺寸/输入框高度变化时保持不遮挡
  function updateFabPos() {
    try {
      if (!fabEl) return;
      var comp = document.querySelector('.bx-composer');
      var bottom = 96;
      if (comp) {
        var r = comp.getBoundingClientRect();
        if (r.height > 0 && r.top > 80 && r.top < window.innerHeight) bottom = Math.round(window.innerHeight - r.top + 14);
      }
      bottom = Math.max(96, Math.min(bottom, Math.round(window.innerHeight * 0.55)));
      fabEl.style.bottom = bottom + 'px';
      var rs = document.documentElement.style;
      rs.setProperty('--bx-fab-bottom', bottom + 'px');
      rs.setProperty('--bx-panel-bottom', (bottom + 48) + 'px');
    } catch (e) { }
  }
  function buildPanel() {
    if (panelBuilt) return;
    if (!document.body) return;
    if (document.getElementById('bx-fab')) { fabEl = document.getElementById('bx-fab'); panelEl = document.getElementById('bx-panel'); panelBuilt = true; return; }

    fabEl = document.createElement('div');
    fabEl.id = 'bx-fab'; fabEl.title = '不虚 · 质肤（点我换配色）'; fabEl.textContent = '质';
    fabEl.setAttribute('role', 'button'); fabEl.setAttribute('tabindex', '0'); fabEl.setAttribute('aria-label', '打开不虚·质肤面板');
    fabEl.addEventListener('click', function (ev) { ev.stopPropagation(); togglePanel(); });
    fabEl.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); togglePanel(); } });
    document.body.appendChild(fabEl);

    panelEl = document.createElement('div');
    panelEl.id = 'bx-panel';
    panelEl.setAttribute('role', 'dialog'); panelEl.setAttribute('aria-label', '不虚 · 质肤 面板');
    panelEl.addEventListener('click', function (ev) { ev.stopPropagation(); });
    panelEl.innerHTML =
      '<div class="bx-p-head"><span class="bx-p-title">不虚 · 质肤</span><span class="bx-p-sub">豆包版 · 18 套配色</span></div>' +
      '<div class="bx-p-desc">给豆包换一身有质感的皮。点什么马上变，自动记住。</div>' +
      '<div class="bx-sec-h">配色</div><div class="bx-grid" id="bx-grid"></div>' +
      '<div class="bx-sec-h">质感</div>' +
      '<div class="bx-opt-row"><div class="bx-opt" id="bx-opt-paper">纸纹</div><div class="bx-opt" id="bx-opt-glass">玻璃：柔和</div><div class="bx-opt" id="bx-opt-typo">排印优化</div></div>' +
      '<div class="bx-sec-h">布局</div>' +
      '<div class="bx-row"><label>侧栏宽度</label><input type="range" id="bx-r-sidew" aria-label="侧栏宽度" min="220" max="360" step="4"><span class="bx-val" id="bx-v-sidew"></span></div>' +
      '<div class="bx-row"><label>侧栏行高</label><input type="range" id="bx-r-rowh" aria-label="侧栏行高" min="24" max="40" step="2"><span class="bx-val" id="bx-v-rowh"></span></div>' +
      '<div class="bx-row"><label>内容列宽</label><input type="range" id="bx-r-colmax" aria-label="内容列宽" min="680" max="1400" step="20"><span class="bx-val" id="bx-v-colmax" role="button" tabindex="0" aria-label="内容列宽：点击恢复默认"></span></div>' +
      '<div class="bx-sec-h">头像</div>' +
      '<div class="bx-opt-row"><div class="bx-opt" id="bx-opt-av">对话头像</div><div class="bx-row" style="flex:1;gap:6px;padding:0"><span class="bx-av-prev" id="bx-av-prev"></span><span class="bx-btn" id="bx-av-up">换一张图</span><span class="bx-btn" id="bx-av-reset">默认</span></div></div>' +
      '<div class="bx-row"><label>头像尺寸</label><input type="range" id="bx-r-avsize" aria-label="头像尺寸" min="18" max="56" step="1"><span class="bx-val" id="bx-v-avsize"></span></div>' +
      '<div class="bx-row"><label>头像圆角</label><input type="range" id="bx-r-avrad" aria-label="头像圆角" min="0" max="50" step="1"><span class="bx-val" id="bx-v-avrad"></span></div>' +
      '<div class="bx-sec-h">思考强度条</div>' +
      '<div class="bx-opt-row"><div class="bx-opt" id="bx-opt-eff">强度条</div><div class="bx-opt" id="bx-opt-dust">星尘粒子</div><div class="bx-opt" id="bx-opt-mat">材质刻度</div></div>' +
      '<div class="bx-row"><label>强度条配色</label><select class="bx-select" id="bx-eff-grad" aria-label="推理强度条配色"></select><span class="bx-grad-prev" id="bx-grad-prev" title="当前强度条渐变"></span></div>' +
      '<div class="bx-sec-h">余笺 · 右上角积分</div>' +
      '<div class="bx-opt-row"><div class="bx-opt" id="bx-opt-yj">显示余笺</div></div>' +
      '<div class="bx-host-tip" id="bx-host-tip">注入器未运行：标题栏自绘按钮和积分自动刷新已暂停，这里显示的是缓存积分。双击桌面「豆包质肤」快捷方式即可恢复（看护通常 1 分钟内也会自动拉起）。</div>' +
      '<div class="bx-foot"><span><span class="bx-link" id="bx-act-reload">刷新页面</span>　<span class="bx-link" id="bx-act-restart">重启豆包</span></span><span class="bx-link bx-reset" id="bx-reset">恢复默认</span></div>';
    document.body.appendChild(panelEl);

    var grid = panelEl.querySelector('#bx-grid');
    ORDER.forEach(function (id) {
      var p = PALETTES[id]; if (!p) return;
      var c = p.colors;
      var card = document.createElement('div');
      var lab = (p.label && p.label.zh) ? p.label.zh : (typeof p.label === 'string' ? p.label : id);
      card.className = 'bx-card'; card.setAttribute('data-pid', id); card.title = lab; card.setAttribute('role', 'button'); card.setAttribute('tabindex', '0');
      var sw = document.createElement('div'); sw.className = 'bx-sw';
      sw.style.background = 'linear-gradient(90deg,' + c.sidebar + ' 0 33%,' + c.bgBase + ' 33% 67%,' + c.accent + ' 67% 100%)';
      var nm = document.createElement('div'); nm.className = 'bx-nm'; nm.textContent = lab;
      card.appendChild(sw); card.appendChild(nm);
      card.addEventListener('click', function () { cfg.palette = id; saveCfg(); applyTheme(); });
      grid.appendChild(card);
    });

    var gsel = panelEl.querySelector('#bx-eff-grad');
    if (gsel) {
      var ghtml = '<option value="auto">跟随配色（推荐）</option>';
      Object.keys(GRADIENTS).forEach(function (gid) { var gg = GRADIENTS[gid]; ghtml += '<option value="' + gid + '">' + (gg.label || gid) + '</option>'; });
      gsel.innerHTML = ghtml;
    }

    var $ = function (id) { return panelEl.querySelector('#' + id); };
    $('bx-opt-paper').addEventListener('click', function () { cfg.paper = !cfg.paper; saveCfg(); applyTheme(); });
    $('bx-opt-typo').addEventListener('click', function () { cfg.typo = !cfg.typo; saveCfg(); applyTheme(); });
    $('bx-opt-glass').addEventListener('click', function () { cfg.glass = cfg.glass === 'soft' ? 'full' : (cfg.glass === 'full' ? 'off' : 'soft'); saveCfg(); applyTheme(); });
    $('bx-r-sidew').addEventListener('input', function () { cfg.lay.sideW = parseInt(this.value, 10); saveCfg(); applyTheme(); });
    $('bx-r-rowh').addEventListener('input', function () { cfg.lay.rowH = parseInt(this.value, 10); saveCfg(); applyTheme(); });
    $('bx-r-colmax').addEventListener('input', function () { cfg.lay.colMax = parseInt(this.value, 10); saveCfg(); applyTheme(); });
    $('bx-v-colmax').addEventListener('click', function () { cfg.lay.colMax = 0; saveCfg(); applyTheme(); });
    $('bx-opt-av').addEventListener('click', function () { cfg.av.on = !cfg.av.on; saveCfg(); applyTheme(); });
    $('bx-r-avsize').addEventListener('input', function () { cfg.av.size = parseInt(this.value, 10); saveCfg(); applyTheme(); });
    $('bx-r-avrad').addEventListener('input', function () { cfg.av.rad = parseInt(this.value, 10); saveCfg(); applyTheme(); });
    $('bx-av-reset').addEventListener('click', function () { cfg.av.user = ''; cfg.av.on = true; saveCfg(); applyTheme(); });
    $('bx-av-up').addEventListener('click', function () { pickAvatar(); });
    $('bx-opt-eff').addEventListener('click', function () { cfg.eff.on = !cfg.eff.on; saveCfg(); applyTheme(); });
    $('bx-opt-dust').addEventListener('click', function () { cfg.eff.dust = !cfg.eff.dust; saveCfg(); applyTheme(); });
    $('bx-opt-mat').addEventListener('click', function () { cfg.eff.mat = !cfg.eff.mat; saveCfg(); applyTheme(); });
    $('bx-eff-grad').addEventListener('change', function () { cfg.eff.grad = this.value; saveCfg(); applyTheme(); });
    $('bx-opt-yj').addEventListener('click', function () { cfg.yj.on = !cfg.yj.on; saveCfg(); applyTheme(); renderQuotaUI(); });
    $('bx-reset').addEventListener('click', function () { cfg = defaultCfg(); saveCfg(); applyTheme(); renderQuotaUI(); });
    var confirmRestart = 0;
    $('bx-act-reload').addEventListener('click', function () { window.__bxPendingCmd = 'reload'; });
    $('bx-act-restart').addEventListener('click', function () {
      var el = this;
      if (Date.now() - confirmRestart < 4000) { window.__bxPendingCmd = 'restart'; confirmRestart = 0; el.textContent = '重启豆包'; return; }
      confirmRestart = Date.now(); el.textContent = '再点一次确认重启'; el.style.color = 'var(--bx-accent)';
      setTimeout(function () { if (Date.now() - confirmRestart >= 3900) { el.textContent = '重启豆包'; el.style.color = ''; } }, 4100);
    });

    // 面板内可点控件补上键盘可达性（Tab 聚焦 + Enter/Space 触发）
    var kbEls = panelEl.querySelectorAll('.bx-opt,.bx-btn,.bx-card,.bx-link');
    for (var ki = 0; ki < kbEls.length; ki++) { kbEls[ki].setAttribute('role', 'button'); kbEls[ki].setAttribute('tabindex', '0'); }
    panelEl.addEventListener('keydown', function (ev) {
      if ((ev.key === 'Enter' || ev.key === ' ') && ev.target && ev.target.getAttribute && ev.target.getAttribute('role') === 'button') {
        ev.preventDefault();
        try { ev.target.click(); } catch (e) { }
      }
    });

    document.addEventListener('mousedown', function (ev) {
      if (panelEl && panelEl.classList.contains('bx-show')) {
        if (!panelEl.contains(ev.target) && !(fabEl && fabEl.contains(ev.target))) { panelEl.classList.remove('bx-show'); if (fabEl) fabEl.classList.remove('bx-open'); }
      }
      if (yjOpen && yjCardEl && !yjCardEl.contains(ev.target) && !(yjEl && yjEl.contains(ev.target))) { yjOpen = false; renderQuotaUI(); }
    }, true);

    panelBuilt = true;
    updatePanelState();
  }

  var fileInput = null;
  function pickAvatar() {
    if (!fileInput) {
      fileInput = document.createElement('input');
      fileInput.type = 'file'; fileInput.accept = 'image/png,image/jpeg,image/webp,image/*';
      fileInput.style.display = 'none';
      fileInput.addEventListener('change', function () {
        var f = fileInput.files && fileInput.files[0];
        if (!f) return;
        var fr = new FileReader();
        fr.onload = function () {
          var img = new Image();
          img.onload = function () {
            try {
              var s = Math.min(img.width, img.height);
              var cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
              var ctx = cv.getContext('2d');
              ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 128, 128);
              cfg.av.user = cv.toDataURL('image/png');
              cfg.av.on = true;
              saveCfg(); applyTheme();
            } catch (e) { }
          };
          img.src = fr.result;
        };
        fr.readAsDataURL(f);
        fileInput.value = '';
      });
      document.body.appendChild(fileInput);
    }
    fileInput.click();
  }

  function updatePanelState() {
    if (!panelEl) return;
    var p = PALETTES[cfg.palette] || PALETTES.tanjin;
    var qsa = function (sel) { return panelEl.querySelectorAll(sel); };
    var cards = qsa('.bx-card');
    for (var i = 0; i < cards.length; i++) cards[i].classList.toggle('bx-active', cards[i].getAttribute('data-pid') === cfg.palette);
    var setTxt = function (id, t) { var e = panelEl.querySelector('#' + id); if (e) e.textContent = t; };
    var setOn = function (id, on) { var e = panelEl.querySelector('#' + id); if (e) e.classList.toggle('bx-on', !!on); };
    var setVal = function (id, v) { var e = panelEl.querySelector('#' + id); if (e && document.activeElement !== e) e.value = v; };
    setOn('bx-opt-paper', cfg.paper);
    setOn('bx-opt-typo', cfg.typo);
    var glassTxt = cfg.glass === 'soft' ? '玻璃：柔和' : (cfg.glass === 'full' ? '玻璃：完整' : '玻璃：关闭');
    var gEl = panelEl.querySelector('#bx-opt-glass'); if (gEl) { gEl.textContent = glassTxt + (p.scheme === 'dark' ? '' : '（浅色无效）'); gEl.classList.toggle('bx-on', p.scheme === 'dark' && cfg.glass !== 'off'); }
    setVal('bx-r-sidew', cfg.lay.sideW); setTxt('bx-v-sidew', cfg.lay.sideW + 'px');
    setVal('bx-r-rowh', cfg.lay.rowH); setTxt('bx-v-rowh', cfg.lay.rowH + 'px');
    setVal('bx-r-colmax', cfg.lay.colMax > 0 ? cfg.lay.colMax : 680);
    var vc = panelEl.querySelector('#bx-v-colmax'); if (vc) { vc.textContent = cfg.lay.colMax > 0 ? cfg.lay.colMax + 'px' : '默认'; vc.title = '点一下回默认（跟随窗口）'; vc.style.cursor = 'pointer'; }
    setOn('bx-opt-av', cfg.av.on);
    setVal('bx-r-avsize', cfg.av.size); setTxt('bx-v-avsize', cfg.av.size + 'px');
    setVal('bx-r-avrad', cfg.av.rad); setTxt('bx-v-avrad', cfg.av.rad + '%');
    setOn('bx-opt-eff', cfg.eff.on); setOn('bx-opt-dust', cfg.eff.dust); setOn('bx-opt-mat', cfg.eff.mat);
    var gv = (cfg.eff.grad && GRADIENTS[cfg.eff.grad]) ? cfg.eff.grad : 'auto';
    setVal('bx-eff-grad', gv);
    var gp = panelEl.querySelector('#bx-grad-prev');
    if (gp) { var gname = gv === 'auto' ? (p.effort || 'codex') : gv; gp.title = '当前强度条渐变：' + ((GRADIENTS[gname] && GRADIENTS[gname].label) || gname); }
    updateFabPos();
    setOn('bx-opt-yj', cfg.yj.on);
    var htip = panelEl.querySelector('#bx-host-tip'); if (htip) htip.style.display = hostMissing() ? 'block' : 'none';
  }

  function togglePanel() {
    if (!panelEl) buildPanel();
    if (!panelEl) return;
    var show = !panelEl.classList.contains('bx-show');
    panelEl.classList.toggle('bx-show', show);
    if (fabEl) fabEl.classList.toggle('bx-open', show);
  }

  // 是否有「真的显示着」的 Radix 菜单（豆包会残留 display:none 但 data-state=open 的旧菜单，不能只看属性）
  function menuVisible() {
    var ms = document.querySelectorAll('[role="menu"]');
    for (var i = 0; i < ms.length; i++) { var r = ms[i].getBoundingClientRect(); if (r.width > 4 && r.height > 4) return true; }
    return false;
  }
  // ------------------------------------------------------------------ 任务清单（DSH 风格：头部计数 + 分段进度条 + 绿点列表）
  var TASK_HEAD_ICON = '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="2.5" cy="4.5" r="1.2" fill="currentColor"/><path d="M6 4.5h7.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="2.5" cy="11.5" r="1.2" fill="currentColor"/><path d="M6 11.5h7.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  var TASK_HEAD_CHEV = '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function decorateTaskPanel() {
    var list = document.querySelector('[class*="list-AoU_2g"]');
    if (!list) return;
    var items = list.querySelectorAll('[class*="item-SSZz7k"]');
    var total = items.length;
    if (!total) return;
    var states = [], done = 0;
    for (var i = 0; i < total; i++) {
      var st = items[i].getAttribute('data-task-status') || '1';
      states.push(st);
      if (st === '3') done++;
    }
    var head = list.querySelector(':scope > .bx-task-head');
    if (!head) {
      head = document.createElement('div');
      head.className = 'bx-task-head';
      head.setAttribute('aria-hidden', 'true');
      list.appendChild(head);
    }
    var sig = states.join(',');
    if (head.getAttribute('data-sig') === sig) return;
    head.setAttribute('data-sig', sig);
    var segs = '';
    for (var j = 0; j < total; j++) segs += '<i class="' + (states[j] === '3' ? 'done' : states[j] === '2' ? 'active' : 'pending') + '"></i>';
    head.innerHTML = '<div class="bx-task-row"><span class="bx-task-ico">' + TASK_HEAD_ICON + '</span><span class="bx-task-title">任务</span><span class="bx-task-sub">' + done + ' 已完成</span><span class="bx-task-count">已完成 ' + done + '/' + total + '</span><span class="bx-task-chev">' + TASK_HEAD_CHEV + '</span></div><div class="bx-task-seg">' + segs + '</div>';
  }
  // ------------------------------------------------------------------ DOM 刷新（节流）
  function refreshDom() {
    try { markComposer(); } catch (e) { }
    try { markMessages(); } catch (e) { }
    try { markAvatarImg(); } catch (e) { }
    try { decorateEffortMenu(); } catch (e) { }
    try { syncMiniEffort(); } catch (e) { }
    try { decorateTaskPanel(); } catch (e) { }
    try { ensureYj(); if (yjOpen && menuVisible()) yjOpen = false; renderQuotaUI(); } catch (e) { }
    try { updateFabPos(); } catch (e) { }
  }
  var lastDom = 0;
  function refreshDomThrottled() {
    var now = Date.now();
    if (now - lastDom < 300) { if (!refreshDom.__t) refreshDom.__t = setTimeout(function () { refreshDom.__t = 0; lastDom = Date.now(); refreshDom(); }, 320); return; }
    lastDom = now; refreshDom();
  }
  // 模型菜单一出现就处理（不等 300ms 节流，避免原生「推理强度」行露一下再消失）
  var effRaf = 0;
  function scheduleEffortDecorate() {
    if (effRaf) return;
    var run = function () { effRaf = 0; try { decorateEffortMenu(); } catch (e) { } };
    if (window.requestAnimationFrame) effRaf = requestAnimationFrame(run);
    else effRaf = setTimeout(run, 16);
  }

  // ------------------------------------------------------------------ 启动
  function boot() {
    applyTheme();
    buildPanel();
    refreshDom();
    try {
      var mo = new MutationObserver(function () {
        refreshDomThrottled();
        // 菜单结构一变就同步收编（在下一帧绘制前），不能等节流，否则原生「推理强度」行会露出来
        try { decorateEffortMenu(); } catch (e) { }
        scheduleEffortDecorate();
      });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) { }
    setInterval(refreshDom, 1200);
    window.addEventListener('resize', function () { renderQuotaUI(); updateFabPos(); });
    try { if (cfg.yj.on) window.__bxPendingCmd = 'quota'; } catch (e) { }   // 页面刚加载：开启余笺时才向宿主索要积分
  }
  if (document.body) boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();