<script setup>
import { onMounted, ref, shallowRef } from 'vue';
import { useAuthStore } from '@/stores/auth';
import Controls from '@/components/one-time/iPodControls.vue';
import Toolbar from '@/components/one-time/iPodToolbar.vue';
import GeneralMenu from '@/components/menus/GeneralMenu.vue';
import NormalButton from '@/components/buttons/NormalButton.vue';
import config from '@/config/config';

const authStore = useAuthStore();
const loginScreen = ref(null);
const buttons = shallowRef({
  Login: {
    component: NormalButton,
    fnc: async () => {
      if (authStore.access_token) {
        document.getElementById('main').style.webkitAppRegion = 'no-drag';
        window.location.href = `http://localhost:${config.BACKEND_PORT}/login`;
      } else {
        window.location.href = `${config.FRONTEND_URL}/home`;
      }
    }
  }
});

const props = {
  buttons,
  c: ref(0)
};

onMounted(() => {
  Controls.methods.bind(loginScreen.value.binds);
});
</script>

<template>
  <v-container>
    <v-row>
      <v-col cols="6">
        <Toolbar></Toolbar>
        <GeneralMenu ref="loginScreen" v-model="props" />
      </v-col>

      <v-col cols="6">
        <img class="screensaver" src="@/assets/screensaver.jpg" />
      </v-col>
    </v-row>
  </v-container>
</template>

<style>
.v-row {
  margin: 0;
  height: 100%;
}

.v-col {
  padding: 0;
  height: 100%;
}
</style>
