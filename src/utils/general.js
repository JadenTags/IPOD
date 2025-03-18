import { nextTick } from 'vue';
import { useStateStore } from '@/stores/state';
import config from '@/config/config';

export default {
  async nextFrame() {
    await nextTick();

    return new Promise((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(resolve);
      });
    });
  },
  msToTime(s) {
    var ms = s % 1000;
    s = (s - ms) / 1000;
    var secs = s % 60;
    s = (s - secs) / 60;
    var mins = s % 60;

    if (secs < 10) secs = '0' + secs;

    return mins + ':' + secs;
  },
  cycle(up, props) {
    var len = Object.values(props.buttons.value).filter((val) => {
      return val.component.__name != 'ConditionalButton' || val.props.condition();
    }).length;

    if (up && len - 1 > props.c.value) {
      props.c.value += 1;
    } else if (!up && props.c.value > 0) {
      props.c.value -= 1;
    }
  },
  cycleMedia(up, list, model) {
    if (up && model.c.value < list.length - 1) {
      model.c.value += 1;
    } else if (!up && model.c.value > 0) {
      model.c.value -= 1;
    }

    document.getElementById(list[model.c.value].name + 'Button').scrollIntoView({
      behavior: 'auto',
      block: 'end'
    });
  },
  endAnimation() {
    setTimeout(() => {
      useStateStore().inAnimation = false;
    }, config.TRANSITION_TIME * 1000);
  }
};
