const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const { name, note, nickname } = event;

  if (!name || !nickname) {
    return { success: false, message: '缺少必要参数' };
  }

  try {
    const now = new Date();
    const result = await db.collection('groups').add({
      data: {
        name,
        note: note || '',
        creator: OPENID,
        status: 'open',
        members: [{
          openId: OPENID,
          nickname,
          avatarUrl: '',
          joinedAt: now
        }],
        messages: [],
        createdAt: now,
        updatedAt: now
      }
    });

    return { success: true, groupId: result._id };
  } catch (err) {
    console.error('创建队伍失败:', err);
    return { success: false, message: '创建失败' };
  }
};
