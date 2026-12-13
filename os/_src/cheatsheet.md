<section class="hero" style="padding-bottom:26px;margin-bottom:26px">
  <span class="kicker">Formula sheet · 21 张</span>
  <h1>计算题速查</h1>
  <p>六道综合题、九十分，基本都在这二十一张卡片里。每张卡片给出"考场上照着写"的式子和一个最容易漏的细节。打印出来（Ctrl + P）考前十分钟过一遍。</p>
  <div class="hero-actions">
    <a class="btn btn-primary" href="bank.html">去刷真题</a>
    <a class="btn btn-secondary" href="#" onclick="window.print();return false;">打印这一页</a>
  </div>
</section>

<div class="sheet-grid">

<div class="sheet">
  <h3><span class="dot"></span>01 调度四指标</h3>
  <span class="fx-line">周转时间 = 完成时间 − 到达时间</span>
  <span class="fx-line">带权周转 = 周转时间 ÷ 服务时间</span>
  <span class="fx-line">平均周转 = Σ周转 ÷ n</span>
  <ul>
    <li>响应时间 = 首次获得 CPU 的时刻 − 到达时刻（<strong>分时、交互</strong>才看它）</li>
    <li>批处理系统看<strong>周转、吞吐、利用率</strong>，不看响应时间</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>02 响应比 HRRN</h3>
  <span class="fx-line">R = (等待时间 + 要求服务时间) ÷ 要求服务时间</span>
  <span class="fx-line">R = 1 + 等待时间 ÷ 服务时间</span>
  <ul>
    <li>每次调度选 <strong>R 最大</strong>的作业；非抢占</li>
    <li>等待越久 R 越大 → 长作业不会被饿死</li>
    <li>R 越小 → 短作业越占优；R 越大 → 长作业终于熬出头</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>03 五种调度算法一句话</h3>
  <ul>
    <li><em>FCFS</em>：按到达先后，非抢占；<strong>有利于长作业、CPU 繁忙型</strong></li>
    <li><em>SJF</em>：每次挑服务时间最短的；平均周转最小，但长作业<strong>饥饿</strong></li>
    <li><em>HRRN</em>：看响应比，FCFS 与 SJF 的折中</li>
    <li><em>RR</em>：时间片轮转；q 太大退化成 FCFS，q 太小切换开销大</li>
    <li><em>多级反馈队列</em>：短作业快、长作业不饿死，综合最优</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>04 死锁四条件 + 安全阈值</h3>
  <span class="fx-line">系统资源总数 ≥ n × (m − 1) + 1 ⇒ 一定不死锁</span>
  <ul>
    <li>n = 进程数，m = <strong>每个进程对同类资源的最大需求量</strong></li>
    <li>四个必要条件：互斥、不可剥夺、请求并保持、循环等待</li>
    <li>破坏<strong>互斥</strong>是不合理的（临界资源本来就该互斥）</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>05 银行家算法</h3>
  <span class="fx-line">Need = Max − Allocation</span>
  <span class="fx-line">Available = 资源总量 − Σ Allocation</span>
  <ul>
    <li>① 找 Need ≤ Available 的进程，让它跑完，② Available += 它的 Allocation，③ 重复</li>
    <li>能全部排完 ⇒ 存在<strong>安全序列</strong>，系统安全</li>
    <li><strong>安全状态不一定不死锁，不安全状态可能死锁</strong></li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>06 信号量取值范围</h3>
  <span class="fx-line">互斥：mutex = 1，n 个进程竞争 → 取值 1 … −(n − 1)</span>
  <ul>
    <li>值为负，其绝对值 = 等待队列中的进程数</li>
    <li>例：5 个哲学家、5 根筷子，<em>每根筷子只被相邻两人争用</em>，取值 1 ~ −1（不是 −4，这是真题陷阱）</li>
    <li>P 操作可能阻塞；V 操作可能唤醒</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>07 分页地址变换</h3>
  <span class="fx-line">页号 = 逻辑地址 ÷ 页大小（整除）</span>
  <span class="fx-line">页内偏移 = 逻辑地址 mod 页大小</span>
  <span class="fx-line">物理地址 = 块号 × 页大小 + 页内偏移</span>
  <ul>
    <li>页大小 4KB 时：页号看<strong>高位</strong>，偏移看<strong>低 12 位</strong></li>
    <li>先查页表得块号，再拼地址；有快表先查快表</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>08 分段与段页式</h3>
  <span class="fx-line">分段：段号 + 段内偏移，段表存【段长, 基址】</span>
  <span class="fx-line">段页式：段号 + 页号 + 页内偏移</span>
  <ul>
    <li>分段先<strong>越界检查</strong>（偏移 &lt; 段长），再拼物理地址</li>
    <li>段页式要<strong>查两次表</strong>（段表 → 页表），访存次数更多</li>
    <li>分段便于共享与保护，分页对用户透明</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>09 虚拟存储与缺页</h3>
  <span class="fx-line">缺页率 = 缺页次数 ÷ 总访问次数</span>
  <span class="fx-line">EAT = (1 − p) × 访存时间 + p × 缺页处理时间</span>
  <ul>
    <li>OPT 最优但不可实现；FIFO 有 <strong>Belady 异常</strong>；LRU 属堆栈类，无 Belady</li>
    <li>抖动：分配的物理块太少，刚换出又要换入</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>10 单缓冲 / 双缓冲</h3>
  <span class="fx-line">单缓冲：每块耗时 = max(C, T) + M</span>
  <span class="fx-line">双缓冲：每块耗时 = max(C + M, T)</span>
  <ul>
    <li>T = 数据输入缓冲区；M = 缓冲区 → 用户区；C = CPU 处理</li>
    <li>判据：先比 C 与 T，再决定谁等谁——<strong>画时间轴最稳</strong></li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>11 磁盘访问时间</h3>
  <span class="fx-line">Ta = 寻道时间 + 旋转延迟 + 传输时间</span>
  <span class="fx-line">平均旋转延迟 = 60 ÷ (2 × 转速 rpm) 秒</span>
  <ul>
    <li>寻道靠<strong>磁盘调度算法</strong>优化，旋转靠"按扇区编号排序"优化</li>
    <li>例：7200 rpm → 一圈 8.33 ms → 平均旋转延迟 4.17 ms</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>12 磁盘调度</h3>
  <ul>
    <li><em>FCFS</em>：按请求顺序，最公平、最慢</li>
    <li><em>SSTF</em>：总选最近的，平均寻道最短，但<strong>远端请求可能饥饿</strong></li>
    <li><em>SCAN（电梯）</em>：单向扫到底再折返，到端点才换向</li>
    <li><em>C-SCAN</em>：扫到底直接<strong>快速返回</strong>起点，回程不服务</li>
    <li>算"总移动磁道数"：把路径依次相减取绝对值再累加</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>13 位示图：字号与位号</h3>
  <span class="fx-line">块号从 1 起：字号 = ⌈块号 ÷ 字长⌉，位号 = (块号−1) mod 字长 + 1</span>
  <span class="fx-line">块号从 0 起：字号 = ⌊块号 ÷ 字长⌋，位号 = 块号 mod 字长</span>
  <ul>
    <li><strong>先看题目块号从几开始</strong>，这是最大的坑</li>
    <li>例：8 字 × 32 位，块号 100（1 起）→ 字号 4、位号 4</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>14 索引文件最大容量</h3>
  <span class="fx-line">每个索引块能存 = 块大小 ÷ 地址项大小</span>
  <span class="fx-line">总容量 = 直接块 + 一级项×块 + 二级项²×块 + …</span>
  <ul>
    <li>例：7 项（4 直接 + 2 一级 + 1 二级），块 256B，地址 4B → 每块 64 项</li>
    <li>4×256 + 2×64×256 + 1×64²×256 = <strong>1057 KB</strong></li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>15 目录检索访盘次数</h3>
  <span class="fx-line">每块目录项数 = 盘块大小 ÷ FCB 大小</span>
  <span class="fx-line">目录块数 = 目录项总数 ÷ 每块项数</span>
  <span class="fx-line">平均访盘 = (目录块数 + 1) ÷ 2</span>
  <ul>
    <li>例：FCB 64B、块 1KB、3200 项 → 200 块 → 平均 <strong>100</strong> 次</li>
    <li>两级目录、当前目录都能减少访盘次数</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>16 三种文件物理结构</h3>
  <ul>
    <li><em>连续</em>：随机访问快、适合顺序/视频；难扩展、有外部碎片</li>
    <li><em>链接</em>：无碎片、易扩展；<strong>只能顺序访问</strong>，指针占空间</li>
    <li><em>索引</em>：支持随机访问、易扩展；索引块有开销</li>
    <li>FCB 里：连续结构需要【首块地址 + 文件长度】</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>17 进程状态转换</h3>
  <ul>
    <li>就绪 → 运行：被调度</li>
    <li>运行 → 就绪：时间片用完 / 被抢占</li>
    <li>运行 → 阻塞：<strong>主动</strong>请求 I/O 或等待事件</li>
    <li>阻塞 → 就绪：<strong>被动</strong>，事件完成</li>
    <li>单 CPU、n 个进程：就绪队列最多 <em>n−1</em>，等待队列最多 <em>n</em></li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>18 临界区四准则</h3>
  <ul>
    <li>空闲让进、忙则等待、有限等待、让权等待</li>
    <li>"无限等待"是<strong>假准则</strong>（真题原题）</li>
    <li>让权等待 = 进不去就释放 CPU，别忙等</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>19 I/O 控制方式演进</h3>
  <ul>
    <li><em>程序直接控制</em>：CPU 轮询，全程陪着</li>
    <li><em>中断驱动</em>：一个字节一次中断，CPU 可干别的</li>
    <li><em>DMA</em>：<strong>一块</strong>数据一次中断，CPU 只在头尾参与</li>
    <li><em>通道</em>：<strong>一组</strong>数据块，通道自己执行通道程序</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>20 判断改错怎么拿满 5 分</h3>
  <ul>
    <li>第一步：明确写"<strong>该说法错误</strong>"</li>
    <li>第二步：<strong>定位错词</strong>，只改那一个词（多/单、可/不可、并行/并发）</li>
    <li>第三步：把改后的整句重写一遍</li>
    <li>常见改错点：自动/手动、外围机/主机、抢占/非抢占、同时/分时</li>
  </ul>
</div>

<div class="sheet">
  <h3><span class="dot"></span>21 前趋图 → PV 代码</h3>
  <span class="fx-line">每条边一个信号量，初值 0；前驱末尾 V，后继开头 P</span>
  <ul>
    <li>几条<em>出边</em>写几个 V，几条<em>入边</em>写几个 P</li>
    <li>例：S1→S2、S1→S3、S2→S4、S3→S4 ⇒ 4 条边、4 个信号量</li>
    <li>前趋同步初值 <b>0</b>（等事件），互斥初值 <b>1</b>（抢资源）</li>
  </ul>
  <span class="fx-line">P1{ S1; V(a); V(b); }　P2{ P(a); S2; V(c); }</span>
  <span class="fx-line">P3{ P(b); S3; V(d); }　P4{ P(c); P(d); S4; }</span>
  <ul>
    <li>反向考法：<em>V 所在的段 → P 所在的段</em>，就是一条边</li>
  </ul>
</div>

</div>

::: key 考场顺序建议
先扫一遍六道综合题，<strong>先做最熟的那道</strong>（通常是调度或页面置换）建立手感，再回头啃地址变换和银行家。判断改错放最后，两分钟一道，别恋战。
:::
