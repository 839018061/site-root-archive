/* 用户端页面：登录 / 学习资料 / 考试项目 / 考试 / 结果 / 详情 / 我的成绩 */

/* ================= 登录 ================= */
PAGE_RENDERERS.login = function () {
  let tab = 'user';
  const root = () => document.getElementById('app');

  function render() {
    root().innerHTML = `
      <div class="login-wrap">
        <div class="login-card">
          <div class="login-logo">${icon('stethoscope')}</div>
          <h1 class="login-title">医院药学培训考试系统</h1>
          <p class="login-sub">温州市人民医院 · 药学/GCP培训</p>
          <div class="login-tabs">
            <button type="button" data-tab="user" class="${tab === 'user' ? 'active' : ''}">学员登录</button>
            <button type="button" data-tab="reg" class="${tab === 'reg' ? 'active' : ''}">注册</button>
            <button type="button" data-tab="admin" class="${tab === 'admin' ? 'active' : ''}">管理员登录</button>
          </div>
          ${tab === 'user' ? `
            <div class="field"><label class="label">手机号码</label><input class="input" id="lgPhone" placeholder="请输入手机号" maxlength="11" inputmode="numeric"></div>
            <div class="field"><label class="label">验证码</label>
              <div class="code-row"><input class="input" id="lgCode" placeholder="请输入验证码" maxlength="6"><button type="button" class="btn btn-default btn-outline" id="lgSend">获取验证码</button></div>
            </div>
            <button type="button" class="btn btn-default btn-primary" style="width:100%" id="lgBtn">登录</button>
            <p class="small muted mt-3" style="text-align:center">演示环境短信验证码固定为 <b>123456</b></p>
          ` : tab === 'reg' ? `
            <div class="field"><label class="label">姓名</label><input class="input" id="rgName" placeholder="请输入姓名"></div>
            <div class="field"><label class="label">单位</label><input class="input" id="rgOrg" placeholder="请输入单位"></div>
            <div class="field"><label class="label">手机号码</label><input class="input" id="rgPhone" placeholder="请输入手机号" maxlength="11" inputmode="numeric"></div>
            <div class="field"><label class="label">职业</label>
              <select class="select" id="rgProf"><option value="">请选择职业</option><option>医师</option><option>药师</option><option>护士</option><option>行政人员</option><option>其他</option></select>
            </div>
            <div class="field"><label class="label">验证码</label>
              <div class="code-row"><input class="input" id="rgCode" placeholder="请输入验证码" maxlength="6"><button type="button" class="btn btn-default btn-outline" id="rgSend">获取验证码</button></div>
            </div>
            <button type="button" class="btn btn-default btn-primary" style="width:100%" id="rgBtn">注册</button>
          ` : `
            <div class="field"><label class="label">账号</label><input class="input" id="adUser" placeholder="请输入账号" autocomplete="username"></div>
            <div class="field"><label class="label">密码</label><input class="input" id="adPass" type="password" placeholder="请输入密码" autocomplete="current-password"></div>
            <button type="button" class="btn btn-default btn-primary" style="width:100%" id="adBtn">管理员登录</button>
            <p class="small muted mt-3" style="text-align:center">演示账号 <b>admin</b> / 密码 <b>admin123</b></p>
          `}
          <p class="login-foot">© 2026 温州市人民医院 药学/GCP培训考试系统</p>
        </div>
      </div>`;

    root().querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });

    const finish = (r) => {
      localStorage.setItem('pharm_token', r.token);
      ME = r.user;
      toast(ME.role === 'admin' ? '管理员登录成功' : '登录成功');
      navigate(ME.role === 'admin' ? '/admin/users' : '/user/videos', true);
    };
    const sendCode = async (inputId, btn) => {
      const phone = (document.getElementById(inputId).value || '').trim();
      if (!/^1[3-9]\d{9}$/.test(phone)) return toast('请输入正确的手机号码', 'error');
      btn.disabled = true; btn.textContent = '发送中...';
      try {
        const r = await api('POST', '/api/auth/send-code', { phone });
        toast('验证码已发送（演示环境验证码：' + r.code + '）');
        btn.textContent = '已发送'; setTimeout(() => { btn.disabled = false; btn.textContent = '获取验证码'; }, 30000);
      } catch (e) { btn.disabled = false; btn.textContent = '获取验证码'; toast('发送验证码失败: ' + e.message, 'error'); }
    };

    if (tab === 'user') {
      document.getElementById('lgSend').onclick = e => sendCode('lgPhone', e.target);
      document.getElementById('lgBtn').onclick = async () => {
        const phone = document.getElementById('lgPhone').value.trim(), code = document.getElementById('lgCode').value.trim();
        if (!phone || !code) return toast('请输入手机号和验证码', 'error');
        const btn = document.getElementById('lgBtn'); btn.disabled = true; btn.textContent = '登录中...';
        try { finish(await api('POST', '/api/auth/login', { phone, code })); }
        catch (e) { btn.disabled = false; btn.textContent = '登录'; toast('登录失败: ' + e.message, 'error'); }
      };
    } else if (tab === 'reg') {
      document.getElementById('rgSend').onclick = e => sendCode('rgPhone', e.target);
      document.getElementById('rgBtn').onclick = async () => {
        const body = {
          name: document.getElementById('rgName').value.trim(), organization: document.getElementById('rgOrg').value.trim(),
          phone: document.getElementById('rgPhone').value.trim(), profession: document.getElementById('rgProf').value,
          code: document.getElementById('rgCode').value.trim()
        };
        if (!body.name || !body.organization || !body.phone || !body.profession) return toast('请填写所有注册信息', 'error');
        const btn = document.getElementById('rgBtn'); btn.disabled = true; btn.textContent = '注册中...';
        try {
          await api('POST', '/api/auth/register', body);
          toast('注册成功，请登录'); tab = 'user'; render();
        } catch (e) { btn.disabled = false; btn.textContent = '注册'; toast('注册失败: ' + e.message, 'error'); }
      };
    } else {
      document.getElementById('adBtn').onclick = async () => {
        const username = document.getElementById('adUser').value.trim(), password = document.getElementById('adPass').value;
        if (!username || !password) return toast('请输入账号和密码', 'error');
        const btn = document.getElementById('adBtn'); btn.disabled = true; btn.textContent = '登录中...';
        try { finish(await api('POST', '/api/auth/admin-login', { username, password })); }
        catch (e) { btn.disabled = false; btn.textContent = '管理员登录'; toast('登录失败: ' + e.message, 'error'); }
      };
    }
  }
  render();
};

