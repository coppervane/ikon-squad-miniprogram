const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  try {
    const result = await db.collection('groups')
      .where({ status: 'open' })
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();

    return { success: true, data: result.data };
  } catch (err) {
    console.error('获取队伍列表失败:', err);
    return { success: false, data: [] };
  }
};
