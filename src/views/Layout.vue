<!-- src/Layout.vue -->
<template>
  <div class="layout">
    <Header />
    <div class="layout-content">
      <Sidebar />
      <div class="content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import Header from '@/menu/Header.vue'
import Sidebar from '@/menu/Sidebar.vue'
</script>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.layout-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.content {
  flex: 1;
  background-color: #f8fafc;
  padding: 1rem;
  box-sizing: border-box;
}
</style>
