Page({
  data: { resources: [] },
  onShow() {
    wx.request({
      url: 'http://localhost:3000/api/my_published',
      success: (res) => this.setData({ resources: res.data.data })
    });
  },
  goToDetail(e) {
    wx.setStorageSync('currentResource', e.currentTarget.dataset.item);
    wx.navigateTo({ url: '/pages/detail/detail' });
  }
});