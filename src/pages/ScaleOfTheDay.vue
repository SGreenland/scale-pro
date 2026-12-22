<template>
  <div
    id="scaleOfTheDay"
    class="xl:w-2/3 lg:w-5/6 m-auto flex flex-col gap-3 w-full max-sm:text-[0.9rem] mt-4"
  >
    <ModalWrapper
      v-if="guessResult && guessResult !== 'Incorrect' && !modalDismissed"
      @close="modalDismissed = true"
    >
      <h2 class="font-semibold text-lg mb-3">
        <span v-if="guessResult === 'Correct'">🎉</span>{{ guessResult }}!
      </h2>
      <p v-if="guessResult === 'Correct'" class="text-center mb-2">
        {{ attemptsToSuccessMessageMap }}
      </p>
      <div
        class="d-grid place-items-center bg-green-300 p-1 rounded-lg w-fit m-auto dark:text-black"
      >
        {{ scaleOfTheDayNiceName }}
      </div>
    </ModalWrapper>
    <ModalWrapper v-if="showHelpModal" @close="showHelpModal = false">
      <div class="px-2 pb-1 text-left">
        <h2 class="text-xl font-semibold text-center mb-4">How to play</h2>
        <p class="mb-4">
          Listen to the scale, then choose the root note and pattern you think
          it is. You have six attempts (default settings) to find the exact scale or arpeggio.
          Green means correct, amber means close, and red means incorrect.
        </p>
        <p class="mb-4">Difficulty can be adjusted in <router-link to="/settings?section=sotd-difficulty" class="underline">settings</router-link>. This affects the speed of playback and number of guesses allowed.</p>
        <p class="mb-4"><span class="italic font-semibold">Tip: </span>You can click the root note of previous guess to hear them. Clicking 'Hint' will reveal the intervals on the piano roll. You can click the individual notes to hear them.</p>
        <h3 class="font-semibold mb-2 border-b">Color key</h3>
        <div class="grid gap-2">
          <div class="grid grid-cols-[1fr_2fr]">
            <span
              class="w-20 center-xy p-1 rounded-lg bg-green-300 dark:text-black max-h-min"
              >Green</span
            >
            <span>The root note or pattern is correct.</span>
          </div>
          <div class="grid grid-cols-[1fr_2fr]">
            <span
              class="w-20 center-xy p-1 rounded-lg bg-amber-300 dark:text-black max-h-min"
              >Amber</span
            >
            <span>The root note is correct, but the octave is wrong.</span>
          </div>
          <div class="grid grid-cols-[1fr_2fr]">
            <span
              class="w-20 center-xy p-1 rounded-lg bg-red-300 dark:text-black max-h-min"
              >Red</span
            >
            <span>The root note or pattern is incorrect.</span>
          </div>
        </div>
      </div>
    </ModalWrapper>
    <div class="flex items-center justify-center relative">
      <h1 class="text-xl">Scale of the Day</h1>
    </div>
    <div class="flex flex-col gap-2">
      <div class="flex gap-2">
        <root-note-selector
          class="w-max"
          v-model="rootNoteGuess"
          placeholder="Select note"
        />
        <select class="grow" v-model="selectedPatternId">
          <option disabled :value="null">Select pattern</option>
          <option
            v-for="pattern in allAvailablePatterns"
            :key="pattern.id"
            :value="pattern.id"
          >
            {{ pattern.name }}
          </option>
        </select>
      </div>
      <div class="flex items-center justify-end gap-2 pb-2 border-b">
        <router-link class="max-sm:me-auto" to="/settings?section=sotd-difficulty">
          <font-awesome-icon :icon="faCog" size="lg" />
        </router-link>
        <button
          type="button"
          aria-label="Open Scale of the Day help"
          title="How to play"
          @click="showHelpModal = true"
        >
          How to play
          <font-awesome-icon :icon="faCircleQuestion" size="lg" />
        </button>
        <button
          type="button"
          class="inverted-btn"
          @click="showHint = true"
          :disabled="showHint"
        >
          Hint
        </button>
        <button
          type="button"
          class="shadow-md lg:w-48"
          @click="guessScale"
          :disabled="cannotSubmit"
        >
          Submit guess
        </button>
      </div>
    </div>
    <div
      v-for="(guess, index) in guesses"
      :key="index"
      class="grid gap-1 grid-cols-[1fr_2fr] lg:w-1/3 w-1/2 m-auto justify-center dark:text-black"
    >
      <span
        class="p-1 rounded-lg truncate cursor-pointer"
        role="button"
        tabindex="0"
        :title="`Play ${guess.rootGuess}`"
        @click="playRootGuess(guess.rootGuess, index)"
        @keydown.enter="playRootGuess(guess.rootGuess, index)"
        @keydown.space.prevent="playRootGuess(guess.rootGuess, index)"
        :class="{
          'bg-red-300': rootGuessIsWrong(guess.rootGuess),
          'bg-amber-300': rootGuessIsCorrectNoteButWrongOctave(guess.rootGuess),
          'bg-green-300': guess.rootGuess === scaleConfig.selectedNote,
          'reveal-from-left': index === revealedGuessIndex,
        }"
      >
        <span
          class="inline-block"
          :class="{ bounce: bouncingGuessIndex === index }"
        >
          {{ guess.rootGuess }}
        </span>
      </span>
      <span
        class="p-1 rounded-lg truncate"
        :class="{
          'bg-red-300': guess.scaleGuess !== scaleConfig.selectedPattern.name,
          'bg-green-300': guess.scaleGuess === scaleConfig.selectedPattern.name,
          'reveal-from-right': index === revealedGuessIndex,
        }"
        >{{ guess.scaleGuess }}</span
      >
    </div>
    <p>
      {{
        !userAttemptCount
          ? `You have ${maxAttempts} attempts to guess the Scale or Arpeggio - Hit play to listen!`
          : `You have ${maxAttempts - userAttemptCount} attempt(s) left!`
      }}
    </p>
    <audio-controls
      style="max-width: 220px"
      :audioIsPlaying="scaleComponent?.audioIsPlaying || false"
      mode="practice"
      :disabled="scaleIsLoading"
      @toggleAudio="scaleComponent?.toggleAudio"
    >
    </audio-controls>
    <Scale
      ref="scaleComponent"
      :drag-notes-enabled="false"
      :available-root-notes="notes"
      :hide-pattern="shouldHidePattern"
      :hide-note-names="shouldHideNoteNames"
    />
  </div>