/* ================= 学习资料（用户） ================= */
PAGE_RENDERERS['user-videos'] = async function () {
  const { videos } = await api('GET', '/api/videos');
  const TYPE_LABEL = { video: '视频', pdf: 'PDF', word: 'Word', ppt: 'PPT' };
  const TYPE_ICON = { video: 'circle-play', pdf: 'file-text', word: 'file-text', ppt: 'file-text' };

  function render() {
    contentEl().innerHTML = `
      <div class="page">
        <div>
          <h2 class="page-title">学习资料</h2>
          <p class="page-sub">观看学习视频、查阅文档资料，视频进度达到 90% 即视为完成</p>
        </div>
        ${videos.length === 0 ? `<div class="card"><div class="card-content empty">${icon('circle-play')}<p>暂无学习资料</p></div></div>` : `
        <div class="grid-2">
          ${videos.map(v => {
            const p = v.progress || {};
            const pct = Math.min(100, Math.max(0, Number(p.progress_percent || 0)));
            const done = !!p.is_completed;
            return `
            <div class="card"><div class="card-content">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3" style="min-width:0">
                  <div style="width:40px;height:40px;border-radius:10px;background:hsl(var(--primary)/.1);color:hsl(var(--primary));display:flex;align-items:center;justify-content:center;flex-shrink:0">${icon(TYPE_ICON[v.media_type] || 'file')}</div>
                  <div style="min-width:0">
                    <p class="font-semibold" style="margin:0;font-size:15px;line-height:1.4;word-break:break-all">${esc(v.title)}</p>
                    <p class="small muted" style="margin:2px 0 0">${TYPE_LABEL[v.media_type] || v.media_type}${v.media_type === 'video' && v.duration_seconds ? ' · 时长 ' + fmtDur(v.duration_seconds) : ''}${v.file_size ? ' · ' + fmtSize(v.file_size) : ''}</p>
                  </div>
                </div>
                ${done ? `<span class="badge badge-ok">${icon('circle-check-big')}已完成</span>` : ''}
              </div>
              ${v.media_type === 'video' ? `
                <div class="mt-3">
                  <div class="flex items-center justify-between small muted"><span>学习进度</span><span>${pct}%</span></div>
                  <div class="progress mt-1"><i style="width:${pct}%"></i></div>
                </div>
                <div class="mt-3"><button type="button" class="btn btn-default btn-primary" data-video="${v.id}">${icon('play')}${pct > 0 ? '重新观看' : '开始学习'}</button></div>
              ` : `
                <div class="mt-3 flex gap-2 flex-wrap">
                  <a class="btn btn-default btn-primary" href="${esc(v.public_url)}" target="_blank" rel="noopener">${icon('eye')}在线查看</a>
                  <a class="btn btn-default btn-outline" href="${esc(v.public_url)}" download="${esc(v.title)}">${icon('download')}下载</a>
                </div>
              `}
            </div></div>`;
          }).join('')}
        </div>`}
      </div>`;

    contentEl().querySelectorAll('[data-video]').forEach(btn => btn.onclick = () => {
      const v = videos.find(x => x.id === btn.dataset.video);
      if (v) openVideoPlayer(v);
    });
  }

  function openVideoPlayer(v) {
    const p = v.progress || {};
    const dlg = openDialog(`
      <div class="dialog-header">
        <h2 class="dialog-title" style="font-size:16px">${esc(v.title)}</h2>
        <p class="dialog-desc">学习进度达到 90% 即视为完成。关闭弹窗时会自动保存当前进度。</p>
      </div>
      <video id="vPlayer" src="${esc(v.public_url)}" controls playsinline style="width:100%;border-radius:8px;background:#000;max-height:60vh"></video>
      <div>
        <div class="flex items-center justify-between small muted"><span>学习进度</span><span id="vPct">${p.progress_percent || 0}%</span></div>
        <div class="progress mt-1"><i id="vBar" style="width:${p.progress_percent || 0}%"></i></div>
      </div>
      <div class="dialog-footer"><button type="button" class="btn btn-default btn-outline" id="vClose">关闭</button></div>`, { wide: true });

    const player = document.getElementById('vPlayer');
    let maxPos = Number(p.last_position || 0);
    let done = !!p.is_completed;
    let timer = null;

    const save = async (force) => {
      const dur = player.duration || v.duration_seconds || 0;
      if (!dur || !isFinite(dur)) return;
      const pct = Math.min(100, Math.floor(maxPos / dur * 100));
      const completed = done || pct >= 90;
      try {
        await api('POST', '/api/progress', { video_id: v.id, watched_seconds: Math.round(maxPos), progress_percent: pct, is_completed: completed, last_position: Math.floor(player.currentTime || 0) });
        v.progress = { progress_percent: pct, is_completed: completed, last_position: Math.floor(player.currentTime || 0) };
        if (completed && !done) { done = true; toast('视频学习完成'); }
      } catch (e) { toast('保存进度失败', 'error'); }
    };

    player.addEventListener('loadedmetadata', () => {
      if (maxPos > 0 && maxPos < player.duration) { try { player.currentTime = maxPos; } catch (e) {} }
    });
    player.addEventListener('timeupdate', () => {
      maxPos = Math.max(maxPos, player.currentTime || 0);
      const dur = player.duration || 0;
      const pct = dur ? Math.min(100, Math.floor(maxPos / dur * 100)) : 0;
      const bar = document.getElementById('vBar'), lbl = document.getElementById('vPct');
      if (bar) bar.style.width = pct + '%';
      if (lbl) lbl.textContent = pct + '%';
      if (pct >= 90 && !done) { done = true; toast('视频学习完成'); save(); }
    });
    player.addEventListener('pause', () => save());
    player.addEventListener('ended', () => save());
    timer = setInterval(() => { if (!player.paused) save(); }, 5000);

    document.getElementById('vClose').onclick = async () => { clearInterval(timer); await save(); closeDialog(); render(); };
  }

  render();
};

