Page({
  data: { posts: [], showReply: false, replyContent: '', currentPostId: null },
  onShow() { this.fetchPosts(); },
  fetchPosts() {
    wx.request({ url: 'http://localhost:3000/api/posts', success: (res) => this.setData({ posts: res.data.data }) });
  },
  goToPost() { wx.navigateTo({ url: '/pages/post/post' }); },
  previewImg(e) {
    const current = e.currentTarget.dataset.url;
    const urls = e.currentTarget.dataset.urls.map(url => 'http://localhost:3000' + url);
    wx.previewImage({ current, urls });
  },
  
  // 评论逻辑
  openReply(e) { this.setData({ showReply: true, currentPostId: e.currentTarget.dataset.id }); },
  closeReply() { this.setData({ showReply: false, replyContent: '' }); },
  onReplyInput(e) { this.setData({ replyContent: e.detail }); },
  
  submitReply() {
    if (!this.data.replyContent.trim()) return wx.showToast({ title: '不能发空评论', icon: 'none' });
    wx.showLoading({ title: '发送中...' });
    wx.request({
      url: 'http://localhost:3000/api/post_replies', method: 'POST',
      data: { post_id: this.data.currentPostId, content: this.data.replyContent, nickname: '热心校友' },
      success: (res) => {
        wx.hideLoading();
        this.closeReply();
        wx.showToast({ title: '评论成功', icon: 'success' });
        this.fetchPosts(); // 刷新列表，展示刚发的评论！
      }
    });
  }
});