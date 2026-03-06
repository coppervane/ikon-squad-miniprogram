const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();

  try {
    const result = await db.collection('groups')
      .where({
        'members.openId': OPENID
      })
      .orderBy('updatedAt', 'desc')
      .limit(50)
      .get();

    return { success: true, data: result.data, openId: OPENID };
  } catch (err) {
    console.error('获取我的队伍失败:', err);
    return { success: false, data: [] };
  }
};
