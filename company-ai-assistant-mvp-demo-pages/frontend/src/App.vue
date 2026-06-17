<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from './components/Navbar.vue'
import Footer from './components/Footer.vue'

const route = useRoute()
const isCrm = computed(() => route.meta.crm === true)
</script>

<template>
  <!-- CRM имеет свой layout: клиентский сайт-хром не показываем -->
  <Navbar v-if="!isCrm" />
  <main :class="{ 'no-pad': isCrm }">
    <router-view />
  </main>
  <Footer v-if="!isCrm" />
</template>

<style scoped>
main {
  min-height: 100vh;
  padding-top: 64px;
}
main.no-pad {
  padding-top: 0;
}
</style>
