<template>
    <div class="xl:w-2/3 lg:w-5/6 m-auto flex flex-col gap-3 w-full max-sm:text-[0.9rem]">
        <div class="flex gap-2">
            <root-note-selector class="w-max" v-model="scaleConfig.selectedNote" />
            <select class="grow" v-model="selectedPatternId" @change="guessScale">
                <option v-for="pattern in allAvailablePatterns" :key="pattern.id" :value="pattern.id">{{ pattern.name }}</option>
            </select>
            <button type="button" class="px-3 rounded" @click="showHint = true" :disabled="showHint">
                Hint
            </button>
        </div>
        <p v-if="guessResult">{{ guessResult }}</p>
        <Scale :drag-notes-enabled="false" :available-root-notes="notes" :hide-notes="!showHint" />
    </div>
</template>

<script setup lang="ts">
    import { notes } from '../NotesAndScales'
    import Scale from '../components/Scale.vue';
    import RootNoteSelector from '../components/RootNoteSelector.vue';
    import { onBeforeMount, ref } from 'vue';
    import axios from 'axios';
    import { scaleConfig } from '../GlobalState';

    const allAvailablePatterns = ref<Array<{ id: number; name: string }>>([]);
    const selectedPatternId = ref<number | null>(null);
    const guessResult = ref('');
    const showHint = ref(false);
    const scaleOfTheDayPatternId = ref<number | null>(null);

    onBeforeMount(async () => {
        try {
            const response = await axios.get('/api/note-patterns/sotd');
            allAvailablePatterns.value = response.data.allAvailablePatterns ?? [];

            const scaleOfTheDay = response.data.scaleOfTheDay;
            if (!scaleOfTheDay) return;

            scaleConfig.selectedNote = scaleOfTheDay.rootNote;
            scaleConfig.selectedPattern = scaleOfTheDay.notePattern;
            scaleConfig.noteOrder = null;
            scaleOfTheDayPatternId.value = scaleOfTheDay.notePattern.id;
        } catch (error: unknown) {
            console.error('Could not load the scale of the day', error);
        }
    });

    function guessScale() {
        if (!selectedPatternId.value) {
            guessResult.value = 'Could not find that pattern';
            return;
        }

        guessResult.value =
            selectedPatternId.value === scaleOfTheDayPatternId.value
                ? 'Correct!'
                : 'Incorrect guess';
    }
</script>

<style scoped>

</style>

