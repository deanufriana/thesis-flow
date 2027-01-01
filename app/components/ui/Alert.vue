<script setup lang="ts">
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '~/utils/cn'

const alertVariants = cva(
  'relative w-full rounded-md border px-3 py-2 text-xs [&>svg]:absolute [&>svg]:left-3 [&>svg]:top-2.5 [&>svg]:h-4 [&>svg]:w-4 [&>svg~*]:pl-6',
  {
    variants: {
      variant: {
        default: 'border-border bg-background text-foreground',
        destructive: 'border-destructive/30 bg-destructive/10 text-destructive',
        success: 'border-success/30 bg-success/10 text-success',
        warning: 'border-warning/30 bg-warning/10 text-warning',
        info: 'border-info/30 bg-info/10 text-info',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

type AlertVariants = VariantProps<typeof alertVariants>

const { variant = 'default', class: className = '' } = defineProps<{
  variant?: AlertVariants['variant']
  class?: string
}>()
</script>

<template>
  <div role="alert" :class="cn(alertVariants({ variant }), className)">
    <slot />
  </div>
</template>
