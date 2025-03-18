<script setup>
import { computed } from 'vue';
import general from '@/utils/general';

const model = defineModel();

const curButton = computed(() => Object.keys(model.value.buttons.value)[model.value.c.value]);

const binds = {
  okButton: () => {
    Object.values(model.value.buttons.value)[model.value.c.value].fnc();
  },
  clockwise: () => {
    general.cycle(true, model.value);
  },
  counterClockwise: () => {
    general.cycle(false, model.value);
  }
};

defineExpose({
  binds,
  curButton
});
</script>

<template>
  <v-container id="menuScreen">
    <component
      v-for="(value, name, index) in model.buttons.value"
      @mouseenter="model.c.value = index"
      v-bind="value.props"
      :key="name"
      :name="name"
      :fnc="value.fnc"
      :c="model.c"
      :index="index"
      :is="value.component"
    />
  </v-container>
</template>

<style>
#menuScreen {
  height: 100%;
  padding: 0;
  background-color: white;
}
</style>
