<template>
  <Transition name="modal" appear @after-leave="emit('close')">
    <div
      v-if="isVisible"
      class="fixed inset-0 flex items-center justify-center overflow-auto"
      :class="{'bg-black bg-opacity-70 z-[1000]': mask, 'z-2': !mask}"
      @click="handleBackdropClick"
    >
      <div
        class="modal-panel relative overflow-hidden bg-white dark:bg-gradient-to-br from-gray-900 to-indigo-900 lg:p-4 p-2 rounded-2xl shadow-lg text-center w-[95%] max-w-[500px]"
      >
        <FontAwesomeIcon
          v-if="hasCloseButton"
          role="button"
          @click="closeModal"
          :icon="faXmark"
          size="xl"
          class="absolute top-3 right-3 text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-100"
        ></FontAwesomeIcon>
        <slot></slot>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import { ref } from "vue";

const props = withDefaults(defineProps<{
  mask?: boolean;
  hasCloseButton?: boolean;
  closeOnClickOutside?: boolean;
}>(), {
  mask: true,
  hasCloseButton: true,
  closeOnClickOutside: false,
});

const emit = defineEmits<{
  (e: "close"): void;
}>();

const isVisible = ref(true);

function closeModal() {
  if (!isVisible.value) return;

  isVisible.value = false;
}

function handleBackdropClick(event: MouseEvent) {
  if (props.closeOnClickOutside && event.target === event.currentTarget) {
    closeModal();
  }
}

</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 300ms ease;
}

.modal-enter-active .modal-panel,
.modal-leave-active .modal-panel {
  transition:
    opacity 300ms ease,
    transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-panel,
.modal-leave-to .modal-panel {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}
</style>
