/* 管理端页面：用户 / 学习资料 / 知识库 / 考试项目 / 考试成绩 */

/* ================= 用户管理 ================= */
PAGE_RENDERERS['admin-users'] = async function () {
  let users = [];
  let keyword = '';
  let loading = true;

  const filtered = () => {
    const q = keyword.trim().toLowerCase();
    if (!q) return users;
    return users.filter(u => (u.name || '').toLowerCase().includes(q) || (u.organization || '').toLowerCase().includes(q) || (u.phone || '').includes(q));
  };

  function render() {
    const list = filtered();
    const normal = users.filter(u => !u.is_disabled).length;
    const disabled = users.length - normal;
    const hasKw = keyword.trim().length > 0;
    let body;
    if (loading) body = `<div style="padding:16px;display:flex;flex-direction:column;gap:12px">${[1, 2, 3].map(() => '<div class="skeleton"></div>').join('')}</div>`;
    else if (list.length === 0) body = `<div class="empty">${icon('users')}<p>${hasKw ? '未找到匹配用户' : '暂无注册用户'}</p></div>`;
    else body = `
      <div class="table-wrap"><table>
        <thead><tr><th>编号</th><th>姓名</th><th class="md-only">单位</th><th class="md-only">手机号</th><th class="md-only">职业</th><th class="md-only">注册时间</th><th class="center">状态</th><th class="center">操作</th></tr></thead>
        <tbody>${list.map((u, i) => `
          <tr class="${u.is_disabled ? 'disabled' : ''}">
            <td>${i + 1}</td><td class="name">${esc(u.name || '-')}</td>
            <td class="md-only">${esc(u.organization || '-')}</td><td class="md-only">${esc(u.phone || '-')}</td>
            <td class="md-only">${esc(u.profession || '-')}</td><td class="md-only">${fmtDate(u.created_at)}</td>
            <td class="center">${u.is_disabled ? '<span class="badge badge-off">已禁用</span>' : '<span class="badge badge-ok">正常</span>'}</td>
            <td><div class="row-actions">
              ${u.is_disabled
                ? `<button type="button" class="btn btn-ghost btn-sm act enable" data-toggle="${u.id}">${icon('user-check')}<span class="md-only">启用</span></button>`
                : `<button type="button" class="btn btn-ghost btn-sm act" data-toggle="${u.id}">${icon('user-x')}<span class="md-only">禁用</span></button>`}
              <button type="button" class="btn btn-ghost btn-sm act" data-del="${u.id}">${icon('trash-2')}<span class="md-only">删除</span></button>
            </div></td>
          </tr>`).join('')}</tbody>
      </table></div>`;

    contentEl().innerHTML = `
      <div class="page">
        <div><h2 class="page-title">用户管理</h2><p class="page-sub">管理已注册的培训考试用户</p></div>
        <div class="stats">
          <div class="card"><div class="card-content stat"><p class="stat-num">${users.length}</p><p class="stat-label">注册总数</p></div></div>
          <div class="card"><div class="card-content stat"><p class="stat-num text-accent">${normal}</p><p class="stat-label">正常用户</p></div></div>
          <div class="card"><div class="card-content stat"><p class="stat-num text-destructive">${disabled}</p><p class="stat-label">已禁用</p></div></div>
        </div>
        <div class="search-wrap">${icon('search')}<input class="input" id="userSearch" type="text" placeholder="搜索姓名、单位或手机号..." value="${esc(keyword)}" autocomplete="off"></div>
        <div class="card">
          <div class="card-header"><div class="card-title">用户列表<span class="count">共 ${list.length} 人</span></div></div>
          <div class="card-content p0">${body}</div>
        </div>
      </div>`;

    const input = document.getElementById('userSearch');
    input.addEventListener('input', e => {
      keyword = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const next = document.getElementById('userSearch');
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (err) {} }
    });
    contentEl().querySelectorAll('[data-toggle]').forEach(b => b.onclick = async () => {
      const u = users.find(x => x.id === b.dataset.toggle);
      if (!u) return;
      try {
        await api('PATCH', '/api/users/' + u.id, { is_disabled: !u.is_disabled });
        u.is_disabled = u.is_disabled ? 0 : 1;
        render();
        toast(u.is_disabled ? `已禁用用户 ${u.name}` : `已启用用户 ${u.name}`);
      } catch (e) { toast('操作失败: ' + e.message, 'error'); }
    });
    contentEl().querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const u = users.find(x => x.id === b.dataset.del);
      if (!u) return;
      const ok = await confirmDialog({
        title: '确认删除用户',
        desc: `确定要删除用户 <strong>${esc(u.name)}</strong>（${esc(u.organization || '-')}）吗？此操作将删除用户资料，考试记录仍会保留。该操作不可撤销。`,
        confirmText: '确认删除'
      });
      if (!ok) return;
      try {
        await api('DELETE', '/api/users/' + u.id);
        users = users.filter(x => x.id !== u.id);
        render();
        toast(`已删除用户 ${u.name}`);
      } catch (e) { toast('删除失败: ' + e.message, 'error'); }
    });
  }

  render();
  try {
    const r = await api('GET', '/api/users');
    users = r.users;
  } catch (e) { toast(e.message, 'error'); }
  loading = false;
  render();
};

