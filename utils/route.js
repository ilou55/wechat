
/**
 * 统一跳转核心方法
 */
const jump = (type, url, options = {}) => {

    if (!url) {
        console.warn('[router] url 不能为空')
        return Promise.reject('url empty')
    }

    return new Promise((resolve, reject) => {
        uni[type]({
            url,
            success: resolve,
            fail: reject
        })
    })
}

/**
 * navigateTo
 */
export const navigateTo = (url, options) => {
    return jump('navigateTo', url, options)
}

/**
 * redirectTo
 */
export const redirectTo = (url, options) => {
    return jump('redirectTo', url, options)
}

/**
 * reLaunch
 */
export const reLaunch = (url, options) => {
    return jump('reLaunch', url, options)
}

/**
 * switchTab（tabbar 不支持参数）
 */
export const switchTab = (url, options = {}) => {
    if (!url) return Promise.reject('url empty')

    return new Promise((resolve, reject) => {
        uni.switchTab({
            url,
            success: resolve,
            fail: reject
        })
    })
}

/**
 * 返回
 */
export const navigateBack = (delta = 1) => {
    uni.navigateBack({ delta })
}
