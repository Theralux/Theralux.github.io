<section class="hero">
  <span class="kicker">Operating Systems · 期末复习</span>
  <h1>把操作系统的考点<br><em>串成一条线。</em></h1>
  <p>按河南理工大学《操作系统》期末复习纲要的九个专题重排：每个考点先讲人话，再给计算模板，最后拿慕课单元测验的原题练手。配套 108 道选择题、20 道慕课大题与 21 个计算模板，够你把 90 分综合题一题一题啃下来。</p>
  <div class="hero-actions">
    <a class="btn btn-primary" href="ch01.html">从第一章开始
      <svg viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </a>
    <a class="btn btn-secondary" href="bank.html">直接刷真题</a>
    <a class="btn btn-secondary" href="cheatsheet.html">计算速查</a>
  </div>
  <div class="hero-stats">
    <div class="stat"><strong>9</strong><span>专题 / CHAPTERS</span></div>
    <div class="stat"><strong>108</strong><span>选择题 / QUESTIONS</span></div>
    <div class="stat"><strong>20</strong><span>大题 / BIG QUESTIONS</span></div>
    <div class="stat"><strong>21</strong><span>计算模板 / TEMPLATES</span></div>
    <div class="stat"><strong>90</strong><span>综合题分值 / POINTS</span></div>
  </div>
</section>

<h2 style="margin-top:0">先搞清楚这场考试长什么样</h2>

复习纲要里写得明明白白：

| 题型 | 数量 | 分值 | 说明 |
| --- | --- | --- | --- |
| 判断改错题 | 2 道 | 各 5 分，共 10 分 | 先判断对错，**再改错**；只写"对/错"通常拿不到满分 |
| 综合题 | 90 分 | 3 道大题 / 17 小问（A 卷） | **设计型**：给一个场景，让你设计调度、内存、文件系统，再追问"为什么" |

::: key 一句话策略
10 分的判断改错靠"背细节"；90 分的综合题，**A 卷考的是"设计 + 讲理由"**（不是死算），所以每章除了计算模板，还给了"选型—对比—机制—边界"四步答法。计算功底仍然要练——复习纲要提到的 6 道综合题里，调度、置换、地址变换这类计算照旧会出现。
:::

::: key 考前 30 分钟只看这一页
[考前速背](subei.html) 严格按《期末复习纲要》的九个专题排，每个专题一张表，只留"考场上必须想起来的那句话"；后面还附了八套综合题答题模板（调度、PV、银行家、地址变换、页面置换、文件计算、设计题、判断改错）。
:::

::: note 先看这个：大题精练
期末六道综合题一共 90 分，全靠大题撑着。我把慕课**七次作业的 20 道大题**单独整理成了 [大题精练](dati.html)——题目在外、解析收起，先自己写一遍再对答案。里面还标了截图草稿里算错的几处，正好用来查自己的坑。
:::

::: note 两套完整试卷
[A 卷真题](exam.html) 已按原卷电子化，逐题给出参考答案与踩分点；[模拟卷 B](mock.html) 按同样的题型和分值仿写，场景换成"教学终端 + 科研批处理"，九个专题全覆盖，另含 4 个计算小问。建议先做模拟卷，再拿 A 卷对答案。
:::

## 九章复习地图

