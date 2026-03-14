<template>
    <view class="city-picker-wrapper">

        <picker mode="multiSelector" :range="multiArray" :value="multiIndex" @change="bindMultiPickerChange"
            @columnchange="bindMultiPickerColumnChange">
            <!-- 显示选中的城市 -->
            <slot>
                <view class="address" v-if="selectedCity && selectedCity.city !== '全部'">
                    {{ selectedCity.city ? selectedCity.city.slice(0, 2) : '' }}
                </view>
                <view class="address" v-else>
                    <image class="address_icon" src="/static/icon/globe.png" mode="widthFix" />
                </view>
            </slot>
        </picker>

    </view>
</template>

<script setup>
import { ref, toRefs, reactive, onMounted, watch } from 'vue'
import provinceData from "@/common/province_city.json"

const cityData = ref([])// 省市数据
const multiIndex = ref([0, 0])  // picker选择索引
const selectedCity = ref("")     // 最终选中的省市
const multiArray = ref([[], []])
// props
const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    }
})
const { modelValue } = toRefs(props)

const emit = defineEmits(['update:modelValue'])

// 监听 props 更新
watch(() => modelValue, (val) => {
    selectedCity.value = val
})

// 初始化数据
onMounted(() => {
    cityData.value = provinceData
    multiArray.value[0] = cityData.value.map(item => item.name);
    multiArray.value[1] = cityData.value[0].children.length > 0 ? cityData.value[0].children : [cityData.value[0].name] // 默认第一省的城市
})

// 选择完成
const bindMultiPickerChange = (e) => {
    const [provinceIndex, cityIndex] = e.detail.value;
    const province = multiArray.value[0][provinceIndex];
    const city = multiArray.value[1][cityIndex];
    selectedCity.value = {
        province,
        city
    }
    multiIndex.value = [provinceIndex, cityIndex];
    // 通知父组件更新 v-model
    emit('update:modelValue', selectedCity.value);
}

// 列滚动时触发（更新城市列）
const bindMultiPickerColumnChange = (e) => {
    const column = e.detail.column;
    const value = e.detail.value;

    if (column === 0) { // 省变化
        multiArray.value[1] = cityData.value[value].children.length > 0 ? cityData.value[value].children : [cityData.value[value].name];
        multiIndex.value[0] = value;
        multiIndex.value[1] = 0; // 城市重置为第一个
    } else if (column === 1) {
        multiIndex.value[1] = value;
    }
}
</script>


<style scoped lang="scss">
.city-picker-wrapper {
    position: relative;

    .address_icon {
        width: 40rpx;
        height: 40rpx;
    }
}

.address {
    width: 100%;
    height: 40rpx;
    line-height: 40rpx;
    text-align: center;
    border-radius: 20rpx;
    cursor: pointer;
}

/* 弹出框内部样式 */
.picker-body {
    display: flex;

    .picker-column {
        flex: 1;
        overflow-y: auto;
    }

    .picker-column view {
        padding: 10rpx;
        text-align: center;
        cursor: pointer;
    }

    .picker-column view.active {
        background-color: #f0f0f0;
        border-radius: 5rpx;
    }
}

.picker-footer {
    position: fixed;
    bottom: 0;
    width: 100%;
    justify-content: space-around;
    padding: 10rpx 0;
    border-top: 1rpx solid #eee;

    .btn-cancel,
    .btn-confirm {
        flex: 1;
        margin: 0 10rpx;
        height: 70rpx;
        line-height: 40rpx;
        border-radius: 20rpx;
        background-color: #fff;
        text-align: center;
        justify-content: center;
        align-items: center;
    }

    .btn-confirm {
        background-color: #007aff;
        color: #fff;
    }
}
</style>
