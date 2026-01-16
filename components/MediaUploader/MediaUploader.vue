<template>
    <view class="uploader">
        <view class="list">
            <view v-for="(item, index) in files" :key="index" class="item">
                <image v-if="item.type === 'image'" :src="item.url" mode="aspectFill" />
                <video v-else :src="item.url" controls />
                <view class="remove" @click="remove(index)">×</view>
            </view>
            <view v-if="files.length < max" class="add" @click="choose">
                <text>+</text>
            </view>

        </view>
    </view>
</template>

<script setup>
import { ref } from 'vue'

/* props */
const props = defineProps({
    max: {
        type: Number,
        default: 9
    }
})

/* emits */
const emit = defineEmits(['change'])

/* data */
const files = ref([])

/* methods */
const choose = () => {
    const remain = props.max - files.value.length
    if (remain <= 0) return

    uni.chooseMedia({
        count: remain,
        mediaType: ['image'],
        success: res => {
            res.tempFiles.forEach(f => {
                files.value.push({
                    url: f.tempFilePath,
                    type: f.fileType
                })
            })
            emit('change', files.value)
        }
    })
}

const remove = (i) => {
    files.value.splice(i, 1)
    emit('change', files.value)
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
        position: relative
    }

    image,
    video {
        width: 100%;
        height: 100%;
        border-radius: 8rpx
    }

    .add {
        border: 2rpx solid #ADABAB;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 48rpx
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
        border-radius: 0 8rpx 0 8rpx
    }
}
</style>
