Page({
  goToDownloads() { wx.navigateTo({ url: '/pages/downloads/downloads' }); },
  // 🌟 新增：跳转方法
  goToMyPublished() { wx.navigateTo({ url: '/pages/my_published/my_published' }); }
});