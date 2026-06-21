Page({
  data: { activeZone: '课程课件', resources: [], posts: [], keyword: '' },
  
  onShow() { this.refreshData(); },
  onChangeZone(e) { this.setData({ activeZone: e.detail.name }); this.refreshData(); },
  onSearch(e) { this.setData({ keyword: e.detail }); this.refreshData(); },
  onClearSearch() { this.setData({ keyword: '' }); this.refreshData(); },

  refreshData() {
    if (this.data.activeZone === '讨论区') {
      wx.request({ url: 'http://localhost:3000/api/posts', success: (res) => this.setData({ posts: res.data.data }) });
    } else {
      wx.request({
        url: 'http://localhost:3000/api/resources',
        data: { zone: this.data.activeZone, keyword: this.data.keyword },
        success: (res) => this.setData({ resources: res.data.data })
      });
    }
  },

  onFloatBtnTap() {
    if (this.data.activeZone === '讨论区') {
      wx.navigateTo({ url: '/pages/post/post' }); // 真正跳去发帖页
    } else {
      wx.navigateTo({ url: '/pages/upload/upload' });
    }
  },

  goToDetail(e) {
    wx.setStorageSync('currentResource', e.currentTarget.dataset.item);
    wx.navigateTo({ url: '/pages/detail/detail' });
  }
});