/* ================= 学习资料管理 ================= */
PAGE_RENDERERS['admin-videos'] = async function () {
  const TYPE_LABEL = { video: '视频', pdf: 'PDF', word: 'Word', ppt: 'PPT' };
  const EXT = { mp4: 'video', webm: 'video', mov: 'video', ogg: 'video', pdf: 'pdf', doc: 'word', docx: 'word', ppt: 'ppt', pptx: 'ppt' };

  async function load() {
    const { videos } = await api('GET', '/api/videos');
    contentEl().innerHTML = `
      <div class="page">
        <div class="page-head">
          <div><h2 class="page-title">学习资料管理</h2><p class="page-sub">管理学习视频与文档资料</p></div>
          <div><button type="button" class="btn btn-default btn-primary" id="uploadBtn">${icon('upload')}上传文件</button><input type="file" id="fileInput" accept=".mp4,.webm,.mov,.ogg,.pdf,.doc,.docx,.ppt,.pptx" style="display:none"></div>
        </div>
        ${videos.length === 0 ? `<div class="card"><div class="card-content empty">${icon('upload')}<p>暂无学习资料</p><p class="small">点击右上角上传视频或文档</p></div></div>` : `
        <div class="card"><div class="card-content p0"><div class="table-wrap"><table>
          <thead><tr><th>资料名称</th><th class="center">类型</th><th class="md-only">大小</th><th class="md-only">时长</th><th class="md-only">上传时间</th><th class="center">操作</th></tr></thead>
          <tbody>${videos.map(v => `
            <tr>
              <td class="name">${esc(v.title)}</td>
              <td class="center"><span class="badge badge-primary">${TYPE_LABEL[v.media_type] || v.media_type}</span></td>
              <td class="md-only">${v.file_size ? fmtSize(v.file_size) : '-'}</td>
              <td class="md-only">${v.media_type === 'video' && v.duration_seconds ? fmtDur(v.duration_seconds) : '-'}</td>
              <td class="md-only">${fmtDateTime(v.created_at)}</td>
              <td><div class="row-actions"><button type="button" class="btn btn-ghost btn-sm act" data-del="${v.id}">${icon('trash-2')}删除</button></div></td>
            </tr>`).join('')}</tbody>
        </table></div></div></div>`}
      </div>`;

    const fi = document.getElementById('fileInput');
    document.getElementById('uploadBtn').onclick = () => fi.click();
    fi.onchange = async () => {
      const f = fi.files[0];
      if (!f) return;
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      const type = EXT[ext];
      if (!type) { fi.value = ''; return toast('仅支持视频、PDF、Word、PPT 文件', 'error'); }
      if (f.size > 50 * 1024 * 1024) { fi.value = ''; return toast('单文件不能超过 50MB（Storage 免费额度上限）', 'error'); }
      const btn = document.getElementById('uploadBtn');
      btn.disabled = true; btn.textContent = '上传中...';
      try {
        let duration = 0;
        if (type === 'video') {
          duration = await new Promise(resolve => {
            const url = URL.createObjectURL(f);
            const el = document.createElement('video');
            el.preload = 'metadata';
            el.onloadedmetadata = () => { URL.revokeObjectURL(url); resolve(Math.round(el.duration || 0)); };
            el.onerror = () => { URL.revokeObjectURL(url); resolve(0); };
            el.src = url;
          });
        }
        const up = await uploadFile(f, { kind: type, duration: String(duration) });
        await api('POST', '/api/videos', {
          title: f.name.replace(/\.[^.]+$/, ''), storage_path: up.path, public_url: up.url,
          media_type: type, duration_seconds: duration, file_size: f.size, sort_order: videos.length
        });
        toast('上传成功');
        await load();
      } catch (e) { toast('上传失败：' + e.message, 'error'); btn.disabled = false; btn.textContent = '上传文件'; }
      fi.value = '';
    };
    contentEl().querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const v = videos.find(x => x.id === b.dataset.del);
      const ok = await confirmDialog({ title: '确认删除', desc: `确定要删除「${esc(v.title)}」？`, confirmText: '删除' });
      if (!ok) return;
      try { await api('DELETE', '/api/videos/' + v.id); toast('删除成功'); await load(); }
      catch (e) { toast('删除失败：' + e.message, 'error'); }
    });
  }
  await load();
};

