const util = require('../../utils/util');

Page({
  data: {
    name: '',
    note: '',
    nickname: '',
    ageConfirmed: false,
    submitting: false
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value });
  },

  onNoteInput(e) {
    this.setData({ note: e.detail.value });
  },

  onNicknameInput(e) {
    this.setData({ nickname: e.detail.value });
  },

  toggleAgeConfirm() {
    this.setData({ ageConfirmed: !this.data.ageConfirmed });
  },

  async onSubmit() {
    const { name, note, nickname, ageConfirmed } = this.data;

    if (!name.trim()) {
      return util.showError('请输入队伍名称');
    }
    if (!nickname.trim()) {
      return util.showError('请输入昵称');
    }
    if (!ageConfirmed) {
      return util.showError('请确认年龄符合要求');
    }

    this.setData({ submitting: true });
    util.showLoading('创建中...');

    try {
      const res = await wx.cloud.callFunction({
        name: 'createGroup',
        data: {
          name: name.trim(),
          note: note.trim(),
          nickname: nickname.trim()
        }
      });

      util.hideLoading();

      if (res.result.success) {
        util.showSuccess('创建成功');
        setTimeout(() => {
          wx.redirectTo({
            url: `/pages/detail/detail?id=${res.result.groupId}`
          });
        }, 1000);
      } else {
        util.showError(res.result.message || '创建失败');
        this.setData({ submitting: false });
      }
    } catch (err) {
      util.hideLoading();
      console.error('创建队伍失败:', err);
      util.showError('创建失败，请重试');
      this.setData({ submitting: false });
    }
  }
});
