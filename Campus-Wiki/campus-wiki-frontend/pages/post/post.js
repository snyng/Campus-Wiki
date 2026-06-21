Page({
  data: { title: '', content: '', fileList: [] },
  onTitleChange(e) { this.setData({ title: e.detail }); },
  onContentChange(e) { this.setData({ content: e.detail }); },
  
  // Vant 多图上传读取
  afterRead(event) {
    const { file } = event.detail;
    const files = Array.isArray(file) ? file : [file];
    const { fileList } = this.data;
    files.forEach(f => fileList.push({ url: f.url, isImage: true }));
    this.setData({ fileList });
  },
  deleteImg(event) {
    const { index } = event.detail;
    const { fileList } = this.data;
    fileList.splice(index, 1);
    this.setData({ fileList });
  },

  submitPost() {
    if (!this.data.content) return wx.showToast({ title: '正文不能为空', icon: 'none' });
    wx.showLoading({ title: '发布中...' });

    // 1. 并发上传图片换取服务器地址
    const uploadTasks = this.data.fileList.map(file => {
      return new Promise((resolve) => {
        wx.uploadFile({
          url: 'http://localhost:3000/api/upload_image',
          filePath: file.url, name: 'file',
          success: (res) => resolve(JSON.parse(res.data).url)
        });
      });
    });

    // 2. 图片上传完成后，数据入库
    Promise.all(uploadTasks).then(serverUrls => {
      wx.request({
        url: 'http://localhost:3000/api/posts', method: 'POST',
        data: {
          title: this.data.title, content: this.data.content,
          nickname: 'NEUQer', avatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
          images: serverUrls // JSON 数组给后端
        },
        success: (res) => {
          wx.hideLoading();
          wx.showToast({ title: '发布成功', icon: 'success' });
          setTimeout(() => wx.navigateBack(), 1500);
        }
      });
    });
  }
});