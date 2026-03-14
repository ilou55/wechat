<template>
    <view class="busslist">
        <!-- 列表模式 -->
        <view v-if="modeComputed === 'list'">
            <view v-for="(item, index) in busslist" :key="index" class="busul line"
                :style="index !== 0 ? 'border-top: 1px solid #eee;' : ''" @click="handleClick(item, $event)">
                <view class="row between center">
                    <view class="row center">
                        <image class="icon" :src="item.icon" style="width: 26px; height: 26px;" />
                        <span class="label"
                            :style="{ fontSize: item.textsize + 'px', color: item.textcolor, marginLeft: '10rpx' }">
                            {{ item.title }}
                        </span>
                    </view>
                    <span class="arrow">›</span>
                </view>
            </view>
        </view>

        <!-- 九宫格模式 -->
        <view v-else-if="modeComputed === 'grid'" class="grid">
            <view v-for="(item, index) in busslist" :key="index" class="grid-item" @click="handleClick(item, $event)">
                <image class="icon" :src="item.icon" style="width: 48px; height: 48px;" />
                <span class="grid-label"
                    :style="{ fontSize: item.textsize + 'px', color: item.textcolor, marginTop: item.space + 'px' }">
                    {{ item.title }}
                </span>
            </view>
        </view>
    </view>
</template>

<script setup>
import { computed } from 'vue'
import { navigateTo } from "@/utils/route"

const { busslist, mode } = defineProps({
    busslist: { type: Array, default: () => [] },
    mode: { type: String, default: 'auto' }
})


// 判断最终模式
const modeComputed = computed(() => {
    if (mode === 'auto') {
        return busslist.length > 0 && busslist.length % 3 === 0 ? 'grid' : 'list'
    }
    return mode
})

// 点击事件
function handleClick(item, e) {
    // console.log(item)
    const url = '../subpkg_one/' + item.pageRoute + '/index'
    // console.log(url)
    navigateTo(url)
}

</script>

<style scoped>
.busslist {
    width: 82%;
    padding: 30rpx 4%;
    margin: 40rpx auto;
    margin-bottom: 0;
    border-radius: 20rpx;
    background-color: #fff;
    box-shadow: 0px 3px 5px 1px #ddd;
    -webkit-box-shadow: 0px 3px 5px 1px #ddd;
}

.busul {
    padding-bottom: 15rpx;
    padding-top: 15rpx;
}

.arrow {
    color: #ddd;
    font-size: 48rpx;
}

/* 列表模式 */
.busul.line {
    padding: 26rpx;
}


/* 九宫格 */
.grid {
    display: flex;
    flex-wrap: wrap;
    border-top: 1rpx solid #eee;
}

.grid-item {
    flex: 1 0 33.3333%;
    box-sizing: border-box;
    padding: 30rpx 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    border-right: 1rpx solid #eee;
    border-bottom: 1rpx solid #eee;
}

.grid-item:nth-child(3n) {
    border-right: none;
}

.grid-label {
    margin-top: 10rpx;
    text-align: center;
}

/* 客服 */
.icon {
    width: 52rpx;
    height: 52rpx;
    display: block;
}
</style>