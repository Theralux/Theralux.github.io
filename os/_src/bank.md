<section class="hero" style="padding-bottom:28px;margin-bottom:24px">
  <span class="kicker">Question bank · 108 题</span>
  <h1>真题题库</h1>
  <p>慕课六个单元测验的原题，按章节和题型筛选，点选项<strong>当场判对错</strong>并展开解析。做过的题会自动记在浏览器里，刷新不丢；错题隔天再刷一遍，比看十遍讲义管用。</p>
</section>

<div class="bank-bar">
  <button class="chip is-on" data-filter-ch="0">全部<span class="n">108</span></button>
  <button class="chip" data-filter-ch="1">引论<span class="n">22</span></button>
  <button class="chip" data-filter-ch="2">进程<span class="n">29</span></button>
  <button class="chip" data-filter-ch="3">调度<span class="n">16</span></button>
  <button class="chip" data-filter-ch="4">同步死锁<span class="n">17</span></button>
  <button class="chip" data-filter-ch="6">虚拟存储<span class="n">8</span></button>
  <button class="chip" data-filter-ch="7">文件磁盘<span class="n">16</span></button>
  <button class="chip is-on" data-filter-type="">全部题型</button>
  <button class="chip" data-filter-type="单选">单选</button>
  <button class="chip" data-filter-type="多选">多选</button>
  <button class="chip" data-filter-type="判断">判断</button>
  <button class="chip" data-filter-type="填空">填空</button>
  <span class="bank-meta" id="bank-meta"></span>
</div>

<div id="bank">
  <div id="qlist"></div>
</div>

<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:26px;padding-top:20px;border-top:1px solid var(--line)">
  <button id="bank-reset" class="btn btn-secondary">清空作答记录</button>
  <a class="btn btn-secondary" href="cheatsheet.html">去背计算模板</a>
  <span style="color:var(--muted);font-size:11.5px">作答记录只存在本机浏览器，不上传。</span>
</div>

::: warn 关于答案口径
题库答案来自慕课单元测验导出的参考答案。判断题里有几道表述比较"抠字眼"（例如"单道批处理系统中 CPU 和设备可以并行工作"），如果和老师课件的口径冲突，<strong>以课件为准</strong>，并回来对照本章讲义的原理部分理解。
:::

::: tip 怎么刷最有效
第一遍按章刷，边刷边回顾讲义；第二遍只看做错的题（做错的卡片边框会变红，且记录会保留）；考前再刷一遍全部判断题——判断题最容易在"抠字眼"上丢分。
:::
