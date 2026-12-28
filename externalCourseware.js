/* Teaching resource directory. Link-only, deliberately independent of learning state.
 * Review means the source page was reachable in our review, not a device simulation test. */
const externalCoursewareSources=Object.freeze({
 phet:{name:'PhET · 科罗拉多大学博尔德分校',license:'CC BY-NC 4.0（以官网具体条款为准）',evidence:'https://phet.colorado.edu/en/licensing/',offline:'从官方模拟页查看下载选项；HTML5 模拟通常可在浏览器运行，手机与离线模式未逐一实测。',limits:'模拟使用简化条件，仅作为教材与纸笔推导的补充。'},
 jp:{name:'合格 jpnotes · Ralphbupt',license:'内容 CC BY-NC 4.0；代码 MIT',evidence:'https://github.com/Ralphbupt/japanese-grammar',offline:'语法卡可由原站下载 N5 中文 Anki .apkg，Android 使用 AnkiDroid；普通网页并非独立离线课件。',limits:'面向 JLPT，不是高考大纲；例句音频为合成语音，不用于专业发音诊断。'},
 nhgri:{name:'美国国家人类基因组研究所 NHGRI',license:'本站所用原图为公共领域（NHGRI）',evidence:'https://www.genome.gov/about-nhgri/Policies-Guidance/Copyright',offline:'月白已有中文标注的本地图解；原始英文页面需联网。',limits:'图片为结构示意，不能代替实验数据或完整的教材知识。'},
 math:{name:'蒋力夫 · 工程师视角下的高中数学',license:'仓库标 MIT；书稿及第三方素材权利需另核',evidence:'https://github.com/FrogGuaGuaGua/HighSchoolMathematics',offline:'在作者仓库查看其提供的 PDF / Releases，勿从不明来源重打包。',limits:'密度高，教师备课参考；不作为当前基础学习的必读作业。仅外链。'},
 tong:{name:'铜匠实验室 · Tongjiang Lab',license:'原 README：课件 CC BY-NC 4.0；three.js MIT',evidence:'https://github.com/sdvch/tongjiang-lab',offline:'原作者说明单课 HTML 可离线；原仓库已出现失效，公开副本未审计，不建议直接运行其下载文件。',limits:'原站实时访问未确认；桌面/投影布局，手机未验证；AI 辅助制作的模型和读数需与教材核对。'}
});
const externalCoursewareCatalog=Object.freeze([
 // A short original task and an independent paper check keep external media subordinate to the syllabus.
 {id:'quadratic-phet',source:'phet',nodes:['m10','m09'],tier:'core',title:'二次函数图像',url:'https://phet.colorado.edu/zh_CN/simulations/graphing-quadratics',minutes:8,task:'只改变开口系数、再只改变顶点位置，各观察一次。',check:'合上模拟，写出 y=−2(x−1)²+3 的顶点、对称轴和开口方向。',answer:'(1,3)；x=1；向下。'},
 {id:'kana-jp',source:'jp',nodes:['j01','j02'],tier:'core',title:'五十音图与特殊读音',url:'https://jpnotes.dev/zh/lesson00/',minutes:10,task:'先听读，再遮住罗马音，练 し・ち・つ・ぬ・め・れ；额外回忆浊音和拗音。',check:'不看表写出 shi、chi、tsu、nu、me、re 对应的平假名。',answer:'し、ち、つ、ぬ、め、れ。'},
 {id:'grammar-jp',source:'jp',nodes:['j06','j07'],tier:'core',title:'判断句与基础助词',url:'https://jpnotes.dev/zh/lesson01/',minutes:12,task:'只学名词判断句的肯定和否定，观察主语/主题标记；复杂的 は/が 区别留给后续课程。',check:'把「わたしは学生です」改成礼貌的否定句。',answer:'わたしは学生ではありません（或 学生じゃありません）。'},
 {id:'word-jp',source:'jp',nodes:['j03','j05'],tier:'core',title:'N5 词汇补充',url:'https://jpnotes.dev/zh/n5-words/',minutes:10,task:'仅选 8 个与你当前词表相关或常见的词，遮住汉义主动回忆；不要一次背完。',check:'关掉页面，写下 5 个刚练过的词及中文意思；漏掉的第二天再测。',answer:'按你选择的词逐项核对，不凭熟悉感算正确。'},
 {id:'force-phet',source:'phet',nodes:['p04','p05'],tier:'core',title:'力和运动：基础',url:'https://phet.colorado.edu/zh_CN/simulations/forces-and-motion-basics',minutes:10,task:'先预测合力为零的情形，再改变一侧力的大小，观察运动。',check:'质量 4 kg，合外力向右 12 N，加速度多大、朝哪儿？',answer:'3 m/s²，向右。'},
 {id:'molarity-phet',source:'phet',nodes:['c03'],tier:'core',title:'物质的量浓度',url:'https://phet.colorado.edu/zh_CN/simulations/molarity',minutes:8,task:'固定溶质物质的量，只改变总体积；解释颜色深浅不是精确测量方法。',check:'0.20 mol 溶质配成 0.50 L 溶液，物质的量浓度是多少？',answer:'0.40 mol/L。'},
 {id:'atom-phet',source:'phet',nodes:['c08'],tier:'core',title:'原子模型',url:'https://phet.colorado.edu/zh_CN/simulations/build-an-atom',minutes:8,task:'分别只改变质子数、中子数和电子数，观察元素、质量数、电荷如何变化。',check:'11 个质子、12 个中子、10 个电子的微粒，质量数和电荷是什么？',answer:'23；+1 个元电荷。'},
 {id:'cell-nhgri',source:'nhgri',nodes:['b02'],tier:'core',title:'动物细胞结构示意',url:'https://www.genome.gov/genetics-glossary/Cell',minutes:6,task:'对照月白生物图解，辨认细胞核、线粒体、细胞膜，再尝试不看图描述。',check:'哪类细胞有膜包围的细胞核？动物细胞有细胞壁吗？',answer:'真核细胞；动物细胞没有细胞壁。'},
 {id:'membrane-nhgri',source:'nhgri',nodes:['b02','b03'],tier:'core',title:'磷脂双层与膜蛋白',url:'https://www.genome.gov/genetics-glossary/Cell-Membrane-Plasma-Membrane',minutes:6,task:'在原图或月白中文图解指出亲水头、疏水尾及膜蛋白。',check:'膜的基本支架是什么？有转运蛋白参与是否一定消耗 ATP？',answer:'磷脂双分子层；不一定，协助扩散可通过蛋白但不直接消耗 ATP。'},
 {id:'te-jp',source:'jp',nodes:['j10'],tier:'later',title:'动词て形与音便',url:'https://jpnotes.dev/zh/lesson04/',minutes:12,task:'先辨认三类动词，再各选两个例词练て形；不要在分类未学会时硬记。',check:'書く、食べる、する的て形分别是什么？',answer:'書いて、食べて、して。'},
 {id:'anki-jp',source:'jp',nodes:['j06','j07','j10'],tier:'later',title:'N5 语法间隔复习卡',url:'https://jpnotes.dev/anki/',minutes:10,task:'可从原站选择 N5 中文卡组；建议已学语法每天少量复习，不导入全等级。',check:'先回忆规则，再写一个新的日语例句；不能只凭识别卡片算掌握。',answer:'按已学语法、词义和句子结构回到本课核对。'},
 {id:'projectile-phet',source:'phet',nodes:['p07'],tier:'later',title:'抛体运动',url:'https://phet.colorado.edu/zh_CN/simulations/projectile-motion',minutes:10,task:'关闭空气阻力（如有选项），令初速度水平，比较同一高度不同水平初速度的落地时间。',check:'忽略空气阻力，从同一高度水平抛出，初速度加倍时落地时间与水平射程如何变化？',answer:'落地时间不变；水平射程加倍。'},
 {id:'circuit-phet',source:'phet',nodes:['p16'],tier:'later',title:'直流电路组建实验',url:'https://phet.colorado.edu/zh_CN/simulations/circuit-construction-kit-dc',minutes:10,task:'先画简单串联电路再用模拟核对电流表和电压表接法。',check:'理想 6 V 电源串联 2 Ω 和 4 Ω 电阻，电路电流是多少？',answer:'1 A。'},
 {id:'acid-phet',source:'phet',nodes:['c13'],tier:'later',title:'酸碱溶液',url:'https://phet.colorado.edu/zh_CN/simulations/acid-base-solutions',minutes:10,task:'在相同浓度的理想化条件下比较强酸和弱酸，观察离子数和 pH。',check:'同温同浓度的一元强酸和一元弱酸，通常哪种 pH 更低？为什么？',answer:'强酸；电离程度更大，[H⁺] 更高。'},
 {id:'math-reference',source:'math',nodes:['m07','m09','m11','m15'],tier:'teacher',title:'高中数学讲义（函数备课参考）',url:'https://github.com/FrogGuaGuaGua/HighSchoolMathematics',minutes:10,task:'由老师按当前节点挑一段基本概念或例题；不直接把整本讲义列为学生任务。',check:'能否转换成一条教材概念、一题基础例题和独立练习？',answer:'由老师核对教材、难度和素材权限后再使用。'},
 // Indexed original courses: kept separate until current access and content are tested.
 {id:'tong-acceleration',source:'tong',nodes:['p05','p06'],tier:'pending',title:'探究加速度与力、质量的关系',url:'https://lab.tongjiang.app/c/accel-force-step/',minutes:10,task:'比较固定质量和固定合力两组实验，写清控制变量。',check:'质量不变，合力加倍时加速度如何变化？',answer:'加倍；其余条件相同。'},
 {id:'tong-transport',source:'tong',nodes:['b03'],tier:'pending',title:'物质跨膜运输',url:'https://lab.tongjiang.app/c/transport-step/',minutes:10,task:'区分自由扩散、协助扩散、主动运输三个过程。',check:'协助扩散是否消耗 ATP？能不能逆浓度梯度？',answer:'不直接消耗 ATP，顺浓度梯度进行（带电粒子需考虑电化学梯度）。'},
 {id:'tong-enzyme',source:'tong',nodes:['b04'],tier:'pending',title:'影响酶活性的条件',url:'https://lab.tongjiang.app/c/enzyme-step/',minutes:10,task:'每次比较只改变温度或 pH，区分反应速度下降与酶变性。',check:'高温造成酶变性，恢复适温是否一定恢复活性？',answer:'不一定；变性可能不可逆。'},
 {id:'tong-mitosis',source:'tong',nodes:['b07'],tier:'pending',title:'根尖分生区的有丝分裂',url:'https://lab.tongjiang.app/c/mitosis-step/',minutes:10,task:'观察染色体形态与位置，用形态证据区分阶段。',check:'有丝分裂后期，姐妹染色单体发生什么变化？',answer:'着丝粒分裂，姐妹染色单体分离并移向两极。'},
 {id:'tong-projectile',source:'tong',nodes:['p07'],tier:'pending',title:'探究平抛运动的特点',url:'https://lab.tongjiang.app/c/projectile-step/',minutes:10,task:'比较水平和竖直方向的位置变化，写出各自运动规律。',check:'忽略空气阻力，水平速度会因重力而改变吗？',answer:'不会；重力竖直向下，水平速度保持不变。'},
 {id:'tong-emf',source:'tong',nodes:['p17'],tier:'pending',title:'测电源电动势和内阻',url:'https://lab.tongjiang.app/c/emf-step/',minutes:12,task:'画 U-I 图，标出纵截距和斜率的意义。',check:'若 U=E−Ir，纵截距与斜率分别代表什么？',answer:'纵截距为 E，斜率为 −r。'},
 {id:'tong-conductivity',source:'tong',nodes:['c04'],tier:'pending',title:'溶液导电性与离子反应',url:'https://lab.tongjiang.app/c/conductivity-step/',minutes:10,task:'对比离子存在形式，区分电解质溶液与分子溶液。',check:'氯化钠水溶液中导电的主要微粒是什么？',answer:'可自由移动的 Na⁺ 和 Cl⁻。'},
 {id:'tong-flame',source:'tong',nodes:['c06','c08'],tier:'pending',title:'焰色试验与原子光谱',url:'https://lab.tongjiang.app/c/flame-step/',minutes:8,task:'观察不同元素的光谱/焰色，不把屏幕颜色当定量检测结果。',check:'钠元素的焰色通常是什么颜色？',answer:'黄色。'},
 {id:'tong-organic',source:'tong',nodes:['c15','c09'],tier:'pending',title:'有机化合物球棍模型',url:'https://lab.tongjiang.app/c/ball-stick-step/',minutes:10,task:'观察甲烷的空间构型，区分平面结构式与立体结构。',check:'甲烷的空间构型是什么？',answer:'正四面体。'},
 {id:'tong-rate',source:'tong',nodes:['c12'],tier:'pending',title:'化学反应速率影响因素',url:'https://lab.tongjiang.app/c/rate-step/',minutes:10,task:'一次只改变一个因素，记录反应速率及控制变量。',check:'催化剂能否改变一定条件下可逆反应的平衡常数？',answer:'不能；改变达到平衡的速率，不改变平衡常数。'}
].map(r=>Object.freeze({...r,nodes:Object.freeze(r.nodes)})));
const externalCoursewareSubjects={m:'数学',j:'日语',p:'物理',c:'化学',b:'生物',y:'语文'};
const externalCoursewareTiers={core:'基础优先',later:'后续章节',teacher:'备课参考',pending:'待复核外链'};
const externalCoursewareHosts=new Set(['phet.colorado.edu','jpnotes.dev','www.genome.gov','github.com','lab.tongjiang.app']);
const externalCoursewareChecked='2026-12-27';
function externalCoursewareSafeUrl(value){
 try{const u=new URL(value);return u.protocol==='https:'&&externalCoursewareHosts.has(u.hostname)&&!u.username&&!u.password&&!u.port?u.href:''}catch{return ''}
}
function externalCoursewareSelect(subject='all',tier='reviewed',node=''){
 return externalCoursewareCatalog.filter(r=>(subject==='all'||r.nodes.some(n=>n[0]===subject))&&(tier==='all'||(tier==='reviewed'?r.tier!=='pending':r.tier===tier))&&(!node||r.nodes.includes(node)))
}
function externalCoursewareLink(url,label,cls='outline'){
 const safe=externalCoursewareSafeUrl(url);return safe?`<a class="${esc(cls)}" href="${esc(safe)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(label)}</a>`:''
}
function externalCoursewareCard(r){
 const s=externalCoursewareSources[r.source],pending=r.tier==='pending';
 const local=r.source==='nhgri'?r.nodes.map(n=>`<button class="outline" onclick="bioOpen('${n}')">月白${n==='b02'?'细胞结构':'跨膜运输'}图解</button>`).join(''):r.id==='force-phet'?`<button class="outline" onclick="resourceOpen('p04')">月白力与平衡导学</button><button class="outline" onclick="resourceOpen('p05')">月白牛顿定律导学</button>`:'';
 return `<article class="externalResource card box stack"><div class="between wrap"><h3>${esc(r.title)}</h3><span class="externalTier ${pending?'externalPending':''}">${esc(externalCoursewareTiers[r.tier])} · ${r.minutes} 分钟</span></div><div class="small">${esc(s.name)} · ${pending?'课程索引已查，实时访问未确认':'来源页已核查，设备运行未实测'}</div><p><b>动手任务：</b>${esc(r.task)}</p><div class="externalCheck"><b>关掉外站再回答</b><p>${esc(r.check)}</p><details><summary>核对答案 / 检查要求</summary><p>${esc(r.answer)}</p></details></div><div class="wrap">${externalCoursewareLink(r.url,pending?'尝试原站（可能失效）':'打开来源课件 ↗',pending?'outline':'primary')}${local}</div><div class="externalNodes"><span class="small">回月白知识点与独立练习：</span>${r.nodes.map(n=>`<button class="outline" onclick="treeJump('${n}')">${esc(topicById.get(n).title)}</button>`).join('')}</div><details class="externalMeta"><summary>来源、许可与手机 / 离线说明</summary><p>${esc(s.license)} · ${externalCoursewareLink(s.evidence,'许可或来源说明','txt')}</p><p>${esc(s.offline)}</p><p>${esc(s.limits)}</p><p class="small">末次核查：${externalCoursewareChecked} · 仅链接，不内嵌或复制。</p></details></article>`
}
let externalCoursewareFilter={subject:'all',tier:'reviewed',node:''};
function externalCoursewareOpen(node=''){
 externalCoursewareFilter={subject:'all',tier:'reviewed',node:topicById.has(node)?node:''};
 if(externalCoursewareFilter.node&&!externalCoursewareSelect('all','reviewed',node).length)externalCoursewareFilter.tier='all';
 modal('精选学习资源',`<div class="stack"><div class="notice"><b>只选与你正在学的知识点相关的一项</b><p>看课件 → 关掉外站复述 → 回月白独立练习 → 隔日验收。资源任务和外站成绩不会修改我们的进度记录。</p></div><div class="externalFilters"><label>科目<select id="externalSubject" onchange="externalCoursewareChange(this.value,null)"><option value="all">全部科目</option>${Object.entries(externalCoursewareSubjects).map(([s,label])=>`<option value="${s}">${esc(label)}</option>`).join('')}</select></label><label>用途<select id="externalTier" onchange="externalCoursewareChange(null,this.value)"><option value="reviewed">已核查来源页</option><option value="core">基础优先</option><option value="later">后续章节</option><option value="teacher">备课参考</option><option value="pending">待复核外链</option><option value="all">全部（含待复核）</option></select></label></div><div id="externalMatches" class="stack"></div><p class="small">来源采用独立新窗口；本站不会自动加载外部脚本，也不会传递学习记录。外站不可达时，直接回知识点和纸笔练习。</p></div>`);
 $('externalTier').value=externalCoursewareFilter.tier;externalCoursewareRender()
}
function externalCoursewareChange(subject,tier){
 if(subject!==null&&['all',...Object.keys(externalCoursewareSubjects)].includes(subject))externalCoursewareFilter.subject=subject;
 if(tier!==null&&['all','reviewed',...Object.keys(externalCoursewareTiers)].includes(tier))externalCoursewareFilter.tier=tier;
 externalCoursewareRender()
}
function externalCoursewareClearNode(){externalCoursewareFilter.node='';externalCoursewareRender()}
function externalCoursewareRender(){
 const {subject,tier,node}=externalCoursewareFilter,results=externalCoursewareSelect(subject,tier,node);
 $('externalMatches').innerHTML=`${node?`<div class="between wrap"><b>知识点：${esc(topicById.get(node).title)}</b><button class="txt" onclick="externalCoursewareClearNode()">查看全目录</button></div>`:''}<div class="between wrap"><span class="small" role="status">${results.length} 项资源${tier==='pending'?' · 暂不纳入主线':''}</span>${tier==='reviewed'?'<button class="txt" onclick="externalCoursewareChange(null,\'pending\');$(\'externalTier\').value=\'pending\'">查看待复核项目</button>':''}</div>${results.map(externalCoursewareCard).join('')||'<div class="notice">此筛选下没有合适的外部课件。使用月白课件、教材和正式练习即可，无需额外搜索。</div>'}`
}
function externalCoursewareRelated(node){
 const reviewed=externalCoursewareSelect('all','reviewed',node),pending=externalCoursewareSelect('all','pending',node);
 if(!reviewed.length&&!pending.length)return '';
 return `<div class="resourceMini stack"><b>补充课件（可选）</b><p class="small">${reviewed.length?esc(reviewed.map(r=>r.title+(r.tier==='teacher'?'（仅备课）':'')).join('、')):'此节点有待复核的外部实验，暂不作为学习必需。'}</p><button class="outline" onclick="externalCoursewareOpen('${node}')">${reviewed.length?'查看配套任务与来源':'查看待复核资源'}</button></div>`
}