/* ================= 知识库管理 ================= */
PAGE_RENDERERS['admin-knowledge'] = async function () {
  const TYPE_LABEL = { single: '单选题', multiple: '多选题', judge: '判断题' };
  let types = [];
  let curType = null;
  let bases = [], banks = [], docs = {}, questions = {};
  let loading = false;

  async function loadTypes(keep) {
    const r = await api('GET', '/api/knowledge-types');
    types = r.types;
    if (!curType || !types.some(t => t.id === curType)) curType = types[0] ? types[0].id : null;
    if (curType) await loadType(curType);
    else render();
  }

  async function loadType(tid) {
    loading = true; render();
    const [b1, b2] = await Promise.all([api('GET', '/api/knowledge-bases?type_id=' + tid), api('GET', '/api/question-banks?type_id=' + tid)]);
    bases = b1.bases; banks = b2.banks;
    docs = {}; questions = {};
    await Promise.all(bases.map(async b => { docs[b.id] = (await api('GET', '/api/documents?base_id=' + b.id)).documents; }));
    await Promise.all(banks.map(async b => { questions[b.id] = (await api('GET', '/api/questions?bank_id=' + b.id)).questions; }));
    loading = false; render();
  }

  function bankOfBase(b) {
    return banks.find(x => b.base_type === 'general' ? x.general_base_id === b.id : x.personal_base_id === b.id);
  }

  function baseCard(b) {
    const bank = bankOfBase(b);
    const dlist = docs[b.id] || [];
    const qlist = bank ? (questions[bank.id] || []) : [];
    return `
      <div class="card">
        <div class="card-header">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="card-title">${esc(b.name)}<span class="count">${dlist.length} 份文档</span></div>
            <div class="flex gap-2 flex-wrap">
              <button type="button" class="btn btn-sm btn-outline" data-add-doc="${b.id}">${icon('upload')}上传文档</button>
              <button type="button" class="btn btn-sm btn-outline" data-add-link="${b.id}">${icon('link')}添加网址链接</button>
              ${b.base_type === 'personal' ? `<button type="button" class="btn btn-sm btn-danger-outline" data-del-base="${b.id}">${icon('trash-2')}删除</button>` : ''}
            </div>
          </div>
          <p class="small muted" style="margin:0">${b.base_type === 'general' ? '面向所有培训人员的通用学习材料与通用试题库' : '对应试题库：' + esc(b.name) + '试题库'}</p>
        </div>
        <div class="card-content pt0" style="display:flex;flex-direction:column;gap:8px">
          ${dlist.length === 0 ? `<p class="small muted" style="margin:0">暂无文档</p>` : dlist.map(d => `
            <div class="doc-row">
              ${icon(d.doc_type === 'link' ? 'link' : 'file-text')}
              <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${d.doc_type === 'link' ? `<a href="${esc(d.link_url)}" target="_blank" rel="noopener" class="text-primary">${esc(d.link_url)}</a>` : esc(d.file_name || '文档')}</span>
              <span class="badge badge-muted">${d.doc_type === 'link' ? '链接' : d.doc_type.toUpperCase()}</span>
              ${d.file_url ? `<a class="btn btn-ghost btn-sm" href="${esc(d.file_url)}" target="_blank" rel="noopener" title="查看">${icon('eye')}</a>` : ''}
              <button type="button" class="btn btn-ghost btn-sm act" data-del-doc="${d.id}" data-base="${b.id}">${icon('trash-2')}</button>
            </div>`).join('')}
        </div>
        ${bank ? `
        <div style="border-top:1px solid hsl(var(--border));padding:16px 24px 20px">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="font-semibold" style="font-size:15px">${esc(bank.name)}<span class="count" style="font-size:13px;font-weight:400;color:hsl(var(--muted-foreground));margin-left:8px">共 ${qlist.length} 题</span></div>
            <div class="flex gap-2 flex-wrap">
              <button type="button" class="btn btn-sm btn-primary" data-add-q="${bank.id}">${icon('plus')}新增试题</button>
              <button type="button" class="btn btn-sm btn-outline" data-clear-bank="${bank.id}" data-bank-name="${esc(bank.name)}">${icon('trash-2')}清空题库</button>
            </div>
          </div>
          <div class="mt-3" style="display:flex;flex-direction:column;gap:8px">
            ${qlist.length === 0 ? `<p class="small muted" style="margin:0">暂无试题</p>` : qlist.map(q => `
              <div class="q-row">
                <div class="flex items-start justify-between gap-3">
                  <div style="min-width:0">
                    <span class="badge badge-primary">${TYPE_LABEL[q.question_type]}</span>
                    <span class="small muted" style="margin-left:6px">${q.score} 分</span>
                    <div class="q-text mt-1">${esc(q.content)}</div>
                    <div class="q-opts">${q.options.map(esc).join('　')}</div>
                    <div class="small mt-1">答案：<b class="text-accent">${esc(q.answer)}</b></div>
                  </div>
                  <div class="row-actions" style="flex-shrink:0">
                    <button type="button" class="btn btn-ghost btn-sm act" data-edit-q="${q.id}" data-bank="${bank.id}">${icon('pencil')}</button>
                    <button type="button" class="btn btn-ghost btn-sm act" data-del-q="${q.id}" data-bank="${bank.id}">${icon('trash-2')}</button>
                  </div>
                </div>
              </div>`).join('')}
          </div>
        </div>` : ''}
      </div>`;
  }

  function render() {
    const general = bases.find(b => b.base_type === 'general');
    const personals = bases.filter(b => b.base_type === 'personal');
    contentEl().innerHTML = `
      <div class="page">
        <div class="page-head">
          <div><h2 class="page-title">知识库管理</h2><p class="page-sub">管理知识库文档与试题库</p></div>
        </div>
        <div class="kb-layout">
          <div class="card" style="align-self:start">
            <div class="card-header" style="padding:16px 16px 8px">
              <div class="flex items-center justify-between"><div class="card-title" style="font-size:15px">知识库类型</div>
                <button type="button" class="btn btn-sm btn-primary" id="addTypeBtn">${icon('plus')}新增类型</button></div>
            </div>
            <div class="card-content" style="padding:8px 10px 14px;display:flex;flex-direction:column;gap:2px">
              ${types.length === 0 ? `<p class="small muted" style="padding:8px">暂无类型，请先添加</p>` : types.map(t => `
                <div class="kb-item ${t.id === curType ? 'active' : ''}" data-type="${t.id}">
                  <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.name)}</span>
                  <button type="button" class="btn btn-ghost btn-sm act" data-del-type="${t.id}" title="删除类型">${icon('trash-2')}</button>
                </div>`).join('')}
            </div>
          </div>
          <div style="min-width:0">
            ${!curType ? `<div class="card"><div class="card-content empty">${icon('book-open')}<p>暂无类型，请先添加</p></div></div>` : loading ? `<div class="card"><div class="card-content loading">正在初始化...</div></div>` : `
              <div style="display:flex;flex-direction:column;gap:16px">
                ${general ? baseCard(general) : `<div class="card"><div class="card-content"><p class="muted">正在初始化...</p></div></div>`}
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <div><div class="font-semibold" style="font-size:15px">个性化知识库</div>
                    <div class="small muted">共 ${personals.length} 个个性化知识库，每个对应一个同名试题库</div></div>
                  <button type="button" class="btn btn-default btn-outline" id="addBaseBtn">${icon('plus')}新增个性化知识库</button>
                </div>
                ${personals.length === 0 ? `<div class="card"><div class="card-content empty" style="padding:32px 0">${icon('book-open')}<p>暂无个性化知识库</p><p class="small">点击「新增个性化知识库」创建</p></div></div>` : personals.map(baseCard).join('')}
              </div>`}
          </div>
        </div>
      </div>`;

    // 类型
    contentEl().querySelectorAll('[data-type]').forEach(el => el.onclick = async e => {
      if (e.target.closest('[data-del-type]')) return;
      curType = el.dataset.type; await loadType(curType);
    });
    contentEl().querySelectorAll('[data-del-type]').forEach(b => b.onclick = async e => {
      e.stopPropagation();
      const t = types.find(x => x.id === b.dataset.delType);
      const ok = await confirmDialog({ title: '确认删除类型', desc: `确定删除「${esc(t.name)}」？其知识库、文档与试题库将一并删除。`, confirmText: '删除' });
      if (!ok) return;
      try { await api('DELETE', '/api/knowledge-types/' + t.id); toast('删除成功'); await loadTypes(); }
      catch (e) { toast('删除失败：' + e.message, 'error'); }
    });
    const addTypeBtn = document.getElementById('addTypeBtn');
    if (addTypeBtn) addTypeBtn.onclick = () => {
      openDialog(`
        <div class="dialog-header"><h2 class="dialog-title">新增知识库类型</h2></div>
        <div class="field"><label class="label">类型名称</label><input class="input" id="newTypeName" placeholder="如：感染科培训"></div>
        <div class="dialog-footer"><button type="button" class="btn btn-default btn-outline" id="ntCancel">取消</button><button type="button" class="btn btn-default btn-primary" id="ntOk">确认添加</button></div>`);
      document.getElementById('ntCancel').onclick = closeDialog;
      document.getElementById('ntOk').onclick = async () => {
        const name = document.getElementById('newTypeName').value.trim();
        if (!name) return toast('请输入类型名称', 'error');
        try {
          await api('POST', '/api/knowledge-types', { name });
          closeDialog(); toast('添加成功'); curType = null; await loadTypes();
        } catch (e) { toast('新增失败：' + e.message, 'error'); }
      };
    };

    // 新增个性化知识库
    const addBaseBtn = document.getElementById('addBaseBtn');
    if (addBaseBtn) addBaseBtn.onclick = () => {
      openDialog(`
        <div class="dialog-header"><h2 class="dialog-title">新增个性化知识库</h2><p class="dialog-desc">将自动创建对应试题库「{名称}试题库」</p></div>
        <div class="field"><label class="label">名称</label><input class="input" id="newBaseName" placeholder="如：心血管、护理岗"></div>
        <div class="dialog-footer"><button type="button" class="btn btn-default btn-outline" id="nbCancel">取消</button><button type="button" class="btn btn-default btn-primary" id="nbOk">确认新增</button></div>`);
      document.getElementById('nbCancel').onclick = closeDialog;
      document.getElementById('nbOk').onclick = async () => {
        const name = document.getElementById('newBaseName').value.trim();
        if (!name) return toast('请输入个性化知识库名称', 'error');
        try {
          await api('POST', '/api/knowledge-bases', { type_id: curType, base_type: 'personal', name });
          closeDialog(); toast('已新增个性化知识库，并创建对应试题库'); await loadType(curType);
        } catch (e) { toast('新增失败：' + e.message, 'error'); }
      };
    };

    contentEl().querySelectorAll('[data-del-base]').forEach(b => b.onclick = async () => {
      const base = bases.find(x => x.id === b.dataset.delBase);
      const ok = await confirmDialog({ title: '确认删除', desc: `确定删除个性化知识库「${esc(base.name)}」？其文档与对应试题库将一并删除，且不可恢复。`, confirmText: '删除' });
      if (!ok) return;
      try { await api('DELETE', '/api/knowledge-bases/' + base.id); toast('删除成功'); await loadType(curType); }
      catch (e) { toast('删除失败：' + e.message, 'error'); }
    });

    // 文档
    contentEl().querySelectorAll('[data-add-doc]').forEach(b => b.onclick = () => {
      const bid = b.dataset.addDoc;
      if ((docs[bid] || []).length >= 10) return toast('最多添加 10 个文档', 'error');
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = '.pdf,.doc,.docx';
      inp.onchange = async () => {
        const f = inp.files[0]; if (!f) return;
        const ext = (f.name.split('.').pop() || '').toLowerCase();
        if (!['pdf', 'doc', 'docx'].includes(ext)) return toast('仅支持 PDF 或 Word 文件', 'error');
        try {
          const up = await uploadFile(f, { kind: 'doc' });
          await api('POST', '/api/documents', { base_id: bid, doc_type: ext === 'pdf' ? 'pdf' : 'word', file_name: f.name, file_url: up.url });
          toast('上传成功'); await loadType(curType);
        } catch (e) { toast('上传失败: ' + e.message, 'error'); }
      };
      inp.click();
    });
    contentEl().querySelectorAll('[data-add-link]').forEach(b => b.onclick = () => {
      const bid = b.dataset.addLink;
      if ((docs[bid] || []).length >= 10) return toast('最多添加 10 个文档', 'error');
      openDialog(`
        <div class="dialog-header"><h2 class="dialog-title">添加网址链接</h2></div>
        <div class="field"><label class="label">网址</label><input class="input" id="newLink" placeholder="https://..."></div>
        <div class="dialog-footer"><button type="button" class="btn btn-default btn-outline" id="nlCancel">取消</button><button type="button" class="btn btn-default btn-primary" id="nlOk">确认添加</button></div>`);
      document.getElementById('nlCancel').onclick = closeDialog;
      document.getElementById('nlOk').onclick = async () => {
        const url = document.getElementById('newLink').value.trim();
        if (!url) return toast('请输入网址', 'error');
        try {
          await api('POST', '/api/documents', { base_id: bid, doc_type: 'link', link_url: url });
          closeDialog(); toast('添加成功'); await loadType(curType);
        } catch (e) { toast(e.message, 'error'); }
      };
    });
    contentEl().querySelectorAll('[data-del-doc]').forEach(b => b.onclick = async () => {
      try { await api('DELETE', '/api/documents/' + b.dataset.delDoc); toast('删除成功'); await loadType(curType); }
      catch (e) { toast(e.message, 'error'); }
    });

    // 试题
    contentEl().querySelectorAll('[data-add-q]').forEach(b => b.onclick = () => openQuestionDialog(b.dataset.addQ, null));
    contentEl().querySelectorAll('[data-edit-q]').forEach(b => b.onclick = () => {
      const q = (questions[b.dataset.bank] || []).find(x => x.id === b.dataset.editQ);
      openQuestionDialog(b.dataset.bank, q);
    });
    contentEl().querySelectorAll('[data-del-q]').forEach(b => b.onclick = async () => {
      const ok = await confirmDialog({ title: '确认删除', desc: '确定删除这道题？', confirmText: '删除' });
      if (!ok) return;
      try { await api('DELETE', '/api/questions/' + b.dataset.delQ); toast('删除成功'); await loadType(curType); }
      catch (e) { toast(e.message, 'error'); }
    });
    contentEl().querySelectorAll('[data-clear-bank]').forEach(b => b.onclick = async () => {
      const bank = banks.find(x => x.id === b.dataset.clearBank);
      const n = (questions[bank.id] || []).length;
      const ok = await confirmDialog({ title: '确认清空题库', desc: `确定清空「${esc(bank.name)}」的全部 ${n} 道试题？此操作不可恢复。`, confirmText: '确认清空' });
      if (!ok) return;
      try { await api('POST', '/api/questions/clear', { bank_id: bank.id }); toast('已清空题库'); await loadType(curType); }
      catch (e) { toast('清空失败：' + e.message, 'error'); }
    });
  }

  function openQuestionDialog(bankId, q) {
    const isEdit = !!q;
    const optsText = isEdit ? q.options.join('\n') : 'A. 选项1\nB. 选项2\nC. 选项3\nD. 选项4';
    openDialog(`
      <div class="dialog-header"><h2 class="dialog-title">${isEdit ? '编辑试题' : '新增试题'}</h2></div>
      <div class="field"><label class="label">题型</label>
        <select class="select" id="qType">
          <option value="single" ${isEdit && q.question_type === 'single' ? 'selected' : ''}>单选题</option>
          <option value="multiple" ${isEdit && q.question_type === 'multiple' ? 'selected' : ''}>多选题</option>
          <option value="judge" ${isEdit && q.question_type === 'judge' ? 'selected' : ''}>判断题</option>
        </select>
      </div>
      <div class="field"><label class="label">题目内容</label><textarea class="textarea" id="qContent" placeholder="请输入题目">${isEdit ? esc(q.content) : ''}</textarea></div>
      <div class="field"><label class="label">选项（每行一个，如 A.选项1）</label><textarea class="textarea" id="qOptions" style="min-height:110px">${esc(optsText)}</textarea></div>
      <div class="field-row">
        <div class="field"><label class="label">答案（如 B 或 AC）</label><input class="input" id="qAnswer" placeholder="选择答案" value="${isEdit ? esc(q.answer) : ''}"></div>
        <div class="field"><label class="label">分值</label><input class="input" id="qScore" type="number" min="0" step="1" value="${isEdit ? q.score : 10}"></div>
      </div>
      <div class="dialog-footer"><button type="button" class="btn btn-default btn-outline" id="qCancel">取消</button><button type="button" class="btn btn-default btn-primary" id="qSave">${isEdit ? '保存修改' : '保存'}</button></div>`, { wide: true });

    const typeSel = document.getElementById('qType'), optsEl = document.getElementById('qOptions');
    const syncJudge = () => { if (typeSel.value === 'judge') optsEl.value = 'A. 正确\nB. 错误'; };
    typeSel.onchange = syncJudge;
    document.getElementById('qCancel').onclick = closeDialog;
    document.getElementById('qSave').onclick = async () => {
      const type = typeSel.value;
      const content = document.getElementById('qContent').value.trim();
      const options = optsEl.value.split('\n').map(s => s.trim()).filter(Boolean);
      const answer = document.getElementById('qAnswer').value.trim().toUpperCase();
      const score = Number(document.getElementById('qScore').value) || 0;
      if (!content || !answer) return toast('请填写题目和答案', 'error');
      if (type === 'judge' && options.length < 2) return toast('判断题选项固定为：A. 正确 / B. 错误', 'error');
      try {
        if (isEdit) await api('PATCH', '/api/questions/' + q.id, { question_type: type, content, options, answer, score });
        else await api('POST', '/api/questions', { bank_id: bankId, question_type: type, content, options, answer, score });
        closeDialog(); toast(isEdit ? '更新成功' : '添加成功'); await loadType(curType);
      } catch (e) { toast(e.message, 'error'); }
    };
  }

  await loadTypes();
};

