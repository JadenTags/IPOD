<script setup>
const model = defineModel();

const binds = {
  okButton: () => {},
  clockwise: () => {},
  counterClockwise: () => {}
};

defineExpose({
  binds
});
</script>

<template>
  <v-container id="messageContainer">
    {{ model.message }}
  </v-container>
</template>

<style>
#messageContainer {
  background-color: white;
  font-family: HelveticaNeueBold;
  font-size: min(3vw, 2vh);
  text-align: center;
}
</style>
