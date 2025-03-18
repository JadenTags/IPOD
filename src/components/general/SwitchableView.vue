<script setup>
import { ref, shallowRef } from 'vue';
import { useStateStore } from '@/stores/state';
import Controls from '@/components/one-time/iPodControls.vue';
import Toolbar from '@/components/one-time/iPodToolbar.vue';
import general from '@/utils/general';
import config from '@/config/config';

const emit = defineEmits(['back']);
const view1Component = defineModel('view1Component');
const view1Props = defineModel('view1Props');

const stateStore = useStateStore();

const view1 = {
  name: 'view1',
  ref: ref(null),
  component: view1Component,
  props: view1Props
};
const view2 = {
  name: 'view2',
  ref: ref(null),
  component: shallowRef(null),
  props: shallowRef(null)
};

const curView = shallowRef(view1);
var viewHistory = [];

async function nextView(component, title, newProps = null) {
  if (stateStore.inAnimation) return;
  stateStore.inAnimation = true;

  if (newProps && newProps.c) {
    newProps.c.value = stateStore.cVals[curView.value.ref.value.curButton] || newProps.c.value;
  }

  if (curView.value.name != 'view1') {
    [view1.component.value, view1.props.value] = [view2.component.value, view2.props.value];
    document.body.style.setProperty('--transition-time', `0s`);
    curView.value = view1;

    await general.nextFrame();

    // if (view1.props.value.c) view1.props.value.c.value = view2.props.value.c.value;
    document.body.style.setProperty('--transition-time', `${config.TRANSITION_TIME}s`);
  }

  viewHistory.push([
    view1.component.value,
    view1.props.value,
    Toolbar.data().title.value,
    { ...Controls.data().controls.value }
  ]);
  [view2.component.value, view2.props.value] = [component, newProps];
  if (newProps) view2.props.value.title = title;

  await general.nextFrame();

  curView.value = view2;

  setTimeout(
    () => {
      Toolbar.data().title.value = title;
      Controls.methods.bind(view2.ref.value.binds);
    },
    (config.TRANSITION_TIME / 3) * 1000
  );

  general.endAnimation();
}
async function prevView() {
  if (stateStore.inAnimation) return;
  if (viewHistory.length == 0) {
    emit('back');
    return;
  }

  stateStore.inAnimation = true;

  if (curView.value.props.value && curView.value.props.value.c) {
    var temp = curView.value.props.value.c.value;
  }

  if (curView.value.name != 'view2') {
    [view2.component.value, view2.props.value] = [view1.component.value, view1.props.value];
    document.body.style.setProperty('--transition-time', `0s`);
    curView.value = view2;

    await general.nextFrame();

    // if (view2.props.value.c) view2.props.value.c.value = view1.props.value.c.value;
    document.body.style.setProperty('--transition-time', `${config.TRANSITION_TIME}s`);
  }

  [
    view1.component.value,
    view1.props.value,
    Toolbar.data().title.value,
    Controls.data().controls.value
  ] = viewHistory.pop();
  curView.value = view1;

  if (temp) {
    stateStore.cVals[curView.value.ref.value.curButton] = temp;
  }

  general.endAnimation();
}

defineExpose({
  curView,
  nextView,
  prevView
});
</script>

<template>
  <v-container>
    <Toolbar></Toolbar>

    <v-container id="menuContainer">
      <Transition name="display1" class="transition">
        <Component
          v-show="curView.name == 'view1'"
          style="overflow: scroll"
          class="switchableScreen"
          :ref="view1.ref"
          @next-screen="nextView"
          @previous-screen="prevView"
          v-model="view1.props.value"
          :is="view1.component.value"
        />
      </Transition>
      <Transition name="display2" class="transition">
        <Component
          v-show="curView.name == 'view2'"
          style="overflow: scroll"
          class="switchableScreen"
          :ref="view2.ref"
          @next-screen="nextView"
          @previous-screen="prevView"
          v-model="view2.props.value"
          :is="view2.component.value"
        />
      </Transition>
    </v-container>
  </v-container>
</template>

<style>
.switchableScreen {
  height: 92% !important;
  width: 100% !important;
}

#menuScreen {
  height: 100%;
  padding: 0;
  background-color: white;
}

#menuContainer {
  padding: 0;
  height: 92%;
}
</style>
