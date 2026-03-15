export function formatTime(timeStr) {

    const now = Date.now()
    const time = new Date(timeStr).getTime()

    const diff = (now - time) / 1000

    if (diff < 60) {
        return "刚刚"
    }

    if (diff < 3600) {
        return Math.floor(diff / 60) + "分钟前"
    }

    if (diff < 86400) {
        return Math.floor(diff / 3600) + "小时前"
    }

    if (diff < 172800) {
        return "昨天"
    }

    const date = new Date(timeStr)

    return `${date.getMonth() + 1}月${date.getDate()}日`
}