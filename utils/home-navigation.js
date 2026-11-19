function getHomeNavigationLayout(windowInfo = {}, capsule = {}) {
  const windowWidth = Number.isFinite(windowInfo.windowWidth) && windowInfo.windowWidth > 0
    ? windowInfo.windowWidth : 375
  const statusBarHeight = Number.isFinite(windowInfo.statusBarHeight) && windowInfo.statusBarHeight >= 0
    ? windowInfo.statusBarHeight : 20
  const hasCapsule = [capsule.left, capsule.top, capsule.width, capsule.height].every(Number.isFinite) &&
    capsule.left > 0 && capsule.top >= 0 && capsule.width > 0 && capsule.height > 0 &&
    capsule.left + capsule.width <= windowWidth
  const top = hasCapsule ? capsule.top : statusBarHeight + 6
  const height = hasCapsule ? capsule.height : 32
  const capsuleLeft = hasCapsule ? capsule.left : windowWidth - 96
  const rightInset = windowWidth - capsuleLeft + 8
  // Capsule coordinates are screen pixels; the page gutter is 32rpx.
  const brandWidth = capsuleLeft - 8 - windowWidth * 32 / 750

  return {
    top,
    height,
    totalHeight: top + height + Math.max(8, top - statusBarHeight),
    rightInset,
    compact: brandWidth < 200
  }
}

function readOptionalInfo(api, method) {
  try {
    return typeof api[method] === 'function' ? api[method]() : null
  } catch (_) {
    // Older clients and an initializing simulator may not supply these metrics.
    return null
  }
}

function readHomeNavigation(wxApi = {}) {
  const windowInfo = readOptionalInfo(wxApi, 'getWindowInfo') ||
    readOptionalInfo(wxApi, 'getSystemInfoSync') || {}
  const capsule = readOptionalInfo(wxApi, 'getMenuButtonBoundingClientRect') || {}
  return getHomeNavigationLayout(windowInfo, capsule)
}

module.exports = { getHomeNavigationLayout, readHomeNavigation }
