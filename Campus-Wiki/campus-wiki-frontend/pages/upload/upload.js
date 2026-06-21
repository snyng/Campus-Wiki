Page({
  data: {
    title: '', zone_type: '', course_name: '', tempFilePath: '', fileName: '', fileFormat: '',
    // 🌟 已改为 课程相关
    zoneList: ['课程相关', '考研资料', '就业分享'],
    // 🌟 考研专区的强制选择项，加入了“其他”
    postgradSubjects: ['数学', '英语', '政治', '专业课', '其他'],
    allCourses: [
      "军事训练", "C++课程设计", "计算机导论", "劳动教育", "C++程序设计", "体育(一)", "职业生涯与发展规划", "线性代数B", "高等数学B(一)", "大学英语(一)", "心理健康教育", "思想道德与法治", "离散数学", "体育(二)", "Java程序设计", "计算机类研讨课", "高等数学B(二)", "大学物理-力学", "大学物理-电磁学", "大学英语(二)", "思想政治理论实践课", "马克思主义基本原理", "数据结构课程设计", "劳动实践(一)", "体育(三)", "计算机数学基础", "电路原理", "数据结构", "物理实验(一)", "概率论与数理统计B", "大学英语(三)", "习近平新时代思想", "毛泽东思想概论", "电子线路综合课设", "劳动实践(二)", "体育(四)", "数据库原理", "创业基础", "电子技术基础", "汇编语言程序设计", "人工智能导论", "军事理论", "算法设计与分析", "形势与政策(二)", "计算机组成原理课设", "操作系统课设", "劳动实践(三)", "软件工程", "操作系统", "计算机组成原理", "编译原理", "计算机网络", "Web开发与应用", "就业指导", "计算机体系结构", "计算机接口技术", "移动终端程序设计", "语义Web与知识图谱", "信息安全基础", "自然语言理解", "计算机图形学", "软件建模与测试", "网络组网技术", "Linux系统及内核", "可视化程序设计", "机器学习", "深度学习", "嵌入式系统", "云计算", "数据挖掘", "形势与政策(三)", "网络课程设计", "互联网新技术", "科技文献写作", "形势与政策(四)", "工程实训", "毕业设计与实习"
    ],
    showSuggestions: false, suggestedCourses: []
  },

  onTitleChange(e) { this.setData({ title: e.detail }); },

  // 🌟 切换专区时，立刻清空 course_name，防止数据串位
  onZonePickerChange(e) { 
    this.setData({ 
      zone_type: this.data.zoneList[e.detail.value],
      course_name: '', 
      showSuggestions: false 
    }); 
  },

  // 🌟 考研专用科目选择器回调
  onSubjectPickerChange(e) {
    this.setData({ course_name: this.data.postgradSubjects[e.detail.value] });
  },

  onCourseInput(e) {
    let val = '';
    if (typeof e.detail === 'string') val = e.detail;
    else if (e.detail && typeof e.detail.value === 'string') val = e.detail.value;
    else val = this.data.course_name || '';

    if (!val.trim()) return this.setData({ course_name: val, showSuggestions: false, suggestedCourses: [] });
    const filtered = this.data.allCourses.filter(item => item.includes(val));
    this.setData({ course_name: val, suggestedCourses: filtered, showSuggestions: filtered.length > 0 });
  },

  selectCourse(e) { this.setData({ course_name: e.currentTarget.dataset.name, showSuggestions: false }); },

  chooseFile() {
    wx.chooseMessageFile({
      count: 1, type: 'file',
      success: (res) => {
        const file = res.tempFiles[0];
        this.setData({ fileName: file.name, fileFormat: file.name.split('.').pop().toLowerCase(), tempFilePath: file.path });
      }
    });
  },

  submitResource() {
    // 强制校验课程和科目
    if (!this.data.title || !this.data.zone_type || !this.data.tempFilePath) {
      return wx.showToast({ title: '带(必填)的项不能为空', icon: 'none' });
    }
    // 对特定的专区做强校验
    if ((this.data.zone_type === '课程相关' || this.data.zone_type === '考研资料') && !this.data.course_name) {
      return wx.showToast({ title: '请完善课程/科目信息', icon: 'none' });
    }

    wx.showLoading({ title: '加密传输中...' });
    wx.uploadFile({
      url: 'http://localhost:3000/api/resources', filePath: this.data.tempFilePath, name: 'file', 
      formData: {
        title: this.data.title, zone_type: this.data.zone_type, course_name: this.data.course_name,
        file_format: this.data.fileFormat, original_name: this.data.fileName 
      },
      success: (res) => {
        wx.hideLoading();
        if (JSON.parse(res.data).success) {
          wx.showToast({ title: '发布成功！', icon: 'success' });
          setTimeout(() => wx.navigateBack(), 1500);
        }
      }
    });
  }
});