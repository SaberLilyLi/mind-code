<template>
  <header class="header">
    <div class="logo">
      <span class="icon">🧠</span>
      <span>MindCore</span>
    </div>
    <div class="user-actions">
      <span class="notification-icon">🔔</span>
      <div class="user-avatar">
        <img src="https://via.placeholder.com/36" alt="User" />
      </div>
    </div>
  </header>
</template>

<script setup>
// 用户信息获取逻辑（示例）
const userName = 'John Doe'
</script>

<style scoped>
.header {
  background: #ffffff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.8rem;
  position: relative;
  z-index: 100;
}

.logo {
  font-weight: 700;
  font-size: 1.2rem;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.icon {
  font-size: 1.4rem;
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 1.2rem;
}

.notification-icon {
  position: relative;
  font-size: 1.3rem;
  color: #64748b;
  cursor: pointer;
}

.notification-icon::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 8px;
  height: 8px;
  background: #ef4444;
  border-radius: 50%;
  border: 1px solid white;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #e2e8f0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #cbd5e0;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
