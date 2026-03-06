const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const { groupId, nickname } = event;

  if (!groupId || !nickname) {
    return { success: false, message: '缺少必要参数' };
  }

  try {
    // 获取队伍信息
    const groupRes = await db.collection('groups').doc(groupId).get();
    const group = groupRes.data;

    // 验证状态
    if (group.status !== 'open') {
      return { success: false, message: '该队伍已满员或已关闭' };
    }

    if (group.members.length >= 5) {
      return { success: false, message: '队伍已满' };
    }

    // 检查是否已加入
    if (group.members.some(m => m.openId === OPENID)) {
      return { success: false, message: '你已在这个队伍中' };
    }

    const now = new Date();
    const newMember = {
      openId: OPENID,
      nickname,
      avatarUrl: '',
      joinedAt: now
    };

    const newCount = group.members.length + 1;
    const updateData = {
      members: _.push(newMember),
      updatedAt: now
    };

    // 如果加入后满员，自动更新状态
    if (newCount >= 5) {
      updateData.status = 'full';
    }

    await db.collection('groups').doc(groupId).update({
      data: updateData
    });

    // 满员时发送通知
    if (newCount >= 5) {
      try {
        // 触发满员通知云函数
        await cloud.callFunction({
          name: 'onGroupFull',
          data: { groupId, type: 'full' }
        });
      } catch (notifyErr) {
        console.error('发送满员通知失败:', notifyErr);
        // 通知失败不影响加入结果
      }
    }

    return { success: true, isFull: newCount >= 5 };
  } catch (err) {
    console.error('加入队伍失败:', err);
    return { success: false, message: '加入失败' };
  }
};
