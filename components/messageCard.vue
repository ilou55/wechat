<template>
    <div class="card">
        <!-- 头部 -->
        <div class="header">
            <img class="avatar" mode="aspectFill" :src="avatar || 'https://qishunyi.com/upload/image/myluck.png'" />

            <div class="info">
                <div class="name">{{ name }}</div>
                <div class="meta">
                    <span>{{ time }}</span>
                    <span class="dot">·</span>
                    <span>{{ location?.join('/') || "全部" }}</span>
                </div>
            </div>
        </div>

        <!-- 内容 -->
        <!-- <div class="content">
            {{ content }}
        </div> -->
        <!-- 高亮 -->
        <div class="title" v-if="title">
            <rich-text :nodes="highlightTitle"></rich-text>
        </div>
        <rich-text class="content" :nodes="highlightContent"></rich-text>

        <!-- 图片 -->
        <div v-if="images.length" class="media-group grid-3x2">
            <div class="media-item" v-for="(img, index) in images" :key="index">
                <img :src="img.url" mode="aspectFill" class="msg-img" @click.stop="previewImage(images, index)" />
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from "vue"
const props = defineProps({
    avatar: {
        type: String,
    },
    name: String,
    time: String,
    location: {
        type: Array,
        default: () => ["全部"]
    },
    title: {
        type: String,
        default: ""
    },
    keyword: {
        type: String,
        default: ""
    },
    content: String,
    images: {
        type: Array,
        default: () => []
    }
})

/* 图片预览 */
const previewImage = (list, index) => {
    // console.log()
    const imgs = list
        .filter(i => i.type === 'image')
        .map(i => i.url)

    // 当前点击的是第几个图片
    const current = imgs.indexOf(list[index])

    uni.previewImage({
        urls: imgs,
        current: imgs[current]
    })
}

const escapeReg = (str) => {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const highlightText = (text) => {
    if (!text) return ""

    if (!props.keyword || !props.keyword.trim()) {
        return text
    }

    const keywords = Array.isArray(props.keyword)
        ? props.keyword
        : [props.keyword]

    keywords.forEach(k => {
        if (!k) return
        const reg = new RegExp(`(${escapeReg(k)})`, "gi")
        text = text.replace(reg, `<span class="highlight">$1</span>`)
    })

    return text
}
const highlightContent = computed(() => {
    return highlightText(props.content)
})

const highlightTitle = computed(() => {
    return highlightText(props.title)
})
</script>

<style scoped lang="scss">
.card {
    width: 90%;
    background: white;
    border-radius: 12px;
    padding: 16px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    margin: 20px auto;
}

/* 头部 */
.header {
    display: flex;
    gap: 10px;
    align-items: center;
}

.avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
}

.info {
    flex: 1;
}

.name {
    font-weight: bold;
}

.meta {
    font-size: 12px;
    color: #888;
}

.dot {
    margin: 0 4px;
}

/* 内容 */
.content {
    margin-top: 10px;
    font-size: 14px;
    line-height: 1.6;
}

.title {
    margin-top: 6px;
    font-size: 15px;
    font-weight: 500;
}

:deep(.highlight) {
    color: #ff4d4f;
    font-weight: bold;
}

/* 图片 */
.media-group {
    display: flex;
    flex-wrap: wrap;
    margin-top: 10rpx;
    margin: 0 auto;

    .media-item {
        width: 30%;
        margin: 1%;

        .msg-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            width: 100%;
            height: 200rpx;
            border-radius: 8rpx;
        }
    }
}
</style>