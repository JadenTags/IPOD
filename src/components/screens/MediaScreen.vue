<script setup>
import { computed, ref, watch } from 'vue';
import MediaButton from '../buttons/MediaButton.vue';
import config from '@/config/config';
import general from '@/utils/general';

//TODO: FIX LOADING TO MAKE IT LOOK MORE NICE
//TODO: ADD SCROLLING IF NAME TOO LONG
//TODO: FIX LITTLE GAP CLICKABLE AT BOTTOM OF SCREEN

const model = defineModel();
const emit = defineEmits(['previousScreen', 'nextScreen']);

console.log(model.value);
const list = ref(null);
const curButton = computed(() => list.value[model.value.c.value].name);
var prevTitle = null;

async function fillList() {
  if (model.value.title == prevTitle) return;

  list.value = null;
  list.value = await model.value.getter();

  await general.nextFrame();

  setTimeout(() => {
    prevTitle = model.value.title;
  }, config.TRANSITION_TIME * 1000);
}

fillList();

watch(
  () => model.value.getter,
  () => {
    model.value.getter ? fillList() : null;
  }
);

const binds = {
  okButton: () => {
    document.getElementById(`${curButton.value}Button`).click();
  },
  menuButton: () => {
    document.getElementById(model.value.title).click();
  },
  counterClockwise: () => {
    general.cycleMedia(false, list.value, model.value);
  },
  clockwise: () => {
    general.cycleMedia(true, list.value, model.value);
  }
};

function previousScreen() {
  emit('previousScreen');
}

function nextScreen(...args) {
  emit('nextScreen', ...args);
}

defineExpose({
  binds,
  curButton
});
</script>

<template>
  <v-container style="height: 100%">
    <v-btn :id="model.title" @click.stop="previousScreen" v-show="false"></v-btn>
    <MediaButton
      v-for="(media, index) in list"
      @next-screen="nextScreen"
      @mouseenter="model.c.value = index"
      :key="index"
      :data="media"
      :index="index"
      :c="model.c"
    />
  </v-container>
</template>
