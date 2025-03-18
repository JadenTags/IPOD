<script setup>
import { computed, ref, shallowRef, watch, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useSettingsStore } from '@/stores/settings';
import { useStateStore } from '@/stores/state';
import { useSpotifyStore } from '@/stores/spotify';

import Controls from '@/components/one-time/iPodControls.vue';
import Toolbar from '@/components/one-time/iPodToolbar.vue';
import SwitchableView from '@/components/general/SwitchableView.vue';
// import SwitchableMenu from '@/components/one-time/SwitchableMenu.vue';
// import SwitchableScreen from '@/components/one-time/SwitchableScreen.vue';
import NowPlayingScreen from '@/components/screens/NowPlayingScreen.vue';
import MediaScreen from '@/components/screens/MediaScreen.vue';
import GeneralMenu from '@/components/menus/GeneralMenu.vue';
import MessageMenu from '@/components/menus/MessageMenu.vue';
import NormalButton from '@/components/buttons/NormalButton.vue';
import ToggleButton from '@/components/buttons/ToggleButton.vue';
import ConditionalButton from '@/components/buttons/ConditionalButton.vue';
import config from '@/config/config';
import general from '@/utils/general';

const authStore = useAuthStore();
const settingsStore = useSettingsStore();
const stateStore = useStateStore();
const spotifyStore = useSpotifyStore();

const buttons = {
  Music: {
    component: NormalButton,
    fnc: () => {
      switchableMenu.value.nextView(GeneralMenu, 'Music', {
        buttons: shallowRef({
          Playlists: {
            component: NormalButton,
            fnc: () => {
              toScreen(MediaScreen, 'Playlists', {
                getter: async () => {
                  return await spotifyStore.getPlaylists();
                },
                c: ref(0)
              });
            }
          },
          Artists: {
            component: NormalButton,
            fnc: () => {}
          },
          Albums: {
            component: NormalButton,
            fnc: () => {}
          },
          'Top Songs': {
            component: NormalButton,
            fnc: () => {}
          },
          Genres: {
            component: NormalButton,
            fnc: () => {}
          },
          Search: {
            component: NormalButton,
            fnc: () => {}
          }
        }),
        c: ref(0)
      });
    }
  },
  Settings: {
    component: NormalButton,
    fnc: () => {
      switchableMenu.value.nextView(GeneralMenu, 'Settings', {
        buttons: shallowRef({
          About: {
            component: NormalButton,
            fnc: () => {
              switchableMenu.value.nextView(MessageMenu, 'About', {
                message: 'iPod Spotify Controller by Jaden Tagulinao'
              });
            }
          },
          Shuffle: {
            component: ToggleButton,
            fnc: () => {
              settingsStore.connected ? settingsStore.toggleShuffle() : null;
            },
            props: {
              status: () => {
                return settingsStore.shuffleStatus;
              }
            }
          },
          Repeat: {
            component: ToggleButton,
            fnc: () => {
              settingsStore.connected ? settingsStore.cycleRepeat() : null;
            },
            props: {
              status: () => {
                return settingsStore.repeatStatus;
              }
            }
          },
          'Time Range': {
            component: ToggleButton,
            fnc: () => {
              settingsStore.connected ? settingsStore.cycleTimeRange() : null;
            },
            props: {
              status: () => {
                return settingsStore.timeRangeStatus;
              }
            }
          }
          // 'Device': {
          //   component: ToggleButton,
          //   fnc: settingsStore.cycleDevice,
          //   props: {
          //     status: () => {return settingsStore.deviceStatus}
          //   }
          // }
        }),
        c: ref(0)
      });
    }
  },
  'Now Playing': {
    component: ConditionalButton,
    fnc: () => {
      toScreen(NowPlayingScreen, 'Now Playing');
    },
    props: {
      condition: () => {
        return settingsStore.curSong;
      }
    }
  }
};

const switchableMenu = ref(null);
const menu1 = shallowRef(GeneralMenu);
const menu1Props = shallowRef({
  buttons: shallowRef(buttons),
  c: ref(0)
});

const switchableScreen = ref(null);
const screen1 = shallowRef(null);
const screen1Props = shallowRef(null);

const onMenu = ref(true);
const curView = computed(() => {
  return onMenu.value ? switchableMenu.value : switchableScreen.value;
});
const connected = computed(() => {
  return settingsStore.connected;
});
var menuHistory = [];

async function toScreen(component, title, props = null) {
  if (stateStore.inAnimation) return;
  stateStore.inAnimation = true;

  if (props && props.c) {
    props.c.value = stateStore.cVals[curView.value.curView.ref.value.curButton] || props.c.value;
  }

  menuHistory.push([Toolbar.data().title.value, { ...Controls.data().controls.value }]);
  [screen1.value, screen1Props.value] = [component, props];
  if (props) screen1Props.value.title = title;

  await general.nextFrame();

  onMenu.value = false;

  setTimeout(
    () => {
      Controls.methods.bind(switchableScreen.value.curView.ref.value.binds);
      Toolbar.data().title.value = title;
    },
    (config.TRANSITION_TIME / 3) * 1000
  );

  general.endAnimation();
}

function toMenu() {
  if (stateStore.inAnimation || menuHistory.length == 0) return;

  stateStore.inAnimation = true;

  if (curView.value.curView.props.value && curView.value.curView.props.value.c) {
    var temp = curView.value.curView.props.value.c.value;
  }

  onMenu.value = true;

  if (temp) {
    stateStore.cVals[curView.value.curView.ref.value.curButton] = temp;
  }

  setTimeout(
    () => {
      [Toolbar.data().title.value, Controls.data().controls.value] = menuHistory.pop();
    },
    (config.TRANSITION_TIME / 2) * 1000
  );

  general.endAnimation();
}

watch(connected, (newVal) => {
  if (!newVal) toMenu();
});

onMounted(() => {
  authStore.ensureTokens();
  settingsStore.syncSettings();
  document.body.style.setProperty('--transition-time', `${config.TRANSITION_TIME}s`);

  Controls.methods.bind({
    menuButton: () => {
      curView.value.prevView();
    },
    ppButton: () => {
      settingsStore.connected ? settingsStore.play() : null;
    },
    nextButton: () => {
      settingsStore.connected ? spotifyStore.skipNext() : null;
    },
    prevButton: () => {
      settingsStore.connected ? spotifyStore.skipPrevious() : null;
    },
    ...curView.value.curView.ref.value.binds
  });
});
</script>

<template>
  <v-container class="padding-0">
    <Transition name="display1" class="transition">
      <SwitchableView
        v-show="onMenu"
        ref="switchableMenu"
        v-model:view1Component="menu1"
        v-model:view1Props="menu1Props"
      />
    </Transition>
    <Transition name="display2" class="transition">
      <SwitchableView
        v-show="!onMenu"
        ref="switchableScreen"
        @back="toMenu"
        v-model:view1Component="screen1"
        v-model:view1Props="screen1Props"
      />
    </Transition>
  </v-container>
</template>
