<template>
  <div
    class="grid-rows-2 w-full bg-gradient-to-br from-sky-300 to-indigo-400 dark:from-sky-600 dark:to-indigo-700 p-2 rounded-md border-2 border-indigo-900 shadow-lg"
  >
    <div class="flex max-md:flex-wrap w-full gap-2 m-auto">
      <div class="flex items-center gap-2 lg:w-1/2 w-full">
        <div class="flex flex-col w-fit h-full justify-end items-start">
          <div class="flex gap-1">
            <label for="note">Root Note</label
            ><!--info icon with tooltip-->
            <info-tooltip>
              Click the arrows to transpose the scale up or down by a semitone.
              Shift-click to transpose by an octave. (Press and hold on mobile).
              You can configure this to auto increment in
              <a href="/settings?section=looping">Settings</a>.
            </info-tooltip>
          </div>
          <quick-transpose
            class="max-sm:w-[160px]"
            v-show="!props.workoutMode"
            :availableRootNotes="availableRootNotes"
          >
            <root-note-selector
              class="w-20 pe-0"
              ref="rootNoteSelector"
              v-model="scaleConfig.selectedNote"
            ></root-note-selector>
          </quick-transpose>
        </div>
        <div
          class="flex flex-col size-full items-start justify-end md:min-w-[175px] min-w-none"
        >
          <!--pattern selector-->
          <pattern-selector
            v-model="scaleConfig.selectedPattern"
            tooltip-alignment="center"
          ></pattern-selector>
        </div>
      </div>
      <!--note order-->
      <div class="flex flex-col justify-end lg:w-1/2 w-full">
        <!-- <div class="font-medium flex justify-between items-end pb-2">
          Note Order
        </div> -->
        <tabs
          ref="tabs"
          active-color="indigo"
          :tabs="['pitch-tracking', 'note-order']"
        >
          <div
            :class="{ hidden: tabs?.currentTab !== 'pitch-tracking' }"
            id="pitch-tracking-template"
            class="lg:h-[42px] h-10"
          ></div>
          <template #note-order>
            <div
              class="flex w-full justify-between items-center gap-2 lg:h-[42px] h-10"
            >
              <div class="flex gap-2">
                <button
                  @click="scaleConfig.noteOrder = reverse(scaleToDisplay)"
                >
                  <font-awesome-icon
                    size="lg"
                    :icon="faRightLeft"
                  ></font-awesome-icon>
                </button>
                <button
                  @click="scaleConfig.noteOrder = shuffle(scaleToDisplay)"
                >
                  <font-awesome-icon
                    size="lg"
                    :icon="faShuffle"
                  ></font-awesome-icon>
                </button>
                <button
                  class="inverted-btn"
                  @click="scaleConfig.noteOrder = null"
                >
                  <font-awesome-icon
                    size="lg"
                    :icon="faRotateRight"
                  ></font-awesome-icon>
                </button>
                <div
                  role="button"
                  @click="dragNotesEnabled = !dragNotesEnabled"
                  class="lg:h-[42px] w-14 dark:text-black size-10 border border-black rounded-lg center-xy"
                  :class="{ 'bg-emerald-300' : dragNotesEnabled, 'bg-gray-50/70' : !dragNotesEnabled }"
                >
                  <font-awesome-icon
                    :icon="faArrowsUpDownLeftRight"
                    size="sm"
                    class="relative bottom-1"
                  ></font-awesome-icon>
                  <font-awesome-icon
                    :icon="dragNotesEnabled ? faLockOpen : faLock"
                    size="lg"
                  ></font-awesome-icon>
                </div>
              </div>
              <dropdown-button :disabled="!presets?.length" class="w-28" button-text="Presets">
                <div class="grid space-y-2 p-2 mt-2 max-h-40 overflow-auto">
                  <button
                    v-for="(preset, index) in presets"
                    :key="index"
                    class="text-nowrap"
                    @click="
                      scaleConfig.noteOrder = preset.map((value) => value - 1)
                    "
                  >
                    {{ preset.toString().replaceAll(",", " ").trim() }}
                  </button>
                </div>
              </dropdown-button>
            </div>
          </template>
        </tabs>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  faArrowsUpDownLeftRight,
  faLock,
  faLockOpen,
  faRightLeft,
  faRotateRight,
  faShuffle,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import { computed, nextTick, ref, watch } from "vue";
import useReorderNotes from "../composables/useReorderNotes";
import { currentSettings, presetNoteOrders, scaleConfig, scaleToDisplay } from "../GlobalState";
import { PresetNoteOrders } from "../types";
import PatternSelector from "./PatternSelector.vue";
import QuickTranspose from "./QuickTranspose.vue";
import DropdownButton from "./reuseable/DropdownButton.vue";
import InfoTooltip from "./reuseable/InfoTooltip.vue";
import Tabs from "./reuseable/Tabs.vue";
import RootNoteSelector from "./RootNoteSelector.vue";

const tabs = ref<InstanceType<typeof Tabs> | null>(null);
const dragNotesEnabled = ref(false);

const { shuffle, reverse } = useReorderNotes();

const rootNoteSelector = ref<InstanceType<typeof RootNoteSelector> | null>(
  null
);

const availableRootNotes = computed(() => rootNoteSelector.value?.availableRootNotes || []);

const props = defineProps<{
  workoutMode: boolean;
}>();

const btnClass = "flex grow justify-center items-center";

const presets = computed(() => {
  const presetsKey =
    `presets${scaleToDisplay.value.length.toString()}` as keyof PresetNoteOrders;
  return presetNoteOrders[presetsKey];
});

// watch(() => currentSettings.value.gridType, async (newGridType: 'Guitar tab' | 'Piano roll') => {
//   if (newGridType === "Guitar tab") {
//     await nextTick();
//     tabs.value ? tabs.value.currentTab = "note-order" : "pitch-tracking";
//   }
// }, { immediate: true });

// watch(
//   () => [workoutConfig.startNote, workoutConfig.scales, props.workoutMode],
//   () => {
//     if (props.workoutMode) {
//       scaleConfig.selectedNote = workoutConfig.startNote;
//       scaleConfig.selectedScale = workoutConfig.scales[0] as keyof Scales;
//       // store practice note order in session storage
//       sessionStorage.setItem(
//         "practiceNoteOrder",
//         JSON.stringify(scaleConfig.noteOrder)
//       );
//       scaleConfig.noteOrder = null;
//     } else {
//       scaleConfig.selectedNote = "C3";
//       scaleConfig.selectedScale = "Major (1-5)";
//       // get practice note order from session storage
//       scaleConfig.noteOrder = JSON.parse(
//         sessionStorage.getItem("practiceNoteOrder") || "null"
//       );
//     }
//   },
//   { deep: true, immediate: true }
// );

// watch(
//   () => scaleConfig.selectedScale,
//   (newScale) => {
//     nextTick(() => {
//       if (newScale.includes("Arpeggio")) {
//         textCarouselComponent.value?.setActiveItem("Arpeggios");
//       }
//     });
//   },
//   { immediate: true }
// );

// const textCarouselComponent = ref<InstanceType<typeof TextCarousel> | null>(
//   null
// );

defineExpose({
  scaleToDisplay,
  dragNotesEnabled,
  availableRootNotes,
});
</script>