/* ================= 考试项目（用户） ================= */
PAGE_RENDERERS['user-exams'] = async function () {
  const { projects } = await api('GET', '/api/projects');
  const statusInfo = p => {
    const usedUp = p.attempts_used >= p.max_attempts;
    if (p.status === 'closed') return { label: '已关闭', cls: 'badge-muted' };
    if (p.status === 'paused') return { label: '已暂停', cls: 'badge-muted' };
    if (usedUp) return { label: '次数已用完', cls: 'badge-muted' };
    return { label: '进行中', cls: 'badge-ok' };
  };
  contentEl().innerHTML = `
    <div class="page">
      <div>
        <h2 class="page-title">考试项目</h2>
        <p class="page-sub">选择考试项目开始答题</p>
      </div>
      ${projects.length === 0 ? `<div class="card"><div class="card-content empty">${icon('clipboard-list')}<p>暂无可参加的考试项目</p></div></div>` : `
      <div class="grid-2">
        ${projects.map(p => {
          const st = statusInfo(p);
          const can = st.label === '进行中';
          return `
          <div class="card"><div class="card-content">
            <div class="flex items-center justify-between gap-2">
              <p class="font-semibold" style="margin:0;font-size:16px;line-height:1.4">${esc(p.name)}</p>
              <span class="badge ${st.cls}">${st.label}</span>
            </div>
            <div class="small muted mt-2" style="line-height:1.9">
              <div>类型：${esc(p.project_type || '-')}</div>
              <div>培训人：${esc(p.trainer || '-')}　日期：${fmtDateTime(p.exam_datetime)}</div>
              <div>时长：${p.duration_minutes} 分钟　合格：${p.pass_score} 分　已考 ${p.attempts_used}/${p.max_attempts} 次</div>
            </div>
            <div class="mt-3 flex gap-2 flex-wrap">
              <button type="button" class="btn btn-default btn-primary" data-start="${p.id}" ${can ? '' : 'disabled'}>${icon('play')}开始考试</button>
              ${p.attempts_used > 0 ? `<button type="button" class="btn btn-default btn-outline" data-result="${p.id}">${icon('file-text')}查看最近成绩</button>` : ''}
            </div>
          </div></div>`;
        }).join('')}
      </div>`}
    </div>`;
  contentEl().querySelectorAll('[data-start]').forEach(b => b.onclick = () => navigate('/user/exam/' + b.dataset.start));
  contentEl().querySelectorAll('[data-result]').forEach(b => b.onclick = () => navigate('/user/result/' + b.dataset.result));
};

