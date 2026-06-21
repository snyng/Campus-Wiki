Page({
  data: {
    resource: {},
    reviews: [], // 存放评论列表
    myRating: 0,
    myComment: '',
    hasRated: false,
    activeTab: 0, // 默认显示的 Tab
    // 准备几个精美头像供随机分配
    mockAvatars: [
      'https://img.yzcdn.cn/vant/cat.jpeg',
      'https://b.yzcdn.cn/vant/icon-demo-1126.png',
      'https://img.yzcdn.cn/vant/leaf.jpg'
    ]
  },

  onLoad() {
    const item = wx.getStorageSync('currentResource');
    const ratedRecord = wx.getStorageSync(`rated_${item.id}`);
    this.setData({ 
      resource: item,
      hasRated: !!ratedRecord
    });
    // 页面加载时拉取讨论区数据
    this.fetchReviews();
  },

  fetchReviews() {
    if(!this.data.resource.id) return;
    wx.request({
      url: 'http://localhost:3000/api/reviews/' + this.data.resource.id,
      success: (res) => {
        if (res.data.success) {
          // 过滤掉纯打分没文字的数据
          const realComments = res.data.data.filter(item => item.comment && item.comment !== '（纯打分）');
          this.setData({ reviews: realComments });
        }
      }
    });
  },

  onShareAppMessage() {
    return { title: this.data.resource.title, path: `/pages/detail/detail?id=${this.data.resource.id}` };
  },

  downloadFile() {
    if (!this.data.resource.id) return wx.showToast({ title: '资源异常', icon: 'none' });
    wx.showLoading({ title: '提取中...' });
    const realDownloadUrl = 'http://localhost:3000/api/download/' + this.data.resource.id;
    const customFilePath = wx.env.USER_DATA_PATH + '/' + this.data.resource.original_name;

    const fsManager = wx.getFileSystemManager();
    try { fsManager.unlinkSync(customFilePath); } catch (e) {}

    wx.downloadFile({
      url: realDownloadUrl,
      filePath: customFilePath, 
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200) {
          
          // 🌟 核心补丁：完美触发下载记录写入
          wx.request({
            url: 'http://localhost:3000/api/record_download',
            method: 'POST',
            data: { resource_id: this.data.resource.id, title: this.data.resource.title }
          });

          // 尝试打开文档
          wx.openDocument({
            filePath: res.filePath, 
            showMenu: true,
            fail: () => {
              // 模拟器打不开时的兜底方案
              wx.showModal({
                title: '当前设备暂不支持预览',
                content: '是否复制专属链接去电脑浏览器下载？',
                confirmText: '复制链接',
                success: (mRes) => {
                  if (mRes.confirm) wx.setClipboardData({ data: realDownloadUrl });
                }
              });
            }
          });
        } else {
          wx.showToast({ title: '拉取文件失败', icon: 'none' });
        }
      },
      fail: () => { wx.hideLoading(); wx.showToast({ title: '网络异常', icon: 'none' }); }
    });
  },

  onRateChange(event) { this.setData({ myRating: event.detail }); },
  onCommentInput(event) { this.setData({ myComment: event.detail.value }); },

  submitRating() {
    if (this.data.myRating === 0) return wx.showToast({ title: '请先点亮星星', icon: 'none' });
    wx.showLoading({ title: '提交中...' });
    
    wx.request({
      url: 'http://localhost:3000/api/reviews',
      method: 'POST',
      data: {
        resource_id: this.data.resource.id, rating: this.data.myRating,
        comment: '（纯打分）', nickname: '匿名用户', avatar: this.data.mockAvatars[0]
      },
      success: (res) => {
        wx.hideLoading();
        if (res.data.success) {
          wx.showToast({ title: '打分成功！', icon: 'success' });
          wx.setStorageSync(`rated_${this.data.resource.id}`, true);
          this.setData({ hasRated: true, 'resource.avg_rating': res.data.new_avg_rating });
          wx.setStorageSync('currentResource', this.data.resource);
        }
      }
    });
  },

  submitComment() {
    if (!this.data.myComment.trim()) return wx.showToast({ title: '不能发空内容哦', icon: 'none' });
    wx.showLoading({ title: '发送中...' });
    
    const randomAvatar = this.data.mockAvatars[Math.floor(Math.random() * this.data.mockAvatars.length)];
    
    wx.request({
      url: 'http://localhost:3000/api/reviews',
      method: 'POST',
      data: {
        resource_id: this.data.resource.id, rating: 0,
        comment: this.data.myComment, nickname: '热心校友', avatar: randomAvatar
      },
      success: (res) => {
        wx.hideLoading();
        if (res.data.success) {
          wx.showToast({ title: '发送成功', icon: 'success' });
          this.setData({ myComment: '' }); 
          this.fetchReviews(); 
          this.setData({ activeTab: 1 });
        }
      }
    });
  }
});