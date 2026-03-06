const util = require('../../utils/util');

Page({
  data: {
    group: null,
    loading: true,
    isMember: false,
    isCreator: false,
    canJoin: false,
    statusText: '',
    createdAtText: '',
    emptySlots: [],
    showJoinModal: false,
    joinNickname: '',
    joinAgeConfirmed: false,
    messageInput: ''
  },

  onLoad(options) {
    this.groupId = options.id;
    if (!this.groupId) {
      util.showError('队伍不存在');
      setTimeout(() => wx.navigateBack(), 1500);
      return;
    }
    this.loadDetail();
  },

  onShow() {
    if (this.groupId) {
      this.loadDetail();
    }
  },

  async loadDetail() {
    this.setData({ loading: true });
    try {
      const res = await wx.cloud.callFunction({
        name: 'getGroupDetail',
        data: { groupId: this.groupId }
      });

      if (!res.result.success) {
        util.showError(res.result.message || '加载失败');
        this.setData({ loading: false });
        return;
      }

      const group = res.result.data;
      const openId = res.result.openId;

      // 处理成员的加入时间显示
      group.members = (group.members || []).map(m => ({
        ...m,
        joinedAtText: util.formatTime(m.joinedAt)
      }));

      // 处理留言的时间显示
      group.messages = (group.messages || []).map(m => ({
        ...m,
        timeText: util.formatTime(m.time)
      }));

      const isMember = group.members.some(m => m.openId === openId);
      const isCreator = group.creator === openId;
      const canJoin = group.status === 'open' && !isMember && group.members.length < 5;
      const emptySlots = new Array(Math.max(0, 5 - group.members.length)).fill(0);

      this.setData({
        group,
        loading: false,
        isMember,
        isCreator,
        canJoin,
        statusText: util.getStatusText(group.status),
        createdAtText: util.formatTime(group.createdAt),
        emptySlots
      });
    } catch (err) {
      console.error('加载队伍详情失败:', err);
      util.showError('加载失败');
      this.setData({ loading: false });
    }
  },

  joinGroup() {
    this.setData({ showJoinModal: true });
  },

  closeJoinModal() {
    this.setData({ showJoinModal: false });
  },

  onJoinNicknameInput(e) {
    this.setData({ joinNickname: e.detail.value });
  },

  toggleJoinAge() {
    this.setData({ joinAgeConfirmed: !this.data.joinAgeConfirmed });
  },

  async confirmJoin() {
    const { joinNickname, joinAgeConfirmed } = this.data;

    if (!joinNickname.trim()) {
      return util.showError('请输入昵称');
    }
    if (!joinAgeConfirmed) {
      return util.showError('请确认年龄符合要求');
    }

    this.setData({ showJoinModal: false });
    util.showLoading('加入中...');

    try {
      const res = await wx.cloud.callFunction({
        name: 'joinGroup',
        data: {
          groupId: this.groupId,
          nickname: joinNickname.trim()
        }
      });

      util.hideLoading();

      if (res.result.success) {
        util.showSuccess('加入成功');
        this.loadDetail();
      } else {
        util.showError(res.result.message || '加入失败');
      }
    } catch (err) {
      util.hideLoading();
      console.error('加入队伍失败:', err);
      util.showError('加入失败，请重试');
    }
  },

  async sendMessage() {
    const content = this.data.messageInput.trim();
    if (!content) return;

    try {
      await wx.cloud.callFunction({
        name: 'getGroupDetail',
        data: {
          groupId: this.groupId,
          action: 'sendMessage',
          message: content
        }
      });
      this.setData({ messageInput: '' });
      this.loadDetail();
    } catch (err) {
      console.error('发送消息失败:', err);
      util.showError('发送失败');
    }
  },

  onMessageInput(e) {
    this.setData({ messageInput: e.detail.value });
  },

  async markPurchased() {
    const confirmed = await new Promise(resolve => {
      wx.showModal({
        title: '确认购买完成',
        content: '确认已完成 Squad Pack 购买？将通知所有队友。',
        confirmText: '确认',
        cancelText: '取消',
        success: res => resolve(res.confirm)
      });
    });

    if (!confirmed) return;

    util.showLoading('处理中...');
    try {
      const db = wx.cloud.database();
      await db.collection('groups').doc(this.groupId).update({
        data: {
          status: 'purchased',
          updatedAt: new Date()
        }
      });

      // 触发通知
      await wx.cloud.callFunction({
        name: 'onGroupFull',
        data: {
          groupId: this.groupId,
          type: 'purchased'
        }
      });

      util.hideLoading();
      util.showSuccess('已标记为已购买');
      this.loadDetail();
    } catch (err) {
      util.hideLoading();
      util.showError('操作失败');
    }
  },

  onShareAppMessage() {
    const group = this.data.group;
    return {
      title: `来加入「${group.name}」- Ikon组队省$199`,
      path: `/pages/detail/detail?id=${this.groupId}`
    };
  }
});
