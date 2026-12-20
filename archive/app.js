// ============================================================
// FRESHJOY ENTERTAINMENT HUB v2.0 - 审计修复版核心交互脚本
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
  const VALID_THEMES = ["mint", "sky", "peach", "matcha", "nord"];
  const VALID_CATEGORIES = ["all", "gina", "github", "russia", "movie", "music", "book", "game"];
  const THEME_COLORS = {
    mint: "#f0f9f6",
    sky: "#f4f7fb",
    peach: "#fff8f5",
    matcha: "#f6f6f0",
    nord: "#1a202c"
  };

  // 从 URL Hash 读取初始分类（支持 #gina, #github 等深链分享）
  const hashCategory = window.location.hash.replace("#", "").trim();
  let currentCategory = VALID_CATEGORIES.includes(hashCategory) ? hashCategory : "all";
  let currentNetwork = "all";
  let searchQuery = "";
  let currentTranslateLang = localStorage.getItem("fun_trans_lang") || "zh-CN";

  let savedTheme = localStorage.getItem("fun_fresh_theme");
  if (!VALID_THEMES.includes(savedTheme)) {
    savedTheme = "mint";
  }
  let currentTheme = savedTheme;
  let isPlayingRadio = false;

  // DOM 元素
  const gridContainer = document.getElementById("cardsGrid");
  const searchInput = document.getElementById("searchInput");
  const searchClearBtn = document.getElementById("searchClearBtn");
  const categoryTabs = document.querySelectorAll(".tab-btn");
  const networkBtns = document.querySelectorAll(".net-btn");
  const swatchBtns = document.querySelectorAll(".swatch-btn");
  const mascotAvatar = document.getElementById("mascotAvatar");
  const radioPlayBtn = document.getElementById("radioPlayBtn");
  const radioStatusText = document.getElementById("radioStatusText");
  const waveBars = document.getElementById("waveBars");
  const radioAudio = document.getElementById("radioAudio");
  const translateSelect = document.getElementById("translateSelect");
  const mascotBubbleText = document.getElementById("mascotBubbleText");
  const openToolBtn = document.getElementById("openToolBtn");
  const translateModal = document.getElementById("translateModal");
  const modalClose = document.getElementById("modalClose");
  const modalInputUrl = document.getElementById("modalInputUrl");
  const modalBtnZh = document.getElementById("modalBtnZh");
  const modalBtnEn = document.getElementById("modalBtnEn");

  applyTheme(currentTheme);

  if (translateSelect) {
    translateSelect.value = currentTranslateLang;
  }

  initGreeting();
  updateCategoryCounts();
  syncActiveCategoryTab();
  renderCards();

  // 🎨 5套清爽配色点击切换
  swatchBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      applyTheme(btn.dataset.themeVal);
    });
  });

  if (mascotAvatar) {
    mascotAvatar.addEventListener("click", () => {
      const nextIndex = (VALID_THEMES.indexOf(currentTheme) + 1) % VALID_THEMES.length;
      applyTheme(VALID_THEMES[nextIndex]);
    });
  }

  function applyTheme(themeName) {
    currentTheme = themeName;
    document.documentElement.setAttribute("data-theme", themeName);
    localStorage.setItem("fun_fresh_theme", themeName);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme && THEME_COLORS[themeName]) {
      metaTheme.setAttribute("content", THEME_COLORS[themeName]);
    }

    swatchBtns.forEach(btn => {
      const isActive = btn.dataset.themeVal === themeName;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  function syncActiveCategoryTab() {
    categoryTabs.forEach(b => {
      const isActive = b.dataset.category === currentCategory;
      b.classList.toggle("active", isActive);
    });
  }

  // 分类切换（同步更新 URL Hash）
  categoryTabs.forEach(btn => {
    btn.addEventListener("click", () => {
      currentCategory = btn.dataset.category;
      if (currentCategory === "all") {
        history.replaceState(null, "", window.location.pathname);
      } else {
        history.replaceState(null, "", `#${currentCategory}`);
      }
      syncActiveCategoryTab();
      renderCards();
    });
  });

  // 网络模式切换
  networkBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      networkBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentNetwork = btn.dataset.network;
      updateCategoryCounts();
      renderCards();
    });
  });

  // 实时搜索与清空按钮
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    if (searchClearBtn) {
      searchClearBtn.style.display = searchQuery ? "inline-block" : "none";
    }
    updateCategoryCounts();
    renderCards();
  });

  if (searchClearBtn) {
    searchClearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchQuery = "";
      searchClearBtn.style.display = "none";
      updateCategoryCounts();
      renderCards();
      searchInput.focus();
    });
  }

  // 全局键盘支持：Cmd/Ctrl+K 聚焦搜索，Escape 关闭弹窗或清空搜索
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      searchInput.focus();
    } else if (e.key === "Escape") {
      if (translateModal && translateModal.classList.contains("active")) {
        translateModal.classList.remove("active");
      } else if (document.activeElement === searchInput && searchInput.value) {
        searchInput.value = "";
        searchQuery = "";
        if (searchClearBtn) searchClearBtn.style.display = "none";
        updateCategoryCounts();
        renderCards();
      }
    }
  });

  if (translateSelect) {
    translateSelect.addEventListener("change", (e) => {
      currentTranslateLang = e.target.value;
      localStorage.setItem("fun_trans_lang", currentTranslateLang);
      renderCards();
    });
  }

  // 内置 Lofi 音乐电台播放控制与实时状态反馈
  if (radioAudio) {
    radioAudio.addEventListener("waiting", () => {
      if (radioStatusText) radioStatusText.textContent = "连接电台中...";
    });
    radioAudio.addEventListener("playing", () => {
      if (radioStatusText) radioStatusText.textContent = "正在伴听";
    });
    radioAudio.addEventListener("pause", () => {
      if (radioStatusText) radioStatusText.textContent = "已暂停";
    });
    radioAudio.addEventListener("error", () => {
      if (radioStatusText) radioStatusText.textContent = "流连接受限";
      isPlayingRadio = false;
      radioPlayBtn.innerHTML = "▶";
      waveBars.classList.remove("playing");
    });
  }

  radioPlayBtn.addEventListener("click", () => {
    if (!isPlayingRadio) {
      if (radioStatusText) radioStatusText.textContent = "连接电台中...";
      radioAudio.play().then(() => {
        isPlayingRadio = true;
        radioPlayBtn.innerHTML = "⏸";
        waveBars.classList.add("playing");
        if (radioStatusText) radioStatusText.textContent = "正在伴听";
      }).catch(err => {
        console.warn("音频播放受限:", err);
        if (radioStatusText) radioStatusText.textContent = "请重试播放";
      });
    } else {
      radioAudio.pause();
      isPlayingRadio = false;
      radioPlayBtn.innerHTML = "▶";
      waveBars.classList.remove("playing");
    }
  });

  // 俄站翻译弹窗
  if (openToolBtn) {
    openToolBtn.addEventListener("click", () => {
      translateModal.classList.add("active");
      if (modalInputUrl) setTimeout(() => modalInputUrl.focus(), 50);
    });
  }
  if (modalClose) {
    modalClose.addEventListener("click", () => {
      translateModal.classList.remove("active");
    });
  }
  if (translateModal) {
    translateModal.addEventListener("click", (e) => {
      if (e.target === translateModal) translateModal.classList.remove("active");
    });
  }
  if (modalInputUrl) {
    modalInputUrl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        openTranslatedUrl(modalInputUrl.value, "zh-CN");
      }
    });
  }
  if (modalBtnZh) {
    modalBtnZh.addEventListener("click", () => {
      openTranslatedUrl(modalInputUrl.value, "zh-CN");
    });
  }
  if (modalBtnEn) {
    modalBtnEn.addEventListener("click", () => {
      openTranslatedUrl(modalInputUrl.value, "en");
    });
  }

  function getAllSites() {
    let customSites = [];
    try {
      customSites = JSON.parse(localStorage.getItem("fun_custom_sites") || "[]");
    } catch (e) {
      customSites = [];
    }
    return [...(window.ENTERTAINMENT_DATA || []), ...customSites];
  }

  function matchItemByCategory(item, cat) {
    if (cat === "all") return true;
    const matchPrimary = item.category === cat;
    const matchSub = item.subCategories && item.subCategories.includes(cat);
    const matchGithub = cat === "github" && item.isGithub === true;
    const matchGina = cat === "gina" && item.isGina === true;
    return Boolean(matchPrimary || matchSub || matchGithub || matchGina);
  }

  function matchItemByNetworkAndSearch(item) {
    if (currentNetwork === "direct" && item.vpn === true) return false;
    if (currentNetwork === "vpn" && item.vpn === false) return false;
    if (searchQuery) {
      const titleMatch = (item.title || "").toLowerCase().includes(searchQuery);
      const descMatch = (item.desc || "").toLowerCase().includes(searchQuery);
      const typeMatch = (item.type || "").toLowerCase().includes(searchQuery);
      const qualityMatch = (item.quality || "").toLowerCase().includes(searchQuery);
      const tagMatch = item.tags && item.tags.some(t => String(t).toLowerCase().includes(searchQuery));
      if (!titleMatch && !descMatch && !typeMatch && !qualityMatch && !tagMatch) return false;
    }
    return true;
  }

  function updateCategoryCounts() {
    const allData = getAllSites().filter(matchItemByNetworkAndSearch);
    const baseLabels = {
      all: "✨ 全部宝藏",
      gina: "👑 Gina 自制专题",
      github: "🐙 GitHub 开源神作",
      russia: "🇷🇺 俄系神站",
      movie: "🎬 高清看剧",
      music: "🎵 高质音乐",
      book: "📚 看书小说",
      game: "🎮 免装游戏"
    };
    categoryTabs.forEach(btn => {
      const cat = btn.dataset.category;
      const count = allData.filter(item => matchItemByCategory(item, cat)).length;
      const label = baseLabels[cat] || btn.textContent;
      btn.innerHTML = `${label}<span class="tab-count">${count}</span>`;
    });
  }

  function renderCards() {
    gridContainer.innerHTML = "";
    const allData = getAllSites();
    const filtered = allData.filter(item => {
      return matchItemByCategory(item, currentCategory) && matchItemByNetworkAndSearch(item);
    });

    if (filtered.length === 0) {
      gridContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🌿🔍</div>
          <h3>没有找到匹配的娱乐站点</h3>
          <p>当前筛选条件较为严格，可以换个关键词或一键重置全部筛选条件~</p>
          <button type="button" class="empty-reset-btn" id="emptyResetBtn">🔄 重置所有筛选条件</button>
        </div>
      `;
      const resetBtn = document.getElementById("emptyResetBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          currentCategory = "all";
          currentNetwork = "all";
          searchQuery = "";
          searchInput.value = "";
          if (searchClearBtn) searchClearBtn.style.display = "none";
          history.replaceState(null, "", window.location.pathname);
          syncActiveCategoryTab();
          networkBtns.forEach(b => b.classList.toggle("active", b.dataset.network === "all"));
          updateCategoryCounts();
          renderCards();
        });
      }
      return;
    }

    filtered.forEach(item => {
      const card = createCardElement(item);
      gridContainer.appendChild(card);
    });
  }

  function sanitizeUrl(raw) {
    if (!raw || typeof raw !== "string") return "#";
    const trimmed = raw.trim();
    if (/^https?:\/\//i.test(trimmed) || /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_./-]+$/.test(trimmed)) {
      return escapeHtml(trimmed);
    }
    return "#";
  }

  function createCardElement(item) {
    const card = document.createElement("div");
    card.className = item.isGina ? "hub-card gina-card" : "hub-card";
    if (item.id) card.dataset.siteId = item.id;

    const iconMap = {
      gina: "👑",
      movie: "🎬",
      music: "🎧",
      book: "📖",
      game: "🎮",
      russia: "🇷🇺",
      github: "🐙"
    };
    const icon = iconMap[item.category] || "✨";

    const safeUrl = sanitizeUrl(item.url);
    const encodedUrl = encodeURIComponent(item.url || "");
    const zhTranslateUrl = `https://translate.google.com/translate?sl=auto&tl=zh-CN&u=${encodedUrl}`;
    const enTranslateUrl = `https://translate.google.com/translate?sl=auto&tl=en&u=${encodedUrl}`;

    let mainLaunchUrl = safeUrl;
    let mainBtnText = item.isGina ? "立即畅玩 / 进入" : "立即打开";

    if (item.isRussian && currentTranslateLang !== "original") {
      mainLaunchUrl = currentTranslateLang === "zh-CN" ? zhTranslateUrl : enTranslateUrl;
      mainBtnText = currentTranslateLang === "zh-CN" ? "🇨🇳 中文打开" : "🇬🇧 英文打开";
    }

    // 子游戏/分入口胶囊生成（带 URL 消毒）
    let subLinksHtml = "";
    if (item.subLinks && item.subLinks.length > 0) {
      const pills = item.subLinks.map(sub =>
        `<a href="${sanitizeUrl(sub.url)}" target="_blank" rel="noopener noreferrer" class="sublink-pill">${escapeHtml(sub.label)}</a>`
      ).join("");
      subLinksHtml = `<div class="card-sublinks">${pills}</div>`;
    }

    // 标签生成（修复 XSS 转义漏洞）
    const tagsHtml = (item.tags || []).map(t => `<span class="tag-pill">#${escapeHtml(String(t))}</span>`).join("");

    // VPN 状态徽章（修复 title 属性转义漏洞）
    const safeVpnTip = escapeHtml(item.vpnTip || (item.vpn ? "需VPN访问" : "国内可直连"));
    const vpnBadgeHtml = item.vpn
      ? `<span class="vpn-badge need-vpn" title="${safeVpnTip}">🔵 需 VPN</span>`
      : `<span class="vpn-badge direct" title="${safeVpnTip}">🟢 直连秒开</span>`;

    // GitHub 星标评分徽章 或 Gina 原创金标
    let specialBadgeHtml = "";
    if (item.isGina) {
      specialBadgeHtml = `<span class="gina-origin-badge" title="Gina 自制原创项目">👑 Gina 原创</span>`;
    } else if (item.isGithub && item.githubStars) {
      specialBadgeHtml = `<span class="github-star-badge" title="GitHub 开源星标评分">⭐ ${escapeHtml(item.githubStars)}</span>`;
    }

    // 激活 GitHub 源码按钮 (.github-repo-btn)
    const githubRepoBtnHtml = item.githubRepo
      ? `<a href="${sanitizeUrl(item.githubRepo)}" target="_blank" rel="noopener noreferrer" class="github-repo-btn" title="查看 GitHub 开源源码">🐙 源码</a>`
      : "";

    // 俄罗斯站点的多语言切换按钮
    let translateActionHtml = "";
    if (item.isRussian) {
      translateActionHtml = `
        <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="translate-btn" title="查看俄罗斯原版网页">
          🇷🇺 原版
        </a>
        <a href="${zhTranslateUrl}" target="_blank" rel="noopener noreferrer" class="translate-btn" title="Google 翻译中文字幕/网页">
          译中
        </a>
      `;
    }

    const typePrefix = item.type ? `<span class="card-type-label">${escapeHtml(item.type)}</span> · ` : "";

    card.innerHTML = `
      <div>
        <div class="card-header">
          <div class="card-title-wrap">
            <div class="card-icon">${icon}</div>
            <div>
              <div class="card-title">${escapeHtml(item.title)}</div>
              <div class="card-quality">${typePrefix}${escapeHtml(item.quality || "高清品质")}</div>
            </div>
          </div>
          <div class="card-badges-right">
            ${vpnBadgeHtml}
            ${specialBadgeHtml}
            ${item.badge ? `<span class="card-badge">${escapeHtml(item.badge)}</span>` : ""}
          </div>
        </div>
        <p class="card-desc">${escapeHtml(item.desc)}</p>
        ${subLinksHtml}
        <div class="card-tags">${tagsHtml}</div>
      </div>
      <div class="card-actions">
        <a href="${mainLaunchUrl}" target="_blank" rel="noopener noreferrer" class="launch-btn">
          <span>✨</span> ${mainBtnText}
        </a>
        ${githubRepoBtnHtml}
        ${translateActionHtml}
      </div>
    `;

    return card;
  }

  function initGreeting() {
    const hour = new Date().getHours();
    let greeting = "欢迎来到你的清爽娱乐小天地！";
    if (hour >= 5 && hour < 12) greeting = "早安！清爽的早晨，听首歌或看本好书开启美好一天吧 🌿";
    else if (hour >= 12 && hour < 18) greeting = "午后好时光！泡杯茶，挑一部超清电影或玩局小游戏放松下 🍵";
    else if (hour >= 18 && hour < 23) greeting = "晚上好！卸下一天的疲惫，尽情享受你的私人影音游戏时光 🎬";
    else greeting = "夜深啦，可以点击右侧切换「🌌 星夜极光」柔和护眼色哦 🌙";

    const allItems = window.ENTERTAINMENT_DATA || [];
    const ginaCount = allItems.filter(i => i.isGina).length;
    const githubCount = allItems.filter(i => i.isGithub).length;

    if (mascotBubbleText) {
      mascotBubbleText.innerHTML = `<strong>🌱 娱乐管家：</strong> ${greeting} 已收录 <strong>${allItems.length}</strong> 个宝藏站点（含 <strong>👑 ${ginaCount} 款 Gina 原创作品</strong> & <strong>${githubCount} 个 GitHub 开源神作</strong>）。`;
    }
  }

  function openTranslatedUrl(rawUrl, targetLang) {
    if (!rawUrl || !/^https?:\/\//i.test(rawUrl.trim())) {
      modalInputUrl.focus();
      modalInputUrl.style.borderColor = "#f43f5e";
      return;
    }
    modalInputUrl.style.borderColor = "";
    const target = `https://translate.google.com/translate?sl=auto&tl=${targetLang}&u=${encodeURIComponent(rawUrl.trim())}`;
    window.open(target, "_blank", "noopener,noreferrer");
  }

  function escapeHtml(str) {
    if (!str) return "";
    return String(str).replace(/[&<>"']/g, function(m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m];
    });
  }
});
