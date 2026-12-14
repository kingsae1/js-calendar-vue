<template>
  <div class="popup">
    <h1 class="popup__title">
      Yellow Calendar
    </h1>
    <el-button type="primary" icon="el-icon-date" class="popup__action" @click="openApp">
      캘린더 열기
    </el-button>
    <el-button icon="el-icon-setting" class="popup__action" @click="openOptions">
      설정
    </el-button>
  </div>
</template>
<script>
export default {
  methods: {
    openApp() {
      // 상대 경로는 popup.html(pages/) 기준으로 해석되므로 확장 루트 기준 절대 URL을 사용
      window.chrome.tabs.create({ url: window.chrome.runtime.getURL('pages/app.html') })
      window.close()
    },
    openOptions() {
      window.chrome.runtime.openOptionsPage()
      window.close()
    },
  },
}
</script>
<style scoped>
.popup {
  width: 220px;
  padding: 16px;
  display: flex;
  flex-direction: column;
}
.popup__title {
  margin: 0 0 12px;
  font-size: 16px;
}
.popup__action {
  margin: 0 0 8px !important;
  width: 100%;
}
</style>
