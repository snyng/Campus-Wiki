Page({
  data: {
    activeZone: '课程相关',
    recentResources: [],
    colleges: [
      { name: '计工学院', icon: 'desktop-o', color: '#4facfe' },
      { name: '经济学院', icon: 'chart-trending-o', color: '#ff758c' },
      { name: '管理学院', icon: 'manager-o', color: '#00f2fe' },
      { name: '外语学院', icon: 'chat-o', color: '#f6d365' },
      { name: '数统学院', icon: 'points', color: '#a18cd1' }
    ],
    // 🌟 增加了“其他”分类
    postgradCategories: [
      { name: '数学', icon: 'add-o', color: '#ff9a9e' },
      { name: '英语', icon: 'flag-o', color: '#fecfef' },
      { name: '政治', icon: 'bookmark-o', color: '#a1c4fd' },
      { name: '专业课', icon: 'medal-o', color: '#84fab0' },
      { name: '其他', icon: 'ellipsis', color: '#bcaaa4' }
    ]
  },
  onShow() { this.fetchRecent(); },
  onChangeZone(e) {
    this.setData({ activeZone: e.detail.name });
    this.fetchRecent();
  },
  fetchRecent() {
    wx.request({
      url: 'http://localhost:3000/api/resources',
      data: { zone: this.data.activeZone },
      success: (res) => this.setData({ recentResources: res.data.data })
    });
  },
  
  // 顶部全局搜索
  goToSearch() { wx.navigateTo({ url: '/pages/search/search' }); },
  
  // 🌟 点击考研分类，触发专区内精准隔离搜索
  goToSearchWithZone(e) {
    const { keyword, zone } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/search/search?keyword=${keyword}&zone=${zone}` });
  },

  goToUpload() { wx.navigateTo({ url: '/pages/upload/upload' }); },
  goToCategory(e) {
    const college = e.currentTarget.dataset.college;
    wx.navigateTo({ url: `/pages/category/category?college=${college}` });
  },
  goToDetail(e) {
    wx.setStorageSync('currentResource', e.currentTarget.dataset.item);
    wx.navigateTo({ url: '/pages/detail/detail' });
  }
});