/* ================= 考试作答 ================= */
PAGE_RENDERERS['user-exam'] = async function (pid) {
  let data;
  try {
    data = await api('POST', '/api/exam/' + pid + '/start', {});
  } catch (e) {
    contentEl().innerHTML = `<div class="page"><div class="card"><div class="card-content empty">${icon('circle-alert')}<p>${esc(e.message)}</p>
      <button type="button" class="btn btn-default btn-outline mt-2" onclick="navigate('/user/exams')">返回考试列表</button></div></div></div>`;
    return;
  }
  const { paper_id, project, questions } = data;
  const answers = {};
  let cur = 0;
  let remain = Math.max(1, Number(project.duration_minutes || 60)) * 60;
  let submitted = false;
  const TYPE_LABEL = { single: '单选题', multiple: '多选题', judge: '判断题' };

  const letters = opt => {
    const m = String(opt).match(/^\s*([A-Za-z])[.、．:：\s]/);
    return m ? m[1].toUpperCase() : '';
  };
  const optText = opt => String(opt).replace(/^\s*[A-Za-z][.、．:：\s]\s*/, '');

  function render() {
    const q = questions[cur];
    const ans = answers[q.id] || '';
    contentEl().innerHTML = `
      <div class="page">
        <div class="card"><div class="card-content" style="padding:16px 20px">
          <div class="exam-top">
            <div style="min-width:0">
              <p class="font-semibold" style="margin:0;font-size:16px">${esc(project.name)}</p>
              <p class="small muted" style="margin:2px 0 0">共 ${questions.length} 题 · 合格分数 ${project.pass_score} 分</p>
            </div>
            <div class="flex items-center gap-3">
              <span class="timer" id="timer">${icon('clock')}<span id="timerText">${fmtDur(remain)}</span></span>
              <button type="button" class="btn btn-default btn-primary" id="submitBtn">交卷</button>
            </div>
          </div>
        </div></div>

        <div class="card q-card">
          <div class="q-head">
            <span class="badge badge-primary">${TYPE_LABEL[q.question_type]}</span>
            <span class="small muted">第 ${cur + 1} 题 / 共 ${questions.length} 题 · ${q.score} 分${q.question_type === 'multiple' ? ' · 多选题（少选、错选均不得分）' : ''}</span>
          </div>
          <div class="q-content">${esc(q.content)}</div>
          <div class="opts">
            ${q.options.map(opt => {
              const L = letters(opt);
              const sel = q.question_type === 'multiple' ? ans.includes(L) : ans === L;
              return `<label class="opt ${sel ? 'sel' : ''}" data-opt="${L}">
                <input type="${q.question_type === 'multiple' ? 'checkbox' : 'radio'}" name="q_${q.id}" ${sel ? 'checked' : ''}>
                <span><b>${L}.</b> ${esc(optText(opt))}</span>
              </label>`;
            }).join('')}
          </div>
          <div class="mt-4 flex items-center justify-between gap-2">
            <button type="button" class="btn btn-default btn-outline" id="prevBtn" ${cur === 0 ? 'disabled' : ''}>${icon('chevron-left')}上一题</button>
            ${cur < questions.length - 1
              ? `<button type="button" class="btn btn-default btn-primary" id="nextBtn">下一题${icon('chevron-right')}</button>`
              : `<button type="button" class="btn btn-default btn-primary" id="submitBtn2">交卷</button>`}
          </div>
        </div>

        <div class="card"><div class="card-header"><div class="card-title">答题卡<span class="count">已答 ${Object.values(answers).filter(Boolean).length} / ${questions.length}</span></div></div>
          <div class="card-content pt0"><div class="sheet">
            ${questions.map((qq, i) => `<button type="button" data-jump="${i}" class="${i === cur ? 'cur' : (answers[qq.id] ? 'done' : '')}">${i + 1}</button>`).join('')}
          </div></div>
        </div>
      </div>`;

    contentEl().querySelectorAll('.opt').forEach(el => el.onclick = (e) => {
      const L = el.dataset.opt;
      if (q.question_type === 'multiple') {
        e.preventDefault();
        const arr = (answers[q.id] || '').split('').filter(Boolean);
        const i = arr.indexOf(L);
        if (i >= 0) arr.splice(i, 1); else arr.push(L);
        arr.sort();
        answers[q.id] = arr.join('');
      } else {
        answers[q.id] = L;
      }
      render();
    });
    const prev = document.getElementById('prevBtn'); if (prev) prev.onclick = () => { if (cur > 0) { cur--; render(); } };
    const next = document.getElementById('nextBtn'); if (next) next.onclick = () => { if (cur < questions.length - 1) { cur++; render(); } };
    const s1 = document.getElementById('submitBtn'); if (s1) s1.onclick = doSubmit;
    const s2 = document.getElementById('submitBtn2'); if (s2) s2.onclick = doSubmit;
    contentEl().querySelectorAll('[data-jump]').forEach(b => b.onclick = () => { cur = Number(b.dataset.jump); render(); });
  }

  async function doSubmit(auto) {
    if (submitted) return;
    const unanswered = questions.filter(q => !answers[q.id]).length;
    if (!auto && unanswered > 0) {
      const ok = await confirmDialog({ title: '确认交卷', desc: `还有 <strong>${unanswered}</strong> 道题未作答，确定要交卷吗？`, confirmText: '确认交卷', danger: false });
      if (!ok) return;
    }
    submitted = true;
    clearInterval(timerId);
    try {
      const r = await api('POST', '/api/exam/' + pid + '/submit', { paper_id, answers });
      navigate('/user/result/' + pid + '?rid=' + r.record_id, true);
    } catch (e) {
      submitted = false;
      toast('提交失败，请重试: ' + e.message, 'error');
      render();
    }
  }

  render();
  const timerId = setInterval(() => {
    if (submitted) return clearInterval(timerId);
    remain--;
    const el = document.getElementById('timerText');
    if (el) el.textContent = fmtDur(remain);
    const t = document.getElementById('timer');
    if (t && remain <= 300) t.classList.add('warn');
    if (remain === 600) toast('距考试结束还有 10 分钟，请合理安排时间！');
    if (remain === 300) toast('距考试结束还有 5 分钟，请抓紧时间！');
    if (remain === 60) toast('距考试结束还有 1 分钟，请立即提交！');
    if (remain <= 0) { toast('考试时间到，已自动交卷'); doSubmit(true); }
  }, 1000);
};

