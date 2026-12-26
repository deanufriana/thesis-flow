<script setup lang="ts">
import { FileText, UploadCloud, X } from 'lucide-vue-next'

const file = defineModel<File | null>({ default: null })
const isDragging = ref(false)
const inputRef = useTemplateRef<HTMLInputElement>('fileInput')

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function handleFiles(files: FileList | null) {
  const picked = files?.[0]
  if (picked && picked.type === 'application/pdf') {
    file.value = picked
  }
}

function onDrop(e: DragEvent) {
  isDragging.value = false
  handleFiles(e.dataTransfer?.files || null)
}
</script>

<template>
  <div>
    <div
      class="relative flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors"
      :class="isDragging ? 'border-primary bg-primary/5' : 'border-input hover:border-primary/50 hover:bg-muted/30'"
      @click="inputRef?.click()"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="onDrop"
    >
      <input
        ref="fileInput"
        type="file"
        accept="application/pdf"
        class="sr-only"
        @change="handleFiles(($event.target as HTMLInputElement).files)"
      />

      <template v-if="file">
        <div class="flex w-full items-center justify-between gap-3 rounded-md bg-muted px-3 py-2 text-left text-sm">
          <div class="flex min-w-0 items-center gap-2.5">
            <FileText class="h-5 w-5 shrink-0 text-primary" />
            <div class="min-w-0">
              <p class="truncate font-medium">{{ file.name }}</p>
              <p class="text-xs text-muted-foreground">{{ formatSize(file.size) }}</p>
            </div>
          </div>
          <button
            type="button"
            class="rounded p-1 text-muted-foreground hover:bg-background hover:text-foreground"
            @click.stop="file = null"
          >
            <X class="h-4 w-4" />
          </button>
        </div>
      </template>

      <template v-else>
        <UploadCloud class="h-7 w-7 text-muted-foreground" />
        <p class="mt-2 text-sm font-medium">Drop PDF here or click to browse</p>
        <p class="mt-0.5 text-xs text-muted-foreground">Validated PDF documents up to 15 MB</p>
      </template>
    </div>
  </div>
</template>
