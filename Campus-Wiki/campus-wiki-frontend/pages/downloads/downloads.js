Page({
  data: { records: [] },
  onShow() {
    wx.request({
      url: 'http://localhost:3000/api/my_downloads',
      success: (res) => this.setData({ records: res.data.data })
    });
  }
});