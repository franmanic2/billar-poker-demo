<script setup lang="ts">
import { ref } from 'vue';
import { FlaskConical, RotateCcw } from 'lucide-vue-next';
import { resetDemo } from '../demo/storage';

const resetting = ref(false);

const handleReset = () => {
  const ok = window.confirm(
    '¿Restablecer los datos de la demo?\n\nSe borrarán los cambios que hiciste y se cargarán de nuevo los datos de ejemplo.'
  );
  if (!ok) return;
  resetting.value = true;
  resetDemo();
  setTimeout(() => { resetting.value = false; }, 600);
};
</script>

<template>
  <div class="sticky top-0 z-[60] bg-amber-500/95 text-dark-900 text-sm backdrop-blur">
    <div class="max-w-7xl mx-auto px-4 py-2 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-center">
      <p class="flex items-center gap-2 font-medium">
        <FlaskConical class="w-4 h-4 shrink-0" />
        <span>Versión demo con datos ficticios, guardados solo en tu navegador.</span>
      </p>
      <button
        type="button"
        @click="handleReset"
        :disabled="resetting"
        class="inline-flex items-center gap-1.5 rounded-lg bg-dark-900 px-3 py-1 text-xs font-semibold text-white hover:bg-dark-800 transition-colors disabled:opacity-60"
      >
        <RotateCcw :class="['w-3.5 h-3.5', resetting && 'animate-spin']" />
        Restablecer datos
      </button>
    </div>
  </div>
</template>
