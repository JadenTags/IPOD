<script setup>
import { computed, toRefs, ref } from 'vue';
import { useSpotifyStore } from '@/stores/spotify';
import Toolbar from '../one-time/iPodToolbar.vue';
import MediaScreen from '../screens/MediaScreen.vue';
import NowPlayingScreen from '../screens/NowPlayingScreen.vue';

const props = defineProps({
  data: Object,
  index: Number,
  c: Object
});
const { data, index } = toRefs(props);
const emit = defineEmits(['nextScreen']);

const spotifyStore = useSpotifyStore();
const newProps = computed(() => {
  let type = data.value.type;

  if (type == 'playlist') {
    return {
      name: data.value.name,
      owner: data.value.owner.display_name,
      fnc: () => {
        emit('nextScreen', MediaScreen, data.value.name, {
          getter: async () => {
            return (await spotifyStore.getPlaylist(data.value.id)).tracks.items.map(
              (item) => item.track
            );
          },
          c: ref(0)
        });
      },
      img: data.value.images[0].url
    };
  } else if (type == 'track') {
    return {
      name: data.value.name,
      owner: data.value.artists[0].name,
      fnc: async () => {
        await spotifyStore.playNext(data.value.uri);
        emit('nextScreen', NowPlayingScreen, 'Now Playing');
      },
      img: data.value.album.images[0].url
    };
  } else {
    return {
      name: null,
      owner: null,
      fnc: null,
      img: null
    };
  }
});
</script>

<template>
  <v-btn
    class="playlistButton rounded-0"
    :class="{ highlightedButton: props.c.value == index }"
    @click="newProps.fnc"
    :ripple="false"
    :id="newProps.name + 'Button'"
    block
  >
    <img :src="newProps.img" class="playlistImage" />
    <p class="playlistText">{{ newProps.name }}</p>
    <p v-if="newProps.owner" class="playlistOwnerText">{{ newProps.owner }}</p>
    <img
      v-if="props.c.value == props.index"
      src="@/assets/selectedIcon.png"
      class="playlistMarker"
    />
  </v-btn>
</template>

<style>
.playlistButton {
  padding: 0 !important;
  height: 20.5% !important;
  align-items: center;
  justify-content: center;
}

.playlistButton span {
  height: 100%;
  width: 100%;
}

.playlistImage {
  position: absolute;
  left: 0;
  height: 100%;
  aspect-ratio: 1;
}

.playlistText {
  position: absolute;
  margin-top: -3%;
  left: 18%;
  display: inline-block;
  font-family: HelveticaNeueBold;
  text-transform: none;
  font-size: min(3vw, 2vh);
  letter-spacing: 0;
}

.playlistOwnerText {
  position: absolute;
  margin-top: 4%;
  left: 18%;
  display: inline-block;
  font-family: HelveticaNeueMedium;
  text-transform: none;
  font-size: min(2vw, 1.5vh);
  letter-spacing: 0;
  /* color: rgb(78, 78, 78); */
}

.playlistMarker {
  position: absolute;
  right: 0;
  height: 80%;
}
</style>