/* ================= 考试结果 ================= */
PAGE_RENDERERS['user-result'] = async function (pid) {
  const params = new URLSearchParams(CURRENT_QUERY);
  let rid = params.get('rid');
  if (!rid) {
    const { records } = await api('GET', '/api/records');
    const rec = records.find(r => r.project_id === pid);
    if (!rec) {
      contentEl().innerHTML = `<div class="page"><div class="card"><div class="card-content empty">${icon('file-text')}<p>暂无考试结果</p>
        <button type="button" class="btn btn-default btn-outline mt-2" onclick="navigate('/user/exams')">返回考试列表</button></div></div></div>`;
      return;
    }
    rid = rec.id;
  }
  const { record, project, items } = await api('GET', '/api/records/' + rid);
  const a = record.analysis || {};
  const passed = !!record.is_passed;
  const rate = a.total ? Math.round((a.correct / a.total) * 100) : 0;
  const perType = (key, label) => {
    const t = (a[key] || {});
    return `<div class="stat-mini"><b>${t.correct || 0} / ${t.total || 0}</b><span>${label} 正确</span></div>`;
  };
  contentEl().innerHTML = `
    <div class="page">
      <div class="page-head">
        <div>
          <h2 class="page-title">考试结果</h2>
          <p class="page-sub">${esc(project ? project.name : '')}</p>
        </div>
        <div class="flex gap-2">
          <button type="button" class="btn btn-default btn-outline" onclick="navigate('/user/exams')">${icon('arrow-left')}返回考试列表</button>
        </div>
      </div>

      <div class="card"><div class="card-content" style="text-align:center;padding:32px 24px">
        <div class="score-ring ${passed ? '' : 'fail'}"><b>${record.score}</b><span>分</span></div>
        <p class="font-semibold mt-3" style="margin:12px 0 0;font-size:18px;color:${passed ? 'hsl(var(--accent))' : 'hsl(var(--destructive))'}">${passed ? '考试合格' : '考试不合格'}</p>
        <p class="small muted mt-1">合格分数: ${project ? project.pass_score : '-'} 分 · 交卷时间 ${fmtDateTime(record.submitted_at)}</p>
        <div class="flex gap-2 mt-4" style="justify-content:center;flex-wrap:wrap">
          <button type="button" class="btn btn-default btn-primary" onclick="navigate('/user/detail/${record.id}')">${icon('file-text')}查看考试详情</button>
          <button type="button" class="btn btn-default btn-outline" onclick="exportPaper('${record.id}')">${icon('download')}导出试卷</button>
        </div>
      </div></div>

      <div class="card">
        <div class="card-header"><div class="card-title">答题情况分析</div></div>
        <div class="card-content pt0">
          <div class="grid-3" style="margin-bottom:12px">
            <div class="stat-mini"><b>${a.total || 0}</b><span>总题数</span></div>
            <div class="stat-mini"><b class="text-accent">${a.correct || 0}</b><span>答对数</span></div>
            <div class="stat-mini"><b class="text-destructive">${(a.total || 0) - (a.correct || 0)}</b><span>答错数</span></div>
          </div>
          <div class="stat-mini" style="margin-bottom:12px"><b>${rate}%</b><span>正确率</span></div>
          <div class="grid-3">
            ${perType('single', '单选题')}${perType('multiple', '多选题')}${perType('judge', '判断题')}
          </div>
        </div>
      </div>
    </div>`;
};

