<!-- src/Layout.vue -->
<template>
  <div class="layout">
    <Header />
    <div class="layout-content">
      <Sidebar />
      <div class="content">
        <div class="content__inner">
          <router-view />
        </div>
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
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background-color: #f8fafc;
  padding: 1rem;
  box-sizing: border-box;
}

/* 让子页面（如 CommonPages）能通过 flex:1 撑满可视高度 */
.content__inner {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: auto;
}
</style>