</template>

<script setup lang="ts">
import { notes } from "../NotesAndScales";
import Scale from "../components/Scale.vue";
import RootNoteSelector from "../components/RootNoteSelector.vue";
import {  ref, computed, watch, onMounted, nextTick } from "vue";
import axios from "axios";
import { scaleConfig, sotdDifficulty, tempo } from "../GlobalState";
import { useSessionStorage } from "../composables/useSessionStorage";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import { faCircleQuestion, faCog } from "@fortawesome/free-solid-svg-icons";
import AudioControls from "../components/AudioControls.vue";
import ModalWrapper from "../components/reuseable/ModalWrapper.vue";

type Guess = {
  rootGuess: string;
  scaleGuess: string | undefined;
};

type GuessResult =
  | "Correct"
  | "Incorrect"
  | "Better luck next time"
  | "Could not find that pattern";

const scaleIsLoading = ref(false);
const allAvailablePatterns = ref<Array<{ id: number; name: string }>>([]);
const selectedPatternId = ref<number | null>(null);
const guessResult = useSessionStorage<GuessResult | "">("guessResult", "");
const modalDismissed = ref(false);
const showHelpModal = ref(false);
const showHint = ref(false);
const scaleOfTheDayPatternId = ref<number | null>(null);
const rootNoteGuess = ref("");
const scaleComponent = ref({
  audioIsPlaying: false,
  toggleAudio: () => {},
});

const maxAttempts = ref(6);
const userAttemptCount = useSessionStorage("userAttemptCount", 0);
const guesses = useSessionStorage<Guess[]>("userGuesses", []);
const isSharp = computed(() => scaleConfig.selectedNote.includes("#"));
const revealedGuessIndex = ref<number | null>(
  guesses.value.length ? guesses.value.length - 1 : null,
);
const bouncingGuessIndex = ref<number | null>(null);

const attemptsToSuccessMessageMap = computed(() => {
  switch (userAttemptCount.value) {
    case 1:
      return "Fantastic - you must have perfect pitch!";
    case 2:
      return "Excellent - you got it on the second try!";
    case 3:
      return "Well done - third time's the charm!";
    case 4:
      return "Good effort - you've got decent ears!";
    case maxAttempts.value:
      return "Phew - you made it to the last attempt!";
    default:
      "Nice job - you got there in the end!";
  }
});

const cannotSubmit = computed(
  () =>
    userHasSucceeded.value ||
    userHasFailed.value ||
    rootNoteGuess.value === "" ||
    selectedPatternId.value === null,
);