/* ================= 考试详情 ================= */
PAGE_RENDERERS['user-detail'] = async function (recordId) {
  const { record, project, profile, items } = await api('GET', '/api/records/' + recordId);
  const TYPE_LABEL = { single: '单选题', multiple: '多选题', judge: '判断题' };
  const groups = [['single', '一、单选题'], ['multiple', '二、多选题'], ['judge', '三、判断题']];
  const optText = opt => String(opt).replace(/^\s*[A-Za-z][.、．:：\s]\s*/, '');
  const letters = opt => { const m = String(opt).match(/^\s*([A-Za-z])[.、．:：\s]/); return m ? m[1].toUpperCase() : ''; };
  const ansText = (q, ans) => {
    if (!ans) return '未作答';
    return String(ans).split('').map(L => { const o = q.options.find(x => letters(x) === L); return `${L}. ${o ? optText(o) : ''}`; }).join('、');
  };
  let no = 0;
  const sections = groups.map(([key, label]) => {
    const list = items.filter(it => it.question && it.question.question_type === key);
    if (!list.length) return '';
    return `
      <div class="card">
        <div class="card-header"><div class="card-title">${label}<span class="count">共 ${list.length} 题</span></div></div>
        <div class="card-content pt0" style="display:flex;flex-direction:column;gap:12px">
          ${list.map(it => {
            no++;
            const q = it.question;
            return `
            <div class="q-row">
              <div class="flex items-start justify-between gap-3">
                <div class="q-text"><span class="muted">${no}.</span> ${esc(q.content)}</div>
                <span class="badge ${it.is_correct ? 'badge-ok' : 'badge-off'}" style="flex-shrink:0">${it.is_correct ? '正确' : '错误'} · ${it.score} 分</span>
              </div>
              <div class="q-opts">${q.options.map(o => `${letters(o)}. ${esc(optText(o))}`).join('　')}</div>
              <div class="mt-2 small ${it.is_correct ? 'ans-right' : 'ans-wrong'}">
                <div>你的答案：<b>${esc(ansText(q, it.user_answer))}</b></div>
                <div>正确答案：<b class="text-accent">${esc(ansText(q, q.answer))}</b></div>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
  }).join('');

  contentEl().innerHTML = `
    <div class="page">
      <div class="page-head">
        <div>
          <h2 class="page-title">考试详情</h2>
          <p class="page-sub">${esc(project ? project.name : '')} · ${esc(profile ? profile.name : '')} · ${record.score} 分 · ${record.is_passed ? '合格' : '不合格'}</p>
        </div>
        <div class="flex gap-2">
          <button type="button" class="btn btn-default btn-outline" onclick="navigate('/user/records')">${icon('arrow-left')}返回成绩记录</button>
          <button type="button" class="btn btn-default btn-outline" onclick="exportPaper('${record.id}')">${icon('download')}导出试卷</button>
        </div>
      </div>
      ${sections || `<div class="card"><div class="card-content empty">${icon('file-text')}<p>暂无答题详情</p></div></div>`}
    </div>`;
};

