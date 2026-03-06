const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const { groupId, type } = event;

  if (!groupId) {
    return { success: false, message: '缺少队伍ID' };
  }

  try {
    const groupRes = await db.collection('groups').doc(groupId).get();
    const group = groupRes.data;

    // 构造通知消息
    let noticeContent = '';
    if (type === 'full') {
      noticeContent = `队伍「${group.name}」已满5人! 可以开始购买 Ikon Squad Pack 了。请联系队长协调购买事宜。`;
    } else if (type === 'purchased') {
      noticeContent = `队伍「${group.name}」已完成购买! 请联系队长获取兑换码。`;
    }

    // 发送订阅消息给所有成员
    // 注意：需要在小程序中先引导用户订阅消息模板
    // 这里用系统消息记录到队伍中作为备选方案
    await db.collection('groups').doc(groupId).update({
      data: {
        messages: db.command.push({
          each: [{
            nickname: '系统通知',
            content: noticeContent,
            time: new Date(),
            isSystem: true
          }],
          slice: -50
        }),
        updatedAt: new Date()
      }
    });

    // 如果配置了订阅消息模板，可以在这里发送
    // 需要用户预先授权订阅
    const memberOpenIds = group.members.map(m => m.openId);
    for (const openId of memberOpenIds) {
      try {
        await cloud.openapi.subscribeMessage.send({
          touser: openId,
          templateId: 'YOUR_TEMPLATE_ID', // 需要替换为实际模板ID
          page: `/pages/detail/detail?id=${groupId}`,
          data: {
            thing1: { value: group.name },
            thing2: { value: noticeContent.substring(0, 20) }
          }
        });
      } catch (msgErr) {
        // 用户未订阅或模板未配置，忽略
        console.log(`发送订阅消息给 ${openId} 失败:`, msgErr.message);
      }
    }

    return { success: true };
  } catch (err) {
    console.error('满员通知失败:', err);
    return { success: false, message: '通知失败' };
  }
};
