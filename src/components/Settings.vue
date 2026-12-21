<template>
  <card-wrapper :title-rule="false" class="settings-card" title="Settings" :withBackArrow="true">
    <div class="w-full text-start">
      <accordion-single
        title="General"
        :extra-summary-classes="sectionHeaderClasses"
      >
        <div :class="optionInlineClasses">
          <label for="startingNote">Starting Note</label>
          <root-note-selector
            v-model="currentSettings.startingRootNote"
          ></root-note-selector>
        </div>
        <div :class="optionInlineClasses" class="border-b-0">
          <label for="startingScale">Starting Pattern</label>
          <pattern-selector
            v-model="currentSettings.startingPattern"
            :show-label="false"
            tooltip-alignment="right"
          ></pattern-selector>
        </div>
      </accordion-single>
      <accordion-single
        title="Display"
        :extra-summary-classes="sectionHeaderClasses"
      >
        <div :class="optionInlineClasses">
          <label for="theme">Theme</label>
          <toggle-switch
            :id="'darkToggle'"
            v-model="isDark"
            :on-off-text="['Dark', 'Light']"
          ></toggle-switch>
        </div>
        <div :class="optionInlineClasses" class="border-b-0">
          <label for="grid-type">Grid Type</label>
          <custom-radio-chips
            id="grid-type"
            :options="['Guitar tab', 'Piano roll']"
            v-model="currentSettings.gridType"
          ></custom-radio-chips>
        </div>
      </accordion-single>

      <accordion-single
        id="loopingAccordion"
        title="Looping"
        :extra-summary-classes="sectionHeaderClasses"
      >
        <div :class="optionInlineClasses">
          <label class="me-1" for="loop-gap">Loop Gap </label>
          <div class="flex items-center gap-2">
            <select
              v-model="currentSettings.loopGap"
              name="loop-gap"
              id="loop-gap"
              class="w-fit px-1 h-[42px]"
            >
              <option
                v-for="option in LoopGapOptions"
                :key="option"
                :value="option"
              >
                {{ option }}
              </option>
            </select>
            <NumberInput
              v-if="currentSettings.loopGap === 'Custom'"
              v-model="currentSettings.loopGapCustom"
              :min="1"
              :max="8"
            />
          </div>
        </div>
        <div :class="optionInlineClasses" class="border-b-0">
          <label for="auto-shuffle">Auto Shuffle </label>
          <toggle-switch
            :id="'auto-shuffle'"
            v-model="currentSettings.autoShuffle"
          ></toggle-switch>
        </div>
        <div :class="optionInlineClasses" class="border-b-0">
          <label for="auto-shuffle">Auto Increment Pitch </label>
          <toggle-switch
            :id="'auto-increment-pitch'"
            v-model="currentSettings.autoIncrementPitch"
          ></toggle-switch>
        </div>
      </accordion-single>
      <!--pitch settings-->
      <accordion-single
        id="pitchTrackingAccordion"
        title="Pitch Tracking"
        :extra-summary-classes="sectionHeaderClasses"
      >
        <div>
          <div :class="optionClasses">
            <label for="minDetectionVolume">Volume Detection</label>
            <div class="flex items-center">
              <div class="flex w-1/3 items-center gap-2">
                <input
                  type="radio"
                  v-model="currentSettings.minDetectionVolume"
                  value="sensitive"
                />
                Sensitive
              </div>
              <div class="flex w-1/3 items-center gap-2">
                <input
                  type="radio"
                  v-model="currentSettings.minDetectionVolume"
                  value="normal"
                />
                Normal
              </div>
            </div>
          </div>
          <div :class="optionClasses">
            <label>Pitch Tolerance</label>
            <div class="flex justify-between items-center mx-2">
              <div class="flex items-center gap-2">
                <input
                  type="radio"
                  v-model="currentSettings.pitchToleranceLevel"
                  value="loose"
                />
                🎵 Loose
              </div>
              <div class="flex items-center gap-2">
                <input
                  type="radio"
                  v-model="currentSettings.pitchToleranceLevel"
                  value="standard"
                />
                🎶 Standard
              </div>
              <div class="flex items-center gap-2">
                <input
                  type="radio"
                  v-model="currentSettings.pitchToleranceLevel"
                  value="precise"
                />
                🎼 Precise
              </div>
            </div>
          </div>
          <div :class="optionInlineClasses" class="border-b-0">
            <label for="auto-shuffle">Auto Stop Pitch Tracking </label>
            <toggle-switch
              :id="'auto-stop-pitch-tracking'"
              v-model="currentSettings.autoStopPitchTracking"
            ></toggle-switch>
          </div>
        </div>
      </accordion-single>
      <accordion-single
        id="sotdDifficultyAccordion"
        title="Scale of the Day"
        :extra-summary-classes="sectionHeaderClasses"
      >
      <div class="p-4">
        <h4 class="font-semibold mb-4">Difficulty:</h4>
        <div class="grid gap-3" v-for="diff, index in sotdDifficultyOptions">
          <span class="flex gap-4">
            <input :id="diff"  type="radio" :value="diff" v-model="sotdDifficulty">
            <label :for="diff">{{ diff }}</label>
          </span>
        </div>
      </div>



      </accordion-single>
    </div>
    <submit-button
      v-if="currentLoggedInUser?.hasPremiumAccess"
      class="mt-4"
      @click="saveSettings"
      :isSubmitting="isSaving"
      >{{ getButtonText() }}
    </submit-button>
  </card-wrapper>
