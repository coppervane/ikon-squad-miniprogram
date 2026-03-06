/**
 * 格式化时间
 */
function formatTime(date) {
  if (!date) return '';
  if (typeof date === 'string' || typeof date === 'number') {
    date = new Date(date);
  }
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hour = date.getHours().toString().padStart(2, '0');
  const minute = date.getMinutes().toString().padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
}

/**
 * 获取状态文本
 */
function getStatusText(status) {
  const map = {
    open: '招募中',
    full: '已满员',
    purchased: '已购买'
  };
  return map[status] || status;
}

/**
 * 显示加载提示
 */
function showLoading(title = '加载中...') {
  wx.showLoading({ title, mask: true });
}

function hideLoading() {
  wx.hideLoading();
}

function showError(msg) {
  wx.showToast({ title: msg, icon: 'none', duration: 2000 });
}

function showSuccess(msg) {
  wx.showToast({ title: msg, icon: 'success', duration: 1500 });
}

module.exports = {
  formatTime,
  getStatusText,
  showLoading,
  hideLoading,
  showError,
  showSuccess
};
