<template>
    <view class="uploader">
        <view class="list">
            <view v-for="(item, index) in files" :key="index" class="item">
                <image v-if="item.type === 'image'" :src="item.url" mode="aspectFill" />
                <video v-else :src="item.url" controls />

                <!-- 上传状态提示 -->
                <view v-if="item.status === 'uploading'" class="status">上传中…</view>
                <view v-else-if="item.status === 'fail'" class="status fail">上传失败</view>

                <view class="remove" @click="remove(index)">×</view>
            </view>

            <view v-if="files.length < max" class="add" @click="choose">
                <text>+</text>
            </view>
        </view>
    </view>
</template>

<script setup>

import { computed } from 'vue'
import { uploadFile } from "@/api/upload"

/* props */
const props = defineProps({
    max: { type: Number, default: 9 },
    modelValue: { type: Array, default: () => [] } // 外部传入 files
})

/* emits */
const emit = defineEmits(['update:modelValue', 'change'])

/* 使用 computed 做双向绑定 */
const files = computed({
    get: () => props.modelValue,
    set: (val) => {
        emit('update:modelValue', val)
        emit('change', val)
    }
})

/* 选择文件并上传 */
const choose = () => {
    const remain = props.max - files.value.length
    if (remain <= 0) return

    uni.chooseMedia({
        count: remain,
        mediaType: ['image'],
        success: (res) => {
            res.tempFiles.forEach((f) => {
                const fileObj = {
                    url: f.tempFilePath,
                    type: f.fileType,
                    status: 'uploading',
                    serverUrl: ''
                }

                files.value = [...files.value, fileObj]

                // 上传
                uploadFile(f.tempFilePath)
                    .then((serverUrl) => {
                        fileObj.status = 'success'
              
                        fileObj.serverUrl = serverUrl

                        files.value = files.value.map(item =>
                            item === fileObj ? { ...fileObj } : item
                        )
                    })
                    .catch(() => {
                        fileObj.status = 'fail'
                        files.value = [...files.value]
                    })
            })
        }
    })
}

/* 删除文件 */
const remove = (i) => {
    const arr = [...files.value]
    arr.splice(i, 1)
    files.value = arr
}
</script>

<style scoped lang="scss">
.list {
    display: flex;
    flex-wrap: wrap;

    .item,
    .add {
        width: 200rpx;
        height: 200rpx;
        margin: 10rpx;
        position: relative;
    }

    image,
    video {
        width: 100%;
        height: 100%;
        border-radius: 8rpx;
    }

    .add {
        border: 2rpx solid #adabab;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 48rpx;
    }

    .remove {
        position: absolute;
        top: 0;
        right: 0;
        background: #000;
        color: #fff;
        width: 40rpx;
        height: 40rpx;
        text-align: center;
        line-height: 40rpx;
        border-radius: 0 8rpx 0 8rpx;
    }

    .status {
        position: absolute;
        bottom: 0;
        left: 0;
        width: 100%;
        height: 36rpx;
        background: rgba(0, 0, 0, 0.5);
        color: #fff;
        text-align: center;
        line-height: 36rpx;
        font-size: 24rpx;
        border-radius: 0 0 8rpx 8rpx;
    }

    .fail {
        color: red;
    }
}
</style>
