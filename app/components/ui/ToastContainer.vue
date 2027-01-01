<script setup lang="ts">
import { CheckCircle2, Info, X, XCircle } from 'lucide-vue-next'
import { useToast } from '~/composables/useToast'

const { toasts, dismiss } = useToast()
</script>

<template>
  <Teleport to="body">
    <div class="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
      <TransitionGroup
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="translate-y-2 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="translate-y-2 opacity-0"
      >
        <div
          v-for="t in toasts"
          :key="t.id"
          class="pointer-events-auto flex items-start gap-3 rounded-lg border bg-background p-4 pr-2 text-foreground shadow-lg"
          :class="{
            'border-success/40': t.variant === 'success',
            'border-destructive/40': t.variant === 'error',
          }"
        >
          <CheckCircle2 v-if="t.variant === 'success'" class="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <XCircle v-else-if="t.variant === 'error'" class="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          <Info v-else class="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div class="min-w-0 flex-1 text-sm">
            <p class="font-semibold leading-tight">{{ t.title }}</p>
            <p v-if="t.description" class="mt-1 text-xs text-muted-foreground">{{ t.description }}</p>
          </div>
          <UiButton variant="ghost" size="icon-sm" aria-label="Dismiss" @click="dismiss(t.id)">
            <X aria-hidden="true" />
          </UiButton>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