<div class="card-grid">
  <a class="card" href="ch01.html">
    <div class="card-top"><span class="card-no">CH 01</span></div>
    <h3>操作系统引论</h3>
    <p>三类系统对比表、四大特征、双态与特权指令、系统调用与原语。</p>
    <div class="card-tags"><span class="tag">对比表</span><span class="tag amber">22 题</span></div>
  </a>
  <a class="card" href="ch02.html">
    <div class="card-top"><span class="card-no">CH 02</span></div>
    <h3>进程的描述与控制</h3>
    <p>前趋图、五状态转换、PCB、线程、进程通信与信号量入门。</p>
    <div class="card-tags"><span class="tag">状态图</span><span class="tag amber">29 题</span></div>
  </a>
  <a class="card" href="ch03.html">
    <div class="card-top"><span class="card-no">CH 03</span></div>
    <h3>处理机调度</h3>
    <p>FCFS、SJF、HRRN、RR、多级反馈队列，周转时间全套算法。</p>
    <div class="card-tags"><span class="tag">必考计算</span><span class="tag amber">16 题</span></div>
  </a>
  <a class="card" href="ch04.html">
    <div class="card-top"><span class="card-no">CH 04</span></div>
    <h3>进程同步与死锁</h3>
    <p>临界区四准则、PV 操作、生产者消费者、银行家算法。</p>
    <div class="card-tags"><span class="tag">PV 编程</span><span class="tag amber">17 题</span></div>
  </a>
  <a class="card" href="ch05.html">
    <div class="card-top"><span class="card-no">CH 05</span></div>
    <h3>存储器管理</h3>
    <p>动态分区四算法、分页、分段、段页式与地址变换。</p>
    <div class="card-tags"><span class="tag">地址变换</span><span class="tag ghost">无慕课题</span></div>
  </a>
  <a class="card" href="ch06.html">
    <div class="card-top"><span class="card-no">CH 06</span></div>
    <h3>虚拟存储器</h3>
    <p>局部性原理、请求分页、FIFO/LRU 置换、缺页率与抖动。</p>
    <div class="card-tags"><span class="tag">必考计算</span><span class="tag amber">8 题</span></div>
  </a>
  <a class="card" href="ch07.html">
    <div class="card-top"><span class="card-no">CH 07</span></div>
    <h3>输入输出系统</h3>
    <p>四种 I/O 控制方式、单双缓冲计算、SPOOLing、磁盘调度。</p>
    <div class="card-tags"><span class="tag">缓冲公式</span><span class="tag ghost">无慕课题</span></div>
  </a>
  <a class="card" href="ch08.html">
    <div class="card-top"><span class="card-no">CH 08</span></div>
    <h3>文件系统</h3>
    <p>逻辑/物理结构、FCB 与 inode、目录检索、文件共享。</p>
    <div class="card-tags"><span class="tag">结构对比</span><span class="tag amber">16 题</span></div>
  </a>
  <a class="card" href="ch09.html">
    <div class="card-top"><span class="card-no">CH 09</span></div>
    <h3>磁盘存储器管理</h3>
    <p>磁盘地址、位示图字号位号、成组链接、索引文件容量。</p>
    <div class="card-tags"><span class="tag">必考计算</span><span class="tag ghost">并入第 8 章题</span></div>
  </a>
</div>

## 怎么用这份讲义

::: steps
1. **先看考点地图**：每章开头那张表，告诉你"这个考点会怎么考"。表里标"必须背"的，考前一周每天过一遍。
2. **读"人话"部分**：讲义刻意用小饭店、排队打饭、图书馆占座这类比喻开场，先把直觉建立起来，再看公式。
3. **抄计算模板**：第 3、4、5、6、7、9 章各有一套"考场照抄"的步骤。综合题 90 分，主要就吃这几套。
4. **刷真题**：看完一章就去题库筛对应章节，做错的会自动留痕，隔天再刷一遍。
5. **啃大题**：去 [大题精练](dati.html) 按作业顺序做，重点练调度、银行家、地址变换、页面置换、索引容量这五类。
6. **考前扫速查页**：把九个专题的公式压在一页里，进考场前 10 分钟看这个就够。
:::

::: note 题库说明
题库里的 108 道题来自《操作系统》慕课各章单元测验（第一、二、三、四、六、七章），答案与解析以慕课导出的参考答案为准。个别判断题的表述口径可能与教材略有出入，**若与老师课件冲突，以课件为准**。
:::

::: tip 缺的两章题怎么办
慕课只导出了六章的测验题：**第五章（存储器管理）** 与 **第七、九章的计算部分**没有配套选择题。这三块恰好是**综合题的重灾区**，所以讲义里给它们补了完整的例题与自测，题库里则用其余六章的题来覆盖公共知识点。
:::
