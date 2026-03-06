const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const { groupId, action, message } = event;

  if (!groupId) {
    return { success: false, message: '缺少队伍ID' };
  }

  try {
    // 处理发送消息
    if (action === 'sendMessage' && message) {
      // 查找用户在队伍中的昵称
      const groupRes = await db.collection('groups').doc(groupId).get();
      const member = groupRes.data.members.find(m => m.openId === OPENID);
      if (!member) {
        return { success: false, message: '你不是队伍成员' };
      }

      await db.collection('groups').doc(groupId).update({
        data: {
          messages: _.push({
            each: [{
              openId: OPENID,
              nickname: member.nickname,
              content: message,
              time: new Date()
            }],
            slice: -50
          }),
          updatedAt: new Date()
        }
      });

      return { success: true };
    }

    // 获取队伍详情
    const result = await db.collection('groups').doc(groupId).get();
    return { success: true, data: result.data, openId: OPENID };
  } catch (err) {
    console.error('获取队伍详情失败:', err);
    return { success: false, message: '队伍不存在' };
  }
};