/* 导出试卷：打开打印视图 */
window.exportPaper = async function (recordId) {
  try {
    toast('正在生成试卷...');
    const { record, project, profile, items } = await api('GET', '/api/records/' + recordId);
    const TYPE_LABEL = { single: '一、单选题', multiple: '二、多选题', judge: '三、判断题' };
    const optText = opt => String(opt).replace(/^\s*[A-Za-z][.、．:：\s]\s*/, '');
    const letters = opt => { const m = String(opt).match(/^\s*([A-Za-z])[.、．:：\s]/); return m ? m[1].toUpperCase() : ''; };
    let no = 0;
    const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${esc(project ? project.name : '试卷')}</title>
      <style>body{font-family:"Microsoft YaHei",sans-serif;font-size:14px;line-height:1.8;max-width:760px;margin:24px auto;padding:0 16px;color:#111}
      h1{font-size:20px;text-align:center;margin:0 0 4px}h2{font-size:15px;margin:20px 0 8px;border-left:4px solid #0b7d92;padding-left:8px}
      .meta{text-align:center;color:#555;font-size:12px;margin-bottom:16px}.q{margin-bottom:14px;white-space:pre-wrap}
      .opts{color:#333;margin-top:2px}.ans{margin-top:4px;color:#0a7a5a}.ans.bad{color:#c0392b}
      @media print{body{margin:0}}</style></head><body>
      <h1>${esc(project ? project.name : '试卷')}</h1>
      <div class="meta">姓名：${esc(profile ? profile.name : '')}　成绩：${record.score} 分　${record.is_passed ? '合格' : '不合格'}　交卷时间：${fmtDateTime(record.submitted_at)}</div>
      ${['single', 'multiple', 'judge'].map(k => {
        const list = items.filter(it => it.question && it.question.question_type === k);
        if (!list.length) return '';
        return `<h2>${TYPE_LABEL[k]}</h2>` + list.map(it => {
          no++;
          const q = it.question;
          return `<div class="q">${no}. ${esc(q.content)}<div class="opts">${q.options.map(o => esc(o)).join('　')}</div>
            <div class="ans ${it.is_correct ? '' : 'bad'}">你的答案：${esc(it.user_answer || '未作答')}　正确答案：${esc(q.answer)}　${it.is_correct ? '√' : '×'}</div></div>`;
        }).join('');
      }).join('')}
      <script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>`;
    const w = window.open('', '_blank');
    if (!w) return toast('浏览器拦截了新窗口，请允许弹窗后重试', 'error');
    w.document.write(html);
    w.document.close();
  } catch (e) { toast('导出失败：' + e.message, 'error'); }
};

/* ================= 我的成绩 ================= */
PAGE_RENDERERS['user-records'] = async function () {
  async function load() {
    const { records } = await api('GET', '/api/records');
    contentEl().innerHTML = `
      <div class="page">
        <div>
          <h2 class="page-title">我的成绩</h2>
          <p class="page-sub">查看历史考试记录，可删除不需要的记录</p>
        </div>
        ${records.length === 0 ? `<div class="card"><div class="card-content empty">${icon('file-text')}<p>暂无考试记录</p></div></div>` : `
        <div class="card">
          <div class="card-header"><div class="card-title">考试记录<span class="count">共 ${records.length} 条</span></div></div>
          <div class="card-content p0"><div class="table-wrap"><table>
            <thead><tr><th>编号</th><th>考试项目</th><th class="center">成绩</th><th class="center">是否合格</th><th class="md-only">交卷时间</th><th class="center">操作</th></tr></thead>
            <tbody>${records.map((r, i) => `
              <tr>
                <td>${i + 1}</td>
                <td class="name">${esc(r.project_name || '未知项目')}</td>
                <td class="center font-bold">${r.score}</td>
                <td class="center">${r.is_passed ? `<span class="badge badge-ok">${icon('circle-check-big')}合格</span>` : `<span class="badge badge-off">${icon('circle-x')}不合格</span>`}</td>
                <td class="md-only">${fmtDateTime(r.submitted_at)}</td>
                <td><div class="row-actions">
                  <button type="button" class="btn btn-ghost btn-sm act" data-detail="${r.id}">${icon('file-text')}详情</button>
                  <button type="button" class="btn btn-ghost btn-sm act" data-del="${r.id}">${icon('trash-2')}删除</button>
                </div></td>
              </tr>`).join('')}</tbody>
          </table></div></div>
        </div>`}
      </div>`;
    contentEl().querySelectorAll('[data-detail]').forEach(b => b.onclick = () => navigate('/user/detail/' + b.dataset.detail));
    contentEl().querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const ok = await confirmDialog({
        title: '确认删除该成绩记录？',
        desc: '删除后将无法恢复，该记录及其答题详情将一并移除。',
        confirmText: '确认删除'
      });
      if (!ok) return;
      try {
        await api('DELETE', '/api/records/' + b.dataset.del);
        toast('已删除该成绩记录');
        load();
      } catch (e) { toast('删除失败，请重试', 'error'); }
    });
  }
  await load();
};