/* ================= 考试项目管理 ================= */
PAGE_RENDERERS['admin-projects'] = async function () {
  let projects = [];
  const DEFAULT = () => ({
    name: '', project_type: '药学/GCP培训', trainer: '', organizer: '温州市人民医院', exam_datetime: '',
    max_attempts: '1', duration_minutes: '60', pass_score: '60',
    single_general_count: '0', single_personal_count: '0', single_score: '0',
    multiple_general_count: '0', multiple_personal_count: '0', multiple_score: '0',
    judge_general_count: '0', judge_personal_count: '0', judge_score: '0'
  });

  async function load() {
    const r = await api('GET', '/api/projects');
    projects = r.projects;
    render();
  }

  function render() {
    contentEl().innerHTML = `
      <div class="page">
        <div class="page-head">
          <div><h2 class="page-title">考试项目管理</h2><p class="page-sub">管理考试项目、范围和权限</p></div>
          <button type="button" class="btn btn-default btn-primary" id="newProjectBtn">${icon('plus')}新增项目</button>
        </div>
        ${projects.length === 0 ? `<div class="card"><div class="card-content empty">${icon('clipboard-list')}<p>暂无考试项目</p></div></div>` : `
        <div style="display:flex;flex-direction:column;gap:12px">
          ${projects.map(p => `
            <div class="card"><div class="card-content">
              <div class="flex items-start justify-between gap-3 flex-wrap">
                <div style="min-width:0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-semibold" style="font-size:16px">${esc(p.name)}</span>
                    <span class="badge ${p.status === 'active' ? 'badge-ok' : 'badge-muted'}">${p.status === 'active' ? '进行中' : '已关闭'}</span>
                  </div>
                  <div class="small muted mt-2" style="line-height:1.9">
                    <div>类型: ${esc(p.project_type || '-')}　培训人: ${esc(p.trainer || '-')}　日期: ${fmtDateTime(p.exam_datetime)}</div>
                    <div>时长: ${p.duration_minutes} 分钟　合格: ${p.pass_score} 分　次数: ${p.max_attempts} 次</div>
                    <div>单选 通用${p.single_general_count} +个性${p.single_personal_count} 题×${p.single_score}　多选 通用${p.multiple_general_count} +个性${p.multiple_personal_count} 题×${p.multiple_score}　判断 通用${p.judge_general_count} +个性${p.judge_personal_count} 题×${p.judge_score}</div>
                    <div>共 ${p.question_count} 题 · 总分 ${p.total_score} 分</div>
                  </div>
                </div>
                <div class="flex gap-2 flex-wrap">
                  <button type="button" class="btn btn-sm btn-outline" data-scope="${p.id}">${icon('book-open')}范围</button>
                  <button type="button" class="btn btn-sm btn-outline" data-perm="${p.id}">${icon('users')}权限</button>
                  <button type="button" class="btn btn-sm btn-outline" data-edit="${p.id}">${icon('pencil')}编辑</button>
                  <button type="button" class="btn btn-sm btn-outline" data-toggle="${p.id}">${p.status === 'active' ? '关闭' : '开启'}</button>
                  <button type="button" class="btn btn-sm btn-danger-outline" data-del="${p.id}">${icon('trash-2')}删除</button>
                </div>
              </div>
            </div></div>`).join('')}
        </div>`}
      </div>`;

    document.getElementById('newProjectBtn').onclick = () => openProjectDialog(null);
    contentEl().querySelectorAll('[data-edit]').forEach(b => b.onclick = () => openProjectDialog(projects.find(x => x.id === b.dataset.edit)));
    contentEl().querySelectorAll('[data-toggle]').forEach(b => b.onclick = async () => {
      const p = projects.find(x => x.id === b.dataset.toggle);
      try {
        await api('PATCH', '/api/projects/' + p.id, { status: p.status === 'active' ? 'closed' : 'active' });
        toast(p.status === 'active' ? '已关闭' : '已开启');
        await load();
      } catch (e) { toast('操作失败: ' + e.message, 'error'); }
    });
    contentEl().querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const ok = await confirmDialog({ title: '确认删除', desc: '确定删除该考试项目？', confirmText: '删除' });
      if (!ok) return;
      try { await api('DELETE', '/api/projects/' + b.dataset.del); toast('删除成功'); await load(); }
      catch (e) { toast('删除失败: ' + e.message, 'error'); }
    });
    contentEl().querySelectorAll('[data-scope]').forEach(b => b.onclick = () => openScopeDialog(projects.find(x => x.id === b.dataset.scope)));
    contentEl().querySelectorAll('[data-perm]').forEach(b => b.onclick = () => openPermDialog(projects.find(x => x.id === b.dataset.perm)));
  }

  function openProjectDialog(p) {
    const isEdit = !!p;
    const f = isEdit ? {
      name: p.name || '', project_type: p.project_type || '', trainer: p.trainer || '', organizer: p.organizer || '',
      exam_datetime: p.exam_datetime ? new Date(p.exam_datetime).toISOString().slice(0, 16) : '',
      max_attempts: String(p.max_attempts), duration_minutes: String(p.duration_minutes), pass_score: String(p.pass_score),
      single_general_count: String(p.single_general_count ?? 0), single_personal_count: String(p.single_personal_count ?? 0), single_score: String(p.single_score ?? 0),
      multiple_general_count: String(p.multiple_general_count ?? 0), multiple_personal_count: String(p.multiple_personal_count ?? 0), multiple_score: String(p.multiple_score ?? 0),
      judge_general_count: String(p.judge_general_count ?? 0), judge_personal_count: String(p.judge_personal_count ?? 0), judge_score: String(p.judge_score ?? 0)
    } : DEFAULT();

    const numRow = (key, label) => `
      <div class="field-row-3" style="margin-bottom:10px">
        <div><label class="label" style="font-size:12px;color:hsl(var(--muted-foreground))">${label}</label>
          <input class="input" type="number" min="0" id="f_${key}_general" value="${f[key + '_general_count']}"></div>
        <div><label class="label" style="font-size:12px;color:hsl(var(--muted-foreground))">个性化题库数量</label>
          <input class="input" type="number" min="0" id="f_${key}_personal" value="${f[key + '_personal_count']}"></div>
        <div><label class="label" style="font-size:12px;color:hsl(var(--muted-foreground))">每题分值</label>
          <input class="input" type="number" min="0" id="f_${key}_score" value="${f[key + '_score']}"></div>
      </div>`;

    openDialog(`
      <div class="dialog-header"><h2 class="dialog-title">${isEdit ? '编辑考试项目' : '新增考试项目'}</h2></div>
      <div class="field"><label class="label">项目名称</label><input class="input" id="f_name" placeholder="请输入项目名称" value="${esc(f.name)}"></div>
      <div class="field-row">
        <div class="field"><label class="label">项目类型</label><input class="input" id="f_type" value="${esc(f.project_type)}"></div>
        <div class="field"><label class="label">培训人</label><input class="input" id="f_trainer" value="${esc(f.trainer)}"></div>
      </div>
      <div class="field-row">
        <div class="field"><label class="label">举办单位</label><input class="input" id="f_org" value="${esc(f.organizer)}"></div>
        <div class="field"><label class="label">考试日期时间</label><input class="input" type="datetime-local" id="f_time" value="${esc(f.exam_datetime)}"></div>
      </div>
      <div class="field-row-3">
        <div class="field"><label class="label">考试次数</label><input class="input" type="number" min="1" id="f_attempts" value="${esc(f.max_attempts)}"></div>
        <div class="field"><label class="label">考试时长(分钟)</label><input class="input" type="number" min="1" id="f_duration" value="${esc(f.duration_minutes)}"></div>
        <div class="field"><label class="label">合格分数</label><input class="input" type="number" min="0" id="f_pass" value="${esc(f.pass_score)}"></div>
      </div>
      <div style="border-top:1px solid hsl(var(--border));padding-top:14px">
        <p class="label" style="margin-bottom:2px">题型配置（分别设置通用题库 / 个性化题库抽题数量，同题型分值相同）</p>
        <p class="small muted" style="margin:0 0 10px">单选题</p>${numRow('single', '通用题库数量')}
        <p class="small muted" style="margin:0 0 10px">多选题</p>${numRow('multiple', '通用题库数量')}
        <p class="small muted" style="margin:0 0 10px">判断题</p>${numRow('judge', '通用题库数量')}
        <p class="small muted" id="projSum" style="margin:6px 0 0"></p>
      </div>
      <div class="dialog-footer"><button type="button" class="btn btn-default btn-outline" id="pCancel">取消</button><button type="button" class="btn btn-default btn-primary" id="pSave">保存</button></div>`, { wide: true });

    const sumEl = document.getElementById('projSum');
    const val = id => Number(document.getElementById(id).value) || 0;
    const calc = () => {
      const n = val('f_single_general') + val('f_single_personal') + val('f_multiple_general') + val('f_multiple_personal') + val('f_judge_general') + val('f_judge_personal');
      const s = (val('f_single_general') + val('f_single_personal')) * val('f_single_score') + (val('f_multiple_general') + val('f_multiple_personal')) * val('f_multiple_score') + (val('f_judge_general') + val('f_judge_personal')) * val('f_judge_score');
      sumEl.textContent = `${n} 题 · ${s} 分`;
    };
    document.querySelectorAll('.dialog input[type=number]').forEach(i => i.addEventListener('input', calc));
    calc();

    document.getElementById('pCancel').onclick = closeDialog;
    document.getElementById('pSave').onclick = async () => {
      const name = document.getElementById('f_name').value.trim();
      if (!name) return toast('请输入项目名称', 'error');
      const tval = document.getElementById('f_time').value;
      const body = {
        name, project_type: document.getElementById('f_type').value.trim(), trainer: document.getElementById('f_trainer').value.trim(),
        organizer: document.getElementById('f_org').value.trim(),
        exam_datetime: tval ? new Date(tval).toISOString() : null,
        max_attempts: Number(document.getElementById('f_attempts').value) || 1,
        duration_minutes: Number(document.getElementById('f_duration').value) || 60,
        pass_score: Number(document.getElementById('f_pass').value) || 0,
        single_general_count: val('f_single_general'), single_personal_count: val('f_single_personal'), single_score: val('f_single_score'),
        multiple_general_count: val('f_multiple_general'), multiple_personal_count: val('f_multiple_personal'), multiple_score: val('f_multiple_score'),
        judge_general_count: val('f_judge_general'), judge_personal_count: val('f_judge_personal'), judge_score: val('f_judge_score')
      };
      try {
        if (isEdit) await api('PATCH', '/api/projects/' + p.id, body);
        else await api('POST', '/api/projects', body);
        closeDialog(); toast(isEdit ? '更新成功' : '创建成功'); await load();
      } catch (e) { toast('操作失败: ' + e.message, 'error'); }
    };
  }

  async function openScopeDialog(p) {
    const [{ types }, cur] = await Promise.all([api('GET', '/api/knowledge-types'), api('GET', '/api/projects/' + p.id + '/knowledge')]);
    const selected = new Set(cur.items.map(it => it.base_id));
    let curType = types[0] ? types[0].id : null;
    let bases = [], banks = [];

    const dlg = openDialog(`
      <div class="dialog-header"><h2 class="dialog-title">项目范围</h2><p class="dialog-desc">${esc(p.name)}</p></div>
      <div id="scopeBody"><div class="loading">加载中...</div></div>
      <div class="dialog-footer"><button type="button" class="btn btn-default btn-outline" id="scCancel">取消</button><button type="button" class="btn btn-default btn-primary" id="scSave">保存范围</button></div>`, { wide: true });

    async function loadType(tid) {
      curType = tid;
      const [b1, b2] = await Promise.all([api('GET', '/api/knowledge-bases?type_id=' + tid), api('GET', '/api/question-banks?type_id=' + tid)]);
      bases = b1.bases; banks = b2.banks;
      renderScope();
    }
    function renderScope() {
      document.getElementById('scopeBody').innerHTML = `
        <div class="field"><label class="label">选择考试类型</label>
          <select class="select" id="scopeType">${types.map(t => `<option value="${t.id}" ${t.id === curType ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>
        </div>
        <div class="field-row">
          <div>
            <p class="label">知识库</p>
            ${bases.length === 0 ? `<p class="small muted">该类型下暂无知识库</p>` : bases.map(b => `
              <label class="flex items-center gap-2 small" style="padding:6px 0;cursor:pointer">
                <input type="checkbox" class="checkbox" data-base="${b.id}" data-btype="knowledge" data-type="${curType}" ${selected.has(b.id) ? 'checked' : ''}>
                <span class="badge ${b.base_type === 'general' ? 'badge-primary' : 'badge-outline'}">${b.base_type === 'general' ? '通用' : '个性'}</span>${esc(b.name)}
              </label>`).join('')}
          </div>
          <div>
            <p class="label">试题库</p>
            ${banks.length === 0 ? `<p class="small muted">该类型下暂无试题库</p>` : banks.map(b => `
              <label class="flex items-center gap-2 small" style="padding:6px 0;cursor:pointer">
                <input type="checkbox" class="checkbox" data-base="${b.id}" data-btype="question_bank" data-type="${curType}" ${selected.has(b.id) ? 'checked' : ''}>
                <span class="badge ${b.general_base_id ? 'badge-primary' : 'badge-outline'}">${b.general_base_id ? '通用' : '个性'}</span>${esc(b.name)}
              </label>`).join('')}
          </div>
        </div>`;
      const sel = document.getElementById('scopeType');
      sel.onchange = () => loadType(sel.value);
      document.querySelectorAll('#scopeBody input[type=checkbox]').forEach(cb => cb.onchange = () => {
        if (cb.checked) selected.add(cb.dataset.base); else selected.delete(cb.dataset.base);
      });
    }
    document.getElementById('scCancel').onclick = closeDialog;
    document.getElementById('scSave').onclick = async () => {
      const items = [];
      document.querySelectorAll('#scopeBody input[type=checkbox]:checked').forEach(cb => items.push({ base_type: cb.dataset.btype, base_id: cb.dataset.base, type_id: cb.dataset.type }));
      // 保留其它类型下已选但当前未展示的项
      selected.forEach(id => { if (!items.some(it => it.base_id === id)) items.push({ base_type: (cur.items.find(x => x.base_id === id) || {}).base_type || 'knowledge', base_id: id, type_id: (cur.items.find(x => x.base_id === id) || {}).type_id }); });
      try {
        await api('PUT', '/api/projects/' + p.id + '/knowledge', { items });
        closeDialog(); toast('保存成功');
      } catch (e) { toast('保存失败: ' + e.message, 'error'); }
    };
    if (curType) await loadType(curType); else document.getElementById('scopeBody').innerHTML = '<p class="small muted">暂无知识库类型</p>';
  }

  async function openPermDialog(p) {
    const [{ users }, perm] = await Promise.all([api('GET', '/api/users'), api('GET', '/api/projects/' + p.id + '/permissions')]);
    const selected = new Set(perm.user_ids);
    openDialog(`
      <div class="dialog-header"><h2 class="dialog-title">项目权限管理</h2><p class="dialog-desc">${esc(p.name)}</p></div>
      <div class="flex items-center justify-between">
        <span class="small muted">已选择 <b id="permCount">${selected.size}</b> 人</span>
        <button type="button" class="btn btn-sm btn-outline" id="permAll">全选</button>
      </div>
      <div id="permList" style="max-height:50vh;overflow-y:auto;border:1px solid hsl(var(--border));border-radius:8px;padding:6px 12px">
        ${users.length === 0 ? '<p class="small muted" style="padding:12px 0">暂无注册用户</p>' : users.map(u => `
          <label class="flex items-center gap-2" style="padding:7px 0;cursor:pointer;border-bottom:1px solid hsl(var(--border))">
            <input type="checkbox" class="checkbox" data-uid="${u.id}" ${selected.has(u.id) ? 'checked' : ''}>
            <span class="font-medium">${esc(u.name)}</span>
            <span class="small muted">${esc(u.organization || '')} · ${esc(u.phone || '')}</span>
          </label>`).join('')}
      </div>
      <div class="dialog-footer"><button type="button" class="btn btn-default btn-outline" id="pmCancel">取消</button><button type="button" class="btn btn-default btn-primary" id="pmSave">保存权限</button></div>`, { wide: true });

    const updateCount = () => { document.getElementById('permCount').textContent = document.querySelectorAll('#permList input:checked').length; };
    document.querySelectorAll('#permList input').forEach(cb => cb.onchange = updateCount);
    document.getElementById('permAll').onclick = () => {
      const all = document.querySelectorAll('#permList input');
      const checked = document.querySelectorAll('#permList input:checked').length;
      all.forEach(cb => cb.checked = checked !== all.length);
      updateCount();
    };
    document.getElementById('pmCancel').onclick = closeDialog;
    document.getElementById('pmSave').onclick = async () => {
      const ids = [...document.querySelectorAll('#permList input:checked')].map(cb => cb.dataset.uid);
      try {
        await api('PUT', '/api/projects/' + p.id + '/permissions', { user_ids: ids });
        closeDialog(); toast('保存成功');
      } catch (e) { toast('保存失败: ' + e.message, 'error'); }
    };
  }

  await load();
};

/* ================= 考试成绩管理 ================= */
PAGE_RENDERERS['admin-scores'] = async function () {
  const { projects } = await api('GET', '/api/projects');
  let curProject = projects[0] ? projects[0].id : '';
  let records = [];

  async function loadScores() {
    if (!curProject) { records = []; return render(); }
    const r = await api('GET', '/api/projects/' + curProject + '/scores');
    records = r.records;
    render();
  }

  function render() {
    const passed = records.filter(r => r.is_passed).length;
    contentEl().innerHTML = `
      <div class="page">
        <div class="page-head">
          <div><h2 class="page-title">考试成绩管理</h2><p class="page-sub">查看与导出各考试项目成绩</p></div>
          <div class="flex gap-2 flex-wrap">
            <select class="select" id="scoreProject" style="width:260px">
              ${projects.length === 0 ? '<option value="">暂无考试项目</option>' : projects.map(p => `<option value="${p.id}" ${p.id === curProject ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-default btn-outline" id="exportSummary">${icon('download')}导出汇总PDF</button>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div class="card-title">考试成绩列表<span class="count">共 ${records.length} 人 | 合格 ${passed} 人</span></div>
          </div>
          <div class="card-content p0">
            ${records.length === 0 ? `<div class="empty">${icon('chart-column')}<p>暂无考试记录</p></div>` : `
            <div class="table-wrap"><table>
              <thead><tr><th>编号</th><th>姓名</th><th class="md-only">单位</th><th class="md-only">手机号</th><th class="md-only">职业</th><th class="center">成绩</th><th class="center">是否合格</th><th class="center">操作</th></tr></thead>
              <tbody>${records.map((r, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td class="name">${esc(r.profiles.name || '-')}</td>
                  <td class="md-only">${esc(r.profiles.organization || '-')}</td>
                  <td class="md-only">${esc(r.profiles.phone || '-')}</td>
                  <td class="md-only">${esc(r.profiles.profession || '-')}</td>
                  <td class="center font-bold">${r.score}</td>
                  <td class="center">${r.is_passed ? `<span class="badge badge-ok">${icon('circle-check-big')}合格</span>` : `<span class="badge badge-off">${icon('circle-x')}不合格</span>`}</td>
                  <td><div class="row-actions"><button type="button" class="btn btn-ghost btn-sm act" data-paper="${r.id}">${icon('file-text')}试卷</button></div></td>
                </tr>`).join('')}</tbody>
            </table></div>`}
          </div>
        </div>
      </div>`;

    document.getElementById('scoreProject').onchange = async e => { curProject = e.target.value; await loadScores(); };
    contentEl().querySelectorAll('[data-paper]').forEach(b => b.onclick = () => navigate('/user/detail/' + b.dataset.paper));
    document.getElementById('exportSummary').onclick = () => {
      if (!records.length) return toast('暂无考试记录', 'error');
      const p = projects.find(x => x.id === curProject);
      const w = window.open('', '_blank');
      if (!w) return toast('浏览器拦截了新窗口，请允许弹窗后重试', 'error');
      const rows = records.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.profiles.name || '')}</td><td>${esc(r.profiles.organization || '')}</td><td>${esc(r.profiles.phone || '')}</td><td>${esc(r.profiles.profession || '')}</td><td style="text-align:center">${r.score}</td><td style="text-align:center">${r.is_passed ? '合格' : '不合格'}</td><td>${fmtDateTime(r.submitted_at)}</td></tr>`).join('');
      w.document.write(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${esc(p ? p.name : '成绩汇总')}</title>
        <style>body{font-family:"Microsoft YaHei",sans-serif;font-size:13px;margin:24px;color:#111}h1{font-size:18px;text-align:center;margin:0 0 4px}
        .meta{text-align:center;color:#555;font-size:12px;margin-bottom:14px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:6px 8px;text-align:left}th{background:#eef5f6}</style></head><body>
        <h1>${esc(p ? p.name : '成绩汇总')} · 考试成绩汇总</h1><div class="meta">共 ${records.length} 人，合格 ${passed} 人，合格率 ${records.length ? Math.round(passed / records.length * 100) : 0}%　导出时间：${fmtDateTime(new Date().toISOString())}</div>
        <table><thead><tr><th>编号</th><th>姓名</th><th>单位</th><th>手机号</th><th>职业</th><th>成绩</th><th>是否合格</th><th>交卷时间</th></tr></thead><tbody>${rows}</tbody></table>
        <script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>`);
      w.document.close();
    };
  }

  await loadScores();
};
