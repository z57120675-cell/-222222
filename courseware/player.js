/**
 * 月白自习室 · 课件播放器模块
 * 封装为独立类，避免全局变量污染
 * 纯原生，无网络依赖，支持离线
 * 定点修复：安全文本渲染、严格属性白名单、整数校验、多实例隔离、销毁方法
 */
(function (global) {
  'use strict';

  // Parse only inside an inert template, then construct new nodes in the
  // correct namespace. Never attach or reparse the untrusted markup.
  const HTML = 'http://www.w3.org/1999/xhtml', SVG = 'http://www.w3.org/2000/svg';
  const htmlTags = new Set('div p h1 h2 h3 h4 span strong em b i ul ol li br sub sup'.split(' '));
  const svgTags = new Set('svg g circle line rect path text polyline polygon ellipse'.split(' '));
  const classes = new Set('answer-line caption card cover end end-note example hint illustration numberline important interval-table intro math method note op row subtitle sum-item summary tip'.split(' '));
  const coordinates = new Set('cx cy r rx ry x y x1 y1 x2 y2 stroke-width font-size opacity width height'.split(' '));
  const numeric = /^-?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)$/;
  const safeNumber = v => numeric.test(v) && Math.abs(Number(v)) <= 100000;
  const numbers = v => v.trim().split(/[ ,]+/).every(safeNumber);
  const fill = /^(?:#[0-9a-f]{3,8}|none|white|black|transparent|rgba?\([0-9., %]+\))$/i;
  function safeAttribute(name, value, svg, tag) {
    if (name === 'class') return value.split(/\s+/).filter(n=>classes.has(n)).join(' ');
    if (!svg || value.length > 4000) return null;
    if (name === 'viewBox' && tag === 'svg') {
      const v=value.trim().split(/[ ,]+/);
      return v.length===4 && numbers(value) && +v[2]>0 && +v[3]>0 ? value : null;
    }
    if (coordinates.has(name)) return safeNumber(value) ? value : null;
    if (name==='fill'||name==='stroke') return fill.test(value) ? value : null;
    if (name==='text-anchor') return /^(start|middle|end)$/.test(value) ? value : null;
    if (name==='points') return numbers(value) ? value : null;
    if (name==='d') return /^[MmLlHhVvCcSsQqTtAaZz0-9., +\-]+$/.test(value) ? value : null;
    if (name==='transform') return /^(?:(?:translate|scale|rotate|matrix|skewX|skewY)\([0-9., +\-]+\)\s*)+$/.test(value) ? value : null;
    return null;
  }
  function sanitizeHTML(html) {
    const template=document.createElement('template');
    template.innerHTML=html;
    const result=document.createDocumentFragment();
    let count=0;
    function copy(src,dest,inSvg,depth) {
      if (++count>6000 || depth>40) return;
      if(src.nodeType===Node.TEXT_NODE) {dest.appendChild(document.createTextNode(src.nodeValue));return;}
      if(src.nodeType!==Node.ELEMENT_NODE) return;
      const tag=src.localName, isSvg=src.namespaceURI===SVG;
      if(isSvg ? (!svgTags.has(tag)||(!inSvg&&tag!=='svg')) : (inSvg||src.namespaceURI!==HTML||!htmlTags.has(tag))) return;
      const node=isSvg?document.createElementNS(SVG,tag):document.createElement(tag);
      for(const a of src.attributes) {
        if(a.namespaceURI) continue;
        const value=safeAttribute(a.name,a.value,isSvg,tag);
        if(value!==null&&value!=='') node.setAttribute(a.name,value);
      }
      dest.appendChild(node);
      for(const child of src.childNodes) copy(child,node,isSvg,depth+1);
    }
    for(const child of template.content.childNodes) copy(child,result,false,0);
    return result;
  }
  const str=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
  function validateCourseware(data) {
    if(!data||typeof data!=='object'||Array.isArray(data)) return ['课件数据必须是对象'];
    const errors=[];
    if(!str(data.title,160)) errors.push('缺少有效的 title 字段');
    if(!Array.isArray(data.pages)) return [...errors,'缺少 pages 数组'];
    if(!data.pages.length) return [...errors,'课件为空'];
    if(data.pages.length>100) return [...errors,'最多 100 页'];
    data.pages.forEach((page,i)=>{
      const prefix='第 '+(i+1)+' 页';
      if(!page||typeof page!=='object'||Array.isArray(page)){errors.push(prefix+' 不是有效对象');return;}
      if(!str(page.title,160)) errors.push(prefix+' 缺少有效 title');
      if(page.chapter!==undefined&&!str(page.chapter,120)) errors.push(prefix+' chapter 必须为字符串');
      if(page.model!==undefined && (page.type!=='content'||!global.YuebaiModels?.ids.includes(page.model))) errors.push(prefix+' model 必须为受支持的内容页实验类型');
      if(page.type==='content'){
        if(!str(page.content,50000)) errors.push(prefix+' 缺少有效 content 字符串');
      }else if(page.type==='question'){
        if(!str(page.question,4000)) errors.push(prefix+' 缺少有效 question');
        if(!Array.isArray(page.options)||page.options.length<2||page.options.length>10||!page.options.every(o=>str(o,2000))) errors.push(prefix+' options 必须是 2–10 个非空字符串');
        if(!Number.isInteger(page.correct)||!Array.isArray(page.options)||page.correct<0||page.correct>=page.options.length) errors.push(prefix+' correct 必须为有效整数索引');
        if(!str(page.explanation,8000)) errors.push(prefix+' 缺少有效 explanation');
      }else errors.push(prefix+' type 必须为 content 或 question');
    });
    return errors;
  }

  let instanceCounter = 0;

  class YuebaiPlayer {
    constructor(container, options = {}) {
      this.container = typeof container === 'string' ? document.querySelector(container) : container;
      if (!this.container) throw new Error('容器元素不存在');
      this.options = options;
      this.data = null;
      this.pages = [];
      this.current = 0;
      this.questionState = {};
      this.builtIn = options.builtIn || [];
      this.instanceId = 'yb' + (++instanceCounter);
      this._destroyed = false;
      this._keyHandler = null;
      this._reader = null;
      this._positionSerial = 0;
      this._copyPending = false;
      this._initDOM();
      this._bindEvents();
      if (options.initialData) {
        this.load(options.initialData);
        const initial=this.builtIn.findIndex(item=>item.data===options.initialData);
        if(initial>=0)this.els.courseSelect.value=String(initial);
      }
    }

    _id(suffix) {
      return this.instanceId + '-' + suffix;
    }

    _initDOM() {
      this.container.classList.add('yuebai-player');
      this.container.innerHTML = `
        <div class="selector-bar" id="${this._id('selector')}" style="display:none;">
          <label for="${this._id('courseSelect')}">课件：</label>
          <select id="${this._id('courseSelect')}"><option value="">-- 选择 --</option></select>
          <button class="import-btn" id="${this._id('importBtn')}" type="button">导入 JSON</button>
          <input type="file" id="${this._id('fileInput')}" aria-label="选择 JSON 课件文件" accept=".json,application/json" hidden>
        </div>
        <header>
          <div class="logo">月白自习室</div>
          <div class="header-actions">
            <div class="page-info" id="${this._id('pageInfo')}">-- / --</div>
            <button class="position-btn" id="${this._id('position')}" type="button">复制定位</button>
          </div>
        </header>
        <div class="player-note">备用机手动翻页 · 随堂作答不计入正式学习记录</div>
        <div class="position-panel" hidden>
          <p class="position-status" role="status"></p>
          <textarea class="position-text" aria-label="手动复制讲课定位" readonly rows="2" hidden></textarea>
          <button class="position-close" type="button">关闭</button>
        </div>
        <div class="player-error" role="alert" hidden></div>
        <main id="${this._id('main')}"></main>
        <nav class="controls">
          <button class="nav-btn" id="${this._id('prev')}">← 上一页</button>
          <div class="page-jump">
            <input type="number" aria-label="跳转页码" id="${this._id('pageInput')}" min="1" value="1">
            <span id="${this._id('total')}">/ --</span>
          </div>
          <button class="nav-btn" id="${this._id('next')}">下一页 →</button>
          <button class="icon-btn" id="${this._id('toc')}" title="目录" aria-label="章节目录">☰</button>
          <button class="icon-btn" id="${this._id('fs')}" title="全屏" aria-label="全屏">⛶</button>
        </nav>
        <div class="modal" id="${this._id('modal')}">
          <div class="modal-content" role="dialog" aria-modal="true" aria-labelledby="${this._id('tocTitle')}">
            <div class="modal-header">
              <h3 id="${this._id('tocTitle')}">章节目录</h3>
              <button class="close-btn" aria-label="关闭目录" id="${this._id('closeTOC')}">×</button>
            </div>
            <div id="${this._id('tocList')}"></div>
          </div>
        </div>
      `;
      this.els = {
        selector: this.container.querySelector('#' + this._id('selector')),
        courseSelect: this.container.querySelector('#' + this._id('courseSelect')),
        fileInput: this.container.querySelector('#' + this._id('fileInput')),
        importBtn: this.container.querySelector('#' + this._id('importBtn')),
        pageInfo: this.container.querySelector('#' + this._id('pageInfo')),
        positionBtn: this.container.querySelector('#' + this._id('position')),
        positionPanel: this.container.querySelector('.position-panel'),
        positionStatus: this.container.querySelector('.position-status'),
        positionText: this.container.querySelector('.position-text'),
        positionClose: this.container.querySelector('.position-close'),
        main: this.container.querySelector('#' + this._id('main')),
        prev: this.container.querySelector('#' + this._id('prev')),
        next: this.container.querySelector('#' + this._id('next')),
        pageInput: this.container.querySelector('#' + this._id('pageInput')),
        total: this.container.querySelector('#' + this._id('total')),
        tocBtn: this.container.querySelector('#' + this._id('toc')),
        fsBtn: this.container.querySelector('#' + this._id('fs')),
        modal: this.container.querySelector('#' + this._id('modal')),
        tocList: this.container.querySelector('#' + this._id('tocList')),
        closeTOC: this.container.querySelector('#' + this._id('closeTOC'))
      };

      {
        this.els.selector.style.display = 'flex';
        this.builtIn.forEach((item, i) => {
          const opt = document.createElement('option');
          opt.value = i;
          opt.textContent = item.name || item.data?.title || `课件 ${i + 1}`;
          this.els.courseSelect.appendChild(opt);
        });
      }
    }

    _bindEvents() {
      this.els.prev.addEventListener('click', () => this.prev());
      this.els.next.addEventListener('click', () => this.next());
      this.els.pageInput.addEventListener('change', () => this.jump());
      this.els.positionBtn.addEventListener('click', () => this.copyPosition());
      this.els.positionClose.addEventListener('click', () => {this._clearPosition();this.els.positionBtn.focus();});
      this.els.tocBtn.addEventListener('click', () => this.openTOC());
      this.els.closeTOC.addEventListener('click', () => this.closeTOC());
      this.els.modal.addEventListener('click', (e) => {
        if (e.target === this.els.modal) this.closeTOC();
      });
      this.els.fsBtn.addEventListener('click', () => this.toggleFullscreen());
      this.els.courseSelect.addEventListener('change', () => {
        const idx = this.els.courseSelect.value;
        if (idx !== '' && this.builtIn[idx]) {
          this.load(this.builtIn[idx].data);
        } else {
          const active=this.builtIn.findIndex(item=>item.data===this.data);
          this.els.courseSelect.value=active<0?'':String(active);
        }
      });
      this.els.importBtn.addEventListener('click', () => this.els.fileInput.click());
      this.els.fileInput.addEventListener('change', (e) => this._importFile(e));

      // 键盘事件：仅当焦点在本实例容器内时响应，避免多实例冲突
      this._keyHandler = (e) => {
        if (this._destroyed) return;
        if (!this.container.contains(document.activeElement)) return;
        if (this.els.modal.classList.contains('show')){
          if(e.key==='Escape'){e.preventDefault();this.closeTOC();}
          if(e.key==='Tab'){
            const focusable=[...this.els.modal.querySelectorAll('button:not([disabled])')];
            const first=focusable[0],last=focusable[focusable.length-1];
            if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
            else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
          }
          return;
        }
        if (/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
        if (e.key === 'ArrowLeft') {e.preventDefault();this.prev();}
        if (e.key === 'ArrowRight') {e.preventDefault();this.next();}
        if (e.key === 'Escape') this.closeTOC();
      };
      document.addEventListener('keydown', this._keyHandler);
    }

    _importFile(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      e.target.value = '';
      if(this._reader){this._reader.abort();this._reader=null;}
      if(file.size>1024*1024){this._showError('课件文件不能超过 1 MB。');return;}
      const reader=new FileReader();
      this._reader=reader;
      reader.onload=()=>{
        if(this._destroyed||this._reader!==reader)return;
        this._reader=null;
        try{
          const json=JSON.parse(reader.result);
          if(this.load(json))this.els.courseSelect.value='';
        }catch{this._showError('JSON 解析失败，请检查文件格式。');}
      };
      reader.onerror=()=>{
        if(this._destroyed||this._reader!==reader)return;
        this._reader=null;this._showError('文件读取失败');
      };
      reader.readAsText(file);
    }

    load(data) {
      if (this._destroyed) return false;
      const errors = validateCourseware(data);
      if (errors.length) {
        this._showError('课件校验失败：' + errors.join('；'));
        return false;
      }
      if(this._reader){this._reader.abort();this._reader=null;}
      const error=this.container.querySelector('.player-error');error.hidden=true;error.textContent='';
      this.data = data;
      const builtInIndex=this.builtIn.findIndex(item=>item.data===data);
      this.els.courseSelect.value=builtInIndex<0?'':String(builtInIndex);
      this.pages = data.pages;
      this.current = 0;
      this.questionState = {};
      this._render();
      return true;
    }

    // 安全文本渲染错误提示（不拼接 innerHTML）
    _showError(msg) {
      if(this._destroyed)return;
      const box=this.container.querySelector('.player-error');
      box.textContent=String(msg||'');box.hidden=false;
      if(!this.pages.length){this.els.prev.disabled=true;this.els.next.disabled=true;}
    }

    _render() {
      if (this._destroyed) return;
      if (!this.pages.length) {
        this._showError('课件为空或加载失败');
        return;
      }
      const page = this.pages[this.current];
      this.els.pageInfo.textContent = `${this.current + 1} / ${this.pages.length}`;
      this.els.pageInput.value = this.current + 1;
      this.els.pageInput.max = this.pages.length;
      this._clearPosition();
      this.els.total.textContent = `/ ${this.pages.length}`;
      this.els.prev.disabled = this.current === 0;
      this.els.next.disabled = this.current === this.pages.length - 1;

      this.els.main.innerHTML = '';
      const titleEl = document.createElement('h1');
      titleEl.className = 'page-title';
      titleEl.textContent = page.title || '';
      this.els.main.appendChild(titleEl);

      if (page.type === 'content') {
        const content = document.createElement('div');
        content.className = 'content';
        content.appendChild(sanitizeHTML(page.content || ''));
        this.els.main.appendChild(content);
        if(page.model!==undefined)global.YuebaiModels?.mount(this.els.main,page.model);
      } else if (page.type === 'question') {
        this._renderQuestion(page);
      }
      this.els.main.scrollTop = 0;
      this._buildTOC();
    }

    _renderQuestion(page) {
      const state = this.questionState[this.current] || { answered: false, selected: null, revealed: false };
      this.questionState[this.current] = state;

      const box = document.createElement('div');
      box.className = 'question-box';

      const qText = document.createElement('div');
      qText.className = 'question-text';
      qText.textContent = page.question || '';
      box.appendChild(qText);

      const opts = document.createElement('div');
      opts.className = 'options';
      (page.options || []).forEach((opt, i) => {
        const label = document.createElement('label');
        label.className = 'option';
        if (state.selected === i) label.classList.add('selected');
        if (state.answered || state.revealed) {
          if (i === page.correct) label.classList.add('correct');
          else if (state.selected === i && i !== page.correct) label.classList.add('wrong');
        }
        const radio = document.createElement('input');
        radio.type = 'radio';
        // 唯一 name，避免多实例单选按钮冲突
        radio.name = this.instanceId + '-q' + this.current;
        radio.value = i;
        radio.disabled = state.answered || state.revealed;
        if (state.selected === i) radio.checked = true;
        radio.addEventListener('change', () => {
          state.selected = i;
          // Keep the current radio in the DOM so focus and native arrow-key
          // navigation survive a change. Reveal nothing until submit.
          for(const [j,el] of [...opts.children].entries())el.classList.toggle('selected',j===i);
          const submit=box.querySelector('.btn-primary');if(submit)submit.disabled=false;
        });
        const text = document.createElement('span');
        text.className = 'option-label';
        text.textContent = String.fromCharCode(65 + i) + '. ' + String(opt);
        label.appendChild(radio);
        label.appendChild(text);
        opts.appendChild(label);
      });
      box.appendChild(opts);

      const actions = document.createElement('div');
      actions.className = 'q-actions';
      if (!state.answered && !state.revealed) {
        const submitBtn = document.createElement('button');
        submitBtn.className = 'btn btn-primary';
        submitBtn.textContent = '提交答案';
        submitBtn.disabled = state.selected === null;
        submitBtn.addEventListener('click', () => {
          if (state.selected === null) return;
          state.answered = true;
          this._render();
          this._focusFeedback();
        });
        actions.appendChild(submitBtn);
        const revealBtn = document.createElement('button');
        revealBtn.className = 'btn btn-secondary';
        revealBtn.textContent = '主动揭晓';
        revealBtn.addEventListener('click', () => {
          state.revealed = true;
          this._render();
          this._focusFeedback();
        });
        actions.appendChild(revealBtn);
      } else {
        const resetBtn = document.createElement('button');
        resetBtn.className = 'btn btn-secondary';
        resetBtn.textContent = '重新作答';
        resetBtn.addEventListener('click', () => {
          state.answered = false;
          state.revealed = false;
          state.selected = null;
          this._render();
          this.els.main.querySelector('input[type="radio"]:not([disabled])')?.focus();
        });
        actions.appendChild(resetBtn);
      }
      box.appendChild(actions);

      if (state.answered || state.revealed) {
        const fb = document.createElement('div');
        const isCorrect = state.selected === page.correct;
        fb.className = 'feedback show ' + (state.revealed || isCorrect ? 'correct' : 'wrong');
        fb.tabIndex=-1;fb.setAttribute('role','status');

        const strong = document.createElement('strong');
        const exp1 = document.createElement('div');
        exp1.className = 'exp';
        const exp2 = document.createElement('div');
        exp2.className = 'exp';

        if (state.revealed && !state.answered) {
          strong.textContent = '答案已揭晓';
          exp1.textContent = '正确答案：' + String.fromCharCode(65 + page.correct) + '. ' + String(page.options[page.correct]);
          exp2.textContent = page.explanation || '';
        } else if (isCorrect) {
          strong.textContent = '✓ 回答正确！';
          exp2.textContent = page.explanation || '';
        } else {
          strong.textContent = '✗ 回答错误';
          exp1.textContent = '正确答案：' + String.fromCharCode(65 + page.correct) + '. ' + String(page.options[page.correct]);
          exp2.textContent = page.explanation || '';
        }
        fb.appendChild(strong);
        if (exp1.textContent) fb.appendChild(exp1);
        if (exp2.textContent) fb.appendChild(exp2);
        box.appendChild(fb);
      }
      this.els.main.appendChild(box);
    }

    prev() {
      if (this._destroyed) return;
      if (this.current > 0) {
        this.current--;
        this._render();
      }
    }
    next() {
      if (this._destroyed) return;
      if (this.current < this.pages.length - 1) {
        this.current++;
        this._render();
      }
    }
    jump() {
      if (this._destroyed || !this.pages.length) return;
      const raw=String(this.els.pageInput.value).trim();
      let n = Number(raw);
      if (!raw||!Number.isInteger(n)){this.els.pageInput.value=this.current+1;return;}
      if (n < 1) n = 1;
      if (n > this.pages.length) n = this.pages.length;
      this.current = n - 1;
      this._render();
    }

    // 使用 Map 组织章节，避免特殊章节名导致崩溃
    _buildTOC() {
      this.els.tocList.innerHTML = '';
      const chapters = new Map();
      this.pages.forEach((p, i) => {
        const ch = String(p.chapter || '未分类');
        if (!chapters.has(ch)) chapters.set(ch, []);
        chapters.get(ch).push({ ...p, index: i });
      });
      chapters.forEach((items, ch) => {
        const group = document.createElement('div');
        group.className = 'chapter-group';
        const title = document.createElement('div');
        title.className = 'chapter-title';
        title.textContent = ch;
        group.appendChild(title);
        items.forEach(item => {
          const el = document.createElement('button');
          el.type='button';
          el.className = 'toc-item' + (item.index === this.current ? ' active' : '');
          if(item.index===this.current)el.setAttribute('aria-current','page');
          const span = document.createElement('span');
          const num = document.createElement('span');
          num.className = 'num';
          num.textContent = (item.index + 1) + '. ';
          span.appendChild(num);
          span.appendChild(document.createTextNode(item.title || ''));
          el.appendChild(span);
          el.addEventListener('click', () => {
            this.current = item.index;
            this._render();
            this.closeTOC();
          });
          group.appendChild(el);
        });
        this.els.tocList.appendChild(group);
      });
    }

    openTOC() {
      if(this._destroyed)return;
      this.els.modal.classList.add('show');
      (this.els.tocList.querySelector('[aria-current="page"]')||this.els.closeTOC).focus();
    }
    closeTOC() {
      if(this._destroyed||!this.els.modal.classList.contains('show'))return;
      this.els.modal.classList.remove('show');this.els.tocBtn.focus();
    }
    _focusFeedback(){
      const fb=this.els.main.querySelector('.feedback');
      if(fb){fb.focus({preventScroll:true});fb.scrollIntoView({block:'nearest'});}
    }
    _clearPosition(){
      ++this._positionSerial;
      this.els.positionPanel.hidden=true;
      this.els.positionStatus.textContent='';
      this.els.positionText.hidden=true;this.els.positionText.value='';
    }
    positionText(locationLike=global.location){
      if(this._destroyed||!this.data||!this.pages[this.current])return '';
      const builtIn=this.builtIn.find(item=>item.data===this.data);
      const page=this.pages[this.current];
      const intro=(builtIn?'月白双屏课件：':'本地导入课件：')+this.data.title+'｜第 '+(this.current+1)+' / '+this.pages.length+' 页｜'+page.title;
      if(builtIn && /^[a-z][a-z0-9-]*$/.test(builtIn.id||'') && /^https?:$/.test(locationLike?.protocol||'')){
        const url=new URL('/courseware',locationLike.origin);
        url.searchParams.set('lesson',builtIn.id);url.searchParams.set('page',this.current+1);
        return intro+'\n'+url.href;
      }
      return intro+'\n请在另一台设备手动选择同一课件与页码；本地导入文件需另行提供。';
    }
    async copyPosition(){
      if(this._destroyed||!this.data||this._copyPending)return;
      const position=this.positionText();
      this._copyPending=true;this.els.positionBtn.disabled=true;
      this._clearPosition();const serial=this._positionSerial;
      const {positionPanel,positionStatus,positionText}=this.els;
      positionPanel.hidden=false;positionStatus.textContent='正在复制…';
      positionText.hidden=false;positionText.value=position;
      try{
        if(!global.navigator?.clipboard?.writeText)throw Error('clipboard unavailable');
        await global.navigator.clipboard.writeText(position);
        if(!this._destroyed&&serial===this._positionSerial)positionStatus.textContent='已复制课件和页码定位；也可手动复制下方文字。';
      }catch{
        if(this._destroyed||serial!==this._positionSerial)return;
        positionStatus.textContent='无法自动复制，请长按下方文字手动复制。';
        positionText.hidden=false;positionText.value=position;positionText.focus();positionText.select();
      }finally{
        if(!this._destroyed){this._copyPending=false;this.els.positionBtn.disabled=false;}
      }
    }

    async toggleFullscreen() {
      if (this._destroyed) return;
      const el = this.container;
      try {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        else this._showError("当前浏览器不支持网页全屏，可使用横屏观看。");
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
      } catch {this._showError("无法切换全屏，请使用浏览器全屏或横屏。");}
    }

    destroy() {
      if (this._destroyed) return;
      this._destroyed = true;
      if(this._reader){this._reader.abort();this._reader=null;}
      if (this._keyHandler) {
        document.removeEventListener('keydown', this._keyHandler);
        this._keyHandler = null;
      }
      this.container.innerHTML = '';
      this.container.classList.remove('yuebai-player');
      this.els = null;
      this.data = null;
      this.pages = [];
      this.questionState = {};
    }
  }

  global.YuebaiPlayer = YuebaiPlayer;
  global.YuebaiPlayerValidate = validateCourseware;
})(typeof window !== 'undefined' ? window : this);
