(() => {
  'use strict';
  const data = window.COURSE_DATA;
  const planRoot = '各年级培养方案';
  const semesters = data.semesters.filter((name) => name !== planRoot);
  const $ = (selector) => document.querySelector(selector);
  const escape = (text) => String(text).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const shortSemester = (name) => name.split('-')[0];
  const formatSize = (bytes) => bytes >= 1073741824 ? `${(bytes / 1073741824).toFixed(1)} GB` : bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  const repo = `https://github.com/${data.repository}`;
  const fileUrl = (path, raw = false) => `${raw ? `https://raw.githubusercontent.com/${data.repository}/${data.branch}` : `${repo}/blob/${data.branch}`}/${path.split('/').map(encodeURIComponent).join('/')}`;
  const courseMap = new Map(data.courses.map((course) => [course.id, course]));
  const state = {q: '', semester: '', category: '', type: '', course: '', mode: 'courses', sort: 'latest', page: 1};
  const pageSize = 20;
  document.querySelectorAll('[data-repo]').forEach((link) => { link.href = repo; });
  document.querySelectorAll('[data-issues]').forEach((link) => { link.href = `${repo}/issues`; });
  const totalSize = data.files.reduce((sum, file) => sum + file.size, 0);
  $('#stats').innerHTML = [[semesters.filter((semester) => semester !== '英语体育公选课').length, '个学期 · 持续积累'], [data.courses.filter((course) => course.semester !== planRoot).length, '门课程与选课指南'], [data.files.length.toLocaleString(), '份资料 · 开放共享'], [formatSize(totalSize), '学习资源 · 共同建设']].map(([number, label]) => `<div class="stat"><strong>${number}</strong><span>${label}</span></div>`).join('');
  $('#semester-grid').innerHTML = semesters.map((semester, index) => {
    const courses = data.courses.filter((course) => course.semester === semester);
    return `<button class="semester-card" data-semester="${escape(semester)}"><span class="semester-number">${String(index + 1).padStart(2, '0')} / ${semester === '英语体育公选课' ? 'GUIDE' : index === 6 ? 'PRACTICE' : 'SEMESTER'}</span><span class="arrow">↗</span><h3>${shortSemester(semester)}</h3><p>${semester === '英语体育公选课' ? '英语、体育与公选课选课经验' : `${courses.filter((course) => course.semester !== planRoot).length} 门课程${courses.some((course) => course.semester === planRoot) ? ' · 培养方案' : ''} · ${courses.reduce((sum, course) => sum + course.count, 0)} 份资料`}</p></button>`;
  }).join('');
  // Small, consistent line icons chosen by course subject, with no remote assets.
  const courseIcons = {
    book: '<path d="M12 5c-3-2-7-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-2-1-6-1-9 1v15"/>',
    plan: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 9h6M9 13h6M9 17h4"/>',
    shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM8 12l3 3 5-6"/>',
    history: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M3 3v6h6"/>',
    heart: '<path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1s0 7 8 15c8-8 11-12 8-15Z"/>',
    flag: '<path d="M5 21V3m0 1c5-4 9 4 14 0v10c-5 4-9-4-14 0"/>',
    matrix: '<path d="M7 3H3v18h4M17 3h4v18h-4M8 8h1m6 0h1m-8 8h1m6 0h1"/>',
    math: '<path d="M18 4H6l7 8-7 8h12M18 4v3m0 10v3"/>',
    code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
    atom: '<ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4M10 10h4v4h-4z"/>',
    flask: '<path d="M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 16h10"/>',
    graph: '<circle cx="5" cy="6" r="3"/><circle cx="19" cy="6" r="3"/><circle cx="12" cy="19" r="3"/><path d="M8 6h8M6 9l4 7m8-7-4 7"/>',
    browser: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M6 6.5h.1m3 0h.1M8 12l-3 3 3 3m8-6 3 3-3 3"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
    tree: '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5H5v5m7-5h7v5"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7zm-10 10 10 5 10-5M2 17l10 5 10-5"/>',
    network: '<rect x="8" y="2" width="8" height="6" rx="1"/><rect x="2" y="16" width="7" height="6" rx="1"/><rect x="15" y="16" width="7" height="6" rx="1"/><path d="M12 8v4H5v4m7-4h7v4"/>',
    scales: '<path d="M12 3v18m-5 0h10M3 6h18M6 6l-4 8h8zm12 0-4 8h8z"/>',
    key: '<circle cx="8" cy="8" r="5"/><path d="m12 12 9 9m-3-3 3-3m-6 0 3-3"/>',
    terminal: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 9 4 3-4 3m7 1h5"/>',
    signal: '<path d="M3 7a14 14 0 0 1 18 0M6 11a9 9 0 0 1 12 0m-9 4a4 4 0 0 1 6 0"/><circle cx="12" cy="19" r="1"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 5h4m-3 14h2"/>',
    activity: '<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M2 12h5l3-5 4 10 3-5h5"/>',
    chart: '<path d="M3 3v18h18M7 16v-5m5 5V7m5 9v-7"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v2"/>',
    spark: '<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3zM20 2v4m-2-2h4"/>',
    globe: '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="m16 8-2 6-6 2 2-6z"/>',
    music: '<path d="M9 18V5l11-3v13M9 9l11-3"/><ellipse cx="6" cy="18" rx="3" ry="3"/><ellipse cx="17" cy="15" rx="3" ry="3"/>',
    game: '<path d="M7 6h10c4 0 6 13 3 14-2 1-4-4-5-4H9c-1 0-3 5-5 4C1 19 3 6 7 6Z M6 10v5m-2-2.5h4m8-2h.1m2 3h.1"/>',
    leaf: '<path d="M20 3C7 1 1 9 6 16c7 5 15-1 14-13ZM4 21 16 9"/>',
  };
  const courseIconGroups = [
    ['plan', 'blue', /培养方案/],
    ['heart', 'rose', /心理/],
    ['scales', 'amber', /安全法|治理/],
    ['math', 'violet', /高等数学|信息安全数学/],
    ['matrix', 'violet', /线性代数/],
    ['chart', 'violet', /概率|统计|建模/],
    ['graph', 'violet', /离散|社交网络/],
    ['tree', 'teal', /数据结构|算法/],
    ['key', 'amber', /密码/],
    ['lock', 'amber', /隐私/],
    ['spark', 'violet', /智能/],
    ['activity', 'teal', /流量/],
    ['signal', 'blue', /通信/],
    ['phone', 'blue', /移动终端/],
    ['chip', 'slate', /组成|数字逻辑|嵌入式|物联网|工业互联网/],
    ['terminal', 'slate', /操作系统|汇编|逆向/],
    ['layers', 'violet', /编译|软件工程/],
    ['browser', 'blue', /web/i],
    ['code', 'blue', /程序设计|编程/],
    ['database', 'teal', /数据库|大数据/],
    ['network', 'blue', /计算机网络|协议/],
    ['flask', 'teal', /物理实验|实践|课程设计/],
    ['atom', 'violet', /物理|理工/],
    ['chart', 'amber', /金融/],
    ['shield', 'teal', /安全|网安|军事/],
    ['history', 'amber', /四史|近现代史/],
    ['flag', 'rose', /思政|习概|毛概|马原|形势/],
    ['globe', 'blue', /文化|英语|礼仪/],
    ['compass', 'violet', /计算理论/],
    ['game', 'violet', /游戏/],
    ['music', 'rose', /音乐/],
    ['leaf', 'teal', /智慧树/],
  ];
  function courseIcon(name) {
    const [icon, tone] = courseIconGroups.find(([, , pattern]) => pattern.test(name)) || ['book', 'slate'];
    return `<span class="course-icon" data-tone="${tone}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" focusable="false">${courseIcons[icon]}</svg></span>`;
  }
  function courseCard(course, count = course.count) {
    return `<button class="course-card" data-course="${escape(course.id)}">${courseIcon(course.name)}<div><small>${shortSemester(course.semester)}</small><h3>${escape(course.name)}</h3><p>${count} 份资料 ${course.semester === planRoot ? '· 按入学年级查阅' : course.overview ? '· 含课程介绍与学习经验' : '· 课程学习资料合集'}</p></div><span class="arrow" aria-hidden="true">↗</span></button>`;
  }
  const featuredNames = ['数据结构', '操作系统', '计算机网络', '现代密码学', '高等数学A上', '编译原理与技术'];
  $('#featured-courses').innerHTML = featuredNames.map((name) => data.courses.find((course) => course.name === name)).filter(Boolean).map((course) => courseCard(course)).join('');
  $('#semester-filters').innerHTML = ['', ...data.semesters].map((semester) => `<button class="filter-button" data-filter-semester="${escape(semester)}">${semester ? shortSemester(semester) : '全部学期'}<span>${semester ? data.courses.filter((course) => course.semester === semester).length : data.courses.length}</span></button>`).join('');
  function updateCourseOptions() {
    const courses = data.courses.filter((course) => !state.semester || course.semester === state.semester);
    $('#course-select').innerHTML = '<option value="">全部课程</option>' + courses.map((course) => `<option value="${escape(course.id)}">${escape(course.name)}</option>`).join('');
    $('#course-select').value = state.course;
  }
  const markdownFiles = new Map(data.files.filter((file) => typeof file.markdown === 'string').map((file) => [file.path, file]));
  function renderMarkdown(container, source, sourcePath) {
    container.innerHTML = DOMPurify.sanitize(marked.parse(source, {gfm: true}), {USE_PROFILES: {html: true}, FORBID_TAGS: ['style'], FORBID_ATTR: ['style']});
    container.querySelectorAll('a[href]').forEach((link) => {
      const href = link.getAttribute('href');
      if (href.startsWith('#')) {
        link.href = fileUrl(sourcePath) + href;
      } else {
        try {
          const url = new URL(href, fileUrl(sourcePath));
          if (!['https:', 'http:', 'mailto:'].includes(url.protocol)) { link.removeAttribute('href'); return; }
          link.href = url.href;
          const prefix = `/${data.repository}/blob/${data.branch}/`;
          if (url.hostname === 'github.com' && url.pathname.startsWith(prefix)) {
            const path = decodeURIComponent(url.pathname.slice(prefix.length));
            if (markdownFiles.has(path) && !url.hash) link.dataset.markdown = path;
          }
        } catch { link.removeAttribute('href'); return; }
      }
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    });
    container.querySelectorAll('img[src]').forEach((image) => {
      try {
        const url = new URL(image.getAttribute('src'), fileUrl(sourcePath, true));
        if (!['http:', 'https:'].includes(url.protocol)) { image.remove(); return; }
        image.src = url.href;
        image.loading = 'lazy';
      } catch { image.remove(); }
    });
    container.querySelectorAll('table').forEach((table) => {
      const headings = [...table.querySelectorAll('thead th')].map((cell) => cell.textContent.trim());
      if (headings.join('|') === '项目|内容') table.classList.add('course-facts');
      const wrapper = document.createElement('div');
      wrapper.className = 'table-scroll';
      table.before(wrapper);
      wrapper.append(table);
    });
  }
  function openMarkdown(path) {
    const file = markdownFiles.get(path);
    if (!file) return;
    $('#markdown-title').textContent = `${courseMap.get(file.course).name} / ${file.name}`;
    renderMarkdown($('#markdown-content'), file.markdown, path);
    const dialog = $('#markdown-dialog');
    if (!dialog.open) openDialog(dialog);
    else dialog.scrollTop = 0;
  }
  const typeCounts = new Map();
  data.files.forEach((file) => typeCounts.set(file.type, (typeCounts.get(file.type) || 0) + 1));
  $('#file-type').insertAdjacentHTML('beforeend', [...typeCounts].sort((a, b) => b[1] - a[1]).map(([type, count]) => `<option value="${escape(type)}">${escape(type)} (${count})</option>`).join(''));
  function filteredFiles() {
    const terms = state.q.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    return data.files.filter((file) => (!state.course || file.course === state.course) && (!state.semester || file.semester === state.semester) && (!state.category || file.category === state.category) && (!state.type || file.type === state.type) && terms.every((term) => `${file.path} ${file.category}`.toLocaleLowerCase().includes(term)));
  }
  function iconColor(type) { return type === 'PDF' ? 'red' : ['DOC','DOCX'].includes(type) ? 'blue' : ['PPT','PPTX'].includes(type) ? 'orange' : ['XLS','XLSX'].includes(type) ? 'green' : ['PNG','JPG','JPEG','GIF'].includes(type) ? 'cyan' : ''; }
  function fileRow(file) {
    const course = courseMap.get(file.course);
    return `<article class="file-row"><span class="file-badge ${iconColor(file.type)}">${escape(file.type.slice(0, 7))}</span><div class="file-info"><h3>${escape(file.name)}</h3><p>${escape(course.name)} · ${shortSemester(file.semester)} · ${file.category} · ${formatSize(file.size)}</p></div><div class="file-actions"><button data-preview="${escape(file.path)}" aria-label="预览 ${escape(file.name)}">预览</button><a href="${fileUrl(file.path)}" target="_blank" rel="noopener noreferrer" aria-label="在 GitHub 查看 ${escape(file.name)}">GitHub ↗</a><a href="${fileUrl(file.path, true)}" target="_blank" rel="noopener noreferrer" aria-label="打开原文件 ${escape(file.name)}">原文件 ↓</a></div></article>`;
  }
  $('#plan-files').innerHTML = data.files.filter((file) => file.semester === planRoot).sort((a, b) => b.name.localeCompare(a.name, 'zh-CN')).map(fileRow).join('');
  const fileMap = new Map(data.files.map((file) => [file.path, file]));
  const imageTypes = new Set(['PNG', 'JPG', 'JPEG', 'GIF', 'WEBP', 'AVIF', 'BMP', 'SVG']);
  const officeTypes = new Set(['DOC', 'DOCX', 'PPT', 'PPTX', 'XLS', 'XLSX']);
  let pdfRequest = null;
  let pdfObjectUrl = null;
  function clearPdfPreview() {
    if (pdfRequest) pdfRequest.abort();
    pdfRequest = null;
    $('#preview-content').replaceChildren();
    if (pdfObjectUrl) URL.revokeObjectURL(pdfObjectUrl);
    pdfObjectUrl = null;
  }
  $('#preview-dialog').addEventListener('close', clearPdfPreview);
  async function loadPdfPreview(file) {
    const controller = new AbortController();
    pdfRequest = controller;
    const content = $('#preview-content');
    content.innerHTML = '<p role="status">正在加载 PDF，请稍候……</p>';
    try {
      const response = await fetch(fileUrl(file.path, true), {signal: controller.signal});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const bytes = await response.arrayBuffer();
      if (controller.signal.aborted) return;
      // GitHub raw responses can use application/octet-stream; supply a PDF MIME type
      // so the browser displays the document instead of downloading the response.
      const signature = new TextDecoder().decode(bytes.slice(0, 1024));
      if (!signature.includes('%PDF-')) throw new Error('Invalid PDF');
      pdfObjectUrl = URL.createObjectURL(new Blob([bytes], {type: 'application/pdf'}));
      content.innerHTML = `<iframe class="pdf-preview" title="${escape(file.name)} PDF 预览" src="${pdfObjectUrl}#view=FitH"></iframe><p class="muted">若浏览器未显示文档，可<a class="text-link" href="${pdfObjectUrl}" target="_blank" rel="noopener noreferrer">在新标签页打开 PDF ↗</a>。</p>`;
    } catch (error) {
      if (controller.signal.aborted) return;
      content.innerHTML = `<p role="alert">PDF 加载失败，请检查网络后重试。</p><button class="primary-button" data-preview="${escape(file.path)}">重新加载</button>`;
    }
  }
  function openPreview(path) {
    const file = fileMap.get(path);
    if (!file) return;
    if (markdownFiles.has(path)) { openMarkdown(path); return; }
    const dialog = $('#preview-dialog');
    clearPdfPreview();
    dialog.classList.toggle('pdf-dialog', file.type === 'PDF');
    $('#preview-title').textContent = file.name;
    const raw = fileUrl(path, true);
    const github = fileUrl(path);
    $('#preview-download').href = raw;
    $('#preview-github').href = github;
    if (file.type === 'PDF') {
      if (!dialog.open) openDialog(dialog);
      loadPdfPreview(file);
      return;
    }
    const office = officeTypes.has(file.type);
    const previewUrl = office ? `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(raw)}` : github;
    $('#preview-content').innerHTML = imageTypes.has(file.type)
      ? `<img class="preview-image" src="${raw}" alt="${escape(file.name)}">`
      : `<p>${office ? '使用 Microsoft Office 在线查看器预览此文档。' : '在 GitHub 中查看文件内容；压缩包、可执行文件等格式可能不支持在线预览。'}</p><p class="muted">若文件过大或预览服务无法加载，可下载原文件后查看。</p><a class="primary-button" href="${previewUrl}" target="_blank" rel="noopener noreferrer">${office ? '打开 Office 预览' : '打开 GitHub 预览'} ↗</a>`;
    $('#preview-download').href = raw;
    $('#preview-github').href = github;
    const image = $('#preview-content img');
    if (image) image.addEventListener('error', () => {
      $('#preview-content').textContent = '图片暂时无法加载，请通过下方 GitHub 链接查看，或下载原文件。';
    }, {once: true});
    openDialog(dialog);
  }
  const byLatest = (a, b) => (b.updated || '').localeCompare(a.updated || '') || a.path.localeCompare(b.path, 'zh-CN');
  function renderResults() {
    const files = filteredFiles().sort(state.sort === 'name' ? (a, b) => a.name.localeCompare(b.name, 'zh-CN') : state.sort === 'size' ? (a, b) => b.size - a.size : byLatest);
    const counts = new Map();
    files.forEach((file) => counts.set(file.course, (counts.get(file.course) || 0) + 1));
    const courses = data.courses.filter((course) => counts.has(course.id));
    const items = state.mode === 'courses' ? courses : files;
    const pages = Math.max(1, Math.ceil(items.length / pageSize));
    state.page = Math.min(pages, Math.max(1, state.page));
    $('#result-count').textContent = `${courses.filter((course) => course.semester !== planRoot).length} 门课程${courses.some((course) => course.semester === planRoot) ? ' · 培养方案' : ''} · ${files.length.toLocaleString()} 份资料${state.q ? ` · “${state.q}”` : ''}`;
    $('#query').value = state.q;
    $('#category').value = state.category;
    $('#file-type').value = state.type;
    $('#view-mode').value = state.mode;
    $('#sort-order').value = state.sort;
    document.querySelectorAll('[data-filter-semester]').forEach((button) => {
      const active = button.dataset.filterSemester === state.semester;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    updateCourseOptions();
    const visible = items.slice((state.page - 1) * pageSize, state.page * pageSize);
    $('#results').innerHTML = !items.length ? '<div class="empty-state"><strong>暂时没有找到相关资料</strong><p>试试更短的关键词，或清除学期与格式筛选。</p><button class="primary-button" data-reset>清除全部筛选</button></div>' : state.mode === 'courses' ? `<div class="course-grid">${visible.map((course) => courseCard(course, counts.get(course.id))).join('')}</div>` : `<div class="file-list">${visible.map(fileRow).join('')}</div>`;
    $('#pagination').innerHTML = pages > 1 ? `<button data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''}>上一页</button><span>${state.page} / ${pages}</span><button data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''}>下一页</button>` : '';
  }
  function libraryLink(changes = {}) {
    const next = {...state, ...changes};
    const params = new URLSearchParams();
    for (const key of ['q', 'semester', 'course', 'category', 'type']) if (next[key]) params.set(key, next[key]);
    if (next.mode !== 'courses') params.set('mode', next.mode);
    if (next.sort !== 'latest') params.set('sort', next.sort);
    if (next.page > 1) params.set('page', next.page);
    return `#library${params.size ? `?${params}` : ''}`;
  }
  function navigate(changes) { window.location.hash = libraryLink({...changes, page: changes.page || 1}); }
  function route() {
    const hash = location.hash || '#home';
    const isLibrary = hash.startsWith('#library');
    $('#home-view').hidden = isLibrary;
    $('#library-view').hidden = !isLibrary;
    document.querySelectorAll('[data-nav]').forEach((link) => link.classList.toggle('active', link.dataset.nav === (isLibrary ? 'library' : 'home')));
    if (isLibrary) {
      const params = new URLSearchParams(hash.split('?')[1] || '');
      state.q = params.get('q') || '';
      state.semester = data.semesters.includes(params.get('semester')) ? params.get('semester') : '';
      state.category = [...$('#category').options].some((option) => option.value === params.get('category')) ? params.get('category') : '';
      state.type = typeCounts.has(params.get('type')) ? params.get('type') : '';
      state.course = courseMap.has(params.get('course')) && (!state.semester || courseMap.get(params.get('course')).semester === state.semester) ? params.get('course') : '';
      state.mode = ['files','list'].includes(params.get('mode')) ? 'list' : 'courses';
      state.sort = ['name','size'].includes(params.get('sort')) ? params.get('sort') : 'latest';
      state.page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1);
      renderResults();
      document.title = `${state.q || (state.semester ? shortSemester(state.semester) : '资料大厅')} · BUPT 学习资料库`;
    } else { document.title = 'BUPT 学习资料库 · 网安 2023'; }
    if (hash === '#home' || isLibrary) window.scrollTo({top:0, behavior:'instant'});
  }
  const dialogFocus = new WeakMap();
  function openDialog(dialog) { dialogFocus.set(dialog, document.activeElement); dialog.showModal(); }
  function buildCourseTree(course, files) {
    const root = {path: course.id, folders: new Map(), files: [], count: 0};
    const prefix = `${course.id}/`;
    for (const file of files) {
      const relative = file.path.startsWith(prefix) ? file.path.slice(prefix.length) : file.name;
      const parts = relative.split('/');
      let node = root;
      node.count += 1;
      for (const name of parts.slice(0, -1)) {
        if (!node.folders.has(name)) node.folders.set(name, {path: `${node.path}/${name}`, folders: new Map(), files: [], count: 0});
        node = node.folders.get(name);
        node.count += 1;
      }
      node.files.push(file);
    }
    return root;
  }
  function renderCourseTree(node) {
    const byName = (a, b) => a.localeCompare(b, 'zh-CN', {numeric: true});
    const folders = [...node.folders].sort(([a], [b]) => byName(a, b)).map(([name, child]) =>
      `<details class="resource-folder"><summary><svg class="folder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true" focusable="false"><path d="M3 7V5a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg><span class="folder-name">${escape(name)}</span><span class="folder-count">${child.count} 份资料</span><button class="folder-download" data-download-folder="${escape(child.path)}" aria-label="下载文件夹 ${escape(name)}">下载 ZIP ↓</button></summary><div class="folder-contents">${renderCourseTree(child)}</div></details>`
    ).join('');
    const files = [...node.files].sort((a, b) => byName(a.name, b.name)).map(fileRow).join('');
    return folders + (files ? `<div class="file-list">${files}</div>` : '');
  }
  let folderDownloadController = null;
  let folderDownloadUrl = null;
  function clearFolderDownload() {
    if (folderDownloadController) folderDownloadController.abort();
    folderDownloadController = null;
    if (folderDownloadUrl) URL.revokeObjectURL(folderDownloadUrl);
    folderDownloadUrl = null;
    $('#folder-download-save').removeAttribute('href');
  }
  $('#folder-download-dialog').addEventListener('close', clearFolderDownload);
  async function downloadFolder(folder) {
    clearFolderDownload();
    const controller = new AbortController();
    folderDownloadController = controller;
    const files = data.files.filter((file) => file.path.startsWith(`${folder}/`));
    const name = folder.split('/').pop();
    const dialog = $('#folder-download-dialog');
    const status = $('#folder-download-status');
    const progress = $('#folder-download-progress');
    const save = $('#folder-download-save');
    const retry = $('#folder-download-retry');
    $('#folder-download-title').textContent = `下载文件夹：${name}`;
    status.textContent = '正在准备 ZIP……';
    progress.hidden = false;
    progress.max = files.length || 1;
    progress.value = 0;
    save.hidden = true;
    retry.hidden = true;
    retry.dataset.downloadFolder = folder;
    if (!dialog.open) openDialog(dialog);
    try {
      const blob = await window.createFolderZip(files, folder, {
        signal: controller.signal,
        fetchFile: (file, signal) => fetch(fileUrl(file.path, true), {signal}),
        onProgress: ({completed, total, received, name: filename}) => {
          progress.value = completed;
          status.textContent = `已读取 ${completed} / ${total} 个文件 · ${formatSize(received)} · ${filename}`;
        },
      });
      if (controller.signal.aborted) return;
      folderDownloadUrl = URL.createObjectURL(blob);
      save.href = folderDownloadUrl;
      save.download = `${name}.zip`;
      save.hidden = false;
      status.textContent = `打包完成，共 ${files.length} 个文件（${formatSize(blob.size)}），已保留子文件夹结构。若下载未自动开始，请点击保存 ZIP。`;
      save.click();
    } catch (error) {
      if (controller.signal.aborted) return;
      status.textContent = error instanceof TypeError ? '网络连接失败，请检查网络后重试。' : error.message;
      progress.hidden = true;
      retry.hidden = false;
    }
  }
  function openCourse(id) {
    const course = courseMap.get(id);
    if (!course) return;
    const files = data.files.filter((file) => file.course === id);
    const tree = buildCourseTree(course, files);
    $('#course-detail').innerHTML = `<h2>${escape(course.name)}</h2><p class="dialog-meta">${shortSemester(course.semester)} · ${course.count} 份资料</p>${course.overview ? '<h3>课程介绍与学习经验</h3><div class="overview markdown-body"></div>' : ''}<div class="dialog-files-title"><h3>${course.semester === planRoot ? '培养方案' : '课程资料'} · ${files.length} 份</h3><a class="text-link" href="${libraryLink({q: '', semester: course.semester, course: course.id, category: '', type: '', mode: 'list', page: 1})}" data-dismiss>查看全部资料与筛选 ↗</a></div>${tree.folders.size ? '<div class="folder-toolbar"><span>按原始文件夹整理，点击文件夹展开</span><div><button data-folders="expand">全部展开</button><button data-folders="collapse">全部收起</button></div></div>' : ''}<div class="course-file-tree">${renderCourseTree(tree) || '<p class="muted">暂无资料</p>'}</div>`;
    if (course.overview) renderMarkdown($('#course-detail .overview'), course.overview, course.overviewPath || `${course.id}/README.md`);
    openDialog($('#course-dialog'));
  }
  document.addEventListener('click', (event) => {
    const button = event.target.closest('button, a');
    if (!button) return;
    if (button.hasAttribute('data-semester')) {
      navigate({semester:button.dataset.semester,q:'',course:'',category:'',type:'',mode:'courses'});
    }
    if (button.hasAttribute('data-filter-semester')) navigate({semester:button.dataset.filterSemester,course:''});
    if (button.hasAttribute('data-preview')) { openPreview(button.dataset.preview); }
    if (button.hasAttribute('data-markdown')) { event.preventDefault(); openMarkdown(button.dataset.markdown); }
    if (button.hasAttribute('data-query')) navigate({q:button.dataset.query,semester:'',course:'',category:'',type:'',mode:'courses'});
    if (button.hasAttribute('data-course')) openCourse(button.dataset.course);
    if (button.hasAttribute('data-download-folder')) { event.preventDefault(); downloadFolder(button.dataset.downloadFolder); }
    if (button.hasAttribute('data-folders')) {
      $('#course-detail').querySelectorAll('.resource-folder').forEach((folder) => { folder.open = button.dataset.folders === 'expand'; });
    }
    if (button.hasAttribute('data-page')) { navigate({page:Number(button.dataset.page)}); }
    if (button.hasAttribute('data-reset') || button.id === 'reset') navigate({q:'',semester:'',course:'',category:'',type:'',mode:'courses',sort:'latest'});
    if (button.hasAttribute('data-close') || button.hasAttribute('data-dismiss')) button.closest('dialog').close();
  });
  $('#hero-search').addEventListener('submit', (event) => { event.preventDefault(); navigate({q:$('#home-query').value.trim(),semester:'',course:'',category:'',type:'',mode:'courses'}); });
  $('#library-search').addEventListener('submit', (event) => { event.preventDefault(); navigate({q:$('#query').value.trim()}); });
  for (const [selector,key] of [['#category','category'],['#file-type','type'],['#view-mode','mode'],['#course-select','course'],['#sort-order','sort']]) $(selector).addEventListener('change', (event) => navigate({[key]:event.target.value}));
  $('#contribute-open').addEventListener('click', () => openDialog($('#contribute-dialog')));
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('click', (event) => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
    dialog.addEventListener('close', () => dialogFocus.get(dialog)?.focus());
  });
  const guideStorageKey = 'bupt-guide-dismissed-v1';
  function openGuide() {
    const dialog = $('#guide-dialog');
    if (dialog.open) return;
    openDialog(dialog);
    if (dialogFocus.get(dialog) === document.body) dialogFocus.set(dialog, $('#guide-open'));
    $('#guide-title').focus();
  }
  function showFirstVisitGuide() {
    try { if (localStorage.getItem(guideStorageKey) === '1') return; } catch {}
    openGuide();
  }
  $('#guide-open').addEventListener('click', openGuide);
  $('#guide-dialog').addEventListener('close', () => {
    try { localStorage.setItem(guideStorageKey, '1'); } catch {}
  });
  function updateThemeButton() {
    const dark = document.documentElement.dataset.theme === 'dark';
    $('#theme').setAttribute('aria-label', dark ? '切换浅色模式' : '切换深色模式');
    $('#theme').title = dark ? '切换浅色模式' : '切换深色模式';
    $('#theme').setAttribute('aria-pressed', String(dark));
  }
  $('#theme').addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('bupt-theme',theme); } catch {}
    updateThemeButton();
  });
  document.addEventListener('keydown', (event) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); if (!document.querySelector('dialog[open]')) ($('#library-view').hidden ? $('#home-query') : $('#query')).focus(); } });
  window.addEventListener('hashchange', route);
  updateThemeButton();
  route();
  showFirstVisitGuide();
})();
