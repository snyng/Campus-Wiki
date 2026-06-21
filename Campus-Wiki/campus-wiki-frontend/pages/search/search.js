Page({
  data: { keyword: '', searchZone: '', results: [], hasSearched: false },

  onLoad(options) {
    // 🌟 接收并保存传过来的 zone (专区隔离参数)
    if (options.zone) this.setData({ searchZone: options.zone });
    
    if (options.keyword) {
      this.setData({ keyword: options.keyword });
      this.doSearch(options.keyword);
    }
  },

  onInput(e) { this.setData({ keyword: e.detail }); },
  goBack() { wx.navigateBack(); },

  onSearchEvent(e) {
    const kw = e.detail.trim();
    if (kw) this.doSearch(kw);
  },

  // 执行核心搜索逻辑
  doSearch(kw) {
    this.setData({ keyword: kw, hasSearched: true });
    wx.showLoading({ title: '检索中...' });

    wx.request({
      url: 'http://localhost:3000/api/search', 
      // 🌟 把 keyword 和 zone 同时传给后端
      data: { keyword: kw, zone: this.data.searchZone },
      success: (res) => {
        wx.hideLoading();
        const processedData = res.data.data.map(item => {
          // 只给 title 标红
          item.richTitle = this.splitTextByKeyword(item.title, kw);
          return item;
        });
        this.setData({ results: processedData });
      }
    });
  },

  splitTextByKeyword(text, keyword) {
    if (!text || !keyword) return [{ text: text, highlight: false }];
    const regex = new RegExp(`(${keyword})`, 'gi'); 
    const parts = text.split(regex);
    return parts.map(part => ({
      text: part,
      highlight: part.toLowerCase() === keyword.toLowerCase()
    }));
  },

  goToDetail(e) {
    wx.setStorageSync('currentResource', e.currentTarget.dataset.item);
    wx.navigateTo({ url: '/pages/detail/detail' });
  }
});