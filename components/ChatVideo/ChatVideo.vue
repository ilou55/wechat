<template>
  <view class="video-box" @click="open">
    <image
      v-if="!playing"
      :src="poster"
      class="poster"
    />
    <video
      v-show="playing"
      :src="src"
      controls
      playsinline
    />
    <view v-if="!playing" class="play-btn">▶</view>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  src: String,
  poster: String
})

const playing = ref(false)

const open = () => {
  uni.navigateTo({
    url: `/pages/videoPreview/videoPreview?url=${encodeURIComponent(props.src)}`
  })
}
</script>