</template>

<script setup lang="ts">
import { LoopGapOption } from "@scalemaestro/shared-types";
import axios from "axios";
import { onMounted, ref } from "vue";
import { currentLoggedInUser, currentSettings, isDark, sotdDifficulty } from "../GlobalState";
import PatternSelector from "./PatternSelector.vue";
import AccordionSingle from "./reuseable/AccordionSingle.vue";
import CardWrapper from "./reuseable/CardWrapper.vue";
import CustomRadioChips from "./reuseable/CustomRadioChips.vue";
import NumberInput from "./reuseable/NumberInput.vue";
import SubmitButton from "./reuseable/SubmitButton.vue";
import ToggleSwitch from "./reuseable/ToggleSwitch.vue";
import RootNoteSelector from "./RootNoteSelector.vue";

const isSaving = ref(false);
const successfullySaved = ref(false);
const sectionHeaderClasses: string = `bg-custom-gradient shadow-indigo-400 rounded mb-1`;
const optionInlineClasses: string =
  "flex flex-wrap items-center justify-between py-3 px-2 border-b option";
const optionClasses: string = "grid gap-2 p-3 border-b option";
const LoopGapOptions: LoopGapOption[] = ["Auto", "None", "Custom"];
const sotdDifficultyOptions: ("Beginner" | "Intermediate" | "Advanced" | "Maestro")[] = ["Beginner", "Intermediate", "Advanced", "Maestro"];

// const pitchTrackingAccordion = ref<InstanceType<typeof AccordionSingle> | null>(
//   null
// );

onMounted(() => {
  const queryParams = new URLSearchParams(window.location.search);

  switch (queryParams.get("section")) {
    case "looping":
      const loopingAccordion = document.getElementById("loopingAccordion");
      if (loopingAccordion) {
        (loopingAccordion as HTMLDetailsElement).open = true;
      }
      break;
    case "pitch-tracking":
      const pitchTrackingAccordion = document.getElementById(
        "pitchTrackingAccordion"
      );
      if (pitchTrackingAccordion) {
        (pitchTrackingAccordion as HTMLDetailsElement).open = true;
      }
      break;
    case "sotd-difficulty":
      const sotdDifficultyAccordion = document.getElementById(
        "sotdDifficultyAccordion"
      );
      if (sotdDifficultyAccordion) {
        (sotdDifficultyAccordion as HTMLDetailsElement).open = true;
      }
      break;
  }
});

function getButtonText() {
  return successfullySaved.value ? "Settings Saved!" : "Save Settings";
}

async function saveSettings() {
  isSaving.value = true;
  try {
    const response = await axios.post("/api/settings", {
      settings: currentSettings.value,
    });

    if (response.data.settings) {
      currentLoggedInUser.value!.settings = response.data.settings;
    }
    isSaving.value = false;
    successfullySaved.value = true;
    setTimeout(() => {
      successfullySaved.value = false;
    }, 3000);
  } catch (error: any) {
    isSaving.value = false;
    alert(
      "Error saving settings: " +
        (error.response?.data?.message || error.message || error)
    );
  }
}
</script>

<style>
label {
  padding-top: 0;
}

input {
  height: 1.5rem;
}

hr {
  margin-block: 0.75rem;
}

@media (prefers-color-scheme: dark) {
  hr {
    border-color: rgba(255, 255, 255, 0.2);
  }
}

.dark .settings-card .option {
  border-color: dimgray !important;
}
</style>
