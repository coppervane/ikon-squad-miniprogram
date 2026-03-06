const util = require('../../utils/util');

Page({
  data: {
    groups: [],
    filteredGroups: [],
    activeTab: 'all',
    loading: true
  },

  onShow() {
    this.loadMyGroups();
  },

  onPullDownRefresh() {
    this.loadMyGroups().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  async loadMyGroups() {
    this.setData({ loading: true });
    try {
      const res = await wx.cloud.callFunction({
        name: 'getMyGroups'
      });

      const groups = (res.result.data || []).map(g => ({
        ...g,
        statusText: util.getStatusText(g.status),
        createdAtText: util.formatTime(g.createdAt),
        isCreator: g.creator === res.result.openId
      }));

      this.setData({ groups, loading: false });
      this.filterGroups();
    } catch (err) {
      console.error('加载我的队伍失败:', err);
      util.showError('加载失败');
      this.setData({ loading: false });
    }
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab });
    this.filterGroups();
  },

  filterGroups() {
    const { groups, activeTab } = this.data;
    const filtered = activeTab === 'all'
      ? groups
      : groups.filter(g => g.status === activeTab);
    this.setData({ filteredGroups: filtered });
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` });
  },

  goHome() {
    wx.switchTab({ url: '/pages/index/index' });
  }
});
