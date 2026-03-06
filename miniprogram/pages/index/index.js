const util = require('../../utils/util');

Page({
  data: {
    groups: [],
    loading: true
  },

  onLoad() {
    this.loadGroups();
  },

  onShow() {
    this.loadGroups();
  },

  onPullDownRefresh() {
    this.loadGroups().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  async loadGroups() {
    this.setData({ loading: true });
    try {
      const res = await wx.cloud.callFunction({
        name: 'getGroups'
      });
      const groups = (res.result.data || []).map(g => ({
        ...g,
        statusText: util.getStatusText(g.status),
        createdAtText: util.formatTime(g.createdAt),
        creatorName: g.members && g.members.length > 0 ? g.members[0].nickname : '未知'
      }));
      this.setData({ groups, loading: false });
    } catch (err) {
      console.error('加载队伍失败:', err);
      util.showError('加载失败，请重试');
      this.setData({ loading: false });
    }
  },

  goCreate() {
    wx.navigateTo({ url: '/pages/create/create' });
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` });
  },

  onShareAppMessage() {
    return {
      title: 'Ikon Squad Pack 组队 - 5人拼团省$199/人',
      path: '/pages/index/index'
    };
  }
});