async function playRootGuess(noteName: string, guessIndex: number) {
  const note = notes.find((item) => item.name === noteName);
  if (!note) {
    console.error(`Could not find root guess note: ${noteName}`);
    return;
  }

  try {
    const audio = new Audio(note.audioSrc);
    await audio.play();
    bouncingGuessIndex.value = null;
    await nextTick();
    bouncingGuessIndex.value = guessIndex;
    window.setTimeout(() => {
      if (bouncingGuessIndex.value === guessIndex) {
        bouncingGuessIndex.value = null;
      }
    }, 500);
  } catch (error) {
    console.error(`Could not play root guess: ${noteName}`, error);
  }
}

const rootGuessIsWrong = (guess: string) => {
  if (isSharp.value) {
    return (
      guess[0] !== scaleConfig.selectedNote[0] ||
      guess[1] !== scaleConfig.selectedNote[1]
    );
  }
  return guess[0] !== scaleConfig.selectedNote[0];
};

const rootGuessIsCorrectNoteButWrongOctave = (guess: string) => {
  if (isSharp.value) {
    //both first and second characters must match for sharp notes
    return (
      guess[0] === scaleConfig.selectedNote[0] &&
      guess[1] === scaleConfig.selectedNote[1] &&
      guess !== scaleConfig.selectedNote
    );
  }
  //for non-sharp notes, only the first character must match
  return (
    guess[0] === scaleConfig.selectedNote[0] &&
    guess !== scaleConfig.selectedNote
  );
};

const userHasSucceeded = computed(() => guessResult.value === "Correct");
const userHasFailed = computed(
  () => userAttemptCount.value === maxAttempts.value,
);

const shouldHidePattern = computed(() => {
  if (showHint.value) {
    return false;
  }
  if (!userHasSucceeded.value && !userHasFailed.value) {
    return true;
  }
  return false;
});
const shouldHideNoteNames = computed(() => {
  //if showing hint and hasn't guessed correctly, do NOT show note names
  if (showHint.value && !userHasSucceeded.value && !userHasFailed.value)
    return true;
  return false;
});

const scaleOfTheDayNiceName = computed(() => {
  return scaleConfig.selectedNote + " " + scaleConfig.selectedPattern.name;
});

const difficultyMap = ref({
  'Beginner': {tempo: 100, guesses: 8},
  'Intermediate': {tempo: 120, guesses: 6},
  'Advanced': {tempo: 140, guesses: 4},
  'Maestro': {tempo: 180, guesses: 3},
})

onMounted(async () => {
  try {
    scaleIsLoading.value = true;
    const response = await axios.get("/api/note-patterns/sotd");
    allAvailablePatterns.value = response.data.allAvailablePatterns ?? [];

    const scaleOfTheDay = response.data.scaleOfTheDay;
    if (!scaleOfTheDay) return;

    await nextTick();
    scaleConfig.selectedNote = scaleOfTheDay.rootNote;
    scaleConfig.selectedPattern = scaleOfTheDay.notePattern;
    const noteOrder =
      scaleOfTheDay.notePattern.pattern?.map(
        (_: number, index: number) => index,
      ) ?? [];
    scaleConfig.noteOrder = noteOrder;
    scaleOfTheDayPatternId.value = scaleOfTheDay.notePattern.id;
  } catch (error: unknown) {
    console.error("Could not load the scale of the day", error);
  } finally {
    scaleIsLoading.value = false;
  }
});

function guessScale() {
  if (!selectedPatternId.value) {
    guessResult.value = "Could not find that pattern";
    return;
  }
  userAttemptCount.value++;

  guessResult.value =
    selectedPatternId.value === scaleOfTheDayPatternId.value &&
    rootNoteGuess.value === scaleConfig.selectedNote
      ? "Correct"
      : "Incorrect";

  guesses.value.push({
    rootGuess: rootNoteGuess.value,
    scaleGuess: allAvailablePatterns.value.find(
      (p) => p.id == selectedPatternId.value,
    )?.name,
  });
  revealedGuessIndex.value = guesses.value.length - 1;
}

watch(userAttemptCount, (newValue) => {
  if (newValue >= maxAttempts.value && !userHasSucceeded.value) {
    guessResult.value = "Better luck next time";
  }
});

watch(sotdDifficulty, (newValue) => {
  tempo.value = difficultyMap.value[newValue].tempo;
  maxAttempts.value = difficultyMap.value[newValue].guesses;
}, {immediate: true});
</script>
