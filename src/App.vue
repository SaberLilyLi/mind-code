<template>
  <div class="app">
    <!-- 只保留 router-view，不再硬编码 Header/Sidebar -->
    <router-view />
  </div>
</template>

<script setup>
// 无需任何组件导入
</script>

<style scoped>
.app {
  height: 100vh;
  overflow: hidden;
}
</style>
